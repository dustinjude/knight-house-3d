#!/usr/bin/env node
// Lanes: local memory-budget queue daemon and git worktree coordinator for Knight House.
// Keeps parallel look-dev, district building, Consequence Director tests, and 3D packing
// within the machine's RAM budget so concurrent jobs never OOM the workstation.
import {execFileSync, spawn} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {freemem, totalmem} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const STATE_DIR = join(ROOT, '.lanes');
const QUEUE_FILE = join(STATE_DIR, 'queue.json');
const WORKTREE_ROOT = join(STATE_DIR, 'worktrees');

export const LANES = [
  {
    id: 'lane-house-lookdev',
    branch: 'lane/house-lookdev',
    owner: 'Kelsey 6-bedroom Hero Cell look-dev, floorplan, and Cycles/WebGL lighting match',
    defaultEstMb: 1800,
  },
  {
    id: 'lane-ucf-districts',
    branch: 'lane/ucf-districts',
    owner: 'University Blvd, Knight\'s Pub, Memory Mall, Alafaya Trail & Downtown modular blocks',
    defaultEstMb: 1600,
  },
  {
    id: 'lane-consequence-ai',
    branch: 'lane/consequence-ai',
    owner: 'Local SQLite Consequence Director, 36-char social graph, cross-group gossip & Gemini bridge',
    defaultEstMb: 384,
  },
  {
    id: 'lane-shaders-signage',
    branch: 'lane/shaders-signage',
    owner: 'Florida pool caustics, rain roughness masks, Edison lights, embers & 2D signage decals',
    defaultEstMb: 768,
  },
];

export const JOB_MEMORY_WEIGHTS_MB = {
  'meshy-pack': 900,
  'cycles-render': 3200,
  'substance-export': 2048,
  'ue5-compile': 4096,
  'director-test': 256,
  'webgl-verify': 768,
  'custom': 512,
};

function loadQueue() {
  mkdirSync(STATE_DIR, {recursive: true});
  if (!existsSync(QUEUE_FILE)) {
    return {maxRamMb: Math.round((totalmem() / 1048576) * 0.72), jobs: []};
  }
  return JSON.parse(readFileSync(QUEUE_FILE, 'utf8'));
}

function saveQueue(state) {
  mkdirSync(STATE_DIR, {recursive: true});
  writeFileSync(QUEUE_FILE, JSON.stringify(state, null, 2) + '\n');
}

export function memorySnapshot(maxRamMb) {
  const totalMb = Math.round(totalmem() / 1048576);
  const freeMb = Math.round(freemem() / 1048576);
  const usedMb = totalMb - freeMb;
  const budgetMb = Math.min(maxRamMb || Math.round(totalMb * 0.72), totalMb - 512);
  const headroomMb = Math.max(0, Math.min(freeMb - 384, budgetMb));
  return {totalMb, freeMb, usedMb, budgetMb, headroomMb};
}

export function canScheduleJob(job, activeJobs, snap) {
  const reservedMb = activeJobs.reduce((sum, j) => sum + (j.estMb || 512), 0);
  const laneBusy = activeJobs.some(j => j.lane === job.lane);
  if (laneBusy) return {ok: false, reason: `lane ${job.lane} already running`};
  if (reservedMb + job.estMb > snap.budgetMb) {
    return {ok: false, reason: `budget exceeded (${reservedMb + job.estMb} MB > ${snap.budgetMb} MB)`};
  }
  if (activeJobs.length > 0 && job.estMb > snap.headroomMb) {
    return {ok: false, reason: `insufficient live RAM headroom (${job.estMb} MB > ${snap.headroomMb} MB)`};
  }
  return {ok: true, reason: 'within memory budget'};
}

