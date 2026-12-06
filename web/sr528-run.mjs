// Playable SR-528 Beachline Midnight-to-Sunrise Arcade Driving Mini-Game (OutRun-style pseudo-3D).
// Drive your real 14431 Stamford Cir driveway car (zero trucks!) 45 miles east to Cocoa Beach Pier!

export const DRIVEWAY_CARS = {
  fj: {
    id: 'fj',
    name: 'Voodoo Blue FJ Cruiser',
    color: '#1f6fd6',
    accent: '#f5f7fb',
    topMph: 112,
    handling: 1.05,
    note: 'Room for the whole crew · rock-solid grip',
  },
  m3: {
    id: 'm3',
    name: 'Silver E46 BMW M3',
    color: '#bfc8d6',
    accent: '#ff3d7f',
    topMph: 138,
    handling: 1.18,
    note: 'Fastest on SR-528 · watch for Orange County radar!',
  },
  golf: {
    id: 'golf',
    name: 'Black Mk5 VW Golf GTI',
    color: '#252a34',
    accent: '#e62e4d',
    topMph: 122,
    handling: 1.28,
    note: 'Razor-sharp lane weaving through traffic',
  },
  camry: {
    id: 'camry',
    name: "Champagne '90s Sedan",
    color: '#c9b48a',
    accent: '#f0c24b',
    topMph: 108,
    handling: 1.02,
    note: 'Indestructible UCF sleeper legend',
  },
};

export const ORLANDO_ROUTES = {
  wawa: {
    id: 'wawa',
    name: 'Alafaya → Wawa Supply Run',
    short: 'Alafaya Wawa (8m)',
    miles: 8.0,
    skyTop: '#0b1024',
    skyMid: '#231742',
    skyLow: '#ff3d7f',
    rewardTag: '+Party +Kelsey Ice Run',
  },
  ucf: {
    id: 'ucf',
    name: 'UCF Memory Mall Tailgate',
    short: 'UCF Tailgate (14m)',
    miles: 14.0,
    skyTop: '#1d4d8f',
    skyMid: '#4f8fd4',
    skyLow: '#f0c24b',
    rewardTag: '+Campus Rep +Hype',
  },
  cocoa: {
    id: 'cocoa',
    name: 'SR-528 → Cocoa Beach Pier',
    short: 'Cocoa Beach (45m)',
    miles: 45.0,
    skyTop: '#1c1842',
    skyMid: '#7c2f68',
    skyLow: '#ff8b4b',
    rewardTag: 'Sunrise Bonfire Legends',
  },
};

