// Local Node.js + SQLite (node:sqlite) Consequence Director & Spatial Pin store for Knight House.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createInitialState, evaluateConsequence} from './director-core.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_DB = join(ROOT, 'data', 'knight_house.sqlite');
const CAST_PATH = join(ROOT, 'data', 'cast_seed.json');

export class KnightHouseStore {
  constructor(dbPath = DEFAULT_DB) {
    this.dbPath = dbPath;
    if (dbPath !== ':memory:') mkdirSync(dirname(dbPath), {recursive: true});
    this.castSeed = JSON.parse(readFileSync(CAST_PATH, 'utf8'));
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS world_state (
        key TEXT PRIMARY KEY,
        json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        ts TEXT NOT NULL,
        action_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        ripple_event TEXT,
        payload_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS spatial_pins (
        id TEXT PRIMARY KEY,
        seq INTEGER NOT NULL,
        ts TEXT NOT NULL,
        x REAL NOT NULL,
        y REAL NOT NULL,
        z REAL NOT NULL,
        lighting_preset TEXT NOT NULL,
        comment TEXT NOT NULL,
        payload_json TEXT NOT NULL
      );
    `);
    this.state = this._loadOrSeedState();
  }

  _loadOrSeedState() {
    const row = this.db.prepare('SELECT json FROM world_state WHERE key = ?').get('main');
    if (row?.json) return JSON.parse(row.json);
    const fresh = createInitialState(this.castSeed);
    this._saveState(fresh);
    return fresh;
  }

  _saveState(state) {
    const now = new Date().toISOString();
    this.db.prepare(
      'INSERT INTO world_state (key, json, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at',
    ).run('main', JSON.stringify(state), now);
  }

  getState() {
    return {
      castMeta: {
        totalCharacters: this.castSeed.characters.length,
        house: this.castSeed.house,
        groups: this.castSeed.groups,
      },
      state: this.state,
      pins: this.listPins(),
    };
  }

  applyEvent(packet) {
    const res = evaluateConsequence(this.state, packet);
    this._saveState(this.state);
    this.db.prepare(
      'INSERT INTO events (id, ts, action_type, target_id, ripple_event, payload_json) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(res.id, res.ts, res.actionType, res.targetId, res.rippleEvent || null, JSON.stringify(res));
    return res;
  }

  setLightingPreset(preset) {
    this.state.lightingPreset = preset;
    this._saveState(this.state);
    return this.state.lightingPreset;
  }

  savePin(pin) {
    const row = this.db.prepare('SELECT COALESCE(MAX(seq), 100) AS maxSeq FROM spatial_pins').get();
    const seq = (row?.maxSeq ?? 100) + 1;
    const id = pin.id || `KH-PIN-${seq}`;
    const ts = new Date().toISOString();
    const record = {
      id,
      seq,
      ts,
      coords: {x: Number(pin.coords?.x || 0), y: Number(pin.coords?.y || 0), z: Number(pin.coords?.z || 0)},
      camera: pin.camera || null,
      lightingPreset: pin.lightingPreset || this.state.lightingPreset,
      surfaceName: pin.surfaceName || 'world',
      comment: String(pin.comment || ''),
      replaySampleCount: Array.isArray(pin.replayBuffer) ? pin.replayBuffer.length : 0,
      replayBuffer: Array.isArray(pin.replayBuffer) ? pin.replayBuffer.slice(-300) : [],
      screenshotDataUrl: typeof pin.screenshotDataUrl === 'string' ? pin.screenshotDataUrl : null,
    };
    this.db.prepare(
      'INSERT INTO spatial_pins (id, seq, ts, x, y, z, lighting_preset, comment, payload_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).run(
      record.id,
      record.seq,
      record.ts,
      record.coords.x,
      record.coords.y,
      record.coords.z,
      record.lightingPreset,
      record.comment,
      JSON.stringify(record),
    );
    return record;
  }

  listPins() {
    const rows = this.db.prepare('SELECT id, seq, ts, x, y, z, lighting_preset, comment FROM spatial_pins ORDER BY seq DESC LIMIT 50').all();
    return rows.map(r => ({
      id: r.id,
      seq: r.seq,
      ts: r.ts,
      coords: {x: r.x, y: r.y, z: r.z},
      lightingPreset: r.lighting_preset,
      comment: r.comment,
    }));
  }

  getPin(id) {
    const row = this.db.prepare('SELECT payload_json FROM spatial_pins WHERE id = ?').get(id);
    return row ? JSON.parse(row.payload_json) : null;
  }

  reset() {
    this.state = createInitialState(this.castSeed);
    this._saveState(this.state);
    this.db.exec('DELETE FROM events');
    return this.state;
  }

  close() {
    this.db.close();
  }
}