export function initWorktrees({dryRun = false} = {}) {
  mkdirSync(WORKTREE_ROOT, {recursive: true});
  const hasCommit = (() => {
    try {
      execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {cwd: ROOT, stdio: 'ignore'});
      return true;
    } catch {
      return false;
    }
  })();

  const results = [];
  for (const lane of LANES) {
    const dir = join(WORKTREE_ROOT, lane.id);
    if (existsSync(dir)) {
      results.push({lane: lane.id, branch: lane.branch, path: dir, status: 'exists'});
      continue;
    }
    if (dryRun || !hasCommit) {
      results.push({
        lane: lane.id,
        branch: lane.branch,
        path: dir,
        status: hasCommit ? 'planned' : 'awaiting_initial_commit',
      });
      continue;
    }
    const branchExists = (() => {
      try {
        execFileSync('git', ['show-ref', '--verify', '--quiet', `refs/heads/${lane.branch}`], {cwd: ROOT});
        return true;
      } catch {
        return false;
      }
    })();
    const args = branchExists
      ? ['worktree', 'add', dir, lane.branch]
      : ['worktree', 'add', '-b', lane.branch, dir, 'HEAD'];
    execFileSync('git', args, {cwd: ROOT, stdio: 'pipe'});
    results.push({lane: lane.id, branch: lane.branch, path: dir, status: 'created'});
  }
  return results;
}

export function enqueueJob({lane, kind = 'custom', cmd, estMb}) {
  const laneMeta = LANES.find(l => l.id === lane);
  if (!laneMeta) throw new Error(`Unknown lane "${lane}". Valid: ${LANES.map(l => l.id).join(', ')}`);
  if (!cmd) throw new Error('enqueue requires --cmd "<shell command>"');
  const state = loadQueue();
  const job = {
    id: `JOB-${Date.now().toString(36).toUpperCase()}`,
    lane,
    kind,
    cmd,
    estMb: Number(estMb) || JOB_MEMORY_WEIGHTS_MB[kind] || laneMeta.defaultEstMb,
    status: 'queued',
    createdAt: new Date().toISOString(),
    startedAt: null,
    finishedAt: null,
    exitCode: null,
  };
  state.jobs.push(job);
  saveQueue(state);
  return job;
}

export async function drainQueue({maxRamMb} = {}) {
  const state = loadQueue();
  if (maxRamMb) state.maxRamMb = Number(maxRamMb);
  const running = new Map();

  const launchEligible = () => {
    const snap = memorySnapshot(state.maxRamMb);
    const active = [...running.values()];
    for (const job of state.jobs) {
      if (job.status !== 'queued') continue;
      const check = canScheduleJob(job, active, snap);
      if (!check.ok) continue;
      const cwd = existsSync(join(WORKTREE_ROOT, job.lane)) ? join(WORKTREE_ROOT, job.lane) : ROOT;
      job.status = 'running';
      job.startedAt = new Date().toISOString();
      active.push(job);
      saveQueue(state);
      const child = spawn('bash', ['-lc', job.cmd], {cwd, stdio: 'inherit'});
      running.set(job.id, job);
      child.on('exit', code => {
        job.status = code === 0 ? 'succeeded' : 'failed';
        job.exitCode = code ?? 1;
        job.finishedAt = new Date().toISOString();
        running.delete(job.id);
        saveQueue(state);
        launchEligible();
      });
    }
  };

  launchEligible();
  while (running.size > 0) {
    await new Promise(r => setTimeout(r, 150));
    launchEligible();
  }
  return state;
}

function parseCli(argv) {
  const [cmd = 'status', ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith('--')) {
      const k = rest[i].slice(2);
      flags[k] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
    }
  }
  return {cmd, flags};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {cmd, flags} = parseCli(process.argv.slice(2));
  if (cmd === 'init') {
    console.log(JSON.stringify(initWorktrees({dryRun: Boolean(flags['dry-run'])}), null, 2));
  } else if (cmd === 'enqueue') {
    const job = enqueueJob({lane: flags.lane, kind: flags.kind, cmd: flags.cmd, estMb: flags['est-mb']});
    console.log('Enqueued:', JSON.stringify(job));
  } else if (cmd === 'drain') {
    const done = await drainQueue({maxRamMb: flags['max-ram-mb']});
    console.log('Queue drained:', done.jobs.length, 'jobs');
  } else {
    const state = loadQueue();
    const snap = memorySnapshot(state.maxRamMb);
    console.log(JSON.stringify({memory: snap, lanes: LANES.map(l => ({...l, worktreeReady: existsSync(join(WORKTREE_ROOT, l.id))})), jobs: state.jobs.slice(-10)}, null, 2));
  }
}
