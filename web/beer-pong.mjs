// Playable 3-Car Garage Beer Pong Touch Mini-Game for Knight House (iPhone 18 Pro Max swipe physics).
// Swipe UP anywhere on the table canvas to arc a ping-pong ball into the 6-cup red Solo pyramid!

export function createBeerPongGame({canvas, statusEl, scoreEl, audio, onComplete}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // 6-cup pyramid (normalized table space: x in [-1, 1], z in [0, 1] where 0=near, 1=far edge)
  const INITIAL_CUPS = [
    {id: 0, x: 0.0, z: 0.62, alive: true},
    {id: 1, x: -0.17, z: 0.72, alive: true},
    {id: 2, x: 0.17, z: 0.72, alive: true},
    {id: 3, x: -0.34, z: 0.82, alive: true},
    {id: 4, x: 0.0, z: 0.82, alive: true},
    {id: 5, x: 0.34, z: 0.82, alive: true},
  ];

  let cups = [];
  let ballsLeft = 8;
  let cupsSunk = 0;
  let streak = 0;
  let running = false;
  let rafId = null;

  let ball = null; // {x, y, z, vx, vy, vz, bounced}
  let particles = [];
  let dragStart = null;
  let dragNow = null;
  let feedbackText = '';
  let feedbackTimer = 0;

  function project(tx, ty, tz) {
    // Simple crisp perspective projection matching looking down the garage beer-pong table
    const persp = 1 / (1 + tz * 1.15);
    const sx = W * 0.5 + tx * (W * 0.44) * persp;
    const baseY = H * 0.86 - tz * (H * 0.56);
    const sy = baseY - ty * (H * 0.42) * persp;
    return {x: sx, y: sy, scale: persp};
  }

  function reset() {
    cups = INITIAL_CUPS.map(c => ({...c, alive: true}));
    ballsLeft = 8;
    cupsSunk = 0;
    streak = 0;
    ball = null;
    particles = [];
    dragStart = null;
    dragNow = null;
    feedbackText = 'SWIPE UP TO SHOOT!';
    feedbackTimer = 2.0;
    syncHud();
  }

  function syncHud() {
    if (scoreEl) scoreEl.textContent = `Cups ${cupsSunk}/6 · Balls ${ballsLeft} · Streak ${streak}`;
    if (statusEl) {
      if (cupsSunk >= 6) statusEl.textContent = 'TABLE CLEARED! Garage Champ!';
      else if (ballsLeft <= 0) statusEl.textContent = `Round Over · ${cupsSunk}/6 Cups Sunk`;
      else if (streak >= 2) statusEl.textContent = `HEATING UP! (${streak} in a row — Swipe UP)`;
      else statusEl.textContent = 'Swipe UP on table · Short swipe = bounce shot (2 cups!)';
    }
  }

  function spawnSplash(sx, sy, color = '#ff4f73') {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 140;
      particles.push({x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45, life: 0.65, color});
    }
  }

  function launchShot(dxPx, dyPx) {
    if (ball || ballsLeft <= 0 || cupsSunk >= 6) return;
    // Require upward swipe
    if (dyPx > -18) return;
    ballsLeft--;
    const power = Math.max(0.38, Math.min(1.22, -dyPx / 170));
    const aimX = Math.max(-0.62, Math.min(0.62, dxPx / 185));
    // Short flicks (<0.64) bounce once on table into the pyramid (2 cups!); stronger arcs swish directly into rows 1-3
    const isLowBounce = power < 0.64;
    ball = {
      x: 0,
      y: 0.16,
      z: 0.04,
      vx: aimX * 0.78,
      vy: isLowBounce ? 0.44 : 0.74 + power * 0.22,
      vz: isLowBounce ? 0.50 + power * 0.48 : 0.50 + power * 0.44,
      bounced: false,
      bounceCount: 0,
    };
    syncHud();
  }

  function finishCheck() {
    if (cupsSunk >= 6 || ballsLeft <= 0) {
      const won = cupsSunk >= 4;
      setTimeout(() => {
        if (onComplete) onComplete({cupsSunk, won, cleared: cupsSunk >= 6, streak});
      }, 900);
    }
  }

  function step(dt) {
    if (feedbackTimer > 0) feedbackTimer -= dt;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    if (ball) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.z += ball.vz * dt;
      ball.vy -= 2.45 * dt; // gravity

      // Check rim/cup sink when ball descends near cup rim height (y in 0.05..0.19)
      if (ball.vy < 0 && ball.y <= 0.19 && ball.y >= 0.02) {
        let hitCup = null;
        let bestD = 0.125;
        for (const c of cups) {
          if (!c.alive) continue;
          const d = Math.hypot(ball.x - c.x, (ball.z - c.z) * 1.15);
          if (d < bestD) { bestD = d; hitCup = c; }
        }
        if (hitCup) {
          hitCup.alive = false;
          cupsSunk++;
          streak++;
          const pt = project(hitCup.x, 0.14, hitCup.z);
          spawnSplash(pt.x, pt.y, '#ff3d7f');
          spawnSplash(pt.x, pt.y, '#f0c24b');
          audio?.sfxPongSink();

          // Bounce shot removes a bonus adjacent cup!
          if (ball.bounced && cupsSunk < 6) {
            const extra = cups.find(c => c.alive);
            if (extra) {
              extra.alive = false;
              cupsSunk++;
              const pt2 = project(extra.x, 0.14, extra.z);
              spawnSplash(pt2.x, pt2.y, '#38e8ff');
            }
            feedbackText = 'BOUNCE SHOT! 2 CUPS!';
          } else if (streak >= 3) {
            feedbackText = 'ON FIRE!! +1 BONUS BALL';
            ballsLeft++;
          } else {
            feedbackText = streak === 2 ? 'HEATING UP!' : 'SWISH! CUP SUNK!';
          }
          feedbackTimer = 1.4;
          ball = null;
          syncHud();
          finishCheck();
          return;
        }
      }

      // Table bounce
      if (ball.y <= 0.015 && ball.z >= 0 && ball.z <= 0.98 && Math.abs(ball.x) <= 0.92) {
        ball.y = 0.015;
        ball.vy = Math.abs(ball.vy) * 0.64;
        ball.vz *= 0.88;
        ball.bounced = true;
        ball.bounceCount++;
        audio?.sfxPongBounce();
        if (ball.bounceCount >= 3 || ball.vy < 0.14) {
          streak = 0;
          feedbackText = 'RIMMED OUT!';
          feedbackTimer = 0.9;
          audio?.sfxPongMiss();
          ball = null;
          syncHud();
          finishCheck();
        }
      } else if (ball.z > 1.18 || ball.y < -0.35 || Math.abs(ball.x) > 1.35) {
        streak = 0;
        feedbackText = 'MISSED LONG!';
        feedbackTimer = 0.9;
        audio?.sfxPongMiss();
        ball = null;
        syncHud();
        finishCheck();
      }
    }
  }

  function draw() {
    // Garage dusk backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d1322');
    bg.addColorStop(0.45, '#192236');
    bg.addColorStop(1, '#0b0f19');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Table surface polygon (perspective trapezoid)
    const tl = project(-0.88, 0, 0.96);
    const tr = project(0.88, 0, 0.96);
    const br = project(0.95, 0, -0.02);
    const bl = project(-0.95, 0, -0.02);

    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    const tGrad = ctx.createLinearGradient(0, tl.y, 0, bl.y);
    tGrad.addColorStop(0, '#1e2738');
    tGrad.addColorStop(1, '#121824');
    ctx.fillStyle = tGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 194, 75, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Gold UCF centerline + center emblem circle
    const cTop = project(0, 0, 0.96);
    const cBot = project(0, 0, 0.0);
    ctx.beginPath();
    ctx.moveTo(cTop.x, cTop.y);
    ctx.lineTo(cBot.x, cBot.y);
    ctx.strokeStyle = 'rgba(240, 194, 75, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const mid = project(0, 0, 0.45);
    ctx.beginPath();
    ctx.ellipse(mid.x, mid.y, 44 * mid.scale, 18 * mid.scale, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(240, 194, 75, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Cups (far row first for clean overlap)
    const sorted = [...cups].sort((a, b) => b.z - a.z);
    for (const c of sorted) {
      if (!c.alive) continue;
      const base = project(c.x, 0, c.z);
      const top = project(c.x, 0.145, c.z);
      const rTop = 26 * top.scale;
      const rBot = 17 * base.scale;

      // Contact shadow
      ctx.beginPath();
      ctx.ellipse(base.x, base.y + 3, rBot * 1.25, rBot * 0.48, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fill();

      // Red Solo cup body
      ctx.beginPath();
      ctx.moveTo(top.x - rTop, top.y);
      ctx.lineTo(top.x + rTop, top.y);
      ctx.lineTo(base.x + rBot, base.y);
      ctx.lineTo(base.x - rBot, base.y);
      ctx.closePath();
      const cg = ctx.createLinearGradient(top.x - rTop, top.y, top.x + rTop, top.y);
      cg.addColorStop(0, '#c81c3a');
      cg.addColorStop(0.35, '#ff3559');
      cg.addColorStop(1, '#8d1129');
      ctx.fillStyle = cg;
      ctx.fill();

      // White inner rim + golden liquid
      ctx.beginPath();
      ctx.ellipse(top.x, top.y, rTop, rTop * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f5f6fa';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(top.x, top.y + 1, rTop * 0.84, rTop * 0.27, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e7a935';
      ctx.fill();
    }

    // Drag aim arrow when swiping
    if (dragStart && dragNow && !ball) {
      const dx = dragNow.x - dragStart.x;
      const dy = dragNow.y - dragStart.y;
      if (dy < -12) {
        const origin = project(0, 0.12, 0.04);
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(origin.x + dx * 0.8, origin.y + dy * 0.8);
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.85)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    // Ready ball at bottom or flying ball
    const bDraw = ball || (ballsLeft > 0 && cupsSunk < 6 ? {x: 0, y: 0.12, z: 0.04} : null);
    if (bDraw) {
      const sh = project(bDraw.x, 0, bDraw.z);
      const bp = project(bDraw.x, bDraw.y, bDraw.z);
      const r = Math.max(6, 16 * bp.scale);

      ctx.beginPath();
      ctx.ellipse(sh.x, sh.y, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fill();

      const bgBall = ctx.createRadialGradient(bp.x - r * 0.3, bp.y - r * 0.3, r * 0.1, bp.x, bp.y, r);
      bgBall.addColorStop(0, '#ffffff');
      bgBall.addColorStop(0.7, '#f5ece0');
      bgBall.addColorStop(1, '#c5b8a4');
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, r, 0, Math.PI * 2);
      ctx.fillStyle = bgBall;
      ctx.fill();
    }

    // Splash particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / 0.65);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Big arcade banner text
    if (feedbackTimer > 0 && feedbackText) {
      ctx.save();
      ctx.font = '800 22px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f0c24b';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 10;
      ctx.fillText(feedbackText, W * 0.5, 48);
      ctx.restore();
    }
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches?.[0] || e.changedTouches?.[0] || e;
    return {
      x: ((src.clientX - rect.left) / rect.width) * W,
      y: ((src.clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('pointerdown', e => {
    dragStart = pointerPos(e);
    dragNow = dragStart;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragStart) return;
    dragNow = pointerPos(e);
  });
  canvas.addEventListener('pointerup', e => {
    if (!dragStart) return;
    const end = pointerPos(e);
    launchShot(end.x - dragStart.x, end.y - dragStart.y);
    dragStart = null;
    dragNow = null;
  });

  let lastT = 0;
  function loop(t) {
    if (!running) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    step(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      reset();
      running = true;
      lastT = 0;
      draw();
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    autoSinkDemoShot() {
      // Deterministic swish shot straight into front cup #0 (z=0.62)
      launchShot(0, -120);
    },
    stepForQa(totalSec = 0.85) {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      const steps = Math.max(1, Math.round(totalSec / 0.016));
      for (let i = 0; i < steps; i++) step(0.016);
      draw();
    },
  };
}
