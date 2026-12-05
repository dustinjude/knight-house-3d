// 30-Second Spatial Replay Ring Buffer & World-Space Pin Debugger (KH-PIN-101+).
// Continuously captures player/camera pose & chaos deltas at 10 Hz (300 frames = 30s).
// Pausing lets the user tap any 3D surface to store exact (X, Y, Z) coordinates,
// camera pose, lighting preset, screenshot frame, comment, and 30s replay slice.

const STORAGE_KEY = 'knight_house_pins_v1';

export class SpatialPinDebugger {
  constructor({maxSeconds = 30, sampleHz = 10, onPinAdded} = {}) {
    this.maxSamples = maxSeconds * sampleHz;
    this.intervalMs = 1000 / sampleHz;
    this.lastSampleAt = 0;
    this.ring = [];
    this.paused = false;
    this.pinMode = false;
    this.pins = [];
    this.seq = 100;
    this.onPinAdded = onPinAdded || null;
    this._loadLocal();
  }

  _loadLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        this.pins = saved;
        for (const p of saved) {
          if (typeof p.seq === 'number' && p.seq > this.seq) this.seq = p.seq;
        }
      }
    } catch {
      this.pins = [];
    }
  }

  _saveLocal() {
    try {
      // Keep lightweight copy in localStorage (strip large dataURLs beyond newest 8 pins)
      const compact = this.pins.slice(0, 30).map((p, i) => ({
        ...p,
        screenshotDataUrl: i < 4 ? p.screenshotDataUrl : null,
        replayBuffer: p.replayBuffer?.slice(-60) || [],
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore quota errors on mobile Safari
    }
  }

  recordSample(nowMs, snapshot) {
    if (this.paused) return;
    if (nowMs - this.lastSampleAt < this.intervalMs) return;
    this.lastSampleAt = nowMs;
    this.ring.push({
      t: Math.round(nowMs),
      ...snapshot,
    });
    if (this.ring.length > this.maxSamples) {
      this.ring.shift();
    }
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
    if (!this.paused) this.pinMode = false;
  }

  setPinMode(flag) {
    this.pinMode = Boolean(flag);
    this.paused = this.pinMode;
  }

  async createPin({coords, camera, lightingPreset, surfaceName, comment, screenshotDataUrl, apiAvailable = false}) {
    const replayBuffer = this.ring.slice();
    const payload = {
      coords: {
        x: Number(coords.x.toFixed(3)),
        y: Number(coords.y.toFixed(3)),
        z: Number(coords.z.toFixed(3)),
      },
      camera,
      lightingPreset,
      surfaceName: surfaceName || 'world',
      comment: String(comment || 'Spatial pin'),
      replaySampleCount: replayBuffer.length,
      replayBuffer,
      screenshotDataUrl: screenshotDataUrl || null,
    };

    if (apiAvailable) {
      try {
        const res = await fetch('/api/pins', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.pin) {
            this.pins.unshift(data.pin);
            this.seq = Math.max(this.seq, data.pin.seq || this.seq);
            this._saveLocal();
            this.onPinAdded?.(data.pin);
            return data.pin;
          }
        }
      } catch {
        // Fall back to local persistence
      }
    }

    this.seq += 1;
    const pin = {
      id: `KH-PIN-${this.seq}`,
      seq: this.seq,
      ts: new Date().toISOString(),
      ...payload,
    };
    this.pins.unshift(pin);
    this._saveLocal();
    this.onPinAdded?.(pin);
    return pin;
  }

  exportPinJson(pinId) {
    const pin = this.pins.find(p => p.id === pinId);
    return pin ? JSON.stringify(pin, null, 2) : null;
  }
}
