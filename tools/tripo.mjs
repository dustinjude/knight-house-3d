#!/usr/bin/env node
// Tripo3D v3 API client & CLI for Knight House (server/CLI only — reads key from ~/.tripo/config.json, never logs secrets).
//
// Usage:
//   node tools/tripo.mjs balance
//   node tools/tripo.mjs upload <filePath>
//   node tools/tripo.mjs multiview --front f.png --left l.png --back b.png --right r.png [--model v3.5-20261108] [--geometry detailed] [--texture extreme] [--face-limit 80000] [--upscale] [--out models-raw/cast] [--name crew_girl3_tripo-raw]
//   node tools/tripo.mjs rig <taskId> [--model v3.0-20260909] [--spec mixamo] [--out models-raw/cast] [--name crew_girl3_tripo-rig]
//   node tools/tripo.mjs retarget <rigTaskId> --animation preset:walk [--no-geo] [--out models-raw/cast] [--name crew_girl3_tripo-walk]

import {createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {basename, dirname, extname, join, resolve} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';

export const API_BASE = 'https://openapi.tripo3d.ai/v3';
const TERMINAL_STATUSES = new Set(['success', 'failed', 'cancelled', 'canceled', 'expired', 'banned']);

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.fbx': 'application/octet-stream',
  '.obj': 'text/plain',
};

export function getApiKey() {
  const cfgPath = join(process.env.HOME || '/home/antigravity', '.tripo', 'config.json');
  if (!existsSync(cfgPath)) {
    throw new Error(`Missing Tripo CLI config at ${cfgPath}. Run "tripo login --region ov --no-wait" first.`);
  }
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const profName = cfg.active_profile || 'default';
  const key = (cfg.profiles?.[profName]?.api_key || '').trim();
  if (!key) {
    throw new Error(`No api_key found in ${cfgPath} for profile "${profName}".`);
  }
  return key;
}

async function apiJson(path, {method = 'GET', body = null} = {}) {
  const key = getApiKey();
  const headers = {Authorization: `Bearer ${key}`};
  let payload;
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, {method, headers, body: payload});
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Tripo HTTP ${res.status} non-JSON response on ${method} ${path}: ${text.slice(0, 300)}`);
  }
  if (!res.ok || (data.code != null && data.code !== 0)) {
    const err = new Error(`Tripo API error HTTP ${res.status} (code=${data.code}): ${data.message || text.slice(0, 240)}`);
    err.status = res.status;
    err.code = data.code;
    err.payload = data;
    throw err;
  }
  return data;
}

export async function uploadFile(filePath) {
  const abs = resolve(filePath);
  if (!existsSync(abs)) throw new Error(`File not found: ${abs}`);
  const ext = extname(abs).toLowerCase();
  const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
  const size = statSync(abs).size;
  if (size <= 0) throw new Error(`Empty file: ${abs}`);

  const form = new FormData();
  const blob = new Blob([readFileSync(abs)], {type: mime});
  form.append('file', blob, basename(abs));

  const res = await fetch(`${API_BASE}/files`, {
    method: 'POST',
    headers: {Authorization: `Bearer ${getApiKey()}`},
    body: form,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Tripo upload HTTP ${res.status} non-JSON: ${text.slice(0, 300)}`);
  }
  if (!res.ok || (data.code != null && data.code !== 0)) {
    throw new Error(`Tripo upload failed HTTP ${res.status} (code=${data.code}): ${data.message || text}`);
  }
  return data.data.file_token;
}

