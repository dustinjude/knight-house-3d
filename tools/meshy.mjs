#!/usr/bin/env node
// Meshy API v2 client and CLI for Holeshot (server/CLI side only — never expose MESHY_API_KEY in browser JS).
//
// Model pairs (keep ai_model and texture_model configurable per asset goal):
// - Photorealistic / max detail (4K geometry, 8K PBR textures): ai_model "latest" (or "meshy-7.5") + texture_model "meshy-7"
// - High-detail master + game-ready low-poly with baked normals: ai_model "meshy-7.5" + texture_model "meshy-7" + add_low_poly: true
// - Stylized 2K color from reference images (no PBR, no prompt): ai_model "meshy-7.5" / "meshy-7.1" + texture_model "meshy-n1"
// - Fast cheap drafts: ai_model "meshy-6-lite" (with texture_model "meshy-7" or "meshy-n1" on multi-image-to-3d)
// - Rigged/low-poly game assets with strict face budget: use Text/Image to 3D with ai_model "meshy-t2.5" + texture_model "meshy-n1"
//   (Smart Topology models are not available on multi-image-to-3d).
//
// Usage:
//   npm run meshy -- balance
//   npm run meshy -- list [--type multi-image-to-3d] [--limit 10]
//   npm run meshy -- status <task-id>
//   npm run meshy -- fetch <task-id> [--out models-raw] [--name main-character]
//   npm run meshy -- multi-image --body tools/meshy-presets/main-character.json [--name main-character] [--dry-run]
//   npm run meshy -- multi-image --images front.png,side.png,back.png --name hero [--add-low-poly]

import {createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, resolve} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';

export const API_BASE = 'https://api.meshy.ai/openapi/v2';

export const TERMINAL_STATUSES = new Set(['SUCCEEDED', 'FAILED', 'CANCELED']);
export const RETRYABLE_TASK_ERROR_TYPES = new Set(['timeout', 'service_unavailable', 'server_error']);

export const MODEL_PAIRS = Object.freeze({
  photorealistic: {
    ai_model: 'meshy-7.5',
    texture_model: 'meshy-7',
    note: 'Highest detail PBR (2K/4K geometry, 2K/4K/8K textures, supports add_low_poly).',
  },
  stylized: {
    ai_model: 'meshy-7.5',
    texture_model: 'meshy-n1',
    note: 'Clean 2K base color from reference images only (no PBR, no texture_prompt).',
  },
  draft: {
    ai_model: 'meshy-6-lite',
    texture_model: 'meshy-n1',
    note: 'Low-cost draft mesh on multi-image-to-3d (standard geometry, 2K base color).',
  },
});

export const MISSING_KEY_MESSAGE = [
  'MESHY_API_KEY is not set.',
  'Create a key at https://www.meshy.ai/developers/keys and run the MESHY_API_KEY line shown in the new key\'s Python or cURL tab.',
  'If you cannot create a key there, ask your team admin for one or check that your plan includes API access.',
].join('\n');

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const DEFAULT_POLL_SECONDS = 5;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export class MeshyError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'MeshyError';
    this.status = details.status ?? null;
    this.type = details.type ?? null;
    this.code = details.code ?? null;
    this.docUrl = details.docUrl ?? null;
    this.retryAfter = details.retryAfter ?? null;
    this.taskId = details.taskId ?? null;
    this.retryable = Boolean(details.retryable);
    this.hint = details.hint ?? null;
  }
}

export function getApiKey(env = process.env) {
  const key = (env.MESHY_API_KEY || '').trim();
  if (!key) {
    throw new MeshyError(MISSING_KEY_MESSAGE, {
      status: 401,
      type: 'authentication_error',
      code: 'api_key_missing',
      retryable: false,
    });
  }
  return key;
}

export function parseRetryAfter(headers, fallbackSeconds = DEFAULT_POLL_SECONDS) {
  const raw = headers?.get?.('retry-after') ?? headers?.['retry-after'];
  if (raw == null || raw === '') return fallbackSeconds;
  const n = Number(raw);
  if (Number.isFinite(n) && n >= 0) return n;
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs)) return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000));
  return fallbackSeconds;
}

export function toImageInput(src) {
  if (/^https?:\/\//i.test(src) || /^data:image\/(png|jpe?g|webp);base64,/i.test(src)) return src;
  const abs = resolve(src);
  if (!existsSync(abs)) {
    throw new MeshyError(`Image file not found: ${src}`, {type: 'invalid_input', code: 'input_file_invalid'});
  }
  const ext = extname(abs).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) {
    throw new MeshyError(`Unsupported image format "${ext}" for ${src}. Use PNG, JPG, JPEG, or WebP.`, {
      type: 'invalid_input',
      code: 'input_file_invalid',
    });
  }
  const {size} = statSync(abs);
  if (size === 0 || size > MAX_IMAGE_BYTES) {
    throw new MeshyError(`Image ${src} is ${(size / 1048576).toFixed(2)} MB; Meshy requires 1 byte to 20 MB.`, {
      type: 'invalid_input',
      code: 'input_file_invalid',
    });
  }
  const b64 = readFileSync(abs).toString('base64');
  return `data:${mime};base64,${b64}`;
}

