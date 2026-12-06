// Knight House Procedural WebAudio Engine (Zero external audio assets, instant iPhone Safari unlock).
// Drives dynamic multi-track UCF house-party beats, live DJ Deck FX (airhorn/drop/scratch), and crisp gameplay SFX.

export const DJ_TRACKS = {
  sunset: {
    id: 'sunset',
    name: 'Orlando Sunset House',
    bpm: 120,
    bass: [55, 55, 65.4, 73.4, 55, 55, 82.4, 73.4],
    chords: [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [164.8, 196, 246.9]],
    wave: 'triangle',
    color: '#f0c24b',
  },
  knightro: {
    id: 'knightro',
    name: 'Knightro Bass Drop',
    bpm: 128,
    bass: [49, 49, 49, 58.3, 65.4, 65.4, 73.4, 58.3],
    chords: [[196, 233.1, 293.7], [174.6, 220, 261.6], [146.8, 174.6, 220], [164.8, 196, 246.9]],
    wave: 'sawtooth',
    color: '#ff3d7f',
  },
  alafaya: {
    id: 'alafaya',
    name: 'Alafaya Late-Night Trap',
    bpm: 136,
    bass: [41.2, 41.2, 49, 41.2, 55, 49, 41.2, 36.7],
    chords: [[164.8, 196, 246.9], [146.8, 174.6, 220], [130.8, 164.8, 196], [146.8, 174.6, 220]],
    wave: 'sawtooth',
    color: '#38e8ff',
  },
  cocoa: {
    id: 'cocoa',
    name: 'Cocoa Beach Chill',
    bpm: 108,
    bass: [65.4, 65.4, 73.4, 82.4, 55, 55, 65.4, 73.4],
    chords: [[261.6, 329.6, 392.0], [220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6]],
    wave: 'sine',
    color: '#38e59c',
  },
};

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let beatAnalyser = null;
  let beatBins = null;
  let micAnalyser = null;
  let micBins = null;
  let micStream = null;
  let micSyncEnabled = false;
  let micMode = 'off';
  let enabled = false;
  let musicTimer = null;
  let beatStep = 0;
  let lastBeatAt = performance.now();
  let currentEnergy = 42;
  let bassLevel = 55;
  let isRager = false;
  let currentTrack = DJ_TRACKS.sunset;

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.28;
    beatAnalyser = ctx.createAnalyser();
    beatAnalyser.fftSize = 256;
    beatBins = new Uint8Array(beatAnalyser.frequencyBinCount);
    master.connect(beatAnalyser);
    beatAnalyser.connect(ctx.destination);
    return ctx;
  }

  function playTone(freq, dur, type = 'sine', gainVal = 0.25, slideTo = null, delay = 0, force = false) {
    if (!enabled && !force) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playNoise(dur, gainVal = 0.14, hpFreq = 2200, delay = 0, force = false) {
    if (!enabled && !force) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufSize = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = hpFreq;
    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(now);
  }

  function tickBeat() {
    if (!enabled) return;
    const step = beatStep++ % 16;
    if (step % 4 === 0) lastBeatAt = performance.now();
    const energy = Math.max(0.28, Math.min(1.0, currentEnergy / 100));
    const bassMult = (0.55 + (bassLevel / 100) * 0.95) * (isRager ? 1.25 : 0.85);

    // Punchy Kick
    if (step % 4 === 0 || (currentTrack.id === 'alafaya' && step === 10)) {
      playTone(142, 0.19, 'sine', 0.34 * energy * bassMult, 36);
    }
    // Crisp hi-hat
    if (step % 2 === 1 && (isRager || energy > 0.38)) {
      playNoise(0.042, 0.06 * energy, 6800);
    }
    // Clap / snare on 4 & 12
    if ((step === 4 || step === 12) && (isRager || energy > 0.50 || currentTrack.id !== 'cocoa')) {
      playNoise(0.095, 0.115 * energy, 1750);
    }
    // Bassline pulse
    if (step % 2 === 0) {
      const f = currentTrack.bass[(step >> 1) % currentTrack.bass.length];
      playTone(f, 0.18, isRager ? 'sawtooth' : currentTrack.wave, 0.11 * energy * bassMult);
    }
    // Warm Florida chords on beat 0 & 8
    if (step === 0 || step === 8) {
      const chord = currentTrack.chords[Math.floor((beatStep / 16) % currentTrack.chords.length)];
      for (const n of chord) {
        playTone(n, 0.52, 'sine', 0.046);
      }
    }
  }

  function stepMs() {
    return Math.round((60 / (currentTrack.bpm || 120) / 4) * 1000);
  }

  function startLoop() {
    stopLoop();
    lastBeatAt = performance.now();
    musicTimer = setInterval(tickBeat, stepMs());
  }

  function stopLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function readBands(analyser, bins) {
    analyser.getByteFrequencyData(bins);
    let bass = 0, mid = 0, high = 0;
    for (let i = 0; i < 6; i++) bass += bins[i];
    for (let i = 6; i < 24; i++) mid += bins[i];
    for (let i = 24; i < 64; i++) high += bins[i];
    const nb = Math.min(1, bass / (6 * 210));
    const nm = Math.min(1, mid / (18 * 180));
    const nh = Math.min(1, high / (40 * 160));
    const ov = Math.min(1, nb * 0.5 + nm * 0.35 + nh * 0.15);
    return {bass: nb, mid: nm, high: nh, overall: ov, decibels: Math.round(42 + ov * 56)};
  }

  async function enableMicSync() {
    micSyncEnabled = true;
    const c = ensureCtx();
    try {
      if (c && navigator.mediaDevices?.getUserMedia) {
        micStream = await navigator.mediaDevices.getUserMedia({audio: true});
        const src = c.createMediaStreamSource(micStream);
        micAnalyser = c.createAnalyser();
        micAnalyser.fftSize = 256;
        micBins = new Uint8Array(micAnalyser.frequencyBinCount);
        src.connect(micAnalyser); // Never connect mic -> destination to avoid speaker feedback!
        micMode = 'mic';
        return {enabled: true, source: 'mic'};
      }
    } catch {
      // Fallback cleanly to Beat Sync reactive mode when mic permission unavailable
    }
    micMode = 'beat';
    return {enabled: true, source: 'beat'};
  }

  function disableMicSync() {
    micSyncEnabled = false;
    micMode = 'off';
    micAnalyser = null;
    micBins = null;
    if (micStream) {
      for (const tr of micStream.getTracks()) tr.stop();
      micStream = null;
    }
    return false;
  }

  function getReactiveLevels() {
    if (micSyncEnabled && micAnalyser && micBins) {
      return {...readBands(micAnalyser, micBins), source: 'mic'};
    }
    if (enabled && beatAnalyser && beatBins) {
      const b = readBands(beatAnalyser, beatBins);
      if (b.overall > 0.02) return {...b, source: 'beat'};
    }
    if (micSyncEnabled || enabled) {
      const phase = ((performance.now() - lastBeatAt) % ((60 / (currentTrack.bpm || 120)) * 1000)) / ((60 / (currentTrack.bpm || 120)) * 1000);
      const kick = Math.pow(Math.max(0, 1 - phase * 2.2), 2);
      const bass = 0.25 + kick * 0.72;
      const high = 0.18 + Math.abs(Math.sin(phase * Math.PI * 2)) * 0.45;
      const overall = Math.min(1, bass * 0.65 + high * 0.35);
      return {bass, mid: overall, high, overall, decibels: Math.round(48 + overall * 48), source: micSyncEnabled ? 'beat' : 'synth'};
    }
    return {bass: 0, mid: 0, high: 0, overall: 0, decibels: 38, source: 'off'};
  }

  return {
    isEnabled: () => enabled,
    isMicSyncEnabled: () => micSyncEnabled,
    getMicMode: () => micMode,
    enableMicSync,
    disableMicSync,
    getReactiveLevels,
    getTrack: () => currentTrack,
    getBassLevel: () => bassLevel,
    getBeatPhase() {
      const beatMs = (60 / (currentTrack.bpm || 120)) * 1000;
      return ((performance.now() - lastBeatAt) % beatMs) / beatMs;
    },
    setTrack(trackId) {
      if (DJ_TRACKS[trackId]) {
        currentTrack = DJ_TRACKS[trackId];
        if (enabled) startLoop();
      }
      return currentTrack;
    },
    setBassLevel(val) {
      bassLevel = Math.max(0, Math.min(100, Number(val) || 0));
    },
    enable() {
      if (!enabled) {
        enabled = true;
        ensureCtx();
        startLoop();
      }
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        ensureCtx();
        startLoop();
        playTone(587.3, 0.12, 'triangle', 0.16);
        playTone(880, 0.18, 'triangle', 0.16, null, 0.07);
      } else {
        stopLoop();
      }
      return enabled;
    },
    setVibe(partyEnergy, lightingPreset) {
      currentEnergy = Number(partyEnergy) || 42;
      isRager = lightingPreset === '11PM_Rager_Night';
    },
    sfxTextPing() {
      playTone(880, 0.09, 'sine', 0.18);
      playTone(1318.5, 0.16, 'sine', 0.18, null, 0.07);
    },
    sfxChoice() {
      playTone(523.25, 0.08, 'triangle', 0.15);
      playTone(659.25, 0.14, 'triangle', 0.15, null, 0.05);
    },
    sfxPongBounce() {
      playTone(1150, 0.04, 'sine', 0.22, 680);
    },
    sfxPongSink() {
      playNoise(0.14, 0.18, 900);
      playTone(440, 0.12, 'triangle', 0.22, 660, 0.02);
      playTone(659.25, 0.16, 'triangle', 0.22, 880, 0.10);
      playTone(880, 0.26, 'sine', 0.24, null, 0.18);
    },
    sfxPongMiss() {
      playTone(240, 0.16, 'sawtooth', 0.12, 140);
    },
    sfxBark() {
      playTone(320, 0.08, 'sawtooth', 0.18, 520);
      playTone(460, 0.11, 'sawtooth', 0.16, 260, 0.09);
    },
    sfxAirhorn() {
      [440, 554.37, 659.25].forEach(f => playTone(f, 0.42, 'sawtooth', 0.14, f * 1.03, 0, true));
      [440, 554.37, 659.25].forEach(f => playTone(f, 0.55, 'sawtooth', 0.14, f * 0.98, 0.14, true));
    },
    sfxBassDrop() {
      playTone(185, 0.48, 'sine', 0.42, 32, 0, true);
      playTone(92, 0.52, 'sawtooth', 0.22, 28, 0.02, true);
      playNoise(0.22, 0.2, 1200, 0, true);
    },
    sfxScratch() {
      playTone(720, 0.09, 'sawtooth', 0.16, 210, 0, true);
      playTone(240, 0.11, 'sawtooth', 0.16, 860, 0.09, true);
    },
    sfxComboHit(combo = 1) {
      const base = 440 + Math.min(combo, 6) * 75;
      playTone(base, 0.12, 'triangle', 0.2, base * 1.25, 0, true);
      playTone(base * 1.5, 0.16, 'sine', 0.18, null, 0.06, true);
    },
    sfxEndingFanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.28, 'triangle', 0.2, null, i * 0.1);
      });
    },
  };
}
