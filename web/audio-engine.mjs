// Knight House Procedural WebAudio Engine (Zero external audio assets, instant iPhone Safari unlock).
// Provides dynamic UCF house-party bass/chords driven by partyEnergy + crisp UI & Beer Pong SFX.

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let enabled = false;
  let musicTimer = null;
  let beatStep = 0;
  let currentEnergy = 42;
  let isRager = false;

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
    master.connect(ctx.destination);
    return ctx;
  }

  function playTone(freq, dur, type = 'sine', gainVal = 0.25, slideTo = null, delay = 0) {
    if (!enabled) return;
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

  function playNoise(dur, gainVal = 0.14, hpFreq = 2200, delay = 0) {
    if (!enabled) return;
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

  // Subtle ambient tropical-house / UCF party loop (adapts to partyEnergy & 11PM Rager preset)
  const BASS_SEQ = [55, 55, 65.4, 73.4, 55, 55, 82.4, 73.4]; // A1-C2-D2-E2
  const CHORD_NOTES = [
    [220, 261.6, 329.6],
    [196, 246.9, 293.7],
    [174.6, 220, 261.6],
    [164.8, 196, 246.9],
  ];

  function tickBeat() {
    if (!enabled) return;
    const step = beatStep++ % 16;
    const energy = Math.max(0.25, Math.min(1.0, currentEnergy / 100));
    const bassBoost = isRager ? 1.35 : 0.72;

    // Kick on 0, 4, 8, 12
    if (step % 4 === 0) {
      playTone(135, 0.18, 'sine', 0.34 * energy * bassBoost, 38);
    }
    // Crisp hi-hat on off-beats
    if (step % 2 === 1 && (isRager || energy > 0.4)) {
      playNoise(0.045, 0.06 * energy, 6500);
    }
    // Clap on 4 & 12 during high energy
    if ((step === 4 || step === 12) && (isRager || energy > 0.55)) {
      playNoise(0.09, 0.11 * energy, 1800);
    }
    // Bassline pulse
    if (step % 2 === 0) {
      const f = BASS_SEQ[(step >> 1) % BASS_SEQ.length];
      playTone(f, 0.19, isRager ? 'sawtooth' : 'triangle', 0.12 * energy * bassBoost);
    }
    // Warm Florida sunset Rhodes-like chord on beat 0 & 8
    if (step === 0 || step === 8) {
      const chord = CHORD_NOTES[Math.floor((beatStep / 16) % CHORD_NOTES.length)];
      for (const n of chord) {
        playTone(n, 0.55, 'sine', 0.045);
      }
    }
  }

  function startLoop() {
    if (musicTimer) return;
    musicTimer = setInterval(tickBeat, 125); // 120 BPM 16th notes
  }

  function stopLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    isEnabled: () => enabled,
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
    sfxEndingFanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.28, 'triangle', 0.2, null, i * 0.1);
      });
    },
  };
}