export function createSr528Game({canvas, hudEl, statusEl, carBtns, routeBtns, nitroBtn, audio, onComplete}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  let selectedRoute = ORLANDO_ROUTES.cocoa;
  let selectedCar = DRIVEWAY_CARS.m3;
  let running = false;
  let rafId = null;

  let playerX = 0;       // [-1.05, 1.05] across 3 lanes (-0.68, 0, +0.68)
  let targetX = 0;
  let speedMph = 55;
  let miles = 0;
  let nitro = 100;
  let nitroActive = false;
  let stars = 0;
  let radarHits = 0;
  let roadCurve = 0;
  let roadPhase = 0;
  let elapsed = 0;
  let policeFlash = 0;
  let bannerText = 'SR-528 EAST · COCOA BEACH PIER!';
  let bannerTimer = 2.0;

  let obstacles = []; // {laneX, z (0..1 where 1=horizon, 0=player), kind: 'car'|'police'|'star', color}
  let spawnTimer = 0.5;
  let finished = false;

  function goalMiles() {
    return selectedRoute?.miles || 45.0;
  }

  function setRoute(routeId) {
    if (ORLANDO_ROUTES[routeId]) {
      selectedRoute = ORLANDO_ROUTES[routeId];
      if (routeBtns) {
        for (const b of routeBtns) b.classList.toggle('on', b.dataset.route === routeId);
      }
      reset();
      draw();
    }
    return selectedRoute;
  }

  function reset() {
    playerX = 0;
    targetX = 0;
    speedMph = 62;
    miles = 0;
    nitro = 100;
    nitroActive = false;
    stars = 0;
    radarHits = 0;
    roadCurve = 0;
    roadPhase = 0;
    elapsed = 0;
    policeFlash = 0;
    finished = false;
    obstacles = [
      {laneX: -0.68, z: 0.72, kind: 'car', color: '#4c7be0'},
      {laneX: 0.0, z: 0.48, kind: 'star', color: '#f0c24b'},
      {laneX: 0.68, z: 0.88, kind: 'police', color: '#1b2333'},
    ];
    spawnTimer = 0.45;
    bannerText = `${selectedRoute.name.toUpperCase()} — LET'S ROLL!`;
    bannerTimer = 1.9;
    syncHud();
  }

  function syncHud() {
    if (hudEl) {
      hudEl.textContent = `${Math.round(speedMph)} MPH · ${miles.toFixed(1)}/${goalMiles()} mi · ★ ${stars}`;
    }
    if (statusEl) {
      if (finished) {
        statusEl.textContent = `🌅 ARRIVED: ${selectedRoute.name}! (${stars} stars · ${radarHits} radar pings)`;
        statusEl.style.color = '#38e59c';
      } else if (policeFlash > 0) {
        statusEl.textContent = '🚨 ORANGE COUNTY RADAR PING! Ease off or dodge!';
        statusEl.style.color = '#ff5e92';
      } else {
        statusEl.textContent = `Steer road · NITRO ${Math.round(nitro)}% · ${selectedRoute.short} · ${selectedCar.name}`;
        statusEl.style.color = '#f0c24b';
      }
    }
  }

  function spawnObject() {
    const lanes = [-0.68, 0, 0.68];
    const laneX = lanes[Math.floor(Math.random() * lanes.length)];
    const r = Math.random();
    if (r < 0.34) {
      obstacles.push({laneX, z: 1.0, kind: 'star', color: '#f0c24b'});
    } else if (r < 0.52) {
      obstacles.push({laneX, z: 1.0, kind: 'police', color: '#1b2333'});
    } else {
      const cols = ['#e04f5f', '#42a5f5', '#66bb6a', '#ab47bc', '#eceff1'];
      obstacles.push({laneX, z: 1.0, kind: 'car', color: cols[Math.floor(Math.random() * cols.length)]});
    }
  }

  function step(dt) {
    if (finished) return;
    elapsed += dt;
    if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
    if (policeFlash > 0) policeFlash = Math.max(0, policeFlash - dt);

    // Gentle Florida Beachline curves
    roadCurve = Math.sin(elapsed * 0.65) * 0.42 + Math.cos(elapsed * 0.28) * 0.22;

    // Acceleration + Nitro Boost
    const maxSpd = selectedCar.topMph * (nitroActive && nitro > 2 ? 1.24 : 1.0);
    if (nitroActive && nitro > 2) {
      nitro = Math.max(0, nitro - dt * 36);
      speedMph += (maxSpd - speedMph) * Math.min(1, dt * 4.5);
    } else {
      nitroActive = false;
      nitro = Math.min(100, nitro + dt * 11);
      speedMph += (selectedCar.topMph * 0.86 - speedMph) * Math.min(1, dt * 1.8);
    }

    // Smooth steering toward touch target
    playerX += (targetX - playerX) * Math.min(1, dt * 7.5 * selectedCar.handling);
    playerX = Math.max(-0.98, Math.min(0.98, playerX));

    // Scale distance rate so 8m, 14m, and 45m runs feel punchy and rewarding
    const speedFactor = speedMph / 100;
    const miRate = goalMiles() / 22.0;
    roadPhase += dt * speedFactor * 4.2;
    miles += dt * speedFactor * miRate;

    // Spawn traffic & UCF Nitro Stars
    spawnTimer -= dt * speedFactor;
    if (spawnTimer <= 0) {
      spawnObject();
      spawnTimer = 0.52 + Math.random() * 0.35;
    }

    // Update obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      const relSpd = o.kind === 'star' ? 0.68 : 0.44;
      o.z -= dt * speedFactor * relSpd;
      if (o.z <= 0.13 && o.z >= 0.02) {
        const dx = Math.abs(o.laneX - playerX);
        if (dx < 0.30) {
          if (o.kind === 'star') {
            stars++;
            nitro = Math.min(100, nitro + 28);
            bannerText = 'UCF NITRO STAR! +BOOST ★';
            bannerTimer = 0.9;
            audio?.sfxComboHit?.(stars);
            obstacles.splice(i, 1);
            continue;
          } else if (o.kind === 'police') {
            radarHits++;
            policeFlash = 1.6;
            speedMph = Math.max(55, speedMph * 0.68);
            bannerText = '🚨 SPEED TRAP! SLOW DOWN!';
            bannerTimer = 1.2;
            audio?.sfxPongMiss?.();
            obstacles.splice(i, 1);
            continue;
          } else {
            speedMph = Math.max(48, speedMph * 0.62);
            bannerText = 'CLOSE CALL! SWERVE!';
            bannerTimer = 0.9;
            audio?.sfxScratch?.();
            obstacles.splice(i, 1);
            continue;
          }
        }
      }
      if (o.z < -0.08) obstacles.splice(i, 1);
    }

    if (miles >= goalMiles()) {
      miles = goalMiles();
      finished = true;
      bannerText = `🏁 ${selectedRoute.name.toUpperCase()} COMPLETE!`;
      bannerTimer = 3.0;
      audio?.sfxEndingFanfare?.();
      syncHud();
      setTimeout(() => {
        stop();
        onComplete?.({
          routeId: selectedRoute.id,
          routeName: selectedRoute.name,
          carName: selectedCar.name,
          carId: selectedCar.id,
          stars,
          radarHits,
          timeSec: Number(elapsed.toFixed(1)),
          topMph: Math.round(selectedCar.topMph * 1.15),
        });
      }, 950);
      return;
    }
    syncHud();
  }

  function draw() {
    const progress = Math.min(1, miles / goalMiles());
    const horizonY = H * 0.38;

    // Dynamic sky gradient per East Orlando Route (Midnight Wawa / Golden UCF Tailgate / Atlantic Sunrise)
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, selectedRoute.id === 'cocoa' && progress < 0.45 ? '#080c1d' : selectedRoute.skyTop);
    sky.addColorStop(0.65, selectedRoute.id === 'cocoa' && progress < 0.45 ? '#182447' : selectedRoute.skyMid);
    sky.addColorStop(1, selectedRoute.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY);

    // Rising Atlantic Sun over Cocoa Beach Pier!
    const sunX = W * 0.5 + roadCurve * 34;
    const sunY = horizonY + 18 - progress * 46;
    const sunR = 26 + progress * 20;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 1.8);
    sunGrad.addColorStop(0, '#fff5cc');
    sunGrad.addColorStop(0.45, '#ffae42');
    sunGrad.addColorStop(1, 'rgba(255, 61, 127, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Florida ground / coastal marsh beside SR-528
    const gnd = ctx.createLinearGradient(0, horizonY, 0, H);
    gnd.addColorStop(0, '#0c1b29');
    gnd.addColorStop(1, '#08101c');
    ctx.fillStyle = gnd;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // OutRun Segmented Pseudo-3D Highway (36 horizontal strips)
    const strips = 38;
    const roadH = H - horizonY;
    for (let i = 0; i < strips; i++) {
      const t0 = i / strips;
      const t1 = (i + 1) / strips;
      const y0 = horizonY + t0 * t0 * roadH;
      const y1 = horizonY + t1 * t1 * roadH;
      const p0 = t0;
      const p1 = t1;
      const w0 = 18 + p0 * (W * 0.56);
      const w1 = 18 + p1 * (W * 0.56);
      const cx0 = W * 0.5 + roadCurve * (1 - p0) * (1 - p0) * 95 - playerX * p0 * 52;
      const cx1 = W * 0.5 + roadCurve * (1 - p1) * (1 - p1) * 95 - playerX * p1 * 52;

      const stripe = Math.floor((1 - t0) * 14 + roadPhase) % 2 === 0;
      // Neon synth shoulders
      ctx.fillStyle = stripe ? '#ff3d7f' : '#38e8ff';
      ctx.beginPath();
      ctx.moveTo(cx0 - w0 * 1.07, y0);
      ctx.lineTo(cx0 + w0 * 1.07, y0);
      ctx.lineTo(cx1 + w1 * 1.07, y1);
      ctx.lineTo(cx1 - w1 * 1.07, y1);
      ctx.closePath();
      ctx.fill();

      // Asphalt surface
      ctx.fillStyle = stripe ? '#1a2030' : '#151a27';
      ctx.beginPath();
      ctx.moveTo(cx0 - w0, y0);
      ctx.lineTo(cx0 + w0, y0);
      ctx.lineTo(cx1 + w1, y1);
      ctx.lineTo(cx1 - w1, y1);
      ctx.closePath();
      ctx.fill();

      // Dashed 3-lane gold markings
      if (stripe) {
        ctx.strokeStyle = 'rgba(240, 194, 75, 0.72)';
        ctx.lineWidth = Math.max(1, p1 * 3.5);
        for (const frac of [-0.33, 0.33]) {
          ctx.beginPath();
          ctx.moveTo(cx0 + w0 * frac, y0);
          ctx.lineTo(cx1 + w1 * frac, y1);
          ctx.stroke();
        }
      }

      // Roadside Florida Palm Silhouettes every 6 strips
      if (i % 6 === 2 && stripe) {
        for (const side of [-1, 1]) {
          const px = cx1 + side * (w1 * 1.28);
          const ph = 10 + p1 * 72;
          ctx.strokeStyle = '#091220';
          ctx.lineWidth = Math.max(1.5, p1 * 5);
          ctx.beginPath();
          ctx.moveTo(px, y1);
          ctx.lineTo(px + side * ph * 0.14, y1 - ph);
          ctx.stroke();
          // Palm fronds
          ctx.fillStyle = '#0e1d30';
          ctx.beginPath();
          ctx.arc(px + side * ph * 0.14, y1 - ph, Math.max(3, ph * 0.28), Math.PI, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Helper to project road (laneX, z in 0..1 where 1=horizon, 0=near)
    const projRoad = (laneX, z) => {
      const t = Math.max(0.02, 1 - z);
      const y = horizonY + t * t * roadH;
      const rw = 18 + t * (W * 0.56);
      const cx = W * 0.5 + roadCurve * (1 - t) * (1 - t) * 95 - playerX * t * 52;
      return {x: cx + laneX * rw * 0.85, y, scale: t};
    };

    // Draw traffic, police radar cars, and UCF Nitro Stars (far to near)
    const sorted = [...obstacles].sort((a, b) => b.z - a.z);
    for (const o of sorted) {
      if (o.z <= 0 || o.z > 1) continue;
      const pt = projRoad(o.laneX, o.z);
      const s = pt.scale;
      if (o.kind === 'star') {
        const r = Math.max(5, 18 * s);
        ctx.save();
        ctx.fillStyle = '#f0c24b';
        ctx.shadowColor = '#f0c24b';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - r, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0a0e17';
        ctx.font = `900 ${Math.max(8, Math.round(r * 1.1))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('★', pt.x, pt.y - r * 0.6);
        ctx.restore();
      } else {
        const cw = 64 * s;
        const ch = 34 * s;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(pt.x - cw * 0.55, pt.y - 3, cw * 1.1, 6 * s + 2);
        ctx.fillStyle = o.color;
        ctx.fillRect(pt.x - cw / 2, pt.y - ch, cw, ch);
        // Cabin roof
        ctx.fillStyle = '#101624';
        ctx.fillRect(pt.x - cw * 0.36, pt.y - ch * 1.38, cw * 0.72, ch * 0.45);
        // Tail lights
        ctx.fillStyle = '#ff2a4f';
        ctx.fillRect(pt.x - cw * 0.44, pt.y - ch * 0.45, cw * 0.2, ch * 0.22);
        ctx.fillRect(pt.x + cw * 0.24, pt.y - ch * 0.45, cw * 0.2, ch * 0.22);
        // Police red/blue lightbar
        if (o.kind === 'police') {
          const blink = Math.floor(elapsed * 12) % 2 === 0;
          ctx.fillStyle = blink ? '#ff2442' : '#2998ff';
          ctx.fillRect(pt.x - cw * 0.25, pt.y - ch * 1.54, cw * 0.24, ch * 0.16);
          ctx.fillStyle = blink ? '#2998ff' : '#ff2442';
          ctx.fillRect(pt.x + cw * 0.01, pt.y - ch * 1.54, cw * 0.24, ch * 0.16);
        }
      }
    }

    // Player Car (selected 14431 Driveway Car!)
    const px = W * 0.5 + playerX * 68;
    const py = H - 36;
    const cw = 96;
    const ch = 46;
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    ctx.ellipse(px, py + 4, cw * 0.62, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Nitro twin exhaust flames!
    if (nitroActive && nitro > 2) {
      ctx.fillStyle = '#38e8ff';
      ctx.beginPath();
      ctx.moveTo(px - 26, py);
      ctx.lineTo(px - 20, py + 24 + Math.random() * 10);
      ctx.lineTo(px - 14, py);
      ctx.moveTo(px + 14, py);
      ctx.lineTo(px + 20, py + 24 + Math.random() * 10);
      ctx.lineTo(px + 26, py);
      ctx.fill();
    }
    // Body + Roof + Glowing Tail Lights
    ctx.fillStyle = selectedCar.color;
    ctx.fillRect(px - cw / 2, py - ch, cw, ch);
    ctx.fillStyle = selectedCar.id === 'fj' ? '#f5f7fb' : '#121826';
    ctx.fillRect(px - cw * 0.37, py - ch * 1.44, cw * 0.74, ch * 0.48);
    ctx.fillStyle = '#182235';
    ctx.fillRect(px - cw * 0.31, py - ch * 1.36, cw * 0.62, ch * 0.32);
    // Accent stripe + red glowing tails
    ctx.fillStyle = selectedCar.accent;
    ctx.fillRect(px - cw * 0.48, py - ch * 0.56, cw * 0.96, 4);
    ctx.fillStyle = '#ff2a55';
    ctx.shadowColor = '#ff2a55';
    ctx.shadowBlur = 10;
    ctx.fillRect(px - cw * 0.44, py - ch * 0.42, 20, 10);
    ctx.fillRect(px + cw * 0.24, py - ch * 0.42, 20, 10);
    ctx.shadowBlur = 0;
    // Florida license plate
    ctx.fillStyle = '#f8f9fc';
    ctx.fillRect(px - 14, py - 18, 28, 11);
    ctx.fillStyle = '#f0a500';
    ctx.font = '800 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UCF-14', px, py - 10);

    // Police radar flash border
    if (policeFlash > 0) {
      ctx.strokeStyle = Math.floor(elapsed * 16) % 2 === 0 ? '#ff2442' : '#38e8ff';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
    }

    // Distance Progress Bar (Orlando -> Cocoa Beach Pier)
    const bx = 18;
    const by = 14;
    const bw = W - 36;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx, by, bw, 8);
    const pg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    pg.addColorStop(0, '#38e8ff');
    pg.addColorStop(1, '#f0c24b');
    ctx.fillStyle = pg;
    ctx.fillRect(bx, by, bw * progress, 8);

    // Banner callout
    if (bannerTimer > 0 && bannerText) {
      ctx.save();
      ctx.font = '800 17px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f0c24b';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 10;
      ctx.fillText(bannerText, W * 0.5, 48);
      ctx.restore();
    }
  }

  // Touch / Mouse steering anywhere on the road canvas
  const setSteerFromEvent = e => {
    const r = canvas.getBoundingClientRect();
    const src = e.touches?.[0] || e;
    const nx = ((src.clientX - r.left) / r.width) * 2 - 1;
    targetX = Math.max(-0.9, Math.min(0.9, nx * 1.15));
  };
  let pointerDown = false;
  canvas.addEventListener('pointerdown', e => { pointerDown = true; setSteerFromEvent(e); canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (pointerDown) setSteerFromEvent(e); });
  canvas.addEventListener('pointerup', () => { pointerDown = false; });

  if (carBtns) {
    for (const b of carBtns) {
      b.addEventListener('click', () => {
        const cid = b.dataset.car;
        if (DRIVEWAY_CARS[cid]) {
          selectedCar = DRIVEWAY_CARS[cid];
          for (const o of carBtns) o.classList.toggle('on', o.dataset.car === cid);
          bannerText = `SWITCHED TO ${selectedCar.name.toUpperCase()}!`;
          bannerTimer = 1.1;
          syncHud();
        }
      });
    }
  }
  if (routeBtns) {
    for (const rb of routeBtns) {
      rb.addEventListener('click', () => setRoute(rb.dataset.route));
    }
  }
  if (nitroBtn) {
    nitroBtn.addEventListener('pointerdown', () => { nitroActive = true; audio?.sfxBassDrop?.(); });
    nitroBtn.addEventListener('pointerup', () => { nitroActive = false; });
    nitroBtn.addEventListener('pointerleave', () => { nitroActive = false; });
  }

  let lastT = 0;
  function loop(t) {
    if (!running) return;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    step(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    reset();
    running = true;
    lastT = 0;
    draw();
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
    setRoute,
    demoSunsetCruiseForQa(routeId = 'ucf') {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      if (ORLANDO_ROUTES[routeId]) {
        selectedRoute = ORLANDO_ROUTES[routeId];
        if (routeBtns) {
          for (const b of routeBtns) b.classList.toggle('on', b.dataset.route === routeId);
        }
      }
      selectedCar = DRIVEWAY_CARS.m3;
      miles = Number((goalMiles() * 0.68).toFixed(1));
      speedMph = 128;
      nitro = 72;
      nitroActive = true;
      stars = 4;
      roadCurve = 0.28;
      obstacles = [
        {laneX: -0.68, z: 0.56, kind: 'police', color: '#1b2333'},
        {laneX: 0.0, z: 0.36, kind: 'star', color: '#f0c24b'},
        {laneX: 0.68, z: 0.74, kind: 'car', color: '#42a5f5'},
      ];
      bannerText = `${selectedRoute.short.toUpperCase()} · 128 MPH NITRO 🔥`;
      bannerTimer = 2.0;
      syncHud();
      draw();
      return {routeId: selectedRoute.id, routeName: selectedRoute.name, miles, speedMph, stars, car: selectedCar.name};
    },
  };
}
