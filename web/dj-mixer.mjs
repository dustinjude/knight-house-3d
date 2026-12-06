// Playable Living Room Neon DJ Deck Mini-Game for Knight House (iPhone 18 Pro Max touch turntable + beat-drop timing).
import {DJ_TRACKS} from './audio-engine.mjs';

export function createDjMixer({canvas, hypeEl, statusEl, bassSlider, trackBtns, fxBtns, audio, onSetComplete, onPulse}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let running = false;
  let rafId = null;
  let hype = 35;
  let combo = 0;
  let bestCombo = 0;
  let dropsHit = 0;
  let platterAngle = 0;
  let flashAlpha = 0;
  let flashColor = '#38e8ff';
  let callout = 'TAP DROP WHEN RING HITS GOLD!';
  let calloutTimer = 2.0;
  let manualPhase = null;

  function syncHud() {
    const tr = audio?.getTrack?.() || DJ_TRACKS.sunset;
    const bass = Number(bassSlider?.value ?? 60);
    if (hypeEl) {
      hypeEl.textContent = `Crowd ${Math.round(hype)}% · Combo ${combo}x · ${tr.bpm} BPM`;
    }
    if (statusEl) {
      if (bass >= 85) {
        statusEl.textContent = `⚠️ BASS ${bass}% — Floor shaking! Kelsey HOA alert rising!`;
        statusEl.style.color = '#ff5e92';
      } else if (hype >= 95) {
        statusEl.textContent = `🔥 LIVING ROOM LEGEND! Tap Finish Set to lock in +Party!`;
        statusEl.style.color = '#38e59c';
      } else {
        statusEl.textContent = `Spinning: ${tr.name} · Hit DROP on the gold beat ring!`;
        statusEl.style.color = '#f0c24b';
      }
    }
  }

  function triggerDrop(forcePerfect = false) {
    const phase = manualPhase ?? (audio?.getBeatPhase?.() ?? 0);
    // Sweet spot near beat boundary (phase < 0.22 or phase > 0.78)
    const dist = Math.min(phase, 1 - phase);
    const perfect = forcePerfect || dist < 0.24;
    if (perfect) {
      combo++;
      bestCombo = Math.max(bestCombo, combo);
      dropsHit++;
      const bassBonus = (Number(bassSlider?.value ?? 60) / 100) * 8;
      hype = Math.min(100, hype + 14 + Math.min(combo, 4) * 3 + bassBonus * 0.5);
      flashAlpha = 0.85;
      flashColor = combo >= 3 ? '#ff3d7f' : '#38e8ff';
      callout = combo >= 3 ? `INSANE DROP!! ${combo}x COMBO` : `PERFECT DROP! ${combo}x`;
      calloutTimer = 1.25;
      audio?.sfxBassDrop?.();
      audio?.sfxComboHit?.(combo);
      onPulse?.({perfect: true, combo, hype, bass: Number(bassSlider?.value ?? 60)});
    } else {
      combo = 0;
      hype = Math.max(15, hype - 6);
      flashAlpha = 0.45;
      flashColor = '#ff5e92';
      callout = 'OFF-BEAT! WATCH THE GOLD RING';
      calloutTimer = 0.9;
      audio?.sfxScratch?.();
    }
    syncHud();
  }

  function triggerFx(kind) {
    if (kind === 'airhorn') {
      audio?.sfxAirhorn?.();
      hype = Math.min(100, hype + 7);
      flashAlpha = 0.7;
      flashColor = '#f0c24b';
      callout = 'UCF AIRHORN!! 📣';
      calloutTimer = 1.1;
    } else if (kind === 'scratch') {
      audio?.sfxScratch?.();
      platterAngle -= 1.2;
      hype = Math.min(100, hype + 5);
      flashAlpha = 0.55;
      flashColor = '#38e8ff';
      callout = 'VINYL REWIND! 💿';
      calloutTimer = 1.0;
    } else if (kind === 'drop') {
      triggerDrop(false);
      return;
    } else if (kind === 'finish') {
      finishSet();
      return;
    }
    syncHud();
  }

  function finishSet() {
    const bass = Number(bassSlider?.value ?? 60);
    const result = {
      hype: Math.round(hype),
      bestCombo,
      dropsHit,
      bass,
      trackName: (audio?.getTrack?.() || DJ_TRACKS.sunset).name,
      kelseyTriggered: bass >= 85,
    };
    stop();
    onSetComplete?.(result);
  }

  function draw(dt = 0.016) {
    const tr = audio?.getTrack?.() || DJ_TRACKS.sunset;
    const phase = manualPhase ?? (audio?.getBeatPhase?.() ?? 0.15);
    const bass = Number(bassSlider?.value ?? 60) / 100;
    platterAngle += dt * (2.6 + bass * 1.4);
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.8);
    if (calloutTimer > 0) calloutTimer = Math.max(0, calloutTimer - dt);

    // Dark neon club surface
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a0f1d');
    bg.addColorStop(0.5, '#13172b');
    bg.addColorStop(1, '#090c17');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Beat-reactive neon flash wash
    if (flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = flashAlpha * 0.25;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Spectrum EQ Bars across top
    const barCount = 18;
    const barW = (W - 36) / barCount;
    for (let i = 0; i < barCount; i++) {
      const wave = Math.abs(Math.sin(platterAngle * 2.4 + i * 0.55 + phase * Math.PI * 2));
      const bh = 12 + wave * (34 + bass * 28) * (hype / 100 + 0.25);
      const bx = 18 + i * barW + 2;
      const by = 82 - bh;
      ctx.fillStyle = i % 2 === 0 ? '#38e8ff' : '#ff3d7f';
      ctx.fillRect(bx, by, barW - 4, bh);
    }

    // Dual Turntable Jog Wheels (Left = Track, Right = Beat Timing Target!)
    const drawPlatter = (cx, cy, r, accent, isTarget) => {
      // Outer glow
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Vinyl platter
      const pg = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
      pg.addColorStop(0, '#273147');
      pg.addColorStop(0.38, '#141a28');
      pg.addColorStop(1, '#0b0e16');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = pg;
      ctx.fill();

      // Spinning groove marker
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(platterAngle * (isTarget ? 1 : -0.85));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r - 8, 0);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Center cap
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();

      // Contracting Beat Ring on Target Deck!
      if (isTarget) {
        const targetR = r * 0.58;
        ctx.beginPath();
        ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
        ctx.strokeStyle = '#f0c24b';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const shrinkR = targetR + (1 - phase) * (r * 0.52);
        const inZone = Math.min(phase, 1 - phase) < 0.24;
        ctx.beginPath();
        ctx.arc(cx, cy, shrinkR, 0, Math.PI * 2);
        ctx.strokeStyle = inZone ? '#38e59c' : 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = inZone ? 5 : 2.5;
        ctx.stroke();
      }
    };

    drawPlatter(W * 0.28, 178, 66, '#38e8ff', false);
    drawPlatter(W * 0.72, 178, 66, '#ff3d7f', true);

    // Crowd Hype Meter Bar
    const barX = 20;
    const barY = 266;
    const barLen = W - 40;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(barX, barY, barLen, 14);
    const hg = ctx.createLinearGradient(barX, 0, barX + barLen, 0);
    hg.addColorStop(0, '#38e8ff');
    hg.addColorStop(0.6, '#f0c24b');
    hg.addColorStop(1, '#ff3d7f');
    ctx.fillStyle = hg;
    ctx.fillRect(barX, barY, barLen * (hype / 100), 14);

    ctx.font = '700 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#f2f5fb';
    ctx.textAlign = 'left';
    ctx.fillText(`LIVING ROOM HYPE: ${Math.round(hype)}%`, barX, barY - 6);
    ctx.textAlign = 'right';
    ctx.fillStyle = tr.color;
    ctx.fillText(`${tr.name.toUpperCase()}`, barX + barLen, barY - 6);

    // Big arcade callout
    if (calloutTimer > 0 && callout) {
      ctx.save();
      ctx.font = '800 17px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f0c24b';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillText(callout, W * 0.5, 28);
      ctx.restore();
    }
  }

  // Bind UI buttons
  if (trackBtns) {
    for (const btn of trackBtns) {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.track;
        audio?.enable?.();
        audio?.setTrack?.(tid);
        for (const b of trackBtns) b.classList.toggle('on', b.dataset.track === tid);
        callout = `TRACK: ${DJ_TRACKS[tid]?.name || tid}`;
        calloutTimer = 1.2;
        syncHud();
      });
    }
  }
  if (fxBtns) {
    for (const btn of fxBtns) {
      btn.addEventListener('click', () => {
        audio?.enable?.();
        triggerFx(btn.dataset.fx);
      });
    }
  }
  if (bassSlider) {
    bassSlider.addEventListener('input', () => {
      audio?.setBassLevel?.(bassSlider.value);
      syncHud();
    });
  }

  let lastT = 0;
  function loop(t) {
    if (!running) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    draw(dt);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    hype = 40;
    combo = 0;
    bestCombo = 0;
    dropsHit = 0;
    manualPhase = null;
    callout = 'TAP DROP WHEN RING HITS GOLD!';
    calloutTimer = 2.0;
    running = true;
    lastT = 0;
    syncHud();
    draw(0.016);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  return {
    start,
    stop,
    triggerDrop,
    triggerFx,
    finishSet,
    demoPerfectDropForQa() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      manualPhase = 0.05;
      audio?.setTrack?.('knightro');
      if (bassSlider) bassSlider.value = '88';
      audio?.setBassLevel?.(88);
      triggerDrop(true);
      triggerDrop(true);
      triggerDrop(true);
      draw(0.04);
      return {hype: Math.round(hype), combo, bestCombo};
    },
  };
}