export function validateMultiImageBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new MeshyError('Request body must be a JSON object.', {type: 'invalid_input', code: 'request_body_invalid'});
  }
  if (!body.input_task_id && (!Array.isArray(body.image_urls) || body.image_urls.length === 0)) {
    throw new MeshyError('Send 1 to 4 image_urls (front view first) or an input_task_id.', {
      type: 'invalid_input',
      code: 'parameter_missing',
    });
  }
  if (Array.isArray(body.image_urls) && body.image_urls.length > 4) {
    throw new MeshyError(`Multi-Image to 3D accepts at most 4 images (got ${body.image_urls.length}).`, {
      type: 'invalid_input',
      code: 'parameter_out_of_range',
    });
  }

  const aiModel = body.ai_model ?? 'latest';
  if (/^meshy-t2|smart-topology/.test(aiModel)) {
    throw new MeshyError(`ai_model "${aiModel}" (Smart Topology) is not available on Multi-Image to 3D.`, {
      type: 'invalid_input',
      code: 'model_not_available',
    });
  }

  const shouldTexture = body.should_texture !== false;
  if (shouldTexture) {
    if (!body.texture_model) {
      throw new MeshyError('texture_model is required when should_texture is true ("meshy-7" or "meshy-n1").', {
        type: 'invalid_input',
        code: 'parameter_missing',
      });
    }
    if (!['meshy-7', 'meshy-n1'].includes(body.texture_model)) {
      throw new MeshyError(`Multi-Image to 3D texture_model must be "meshy-7" or "meshy-n1" (got "${body.texture_model}").`, {
        type: 'invalid_input',
        code: 'parameter_invalid_value',
      });
    }
    const textureGuides = [body.texture_prompt, body.texture_image_url, body.texture_image_urls].filter(v => v != null && v !== '');
    if (textureGuides.length > 1) {
      throw new MeshyError('Send at most one of texture_prompt, texture_image_url, or texture_image_urls.', {
        type: 'invalid_input',
        code: 'parameters_conflict',
      });
    }
    if (body.texture_model === 'meshy-n1') {
      if (body.enable_pbr) {
        throw new MeshyError('enable_pbr: true is not supported with texture_model "meshy-n1". Use "meshy-7".', {
          type: 'invalid_input',
          code: 'parameters_conflict',
        });
      }
      if (body.texture_resolution && body.texture_resolution !== '2k') {
        throw new MeshyError('texture_resolution "4k"/"8k" requires texture_model "meshy-7".', {
          type: 'invalid_input',
          code: 'parameters_conflict',
        });
      }
      if (body.texture_prompt) {
        throw new MeshyError('texture_prompt is not supported with texture_model "meshy-n1". Use "meshy-7".', {
          type: 'invalid_input',
          code: 'parameters_conflict',
        });
      }
      if (body.topology === 'quad') {
        throw new MeshyError('topology "quad" is not supported with texture_model "meshy-n1".', {
          type: 'invalid_input',
          code: 'parameters_conflict',
        });
      }
      if (body.add_low_poly) {
        throw new MeshyError('add_low_poly requires texture_model "meshy-7" on a textured request.', {
          type: 'invalid_input',
          code: 'parameters_conflict',
        });
      }
    }
  }

  if (body.geometry_resolution === '4k' && !['latest', 'meshy-7.5', 'meshy-standard-latest'].includes(aiModel)) {
    throw new MeshyError('geometry_resolution "4k" on Multi-Image to 3D requires ai_model "meshy-7.5" or "latest".', {
      type: 'invalid_input',
      code: 'parameters_conflict',
    });
  }
  if (body.geometry_resolution === '2k' && !['latest', 'meshy-7.5', 'meshy-7.1', 'meshy-standard-latest'].includes(aiModel)) {
    throw new MeshyError('geometry_resolution "2k" requires ai_model "meshy-7.5", "meshy-7.1", or "latest".', {
      type: 'invalid_input',
      code: 'parameters_conflict',
    });
  }
  if (!body.add_low_poly && (body.low_poly_detail != null || (Array.isArray(body.low_poly_target_formats) && body.low_poly_target_formats.length > 0))) {
    throw new MeshyError('low_poly_detail and low_poly_target_formats require add_low_poly: true.', {
      type: 'invalid_input',
      code: 'parameters_conflict',
    });
  }
  if (body.add_low_poly && !['latest', 'meshy-7.5', 'meshy-standard-latest'].includes(aiModel)) {
    throw new MeshyError('add_low_poly requires ai_model "meshy-7.5" or "latest".', {
      type: 'invalid_input',
      code: 'parameters_conflict',
    });
  }
  if (body.thumbnail_resolution != null && ![512, 1024].includes(body.thumbnail_resolution)) {
    throw new MeshyError('thumbnail_resolution must be 512 or 1024.', {
      type: 'invalid_input',
      code: 'parameter_invalid_value',
    });
  }
  return body;
}