export async function pollTask(taskId, label = 'task', maxWaitMs = 15 * 60 * 1000) {
  const started = Date.now();
  let lastProgress = -1;
  while (Date.now() - started < maxWaitMs) {
    const res = await apiJson(`/tasks/${taskId}`);
    const d = res.data || res;
    const status = String(d.status || '').toLowerCase();
    const prog = d.progress ?? 0;
    if (prog !== lastProgress || TERMINAL_STATUSES.has(status)) {
      console.log(`  [${label}] ${taskId} status=${status} progress=${prog}%`);
      lastProgress = prog;
    }
    if (status === 'success') return d;
    if (TERMINAL_STATUSES.has(status)) {
      throw new Error(`Tripo task ${taskId} ended with status=${status}: ${JSON.stringify(d.error || d)}`);
    }
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error(`Tripo task ${taskId} timed out after ${Math.round(maxWaitMs / 1000)}s`);
}

export async function downloadSignedUrl(url, outPath) {
  mkdirSync(dirname(resolve(outPath)), {recursive: true});
  // Never send Authorization header on signed CDN URLs
  const res = await fetch(url);
  if (!res.ok || !res.body) {
    throw new Error(`Download failed HTTP ${res.status} for ${url.slice(0, 120)}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(outPath));
  return statSync(outPath).size;
}

async function downloadTaskArtifacts(task, outDir, baseName) {
  mkdirSync(resolve(outDir), {recursive: true});
  const metaPath = join(outDir, `${baseName}.tripo.json`);
  writeFileSync(metaPath, JSON.stringify(task, null, 2));

  const out = task.output || {};
  const modelUrl = out.model_url || out.pbr_model || out.model;
  const previewUrl = out.rendered_image_url || out.rendered_image;
  const downloaded = {metaPath};

  if (modelUrl) {
    const ext = /\.fbx(\?|$)/i.test(modelUrl) ? '.fbx' : '.glb';
    const modelPath = join(outDir, `${baseName}${ext}`);
    const bytes = await downloadSignedUrl(modelUrl, modelPath);
    downloaded.modelPath = modelPath;
    downloaded.modelBytes = bytes;
    console.log(`  Saved model -> ${modelPath} (${(bytes / 1048576).toFixed(2)} MB)`);
  }
  if (previewUrl) {
    const ext = /\.webp(\?|$)/i.test(previewUrl) ? '.webp' : /\.jpe?g(\?|$)/i.test(previewUrl) ? '.jpg' : '.png';
    const previewPath = join(outDir, `${baseName}-preview${ext}`);
    await downloadSignedUrl(previewUrl, previewPath);
    downloaded.previewPath = previewPath;
    console.log(`  Saved preview -> ${previewPath}`);
  }
  return downloaded;
}

function parseFlags(args) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = args[i + 1];
      if (next == null || next.startsWith('--')) {
        flags[k] = true;
      } else {
        flags[k] = next;
        i++;
      }
    } else {
      pos.push(a);
    }
  }
  return {pos, flags};
}

async function cmdBalance() {
  const res = await apiJson('/account/balance');
  console.log(JSON.stringify(res.data || res));
}

async function cmdUpload({pos}) {
  if (!pos[0]) throw new Error('Usage: upload <filePath>');
  const token = await uploadFile(pos[0]);
  console.log(JSON.stringify({file_token: token}));
}

async function cmdMultiview({flags}) {
  const views = [
    ['front', flags.front],
    ['left', flags.left],
    ['back', flags.back],
    ['right', flags.right],
  ].filter(([, p]) => Boolean(p));
  if (views.length < 2 || !flags.front) {
    throw new Error('Usage: multiview --front <p> [--left <p>] [--back <p>] [--right <p>]');
  }

  const inputs = [];
  for (const [key, path] of views) {
    console.log(`[multiview] Uploading ${key}: ${path}`);
    const token = await uploadFile(path);
    inputs.push({[key]: token});
  }

  const model = flags.model || 'v3.5-20261108';
  const payload = {
    inputs,
    model,
    geometry_quality: flags.geometry || 'detailed',
    texture: true,
    pbr: true,
    texture_quality: flags.texture || 'extreme',
    texture_version: 'v3.5-20260815',
    delight: true,
    face_limit: Number(flags['face-limit'] || 80000),
    texture_alignment: 'original_image',
  };
  if (flags.upscale && model === 'v3.5-20261108') {
    payload.upscale = true;
  }

  console.log(`[multiview] Submitting ${model} (geom=${payload.geometry_quality}, tex=${payload.texture_quality}, faces=${payload.face_limit}, upscale=${Boolean(payload.upscale)})`);
  let created;
  try {
    created = await apiJson('/generation/multiview-to-model', {method: 'POST', body: payload});
  } catch (err) {
    if (payload.upscale && err.code === 1004 && /upscale/i.test(err.message)) {
      console.warn(`[multiview] Retrying without upscale due to validation: ${err.message}`);
      delete payload.upscale;
      created = await apiJson('/generation/multiview-to-model', {method: 'POST', body: payload});
    } else {
      throw err;
    }
  }

  const taskId = created.data.task_id;
  console.log(`[multiview] task_id=${taskId}`);
  const task = await pollTask(taskId, 'multiview');
  const outDir = resolve(flags.out || 'models-raw/cast');
  const name = flags.name || `tripo-${taskId.slice(0, 8)}`;
  const artifacts = await downloadTaskArtifacts(task, outDir, name);
  console.log(JSON.stringify({task_id: taskId, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount, ...artifacts}));
}

async function cmdRig({pos, flags}) {
  const input = pos[0] || flags.input;
  if (!input) throw new Error('Usage: rig <taskId_or_file> [--model v3.0-20260909] [--spec mixamo]');

  let resolvedInput = input;
  if (existsSync(resolve(input))) {
    console.log(`[rig] Uploading model file: ${input}`);
    resolvedInput = await uploadFile(input);
  }

  let rigType = flags['rig-type'] || 'biped';
  if (!flags['skip-check']) {
    console.log(`[rig] Checking riggability for ${resolvedInput}...`);
    const chkCreate = await apiJson('/animations/rig-check', {method: 'POST', body: {input: resolvedInput}});
    const chk = await pollTask(chkCreate.data.task_id, 'rig-check');
    const out = chk.output || {};
    console.log(`[rig-check] riggable=${out.riggable} rig_type=${out.rig_type}`);
    if (out.riggable === false) {
      throw new Error(`Model ${resolvedInput} is not riggable according to rig-check: ${JSON.stringify(out)}`);
    }
    if (out.rig_type && !flags['rig-type']) rigType = out.rig_type;
  }

  const rigModel = flags.model || (rigType === 'quadruped' ? 'v2.5-20260210' : 'v3.0-20260909');
  const body = {
    input: resolvedInput,
    model: rigModel,
    rig_type: rigType,
    out_format: flags['out-format'] || 'glb',
  };
  if (rigType === 'biped') body.spec = flags.spec || 'mixamo';

  console.log(`[rig] Submitting rig model=${rigModel} rig_type=${rigType} spec=${body.spec || '-'}`);
  const created = await apiJson('/animations/rig', {method: 'POST', body});
  const taskId = created.data.task_id;
  const task = await pollTask(taskId, 'rig');
  const outDir = resolve(flags.out || 'models-raw/cast');
  const name = flags.name || `tripo-rig-${taskId.slice(0, 8)}`;
  const artifacts = await downloadTaskArtifacts(task, outDir, name);
  console.log(JSON.stringify({task_id: taskId, rig_type: rigType, spec: body.spec || null, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount, ...artifacts}));
}

async function cmdRetarget({pos, flags}) {
  const input = pos[0] || flags.input;
  const animation = flags.animation || flags.anim || 'preset:walk';
  if (!input) throw new Error('Usage: retarget <rigTaskId> --animation preset:walk [--no-geo]');

  const noGeo = Boolean(flags['no-geo']);
  const body = {
    input,
    animation,
    out_format: flags['out-format'] || 'glb',
    animate_in_place: true,
    export_with_geometry: !noGeo,
  };

  console.log(`[retarget] Submitting ${animation} on ${input} (export_with_geometry=${body.export_with_geometry})`);
  let created;
  try {
    created = await apiJson('/animations/retarget', {method: 'POST', body});
  } catch (err) {
    if (noGeo) {
      console.warn(`[retarget] Retrying with export_with_geometry=true: ${err.message}`);
      body.export_with_geometry = true;
      created = await apiJson('/animations/retarget', {method: 'POST', body});
    } else {
      throw err;
    }
  }

  const taskId = created.data.task_id;
  const task = await pollTask(taskId, `retarget:${animation}`);
  const outDir = resolve(flags.out || 'models-raw/cast');
  const name = flags.name || `tripo-anim-${taskId.slice(0, 8)}`;
  const artifacts = await downloadTaskArtifacts(task, outDir, name);
  console.log(JSON.stringify({task_id: taskId, animation, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount, ...artifacts}));
}

async function cmdImage({pos, flags}) {
  const filePath = pos[0] || flags.image;
  if (!filePath) throw new Error('Usage: image <filePath> [--model v3.5-20261108] [--geometry detailed] [--texture standard|detailed|extreme] [--face-limit 35000] [--out models-raw/props] [--name prop_dj_booth]');
  console.log(`[image] Uploading: ${filePath}`);
  const token = await uploadFile(filePath);
  const model = flags.model || 'v3.5-20261108';
  const payload = {
    input: token,
    model,
    geometry_quality: flags.geometry || 'detailed',
    texture: true,
    pbr: true,
    texture_quality: flags.texture || 'detailed',
    texture_version: 'v3.5-20260815',
    delight: true,
    face_limit: Number(flags['face-limit'] || 35000),
    texture_alignment: 'original_image',
  };
  console.log(`[image] Submitting ${model} (geom=${payload.geometry_quality}, tex=${payload.texture_quality}, faces=${payload.face_limit})`);
  const created = await apiJson('/generation/image-to-model', {method: 'POST', body: payload});
  const taskId = created.data.task_id;
  console.log(`[image] task_id=${taskId}`);
  const task = await pollTask(taskId, 'image');
  const outDir = resolve(flags.out || 'models-raw/props');
  const name = flags.name || `tripo-prop-${taskId.slice(0, 8)}`;
  const artifacts = await downloadTaskArtifacts(task, outDir, name);
  console.log(JSON.stringify({task_id: taskId, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount, ...artifacts}));
}

async function resolveInputRef(ref) {
  const s = String(ref || '').trim();
  if (!s) throw new Error('Empty input reference');
  if (/^https?:\/\//i.test(s)) return s;
  const abs = resolve(s);
  if (existsSync(abs)) return uploadFile(abs);
  return s;
}

function readPromptArg(flags) {
  if (flags['prompt-file']) return readFileSync(resolve(flags['prompt-file']), 'utf8').trim();
  return String(flags.prompt || '').trim();
}

function urlExt(url, fallback = '.png') {
  if (/\.webp(\?|$)/i.test(url)) return '.webp';
  if (/\.jpe?g(\?|$)/i.test(url)) return '.jpg';
  if (/\.png(\?|$)/i.test(url)) return '.png';
  return fallback;
}

async function cmdTextToImage({pos, flags}) {
  const prompt = readPromptArg(flags) || pos.join(' ').trim();
  if (!prompt) throw new Error('Usage: t2i --prompt "..." [--model seedream_v5] [--size 2048x2048] [--format jpeg|png] [--out dir] [--name file]');
  const model = flags.model || 'seedream_v5';
  const size = flags.size || '2048x2048';
  const rawFmt = String(flags.format || 'jpeg').toLowerCase();
  const output_format = rawFmt === 'jpg' ? 'jpeg' : rawFmt;
  const body = {
    prompt,
    model,
    size,
    output_format,
    ...(model.startsWith('seedream') ? {watermark: false} : {}),
  };
  if (flags.template) body.template = flags.template;

  console.log(`[t2i] Submitting model=${model} size=${size} fmt=${output_format}`);
  const created = await apiJson('/generation/text-to-image', {method: 'POST', body});
  const taskId = created.data.task_id;
  console.log(`[t2i] task_id=${taskId}`);
  const task = await pollTask(taskId, 't2i');

  const outDir = resolve(flags.out || 'models-raw/cast-refs');
  mkdirSync(outDir, {recursive: true});
  const name = flags.name || `tripo-t2i-${taskId.slice(0, 8)}`;
  const metaPath = join(outDir, `${name}.tripo.json`);
  writeFileSync(metaPath, JSON.stringify(task, null, 2));

  const out = task.output || {};
  const imageUrl = out.generated_image_url || out.image || out.generated_image;
  if (!imageUrl) throw new Error(`t2i task ${taskId} returned no image URL: ${JSON.stringify(out)}`);
  const ext = output_format === 'png' ? '.png' : '.jpg';
  const imagePath = join(outDir, `${name}${ext}`);
  const bytes = await downloadSignedUrl(imageUrl, imagePath);
  console.log(`  Saved image -> ${imagePath} (${(bytes / 1024).toFixed(1)} KB)`);
  console.log(JSON.stringify({task_id: taskId, imagePath, metaPath, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount}));
}

async function cmdImageToImage({pos, flags}) {
  const rawInputs = flags.inputs
    ? String(flags.inputs).split(',').map(s => s.trim()).filter(Boolean)
    : (flags.input || pos[0] ? [flags.input || pos[0]] : []);
  if (!rawInputs.length) {
    throw new Error('Usage: i2i --input a.jpg | --inputs a.jpg,b.jpg --prompt "..." [--model seedream_v5] [--size 1600x2400] [--format jpeg|png] [--out dir] [--name file]');
  }
  const prompt = readPromptArg(flags);
  if (!prompt && !flags.template) throw new Error('i2i requires --prompt (or --prompt-file) unless --template is set');

  const tokens = [];
  for (const ref of rawInputs) tokens.push(await resolveInputRef(ref));

  const model = flags.model || 'seedream_v5';
  const size = flags.size || '1600x2400';
  const rawFmt = String(flags.format || 'jpeg').toLowerCase();
  const output_format = rawFmt === 'jpg' ? 'jpeg' : rawFmt;
  const body = {
    ...(tokens.length === 1 ? {input: tokens[0]} : {inputs: tokens}),
    ...(prompt ? {prompt} : {}),
    model,
    size,
    output_format,
  };
  if (flags.template) body.template = flags.template;

  console.log(`[i2i] Submitting (${tokens.length} ref${tokens.length > 1 ? 's' : ''}) model=${model} size=${size} fmt=${output_format}`);
  const created = await apiJson('/generation/image-to-image', {method: 'POST', body});
  const taskId = created.data.task_id;
  console.log(`[i2i] task_id=${taskId}`);
  const task = await pollTask(taskId, 'i2i');

  const outDir = resolve(flags.out || 'models-raw/cast-refs');
  mkdirSync(outDir, {recursive: true});
  const name = flags.name || `tripo-i2i-${taskId.slice(0, 8)}`;
  const metaPath = join(outDir, `${name}.tripo.json`);
  writeFileSync(metaPath, JSON.stringify(task, null, 2));

  const out = task.output || {};
  const imageUrl = out.generated_image_url || out.image || out.generated_image;
  if (!imageUrl) throw new Error(`i2i task ${taskId} returned no image URL: ${JSON.stringify(out)}`);
  const ext = output_format === 'png' ? '.png' : '.jpg';
  const imagePath = join(outDir, `${name}${ext}`);
  const bytes = await downloadSignedUrl(imageUrl, imagePath);
  console.log(`  Saved image -> ${imagePath} (${(bytes / 1024).toFixed(1)} KB)`);
  console.log(JSON.stringify({task_id: taskId, imagePath, metaPath, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount}));
}

async function cmdImageToMultiview({pos, flags}) {
  const rawInput = pos[0] || flags.input;
  if (!rawInput) throw new Error('Usage: i2mv <frontImageOrToken> [--out models-raw/cast-refs] [--name w6_hero_mv]');
  const tokenOrId = await resolveInputRef(rawInput);
  console.log(`[i2mv] Submitting image-to-multiview for ${rawInput}`);
  const created = await apiJson('/generation/image-to-multiview', {method: 'POST', body: {input: tokenOrId}});
  const taskId = created.data.task_id;
  console.log(`[i2mv] task_id=${taskId}`);
  const task = await pollTask(taskId, 'i2mv');

  const outDir = resolve(flags.out || 'models-raw/cast-refs');
  mkdirSync(outDir, {recursive: true});
  const name = flags.name || `tripo-mv-${taskId.slice(0, 8)}`;
  const metaPath = join(outDir, `${name}.tripo.json`);
  writeFileSync(metaPath, JSON.stringify(task, null, 2));

  const mv = task.output?.generate_multiview_image || task.output || {};
  const viewKeys = [
    ['front', mv.front_view_url],
    ['left', mv.left_view_url],
    ['back', mv.back_view_url],
    ['right', mv.right_view_url],
  ];
  const views = {};
  for (const [k, url] of viewKeys) {
    if (!url) continue;
    const ext = urlExt(url, '.png');
    const viewPath = join(outDir, `${name}-${k}${ext}`);
    const bytes = await downloadSignedUrl(url, viewPath);
    views[k] = viewPath;
    console.log(`  Saved ${k} -> ${viewPath} (${(bytes / 1024).toFixed(1)} KB)`);
  }
  console.log(JSON.stringify({task_id: taskId, views, metaPath, credits_consumed: task.credits_consumed, cost_amount: task.cost_amount}));
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const parsed = parseFlags(rest);
  if (cmd === 'balance') return cmdBalance();
  if (cmd === 'upload') return cmdUpload(parsed);
  if (cmd === 't2i') return cmdTextToImage(parsed);
  if (cmd === 'i2i') return cmdImageToImage(parsed);
  if (cmd === 'i2mv') return cmdImageToMultiview(parsed);
  if (cmd === 'image') return cmdImage(parsed);
  if (cmd === 'multiview') return cmdMultiview(parsed);
  if (cmd === 'rig') return cmdRig(parsed);
  if (cmd === 'retarget') return cmdRetarget(parsed);
  throw new Error('Commands: balance | upload | t2i | i2i | i2mv | image | multiview | rig | retarget');
}

main().catch(err => {
  console.error('TRIPO ERROR:', err.message);
  process.exit(1);
});
