#!/usr/bin/env node
// Knight House local server: serves the 3D WebGL client + SQLite Consequence Director + Spatial Pin API.
import http from 'node:http';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {KnightHouseStore} from './director.mjs';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const WEB_DIR = join(ROOT, 'web');
const PORT = Number(process.env.PORT || 8795);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const store = new KnightHouseStore();

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    const p = url.pathname;

    if (p === '/api/state' && req.method === 'GET') {
      return sendJson(res, 200, store.getState());
    }
    if (p === '/api/event' && req.method === 'POST') {
      const body = await readBody(req);
      const out = store.applyEvent(body);
      return sendJson(res, 200, {event: out, state: store.state});
    }
    if (p === '/api/lighting' && req.method === 'POST') {
      const body = await readBody(req);
      const preset = store.setLightingPreset(String(body.preset || 'Golden_Hour_PreGame'));
      return sendJson(res, 200, {lightingPreset: preset});
    }
    if (p === '/api/pins' && req.method === 'GET') {
      return sendJson(res, 200, {pins: store.listPins()});
    }
    if (p === '/api/pins' && req.method === 'POST') {
      const body = await readBody(req);
      const pin = store.savePin(body);
      return sendJson(res, 201, {pin});
    }
    if (p.startsWith('/api/pins/') && req.method === 'GET') {
      const id = decodeURIComponent(p.slice('/api/pins/'.length));
      const pin = store.getPin(id);
      if (!pin) return sendJson(res, 404, {error: `Pin ${id} not found`});
      return sendJson(res, 200, {pin});
    }
    if (p === '/api/reset' && req.method === 'POST') {
      return sendJson(res, 200, {state: store.reset()});
    }

    // Serve shared modules and cast seed
    if (p === '/data/cast_seed.json') {
      res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'});
      return res.end(readFileSync(join(ROOT, 'data', 'cast_seed.json')));
    }
    if (p === '/data/friday_night_scenes.json') {
      res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'});
      return res.end(readFileSync(join(ROOT, 'data', 'friday_night_scenes.json')));
    }
    if (p === '/shared/director-core.mjs') {
      res.writeHead(200, {'Content-Type': 'application/javascript; charset=utf-8'});
      return res.end(readFileSync(join(ROOT, 'server', 'director-core.mjs')));
    }

    // Static web assets
    const rel = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
    const filePath = resolve(WEB_DIR, rel);
    if (!filePath.startsWith(WEB_DIR) || !existsSync(filePath) || statSync(filePath).isDirectory()) {
      res.writeHead(404, {'Content-Type': 'text/plain'});
      return res.end('Not found');
    }
    const ext = extname(filePath).toLowerCase();
    res.writeHead(200, {'Content-Type': MIME[ext] || 'application/octet-stream'});
    res.end(readFileSync(filePath));
  } catch (err) {
    console.error(err);
    sendJson(res, 500, {error: err.message || 'Server error'});
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Knight House server running on http://127.0.0.1:${PORT}`);
});