export function describeHttpError(status, payload, retryAfter) {
  const type = payload?.type || null;
  const code = payload?.code || null;
  const message = payload?.message || `HTTP ${status}`;
  const docUrl = payload?.doc_url || null;

  let retryable = false;
  let hint = null;

  switch (code) {
    case 'api_key_missing':
    case 'api_key_invalid':
      hint = MISSING_KEY_MESSAGE;
      break;
    case 'insufficient_credits':
    case 'credit_limit_reached':
      hint = 'Top up Meshy credits or raise your credit limit, then retry.';
      break;
    case 'plan_upgrade_required':
      hint = 'Your Meshy plan does not allow this request; check that your plan includes API access.';
      break;
    case 'rate_limit_exceeded':
      retryable = true;
      hint = `Rate limited; wait ${retryAfter ?? DEFAULT_POLL_SECONDS}s (Retry-After) before retrying.`;
      break;
    case 'pending_task_limit_reached':
    case 'concurrent_task_limit_reached':
      hint = 'Concurrent task limit reached; wait for running tasks to finish before creating another.';
      break;
    case 'moderation_blocked':
    case 'moderation_blocked_nsfw':
    case 'moderation_blocked_ip':
    case 'moderation_blocked_public_figure':
      hint = 'Meshy content moderation blocked the input; adjust the prompt or reference images.';
      break;
    case 'route_not_found':
      hint = 'Use Meshy API v2 task routes: GET /openapi/v2/tasks/{id}.';
      break;
    case 'task_not_found':
      hint = 'Task ID not found for this account or removed after asset retention.';
      break;
    case 'task_in_progress':
      hint = 'Wait until the task reaches SUCCEEDED, FAILED, or CANCELED.';
      break;
    case 'internal_error':
    case 'service_unavailable':
      retryable = true;
      hint = 'Temporary Meshy service error; retry with backoff.';
      break;
    default:
      if (type === 'rate_limited') {
        retryable = true;
        hint = `Rate limited; wait ${retryAfter ?? DEFAULT_POLL_SECONDS}s.`;
      } else if (type === 'server_error' || type === 'service_unavailable' || status >= 500) {
        retryable = true;
        hint = 'Temporary Meshy server error; retry with backoff.';
      } else if (type === 'authentication_error' || status === 401) {
        hint = MISSING_KEY_MESSAGE;
      } else if (type === 'insufficient_credits' || status === 402) {
        hint = 'Check your Meshy credit balance and plan.';
      }
  }

  return new MeshyError(message, {status, type, code, docUrl, retryAfter, retryable, hint});
}

async function defaultSleep(ms) {
  await new Promise(r => setTimeout(r, ms));
}

async function meshyRequest(path, {method = 'GET', body, apiKey, fetchImpl = fetch, timeoutMs = 60_000, maxRetries = 3, sleep = defaultSleep, metadata} = {}) {
  const key = apiKey || getApiKey();
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const isSafeRetry = method === 'GET' || method === 'DELETE';

  for (let attempt = 0; ; attempt++) {
    const headers = {Authorization: `Bearer ${key}`};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (metadata && method === 'POST') headers['X-Meshy-Metadata'] = metadata;

    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    let res;
    try {
      res = await fetchImpl(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: ac.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (err?.name === 'AbortError') {
        const msg = method === 'POST'
          ? `Create request timed out after ${timeoutMs}ms. Do NOT blindly re-POST (the task may already be running and billed). Run "npm run meshy -- list" to check recent tasks first.`
          : `Request timed out after ${timeoutMs}ms: ${method} ${path}`;
        if (isSafeRetry && attempt < maxRetries) {
          await sleep(1000 * 2 ** attempt);
          continue;
        }
        throw new MeshyError(msg, {type: 'timeout', code: 'client_timeout', retryable: isSafeRetry});
      }
      if (isSafeRetry && attempt < maxRetries) {
        await sleep(1000 * 2 ** attempt);
        continue;
      }
      throw new MeshyError(`Network error calling Meshy (${method} ${path}): ${err.message}`, {
        type: 'service_unavailable',
        code: 'network_error',
        retryable: isSafeRetry,
      });
    }
    clearTimeout(timer);

    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = {message: text.slice(0, 400)};
      }
    }

    if (res.ok) {
      return {data, headers: res.headers, status: res.status};
    }

    const retryAfter = parseRetryAfter(res.headers, null);
    const err = describeHttpError(res.status, data, retryAfter);

    // On 429 rate_limit_exceeded we can wait Retry-After and retry (even for POST, since no task was created).
    // On 5xx, only auto-retry idempotent GET/DELETE to avoid double-billing a POST that succeeded server-side.
    const canRetry429 = err.code === 'rate_limit_exceeded' && attempt < maxRetries;
    const canRetry5xx = isSafeRetry && err.retryable && attempt < maxRetries;
    if (canRetry429 || canRetry5xx) {
      const waitSec = retryAfter ?? Math.min(30, 2 ** (attempt + 1));
      await sleep(waitSec * 1000);
      continue;
    }
    throw err;
  }
}

export async function getBalance(opts = {}) {
  const {data} = await meshyRequest('/balance', opts);
  return data;
}

export async function listTasks({type, pageSize = 10, ...opts} = {}) {
  const q = new URLSearchParams();
  if (type) q.set('type', type);
  if (pageSize) q.set('page_size', String(pageSize));
  const qs = q.toString() ? `?${q}` : '';
  const {data} = await meshyRequest(`/tasks${qs}`, opts);
  return data;
}

export async function getTask(taskId, opts = {}) {
  if (!taskId) throw new MeshyError('taskId is required.', {type: 'invalid_input', code: 'parameter_missing'});
  const {data, headers} = await meshyRequest(`/tasks/${encodeURIComponent(taskId)}`, opts);
  return {task: data, retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS)};
}

