// Playable 3D Downtown Orlando Venue Stages for Knight House:
//   1. Chillers Rooftop (Church St / Orange Ave skyline terrace, glass railings, neon bar, VIP cabanas, club truss)
//   2. Wall St Plaza (open-air brick courtyard, arched facades, neon pub signs, criss-cross string lights, plaza DJ stage)
// Uses Three.js global `THREE` (r128) matching house-builder.mjs.

const THREE = window.THREE;

export const PLAYABLE_3D_VENUES = new Set(['chillers_rooftop', 'aero_rooftop', 'wall_st_plaza']);

export function normalize3dVenueId(venueId) {
  if (venueId === 'chillers_rooftop' || venueId === 'aero_rooftop') return 'chillers_rooftop';
  if (venueId === 'wall_st_plaza') return 'wall_st_plaza';
  return 'knight_house';
}

export const VENUE_CAMERA_PRESETS = {
  chillers_rooftop: {
    pos: [-8.2, 2.5, 7.6],
    look: [1.4, 1.45, -1.8],
    spawn: [0.0, 1.65, 5.4],
    bounds: { minX: -9.0, maxX: 9.0, minZ: -7.0, maxZ: 7.0 },
  },
  wall_st_plaza: {
    pos: [0.2, 2.6, 8.8],
    look: [0.0, 1.55, -2.6],
    spawn: [0.0, 1.65, 6.2],
    bounds: { minX: -9.8, maxX: 9.8, minZ: -7.2, maxZ: 7.4 },
  },
};

export const VENUE_STAGE_SLOTS = {
  chillers_rooftop: {
    lookAt: [0.6, 1.3, -1.4],
    slots: [
      [-1.4, 0.12, -1.6],
      [1.3, 0.12, -1.8],
      [-2.8, 0.12, 0.6],
      [2.6, 0.12, 0.4],
      [-0.2, 0.12, 1.8],
      [4.2, 0.12, -2.4],
      [-4.6, 0.12, -2.2],
      [0.4, 0.12, -4.4],
    ],
  },
  wall_st_plaza: {
    lookAt: [0.0, 1.3, -1.2],
    slots: [
      [-1.6, 0.08, -1.4],
      [1.5, 0.08, -1.3],
      [-3.4, 0.08, 0.8],
      [3.3, 0.08, 0.9],
      [-0.4, 0.08, 1.9],
      [2.4, 0.08, -3.5],
      [-2.5, 0.08, -3.6],
      [0.0, 0.08, -4.8],
    ],
  },
};

function makeSignTexture(text, bg, fg, glow = '#ff3d9a') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = glow;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = fg;
  ctx.font = '800 46px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2, c.width - 44);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeBuildingWindowTexture(seed = 1) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 256, 512);
  let s = (seed * 2654435761) >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const colors = ['#ffd88a', '#7feaff', '#ff9ad5', '#ffe8b6', '#8ec5ff'];
  for (let row = 0; row < 24; row++) {
    for (let col = 0; col < 8; col++) {
      if (rand() > 0.36) {
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        ctx.globalAlpha = 0.45 + rand() * 0.52;
        ctx.fillRect(14 + col * 29, 14 + row * 20, 18, 11);
      }
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeBrickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2c201c';
  ctx.fillRect(0, 0, 256, 256);
  const shades = ['#6a3529', '#5a2d24', '#763b2d', '#4d2720'];
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 16;
    for (let col = -1; col < 9; col++) {
      ctx.fillStyle = shades[(r * 7 + col * 3 + 16) % shades.length];
      ctx.fillRect(off + col * 32 + 2, r * 16 + 2, 28, 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function makeHotspotBeacon(colorHex, pos, action) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  const ringMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28).rotateX(-Math.PI / 2), ringMat);
  ring.position.y = 0.04;
  ring.name = action.label;
  ring.userData.khAction = action;
  g.add(ring);

  const orbMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 1.5, roughness: 0.2 });
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), orbMat);
  orb.position.y = 1.28;
  orb.name = action.label;
  orb.userData.khAction = action;
  g.add(orb);

  return { group: g, ring, orb, pos: new THREE.Vector3(pos[0], pos[1], pos[2]), action };
}