export async function createMultiImageTo3D(payload, opts = {}) {
  validateMultiImageBody(payload);
  const {data, headers} = await meshyRequest('/multi-image-to-3d', {
    ...opts,
    method: 'POST',
    body: payload,
  });
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function createRemesh(payload, opts = {}) {
  if (!payload || (!payload.input_task_id && !payload.model_url)) {
    throw new MeshyError('Remesh requires input_task_id or model_url.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  if (payload.input_task_id && payload.model_url) {
    throw new MeshyError('Send either input_task_id or model_url, not both.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  if (payload.target_polycount != null && (payload.target_polycount < 100 || payload.target_polycount > 300000)) {
    throw new MeshyError('target_polycount must be between 100 and 300000.', {type: 'invalid_input', code: 'parameter_out_of_range'});
  }
  const {data, headers} = await meshyRequest('/remesh', {...opts, method: 'POST', body: payload});
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function createRigCheck(payload, opts = {}) {
  if (!payload || (!payload.input_task_id && !payload.model_url)) {
    throw new MeshyError('Rigging Check requires input_task_id or model_url.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  const {data, headers} = await meshyRequest('/rigging/check', {...opts, method: 'POST', body: payload});
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function createRig(payload, opts = {}) {
  if (!payload || (!payload.input_task_id && !payload.model_url)) {
    throw new MeshyError('Rigging requires input_task_id or model_url.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  if (payload.input_task_id && payload.model_url) {
    throw new MeshyError('Send either input_task_id or model_url, not both.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  const {data, headers} = await meshyRequest('/rigging', {...opts, method: 'POST', body: payload});
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function createImageToImage(payload, opts = {}) {
  if (!payload || (!payload.input_task_id && (!Array.isArray(payload.reference_image_urls) || !payload.reference_image_urls.length))) {
    throw new MeshyError('Image to Image requires 1-5 reference_image_urls or input_task_id.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  if (!payload.ai_model || !payload.prompt) {
    throw new MeshyError('Image to Image requires ai_model and prompt.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  if (payload.generate_multi_view && payload.aspect_ratio) {
    throw new MeshyError('aspect_ratio cannot be set when generate_multi_view is true.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  if (payload.generate_multi_view && payload.background === 'opaque') {
    throw new MeshyError('background cannot be opaque when generate_multi_view is true.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  const {data, headers} = await meshyRequest('/image-to-image', {...opts, method: 'POST', body: payload});
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function createTextToImage(payload, opts = {}) {
  if (!payload || !payload.ai_model || !payload.prompt) {
    throw new MeshyError('Text to Image requires ai_model and prompt.', {type: 'invalid_input', code: 'parameter_missing'});
  }
  if (payload.generate_multi_view && payload.aspect_ratio) {
    throw new MeshyError('aspect_ratio cannot be set when generate_multi_view is true.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  if (payload.generate_multi_view && payload.background === 'opaque') {
    throw new MeshyError('background cannot be opaque when generate_multi_view is true.', {type: 'invalid_input', code: 'parameters_conflict'});
  }
  if (payload.pose_mode && !['a-pose', 't-pose'].includes(payload.pose_mode)) {
    throw new MeshyError(`pose_mode must be "a-pose" or "t-pose" (got "${payload.pose_mode}").`, {type: 'invalid_input', code: 'parameter_invalid_value'});
  }
  const {data, headers} = await meshyRequest('/text-to-image', {...opts, method: 'POST', body: payload});
  return {
    task: data,
    location: headers?.get?.('location') || `/openapi/v2/tasks/${data.id}`,
    retryAfter: parseRetryAfter(headers, DEFAULT_POLL_SECONDS),
  };
}

export async function waitForTask(taskId, {initialTask = null, initialDelaySeconds = DEFAULT_POLL_SECONDS, onProgress, sleep = defaultSleep, maxWaitMs = 45 * 60_000, ...opts} = {}) {
  const start = Date.now();
  let task = initialTask;
  let waitSeconds = initialDelaySeconds;

  if (task) {
    onProgress?.(task);
  } else {
    const first = await getTask(taskId, opts);
    task = first.task;
    waitSeconds = first.retryAfter;
    onProgress?.(task);
  }

  while (!TERMINAL_STATUSES.has(task.status)) {
    if (Date.now() - start > maxWaitMs) {
      throw new MeshyError(`Stopped waiting after ${Math.round(maxWaitMs / 1000)}s; task ${taskId} is still ${task.status}. Resume later with "npm run meshy -- fetch ${taskId}".`, {
        type: 'timeout',
        code: 'client_wait_timeout',
        taskId,
        retryable: true,
      });
    }
    await sleep(Math.max(1, waitSeconds) * 1000);
    const next = await getTask(taskId, opts);
    task = next.task;
    waitSeconds = next.retryAfter;
    onProgress?.(task);
  }

  if (task.status === 'FAILED') {
    const te = task.task_error || {};
    const retryable = RETRYABLE_TASK_ERROR_TYPES.has(te.type);
    const hint = retryable
      ? 'Meshy refunded the credits; you can create a new task with exponential backoff.'
      : te.type === 'invalid_input'
        ? 'Fix the input parameters or images before creating a new task.'
        : 'Inspect task_error and contact Meshy support with the task ID if it persists.';
    throw new MeshyError(te.message || `Task ${task.id} failed.`, {
      type: te.type || 'server_error',
      code: te.code || null,
      docUrl: te.doc_url || null,
      taskId: task.id,
      retryable,
      hint,
    });
  }

  if (task.status === 'CANCELED') {
    throw new MeshyError(`Task ${task.id} was canceled.`, {
      type: 'canceled',
      code: 'task_canceled',
      taskId: task.id,
      retryable: false,
    });
  }

  return task;
}

async function downloadFile(url, destPath, {fetchImpl = fetch, timeoutMs = 600_000} = {}) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  let res;
  try {
    res = await fetchImpl(url, {signal: ac.signal});
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    throw new MeshyError(`Failed to download ${destPath} (HTTP ${res.status}). Signed URLs expire at task.expires_at.`, {
      status: res.status,
      type: 'service_unavailable',
      code: 'asset_download_failed',
      retryable: res.status >= 500,
    });
  }
  mkdirSync(dirname(destPath), {recursive: true});
  if (res.body && typeof res.body.getReader === 'function') {
    await pipeline(Readable.fromWeb(res.body), createWriteStream(destPath));
  } else {
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(destPath, buf);
  }
  return statSync(destPath).size;
}

export async function downloadTaskAssets(task, {outDir = join(ROOT, 'models-raw'), name, formats, includeThumbnail = true, includeLowPoly = true, includeTextures = false, includeAnimations = true, fetchImpl = fetch} = {}) {
  if (task.status !== 'SUCCEEDED' || !task.output) {
    throw new MeshyError(`Task ${task.id} is not SUCCEEDED (status: ${task.status}).`, {
      type: 'conflict',
      code: 'task_not_ready',
      taskId: task.id,
    });
  }
  if (task.expires_at && Date.now() > task.expires_at) {
    throw new MeshyError(`Task ${task.id} asset links expired at ${new Date(task.expires_at).toISOString()}.`, {
      type: 'invalid_input',
      code: 'input_task_expired',
      taskId: task.id,
    });
  }

  const slug = (name || task.id).replace(/[^a-zA-Z0-9._-]+/g, '-');
  mkdirSync(outDir, {recursive: true});
  const saved = [];

  const modelUrls = task.output.model_urls || {};
  const wantedFormats = formats?.length ? formats : Object.keys(modelUrls);
  for (const fmt of wantedFormats) {
    const url = modelUrls[fmt];
    if (!url) continue;
    const ext = fmt === 'pre_remeshed_glb' ? 'pre-remeshed.glb' : fmt;
    const dest = join(outDir, `${slug}.${ext}`);
    const bytes = await downloadFile(url, dest, {fetchImpl});
    saved.push({kind: `model:${fmt}`, path: dest, bytes});
  }

  // Rigging task outputs
  if (task.output.rigged_character_glb_url) {
    const dest = join(outDir, `${slug}.rigged.glb`);
    const bytes = await downloadFile(task.output.rigged_character_glb_url, dest, {fetchImpl});
    saved.push({kind: 'rig:glb', path: dest, bytes});
  }
  if (includeAnimations && task.output.basic_animations) {
    const ba = task.output.basic_animations;
    const isQuad = task.input?.animation_type === 'quadruped';
    const animPairs = isQuad
      ? [
        ['walking_glb_url', ba.walking_glb_url, 'walking.glb'],
        ['running_glb_url', ba.running_glb_url, 'running.glb'],
      ]
      : [
        ['walking_armature_glb_url', ba.walking_armature_glb_url || ba.walking_glb_url, 'walking.glb'],
        ['running_armature_glb_url', ba.running_armature_glb_url || ba.running_glb_url, 'running.glb'],
      ];
    for (const [k, url, suffix] of animPairs) {
      if (!url) continue;
      const dest = join(outDir, `${slug}.${suffix}`);
      const bytes = await downloadFile(url, dest, {fetchImpl});
      saved.push({kind: `anim:${k}`, path: dest, bytes});
    }
  }

  if (includeThumbnail && task.output.thumbnail_url) {
    const dest = join(outDir, `${slug}.preview.png`);
    const bytes = await downloadFile(task.output.thumbnail_url, dest, {fetchImpl});
    saved.push({kind: 'thumbnail', path: dest, bytes});
  }

  if (Array.isArray(task.output.image_urls)) {
    for (let i = 0; i < task.output.image_urls.length; i++) {
      const url = task.output.image_urls[i];
      if (!url) continue;
      const dest = join(outDir, `${slug}.view${i + 1}.png`);
      const bytes = await downloadFile(url, dest, {fetchImpl});
      saved.push({kind: `image:${i}`, path: dest, bytes});
    }
  }

  if (includeTextures && Array.isArray(task.output.texture_urls)) {
    for (let i = 0; i < task.output.texture_urls.length; i++) {
      const set = task.output.texture_urls[i] || {};
      for (const [mapName, url] of Object.entries(set)) {
        if (!url) continue;
        const ext = /\.jpe?g(\?|$)/i.test(url) ? 'jpg' : 'png';
        const dest = join(outDir, `${slug}.tex${i}_${mapName}.${ext}`);
        const bytes = await downloadFile(url, dest, {fetchImpl});
        saved.push({kind: `texture:${i}:${mapName}`, path: dest, bytes});
      }
    }
  }

  if (includeLowPoly && task.output.low_poly) {
    const lp = task.output.low_poly;
    if (lp.status === 'SUCCEEDED' && lp.model_urls) {
      for (const [fmt, url] of Object.entries(lp.model_urls)) {
        if (!url) continue;
        const dest = join(outDir, `${slug}.lowpoly.${fmt}`);
        const bytes = await downloadFile(url, dest, {fetchImpl});
        saved.push({kind: `low_poly:${fmt}`, path: dest, bytes});
      }
    } else if (lp.status === 'FAILED') {
      saved.push({kind: 'low_poly:failed', error: lp.task_error || {message: 'Low-poly generation failed (credits refunded).'}});
    }
  }

  const metaPath = join(outDir, `${slug}.meshy.json`);
  writeFileSync(metaPath, JSON.stringify({
    id: task.id,
    type: task.type,
    status: task.status,
    consumed_credits: task.consumed_credits ?? null,
    created_at: task.created_at ?? null,
    finished_at: task.finished_at ?? null,
    expires_at: task.expires_at ?? null,
    low_poly_id: task.output.low_poly?.id ?? null,
    low_poly_status: task.output.low_poly?.status ?? null,
    texture_maps: Array.isArray(task.output.texture_urls) ? task.output.texture_urls.map(s => Object.keys(s || {}).filter(k => s[k])) : [],
    input: task.input,
    files: saved,
  }, null, 2) + '\n');

  return {saved, metaPath};
}

function parseFlags(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      pos.push(a);
      continue;
    }
    const eq = a.indexOf('=');
    if (eq !== -1) {
      flags[a.slice(2, eq)] = a.slice(eq + 1);
    } else if (a.startsWith('--no-')) {
      flags[a.slice(5)] = false;
    } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      const k = a.slice(2);
      if (k === 'image-url' || k === 'image') {
        flags[k] = [].concat(flags[k] || [], argv[++i]);
      } else {
        flags[k] = argv[++i];
      }
    } else {
      flags[a.slice(2)] = true;
    }
  }
  return {flags, pos};
}

export function buildMultiImagePayloadFromFlags(flags) {
  let body = {};
  if (flags.body) {
    body = JSON.parse(readFileSync(resolve(flags.body), 'utf8'));
  } else if (flags.preset) {
    const p = join(ROOT, 'tools', 'meshy-presets', `${flags.preset}.json`);
    body = JSON.parse(readFileSync(p, 'utf8'));
  }

  const rawImages = [];
  if (flags.images) rawImages.push(...String(flags.images).split(',').map(s => s.trim()).filter(Boolean));
  if (flags.image) rawImages.push(...[].concat(flags.image));
  if (flags['image-url']) rawImages.push(...[].concat(flags['image-url']));
  if (rawImages.length) {
    body.image_urls = rawImages.map(toImageInput);
    delete body.input_task_id;
  }
  if (flags['input-task']) {
    body.input_task_id = String(flags['input-task']);
    delete body.image_urls;
  }

  if (flags['ai-model']) body.ai_model = String(flags['ai-model']);
  if (flags['texture-model']) body.texture_model = String(flags['texture-model']);
  if (flags['geometry-resolution']) body.geometry_resolution = String(flags['geometry-resolution']);
  if (flags['texture-resolution']) body.texture_resolution = String(flags['texture-resolution']);
  if (flags['texture-prompt']) body.texture_prompt = String(flags['texture-prompt']);
  if (flags['thumbnail-resolution']) body.thumbnail_resolution = Number(flags['thumbnail-resolution']);
  if (flags.formats) body.target_formats = String(flags.formats).split(',').map(s => s.trim()).filter(Boolean);
  if (typeof flags.pbr === 'boolean') body.enable_pbr = flags.pbr;
  if (typeof flags.remesh === 'boolean') body.should_remesh = flags.remesh;
  if (typeof flags.texture === 'boolean') body.should_texture = flags.texture;
  if (typeof flags['add-low-poly'] === 'boolean') body.add_low_poly = flags['add-low-poly'];
  if (flags['low-poly-detail']) body.low_poly_detail = String(flags['low-poly-detail']);
  if (flags['pose-mode']) body.pose_mode = String(flags['pose-mode']);

  // Sensible defaults when building from CLI flags without a JSON body file
  if (!flags.body && !flags.preset) {
    if (body.should_texture !== false && !body.texture_model) body.texture_model = 'meshy-7';
    if (!body.target_formats) body.target_formats = ['glb'];
  }

  return validateMultiImageBody(body);
}

function formatBytes(n) {
  return n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`;
}

function printHelp() {
  console.log(`Holeshot Meshy API v2 CLI (reads MESHY_API_KEY from environment)

Commands:
  balance                                      Show remaining Meshy credit balance
  list [--type multi-image-to-3d] [--limit 10] List recent API tasks
  status <task-id>                             Inspect a task on GET /openapi/v2/tasks/{id}
  fetch <task-id> [--out dir] [--name slug] [--textures]
                                               Wait for a task and download its GLB/rig/thumbnail
  multi-image [options]                        POST /openapi/v2/multi-image-to-3d, poll, download
  remesh <task-id> [options]                   POST /openapi/v2/remesh (5 credits), poll, download
  rig-check <task-id>                          POST /openapi/v2/rigging/check (1 credit), poll
  rig <task-id> [options]                      POST /openapi/v2/rigging (5 credits), poll, download
  text-to-image --prompt <text> [options]      POST /openapi/v2/text-to-image (--multi-view --pose-mode a-pose)
  image-to-image --images <...> --prompt <t>   POST /openapi/v2/image-to-image (--multi-view)

Multi-Image options:
  --body <file.json>         Load exact JSON request body (e.g. tools/meshy-presets/main-character.json)
  --preset <name>            Shortcut for tools/meshy-presets/<name>.json
  --images <a.png,b.png,...> 1-4 local images (front view first; auto base64 data URI) or URLs
  --ai-model <id>            Geometry model (default: latest/meshy-7.5; also meshy-7.1, meshy-6, meshy-6-lite)
  --texture-model <id>       Texture model: meshy-7 (PBR/4K/8K/prompt) or meshy-n1 (2K stylized, no PBR)
  --geometry-resolution <r>  standard | 2k | 4k (4k needs meshy-7.5/latest)
  --texture-resolution <r>   2k | 4k | 8k (4k/8k need meshy-7)
  --texture-prompt <text>    Optional texture guidance (meshy-7 only)
  --pbr / --no-pbr           Enable/disable PBR maps
  --remesh / --no-remesh     Enable/disable remeshing
  --add-low-poly             Also generate a low-poly version with baked normal map (+10 credits, meshy-7.5)
  --low-poly-detail <d>      low | high (with --add-low-poly)
  --out <dir>                Download directory (default: models-raw/)
  --name <slug>              Output filename prefix (default: task ID)
  --no-wait                  Print created task ID and exit without polling
  --dry-run                  Validate request body and print it without calling Meshy

Remesh options:
  --poly <N>                 Target polycount 100..300000 (default: 35000)
  --topology <t>             triangle | quad (default: triangle)
  --textures                 Also download separate texture_urls maps beside the GLB

Rig options:
  --height <meters>          Target height in meters (e.g. 1.7)
  --skeleton <name>          Skeleton template (default: mixamo)
  --fingers                  Include finger bones (triangle mesh only)`);
}

async function pollAndDownload(created, retryAfter, flags) {
  console.log(`Created task ${created.id} (status: ${created.status}, credits: ${created.consumed_credits ?? '?'})`);
  if (flags['no-wait']) {
    console.log(`Check progress later with: npm run meshy -- fetch ${created.id}`);
    return created;
  }
  let lastLine = '';
  const done = await waitForTask(created.id, {
    initialTask: created,
    initialDelaySeconds: retryAfter,
    onProgress: t => {
      const line = `[${t.id}] ${t.status} (${t.progress ?? 0}%)`;
      if (line !== lastLine) {
        console.log(line);
        lastLine = line;
      }
    },
  });
  const outDir = resolve(flags.out || join(ROOT, 'models-raw'));
  const {saved, metaPath} = await downloadTaskAssets(done, {
    outDir,
    name: flags.name,
    includeTextures: Boolean(flags.textures),
  });
  for (const f of saved) {
    if (f.path) console.log(`Saved ${f.kind}: ${f.path} (${formatBytes(f.bytes)})`);
    else console.log(`Note ${f.kind}: ${f.error?.message || 'failed'}`);
  }
  console.log(`Metadata: ${metaPath}`);
  return done;
}

async function runCli(argv = process.argv.slice(2)) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printHelp();
    return;
  }

  const {flags, pos} = parseFlags(rest);

  if (cmd === 'balance') {
    const b = await getBalance();
    console.log(JSON.stringify(b, null, 2));
    return;
  }

  if (cmd === 'list') {
    const res = await listTasks({type: flags.type, pageSize: flags.limit ? Number(flags.limit) : 10});
    for (const t of res.data || []) {
      const when = t.created_at ? new Date(t.created_at).toISOString() : '';
      console.log(`${t.id}  ${t.status.padEnd(11)} ${String(t.progress ?? 0).padStart(3)}%  ${t.type.padEnd(20)} ${when}`);
    }
    if (res.has_more) console.log('(more tasks available; pass --limit up to 100)');
    return;
  }

  if (cmd === 'status') {
    const taskId = pos[0];
    const {task} = await getTask(taskId);
    console.log(JSON.stringify({
      id: task.id,
      type: task.type,
      status: task.status,
      progress: task.progress,
      consumed_credits: task.consumed_credits,
      expires_at: task.expires_at ? new Date(task.expires_at).toISOString() : null,
      task_error: task.task_error,
      model_formats: task.output?.model_urls ? Object.keys(task.output.model_urls) : [],
      rigged_glb: Boolean(task.output?.rigged_character_glb_url),
      texture_maps: Array.isArray(task.output?.texture_urls) ? task.output.texture_urls.map(s => Object.keys(s || {}).filter(k => s[k])) : [],
      low_poly: task.output?.low_poly ? {id: task.output.low_poly.id, status: task.output.low_poly.status} : null,
    }, null, 2));
    return;
  }

  if (cmd === 'fetch') {
    const taskId = pos[0];
    const outDir = resolve(flags.out || join(ROOT, 'models-raw'));
    let lastLine = '';
    const task = await waitForTask(taskId, {
      onProgress: t => {
        const line = `[${t.id}] ${t.status} (${t.progress ?? 0}%)`;
        if (line !== lastLine) {
          console.log(line);
          lastLine = line;
        }
      },
    });
    const {saved, metaPath} = await downloadTaskAssets(task, {
      outDir,
      name: flags.name,
      includeTextures: Boolean(flags.textures),
    });
    for (const f of saved) {
      if (f.path) console.log(`Saved ${f.kind}: ${f.path} (${formatBytes(f.bytes)})`);
      else console.log(`Note ${f.kind}: ${f.error?.message || 'failed'}`);
    }
    console.log(`Metadata: ${metaPath}`);
    return;
  }

  if (cmd === 'multi-image') {
    const payload = buildMultiImagePayloadFromFlags(flags);
    if (flags['dry-run']) {
      const redacted = {
        ...payload,
        image_urls: payload.image_urls?.map(u => u.startsWith('data:') ? `${u.slice(0, 40)}...(${u.length} chars)` : u),
      };
      console.log('Validated POST /openapi/v2/multi-image-to-3d payload:');
      console.log(JSON.stringify(redacted, null, 2));
      return;
    }

    const {task: created, retryAfter} = await createMultiImageTo3D(payload, {metadata: flags.metadata});
    await pollAndDownload(created, retryAfter, flags);
    return;
  }

  if (cmd === 'remesh') {
    const inputTaskId = pos[0];
    const payload = {
      ...(inputTaskId ? {input_task_id: inputTaskId} : {model_url: flags['model-url']}),
      topology: flags.topology || 'triangle',
      target_polycount: flags.poly ? Number(flags.poly) : 35000,
      target_formats: flags.formats ? String(flags.formats).split(',').map(s => s.trim()) : ['glb'],
      thumbnail_resolution: flags['thumbnail-resolution'] ? Number(flags['thumbnail-resolution']) : 1024,
    };
    if (flags['dry-run']) {
      console.log('Validated POST /openapi/v2/remesh payload:');
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    const {task: created, retryAfter} = await createRemesh(payload, {metadata: flags.metadata});
    await pollAndDownload(created, retryAfter, flags);
    return;
  }

  if (cmd === 'rig-check') {
    const inputTaskId = pos[0];
    const payload = inputTaskId ? {input_task_id: inputTaskId} : {model_url: flags['model-url']};
    const {task: created, retryAfter} = await createRigCheck(payload, {metadata: flags.metadata});
    console.log(`Created rig-check task ${created.id}`);
    const done = await waitForTask(created.id, {initialTask: created, initialDelaySeconds: retryAfter});
    console.log(JSON.stringify(done.output, null, 2));
    return;
  }

  if (cmd === 'rig') {
    const inputTaskId = pos[0];
    const animType = flags['animation-type'] || 'biped';
    const isQuad = animType === 'quadruped';
    const payload = {
      ...(inputTaskId ? {input_task_id: inputTaskId} : {model_url: flags['model-url']}),
      animation_type: animType,
      ...(!isQuad ? {skeleton_template: flags.skeleton || 'mixamo'} : {}),
      ...(flags.height ? {height_meters: Number(flags.height)} : {}),
      ...(!isQuad && flags.fingers ? {include_fingers: true} : {}),
    };
    if (flags['dry-run']) {
      console.log('Validated POST /openapi/v2/rigging payload:');
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    const {task: created, retryAfter} = await createRig(payload, {metadata: flags.metadata});
    await pollAndDownload(created, retryAfter, flags);
    return;
  }

  if (cmd === 'image-to-image') {
    const rawRefs = [];
    if (flags.images) rawRefs.push(...String(flags.images).split(',').map(s => s.trim()).filter(Boolean));
    if (flags.image) rawRefs.push(...[].concat(flags.image));
    if (flags['image-url']) rawRefs.push(...[].concat(flags['image-url']));
    const payload = {
      ai_model: flags['ai-model'] || 'nano-banana-pro',
      prompt: String(flags.prompt || ''),
      ...(flags['input-task'] ? {input_task_id: String(flags['input-task'])} : {reference_image_urls: rawRefs.map(toImageInput)}),
      ...(flags['multi-view'] ? {generate_multi_view: true} : {}),
      ...(flags['aspect-ratio'] ? {aspect_ratio: String(flags['aspect-ratio'])} : {}),
      ...(flags.background ? {background: String(flags.background)} : {}),
    };
    if (flags['dry-run']) {
      console.log('Validated POST /openapi/v2/image-to-image payload:');
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    const {task: created, retryAfter} = await createImageToImage(payload, {metadata: flags.metadata});
    await pollAndDownload(created, retryAfter, flags);
    return;
  }

  if (cmd === 'text-to-image') {
    const payload = {
      ai_model: flags['ai-model'] || 'nano-banana-pro',
      prompt: String(flags.prompt || ''),
      ...(flags['multi-view'] ? {generate_multi_view: true} : {}),
      ...(flags['pose-mode'] ? {pose_mode: String(flags['pose-mode'])} : {}),
      ...(flags['aspect-ratio'] ? {aspect_ratio: String(flags['aspect-ratio'])} : {}),
      ...(flags.background ? {background: String(flags.background)} : {}),
    };
    if (flags['dry-run']) {
      console.log('Validated POST /openapi/v2/text-to-image payload:');
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    const {task: created, retryAfter} = await createTextToImage(payload, {metadata: flags.metadata});
    await pollAndDownload(created, retryAfter, flags);
    return;
  }

  throw new MeshyError(`Unknown command "${cmd}". Run "npm run meshy -- help".`, {
    type: 'invalid_input',
    code: 'unknown_command',
  });
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli().catch(err => {
    if (err instanceof MeshyError) {
      console.error(`Meshy error${err.code ? ` [${err.code}]` : ''}: ${err.message}`);
      if (err.taskId) console.error(`Task ID: ${err.taskId}`);
      if (err.hint) console.error(err.hint);
      if (err.docUrl) console.error(`Docs: ${err.docUrl}`);
    } else {
      console.error(err?.stack || err);
    }
    process.exit(1);
  });
}