export function createDowntownVenues(scene) {
  const root = new THREE.Group();
  root.name = 'DowntownVenues3D';
  root.visible = false;
  scene.add(root);

  const pickables = [];
  const animatedLights = [];
  const hotspotsByVenue = { chillers_rooftop: [], wall_st_plaza: [] };
  const stages = {};

  function registerPickable(mesh, action) {
    mesh.name = action.label;
    mesh.userData.khAction = action;
    pickables.push(mesh);
    return mesh;
  }

  // =========================================================================
  // 1. CHILLERS ROOFTOP (Church St / Downtown Orlando Skyline Terrace)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.name = 'Venue_ChillersRooftop';
    g.visible = false;
    root.add(g);
    stages.chillers_rooftop = g;

    // Dark slate wet-look terrace deck
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x171c28, roughness: 0.28, metalness: 0.22 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(20, 0.24, 16), deckMat);
    deck.position.set(0, 0, 0);
    deck.receiveShadow = true;
    g.add(deck);

    // Subtle dancefloor center inlay
    const danceMat = new THREE.MeshStandardMaterial({ color: 0x1d2336, roughness: 0.18, metalness: 0.35 });
    const danceFloor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.04, 6.2), danceMat);
    danceFloor.position.set(0, 0.13, -0.6);
    danceFloor.receiveShadow = true;
    g.add(danceFloor);

    // Perimeter LED strips (cyan & magenta)
    const cyanLed = new THREE.MeshBasicMaterial({ color: 0x2de2e6 });
    const pinkLed = new THREE.MeshBasicMaterial({ color: 0xff3d9a });
    for (const [w, d, x, z, mat] of [
      [19.8, 0.1, 0, -7.85, pinkLed],
      [19.8, 0.1, 0, 7.85, cyanLed],
      [0.1, 15.8, -9.85, 0, cyanLed],
      [0.1, 15.8, 9.85, 0, pinkLed],
    ]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mat);
      strip.position.set(x, 0.15, z);
      g.add(strip);
    }

    // Translucent glass safety railings + chrome posts around deck edge
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x99d8ff, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.1 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });
    for (const [w, d, x, z] of [
      [19.8, 0.06, 0, -7.85],
      [19.8, 0.06, 0, 7.85],
      [0.06, 15.8, -9.85, 0],
      [0.06, 15.8, 9.85, 0],
    ]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w, 1.12, d), glassMat);
      pane.position.set(x, 0.68, z);
      g.add(pane);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d + 0.04), chromeMat);
      rail.position.set(x, 1.25, z);
      g.add(rail);
    }

    // Neon Rooftop Bar (East side)
    const barAction = { kind: 'world_action', reactionType: 'bought_round', label: '🍸 Chillers Bar · Buy a Round' };
    const barBody = registerPickable(
      new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.12, 6.2), new THREE.MeshStandardMaterial({ color: 0x1e2438, roughness: 0.35 })),
      barAction,
    );
    barBody.position.set(6.4, 0.68, -0.6);
    g.add(barBody);
    const barTop = registerPickable(
      new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 6.5), new THREE.MeshStandardMaterial({ color: 0x2de2e6, emissive: 0x0b5b63, emissiveIntensity: 0.7, roughness: 0.18 })),
      barAction,
    );
    barTop.position.set(6.4, 1.26, -0.6);
    g.add(barTop);

    // Rooftop Neon Sign above bar
    const signTex = makeSignTexture('CHILLERS ROOFTOP', '#0c1020', '#ffffff', '#ff3d9a');
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.25), new THREE.MeshBasicMaterial({ map: signTex }));
    signMesh.position.set(7.4, 3.2, -0.6);
    signMesh.rotation.y = -Math.PI / 2;
    g.add(signMesh);

    // Bar stools
    for (let i = 0; i < 5; i++) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.78, 12), chromeMat);
      stool.position.set(5.1, 0.51, -2.6 + i * 1.0);
      g.add(stool);
    }

    // VIP Cabana Lounge (West side)
    const cabanaMat = new THREE.MeshStandardMaterial({ color: 0x242a40, roughness: 0.65 });
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 5.0), cabanaMat);
    sofaBack.position.set(-7.2, 0.56, -0.8);
    g.add(sofaBack);
    const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.44, 5.0), cabanaMat);
    sofaSeat.position.set(-6.6, 0.34, -0.8);
    g.add(sofaSeat);
    const vipTable = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.2), new THREE.MeshStandardMaterial({ color: 0x161b29, emissive: 0x3b124d, emissiveIntensity: 0.5, roughness: 0.2 }));
    vipTable.position.set(-5.1, 0.32, -0.8);
    g.add(vipTable);

    // Rooftop DJ Booth & Overhead Truss (North end)
    const djAction = { kind: 'launch_minigame', game: 'dj_booth', label: '🎧 Chillers Decks · Take Over Aux' };
    const djDesk = registerPickable(
      new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.14, 1.0), new THREE.MeshStandardMaterial({ color: 0x141926, roughness: 0.32, metalness: 0.4 })),
      djAction,
    );
    djDesk.position.set(0, 0.68, -5.8);
    g.add(djDesk);
    const djLed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.65, 0.08), new THREE.MeshBasicMaterial({ color: 0xff3d9a }));
    djLed.position.set(0, 0.68, -5.28);
    g.add(djLed);
    for (const tx of [-2.8, 2.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.18), chromeMat);
      post.position.set(tx, 2.0, -6.1);
      g.add(post);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.18, 0.18), chromeMat);
    crossBar.position.set(0, 3.85, -6.1);
    g.add(crossBar);

    // Downtown Orlando Skyline Towers ringing the rooftop
    const towerSpecs = [
      [-18, -22, 7.5, 28, 7.5, 1],
      [-7, -26, 9.0, 36, 8.0, 2],
      [6, -25, 8.0, 32, 8.0, 3],
      [18, -20, 7.0, 26, 7.0, 4],
      [24, -4, 8.0, 30, 9.0, 5],
      [22, 14, 7.0, 22, 7.0, 6],
      [-23, -6, 8.5, 34, 8.5, 7],
      [-20, 15, 7.0, 24, 7.0, 8],
      [0, 26, 10.0, 26, 8.0, 9],
    ];
    for (const [x, z, w, h, d, seed] of towerSpecs) {
      const tMat = new THREE.MeshStandardMaterial({
        map: makeBuildingWindowTexture(seed),
        emissive: 0x1a2644,
        emissiveIntensity: 0.65,
        roughness: 0.4,
      });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tMat);
      tower.position.set(x, h / 2 - 14, z);
      g.add(tower);
    }

    // Club Lights
    const clubPink = new THREE.PointLight(0xff3d9a, 2.6, 26);
    clubPink.position.set(-3.2, 3.6, -4.6);
    g.add(clubPink);
    const clubCyan = new THREE.PointLight(0x2de2e6, 2.6, 26);
    clubCyan.position.set(3.4, 3.6, -4.2);
    g.add(clubCyan);
    const barWarm = new THREE.PointLight(0xffb347, 1.8, 18);
    barWarm.position.set(5.4, 2.9, -0.6);
    g.add(barWarm);
    animatedLights.push({ light: clubPink, baseHue: 0.92, speed: 0.18, baseIntensity: 2.6, venue: 'chillers_rooftop' });
    animatedLights.push({ light: clubCyan, baseHue: 0.51, speed: 0.14, baseIntensity: 2.6, venue: 'chillers_rooftop' });

    // Hotspots for Chillers Rooftop
    const hs1 = makeHotspotBeacon(0xff3d9a, [0, 0.12, -4.6], djAction);
    const hs2 = makeHotspotBeacon(0x2de2e6, [4.6, 0.12, -0.6], barAction);
    const hs3 = makeHotspotBeacon(0xffb347, [-5.4, 0.12, 4.8], {
      kind: 'heat_check', mode: 'dare', label: '🌆 Skyline Rail · High-Stakes Dare (Heat Check)',
    });
    for (const hs of [hs1, hs2, hs3]) {
      g.add(hs.group);
      pickables.push(hs.ring, hs.orb);
      hotspotsByVenue.chillers_rooftop.push(hs);
    }
  }

  // =========================================================================
  // 2. WALL ST PLAZA (Downtown Orlando Brick Courtyard & Bar Strip)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.name = 'Venue_WallStPlaza';
    g.visible = false;
    root.add(g);
    stages.wall_st_plaza = g;

    const brickTex = makeBrickTexture();
    const brickFloorMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.72, metalness: 0.08 });
    const plazaFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.18, 18), brickFloorMat);
    plazaFloor.position.set(0, 0, 0);
    plazaFloor.receiveShadow = true;
    g.add(plazaFloor);

    // Brick bar facades flanking West, East, and North
    const wallBrickTex = brickTex.clone();
    wallBrickTex.needsUpdate = true;
    wallBrickTex.repeat.set(4, 2);
    const facadeMat = new THREE.MeshStandardMaterial({ map: wallBrickTex, color: 0x8e4a3d, roughness: 0.9 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1d222e, roughness: 0.5, metalness: 0.3 });
    const warmWindowMat = new THREE.MeshBasicMaterial({ color: 0xffc978 });

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.2, 16.5), facadeMat);
      wall.position.set(side * 11.2, 3.1, -0.4);
      g.add(wall);
      for (const wz of [-4.6, -0.4, 3.8]) {
        const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.7), warmWindowMat);
        doorGlow.position.set(side * 10.35, 1.45, wz);
        doorGlow.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(doorGlow);
      }
    }

    // Iconic Wall St Plaza Entry Archway (North backdrop)
    const archBack = new THREE.Mesh(new THREE.BoxGeometry(22.4, 6.4, 1.4), facadeMat);
    archBack.position.set(0, 3.2, -8.8);
    g.add(archBack);
    const plazaSignTex = makeSignTexture('WALL ST PLAZA · ORLANDO', '#141016', '#ffe49e', '#ffb347');
    const plazaSign = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.65), new THREE.MeshBasicMaterial({ map: plazaSignTex }));
    plazaSign.position.set(0, 4.9, -8.05);
    g.add(plazaSign);

    const cantinaSign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTexture('CANTINA BAR', '#111820', '#7ef9ff', '#2de2e6') }));
    cantinaSign.position.set(-10.32, 3.6, -2.5);
    cantinaSign.rotation.y = Math.PI / 2;
    g.add(cantinaSign);

    const sideShowSign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTexture('SIDESHOW PATIO', '#1a1020', '#ff8cc4', '#ff3d9a') }));
    sideShowSign.position.set(10.32, 3.6, -2.5);
    sideShowSign.rotation.y = -Math.PI / 2;
    g.add(sideShowSign);

    // Criss-crossing overhead Edison string lights
    const bulbGeo = new THREE.SphereGeometry(0.08, 8, 6);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd782 });
    for (const sz of [-5.2, -1.6, 2.0, 5.4]) {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const bx = -9.6 + t * 19.2;
        const sag = Math.sin(t * Math.PI) * 0.65;
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(bx, 4.85 - sag, sz);
        g.add(bulb);
      }
    }

    // Courtyard DJ Stage (North center)
    const plazaDjAction = { kind: 'launch_minigame', game: 'dj_booth', label: '🎧 Wall St Courtyard DJ · Drop a Track' };
    const stageDeck = registerPickable(
      new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 2.4), trimMat),
      plazaDjAction,
    );
    stageDeck.position.set(0, 0.28, -6.5);
    g.add(stageDeck);
    const djBooth = registerPickable(
      new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 0.85), new THREE.MeshStandardMaterial({ color: 0x161c28, emissive: 0x1c3d5a, emissiveIntensity: 0.6, roughness: 0.3 })),
      plazaDjAction,
    );
    djBooth.position.set(0, 1.02, -6.4);
    g.add(djBooth);

    // High-top patio cocktail tables
    const barAction = { kind: 'world_action', reactionType: 'bought_round', label: '🍻 Courtyard Bar · Dollar Wells Round' };
    for (const [tx, tz] of [[-5.6, 1.6], [5.8, 1.4], [-5.2, -2.6], [5.4, -2.8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 10), trimMat);
      post.position.set(tx, 0.6, tz);
      g.add(post);
      const top = registerPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 16), trimMat), barAction);
      top.position.set(tx, 1.14, tz);
      g.add(top);
    }

    // Courtyard Lights
    const warmCourtyard = new THREE.PointLight(0xffc266, 2.4, 28);
    warmCourtyard.position.set(0, 4.6, 0.5);
    g.add(warmCourtyard);
    const plazaNeon = new THREE.PointLight(0xff3d9a, 2.2, 24);
    plazaNeon.position.set(0, 3.6, -5.6);
    g.add(plazaNeon);
    const alleyBlue = new THREE.PointLight(0x2de2e6, 1.9, 20);
    alleyBlue.position.set(-7.5, 3.2, -1.5);
    g.add(alleyBlue);
    animatedLights.push({ light: plazaNeon, baseHue: 0.94, speed: 0.16, baseIntensity: 2.2, venue: 'wall_st_plaza' });

    // Hotspots for Wall St Plaza
    const hs1 = makeHotspotBeacon(0x2de2e6, [0, 0.09, -4.8], plazaDjAction);
    const hs2 = makeHotspotBeacon(0xffb347, [6.8, 0.09, -0.6], barAction);
    const hs3 = makeHotspotBeacon(0xff3d9a, [-7.2, 0.09, 2.8], {
      kind: 'heat_check', mode: 'leak', label: '📱 Plaza Alley · Intercept Burner Receipt (Heat Check)',
    });
    for (const hs of [hs1, hs2, hs3]) {
      g.add(hs.group);
      pickables.push(hs.ring, hs.orb);
      hotspotsByVenue.wall_st_plaza.push(hs);
    }
  }

  let activeVenue = 'knight_house';

  function setActiveVenue(venueId) {
    const norm = normalize3dVenueId(venueId);
    activeVenue = norm;
    root.visible = norm !== 'knight_house';
    for (const [k, grp] of Object.entries(stages)) {
      grp.visible = k === norm;
    }
    return norm;
  }

  function update(elapsed) {
    if (activeVenue === 'knight_house') return;
    for (const item of animatedLights) {
      if (item.venue !== activeVenue) continue;
      item.light.color.setHSL((item.baseHue + Math.sin(elapsed * item.speed) * 0.08 + 1) % 1, 0.9, 0.56);
      item.light.intensity = item.baseIntensity * (0.85 + Math.sin(elapsed * 4.2) * 0.2);
    }
    for (const hs of hotspotsByVenue[activeVenue] || []) {
      hs.orb.rotation.y = elapsed * 2.2;
      hs.orb.position.y = 1.24 + Math.sin(elapsed * 3.0) * 0.1;
      const s = 1 + Math.sin(elapsed * 3.4) * 0.08;
      hs.ring.scale.set(s, s, 1);
    }
  }

  return {
    root,
    pickables,
    setActiveVenue,
    getActiveVenue: () => activeVenue,
    getHotspots: () => hotspotsByVenue[activeVenue] || [],
    update,
  };
}
