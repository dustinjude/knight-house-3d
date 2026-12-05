// Photorealistic 6-Bedroom Knight House Hero Cell Builder (Three.js r128).
// Builds Kelsey's 6-bedroom Florida stucco house, open living room & DJ corner,
// kitchen island + beer-pong table, 2-car garage & cul-de-sac driveway,
// animated turquoise GLSL pool caustics, 2700K Edison string lights, stone firepit + embers,
// swaying Florida palms, parked vehicles, and persistent party clutter.

export const LIGHTING_PRESETS = {
  Golden_Hour_PreGame: {
    label: 'Golden Hour Pre-Game',
    short: 'Golden Hour',
    skyTop: 0x1b376b,
    skyMid: 0xc95e42,
    skyHorizon: 0xffa857,
    fogColor: 0xb86748,
    fogDensity: 0.009,
    sunColor: 0xffe4c4,
    sunIntensity: 1.72,
    sunPos: [-22, 15, -20],
    hemiSky: 0xbad8ff,
    hemiGround: 0x352c26,
    hemiIntensity: 0.60,
    fillColor: 0xc2dcff,
    fillIntensity: 0.42,
    edisonIntensity: 0.52,
    poolGlow: 0.85,
    djIntensity: 0.45,
    fireIntensity: 1.15,
    asphaltRoughness: 0.74,
    exposure: 0.97,
    headlights: 0.25,
  },
  '11PM_Rager_Night': {
    label: '11 PM Rager Night',
    short: '11PM Rager',
    skyTop: 0x040710,
    skyMid: 0x091126,
    skyHorizon: 0x161d38,
    fogColor: 0x080e1d,
    fogDensity: 0.013,
    sunColor: 0x5c85d6,
    sunIntensity: 0.22,
    sunPos: [18, 28, -16],
    hemiSky: 0x1f3059,
    hemiGround: 0x0e0c14,
    hemiIntensity: 0.22,
    edisonIntensity: 0.95,
    poolGlow: 1.45,
    djIntensity: 1.45,
    fireIntensity: 1.85,
    asphaltRoughness: 0.62,
    exposure: 0.98,
    headlights: 1.4,
  },
  '230AM_Aftermath': {
    label: '2:30 AM Rain Aftermath',
    short: '2:30AM Rain',
    skyTop: 0x050a14,
    skyMid: 0x0e192c,
    skyHorizon: 0x1d2d45,
    fogColor: 0x0f1a2b,
    fogDensity: 0.017,
    sunColor: 0x7b9fd6,
    sunIntensity: 0.18,
    sunPos: [10, 22, 18],
    hemiSky: 0x2c4463,
    hemiGround: 0x0d121a,
    hemiIntensity: 0.28,
    edisonIntensity: 0.65,
    poolGlow: 1.05,
    djIntensity: 0.55,
    fireIntensity: 0.75,
    asphaltRoughness: 0.12, // Sudden Florida rain wet-asphalt sheen
    exposure: 0.96,
    headlights: 0.6,
  },
  Sunday_Noon_Recovery: {
    label: 'Sunday Noon Recovery',
    short: 'Sunday Noon',
    skyTop: 0x1968c7,
    skyMid: 0x5ba8eb,
    skyHorizon: 0xc9e4ff,
    fogColor: 0xaad0f2,
    fogDensity: 0.0055,
    sunColor: 0xfff3de,
    sunIntensity: 1.85,
    sunPos: [12, 34, 14],
    hemiSky: 0xcbe4ff,
    hemiGround: 0x5a5045,
    hemiIntensity: 0.72,
    edisonIntensity: 0.05,
    poolGlow: 0.25,
    djIntensity: 0.08,
    fireIntensity: 0.12,
    asphaltRoughness: 0.82,
    exposure: 0.94,
    headlights: 0.0,
  },
};

export const ROOM_WAYPOINTS = {
  pool: {label: 'Pool Deck', pos: [0, 1.65, -8.2], look: [0, 1.1, -12.8]},
  living: {label: 'Living / DJ', pos: [-1.2, 1.65, 1.6], look: [-3.5, 1.1, -2.5]},
  kitchen: {label: 'Kitchen / Pong', pos: [1.8, 1.65, 1.8], look: [4.2, 1.0, -1.8]},
  kelsey: {label: 'Bed 1 · Kelsey', pos: [-7.6, 1.65, -2.6], look: [-9.8, 0.9, -4.4]},
  dustin: {label: 'Bed 3 · Dustin', pos: [-2.4, 1.65, 4.6], look: [-3.2, 1.0, 6.8]},
  culdesac: {label: 'Cul-de-Sac', pos: [-1.5, 1.75, 16.5], look: [0, 2.2, 6.0]},
  drone: {label: 'Floorplan Cutaway', pos: [0, 21.5, 18.5], look: [0, 0.5, -2.0], cutaway: true},
};

function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

function makeSignTex(title, subtitle, bg = '#11141c', accent = '#d4af37') {
  return makeCanvasTex(512, 192, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = accent;
    ctx.font = 'bold 46px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 88);
    ctx.fillStyle = '#e5ebf5';
    ctx.font = '600 26px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(subtitle, w / 2, 142);
  }, 1, 1, true);
}

function createTextures() {
  const stucco = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e6d8c3';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const v = 212 + ((i * 37) % 28);
      ctx.fillStyle = `rgb(${v},${v - 12},${v - 26})`;
      ctx.fillRect((i * 73) % w, (i * 131) % h, 2, 2);
    }
  }, 5, 2);

  const wood = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7e5a3b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#745134' : '#896342';
      ctx.fillRect(0, y, w, 30);
      ctx.fillStyle = '#5a3d25';
      ctx.fillRect(0, y + 30, w, 2);
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = 'rgba(40,22,10,0.12)';
        ctx.fillRect((i * 41 + y * 3) % w, y + (i % 28), 38, 1);
      }
    }
  }, 8, 6);

  const pavers = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b9ad9b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      const off = (y / 64) % 2 ? 32 : 0;
      for (let x = -32; x < w; x += 64) {
        const shade = 178 + (((x + y) * 19) & 15);
        ctx.fillStyle = `rgb(${shade},${shade - 9},${shade - 20})`;
        ctx.fillRect(x + off + 2, y + 2, 60, 60);
      }
    }
  }, 8, 5);

  const lawn = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#335927';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const g = 75 + ((i * 29) % 42);
      ctx.fillStyle = `rgb(${Math.round(g * 0.56)},${g},${Math.round(g * 0.42)})`;
      ctx.fillRect((i * 89) % w, (i * 173) % h, 2, 3);
    }
  }, 16, 16);

  const asphalt = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2c313a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const v = 34 + ((i * 43) % 26);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
    }
  }, 10, 6);

  const roofTile = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8f472e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      for (let x = 0; x < w; x += 24) {
        ctx.fillStyle = (x / 24) % 2 ? '#9a4f34' : '#823f27';
        ctx.fillRect(x + 1, y + 1, 22, 29);
      }
    }
  }, 12, 8);

  return {stucco, wood, pavers, lawn, asphalt, roofTile};
}

function buildPalmTree(seed) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({color: 0x6e5c4b, roughness: 0.92});
  const frondMat = new THREE.MeshStandardMaterial({color: 0x2d642b, roughness: 0.72, side: THREE.DoubleSide});
  const segs = 7;
  const leanX = Math.sin(seed * 3.1) * 0.45;
  const leanZ = Math.cos(seed * 2.3) * 0.45;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < segs; i++) {
    const r0 = 0.24 - i * 0.018;
    const r1 = 0.22 - i * 0.018;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.92, 8), trunkMat);
    const nx = leanX * (i / segs);
    const nz = leanZ * (i / segs);
    m.position.set(cx + nx * 0.35, cy + 0.44, cz + nz * 0.35);
    m.rotation.z = -nx * 0.16;
    m.rotation.x = nz * 0.16;
    m.castShadow = true;
    g.add(m);
    cx += nx * 0.28;
    cy += 0.85;
    cz += nz * 0.28;
  }
  const crown = new THREE.Group();
  crown.position.set(cx, cy, cz);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + seed;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.7, 5), frondMat);
    frond.scale.set(1.0, 1.0, 0.16);
    frond.position.set(0, 0.2, 1.25);
    frond.rotation.x = Math.PI * 0.44 + (i % 3) * 0.08;
    frond.castShadow = true;
    pivot.add(frond);
    crown.add(pivot);
  }
  g.add(crown);
  g.userData.crown = crown;
  g.userData.seed = seed;
  return g;
}

function buildVehicle(color, isPickup = false) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({color, metalness: 0.45, roughness: 0.26});
  const glassMat = new THREE.MeshStandardMaterial({color: 0x162230, metalness: 0.7, roughness: 0.12});
  const tireMat = new THREE.MeshStandardMaterial({color: 0x1a1c20, roughness: 0.85});
  const rimMat = new THREE.MeshStandardMaterial({color: 0xcbd2dc, metalness: 0.85, roughness: 0.25});
  const headMat = new THREE.MeshStandardMaterial({color: 0xfff2cc, emissive: 0xfff0b8, emissiveIntensity: 0.6});
  const tailMat = new THREE.MeshStandardMaterial({color: 0xd92626, emissive: 0xff2222, emissiveIntensity: 0.5});

  const lift = isPickup ? 0.22 : 0;
  const len = isPickup ? 5.1 : 4.5;
  const w = isPickup ? 2.05 : 1.88;
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, isPickup ? 0.78 : 0.62, len), bodyMat);
  lower.position.y = 0.65 + lift;
  lower.castShadow = true;
  lower.receiveShadow = true;
  g.add(lower);

  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.18, isPickup ? 0.74 : 0.56, isPickup ? 1.9 : 2.15),
    bodyMat,
  );
  cab.position.set(0, 1.32 + lift, isPickup ? 0.5 : -0.1);
  cab.castShadow = true;
  g.add(cab);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.22, isPickup ? 0.58 : 0.44, isPickup ? 1.96 : 2.2),
    glassMat,
  );
  windshield.position.copy(cab.position);
  g.add(windshield);

  const wheelGeo = new THREE.CylinderGeometry(isPickup ? 0.44 : 0.34, isPickup ? 0.44 : 0.34, 0.28, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(isPickup ? 0.24 : 0.2, isPickup ? 0.24 : 0.2, 0.3, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1.45, 1.45]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(sx * (w * 0.5 - 0.06), isPickup ? 0.44 : 0.34, sz);
      wheel.castShadow = true;
      g.add(wheel);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.copy(wheel.position);
      g.add(rim);
    }
  }
  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat);
    hl.position.set(sx, 0.72 + lift, len / 2 + 0.02);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat);
    tl.position.set(sx, 0.72 + lift, -len / 2 - 0.02);
    g.add(tl);
  }
  g.userData.headMat = headMat;
  g.userData.tailMat = tailMat;
  return g;
}

export function buildKnightHouseScene(scene, renderer) {
  const tex = createTextures();
  const root = new THREE.Group();
  root.name = 'WP_EastOrlando_UCF_KnightHouse';
  scene.add(root);

  const pickables = [];
  const tag = (mesh, label) => {
    mesh.name = label;
    pickables.push(mesh);
    return mesh;
  };

  // --- Ground: St. Augustine lawn (sits slightly below pool basin so grass never clips through water) ---
  const lawnMesh = tag(
    new THREE.Mesh(
      new THREE.PlaneGeometry(86, 86),
      new THREE.MeshStandardMaterial({map: tex.lawn, roughness: 0.94, metalness: 0.0}),
    ),
    'Front & Side Lawn (St. Augustine)',
  );
  lawnMesh.rotation.x = -Math.PI / 2;
  lawnMesh.position.y = -0.06;
  lawnMesh.receiveShadow = true;
  root.add(lawnMesh);

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: tex.asphalt,
    roughness: 0.74,
    metalness: 0.08,
  });
  const culdesac = tag(new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 0.06, 36), asphaltMat), 'Cul-de-Sac Asphalt');
  culdesac.position.set(0, -0.02, 24.5);
  culdesac.receiveShadow = true;
  root.add(culdesac);

  const driveway = tag(
    new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 12.0), new THREE.MeshStandardMaterial({map: tex.pavers, color: 0xa89b88, roughness: 0.84})),
    'Two-Car Driveway',
  );
  driveway.position.set(4.5, 0.0, 13.0);
  driveway.receiveShadow = true;
  root.add(driveway);

  const walkway = tag(
    new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 7.6), new THREE.MeshStandardMaterial({map: tex.pavers, color: 0xa89b88, roughness: 0.84})),
    'Front Entry Walkway',
  );
  walkway.position.set(-1.0, 0.0, 11.2);
  walkway.receiveShadow = true;
  root.add(walkway);

  // --- House Interior Slab & Wood Flooring ---
  const houseFloor = tag(
    new THREE.Mesh(
      new THREE.BoxGeometry(22.4, 0.2, 15.2),
      new THREE.MeshStandardMaterial({map: tex.wood, roughness: 0.56, metalness: 0.05}),
    ),
    'Knight House Wood Floor',
  );
  houseFloor.position.set(0, 0.05, 1.0);
  houseFloor.receiveShadow = true;
  root.add(houseFloor);

  // --- Backyard Pool Deck (raised surround with recessed pool cutout & white travertine coping) ---
  const deckMat = new THREE.MeshStandardMaterial({map: tex.pavers, color: 0x9c8f7d, roughness: 0.78});
  const addDeck = (x, z, w, d, name) => {
    const m = tag(new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), deckMat), name);
    m.position.set(x, 0.03, z);
    m.receiveShadow = true;
    root.add(m);
  };
  addDeck(0, -7.8, 22.4, 2.8, 'Backyard Patio Deck (North)');
  addDeck(0, -16.8, 22.4, 4.0, 'Backyard Pool Deck (Firepit Side)');
  addDeck(-8.2, -12.0, 6.0, 6.0, 'Backyard Pool Deck (West)');
  addDeck(8.2, -12.0, 6.0, 6.0, 'Backyard Pool Deck (East)');

  // Crisp travertine coping rim framing the turquoise pool
  const copingMat = new THREE.MeshStandardMaterial({color: 0xd9cfc0, roughness: 0.62});
  for (const [x, z, w, d] of [
    [0, -9.12, 10.9, 0.36],
    [0, -14.88, 10.9, 0.36],
    [-5.28, -12.0, 0.36, 5.42],
    [5.28, -12.0, 0.36, 5.42],
  ]) {
    const cp = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), copingMat);
    cp.position.set(x, 0.16, z);
    cp.receiveShadow = true;
    root.add(cp);
  }

  // Deep turquoise pool liner + Animated GLSL Caustics Water sitting cleanly ABOVE lawn (y = 0.09)
  const poolBasinMat = new THREE.MeshStandardMaterial({color: 0x054f6b, roughness: 0.35});
  const poolBottom = tag(new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.06, 5.6), poolBasinMat), 'Backyard Pool Floor');
  poolBottom.position.set(0, -0.01, -12.0);
  root.add(poolBottom);

  const poolUniforms = {
    uTime: {value: 0},
    uDeep: {value: new THREE.Color(0x045675)},
    uBright: {value: new THREE.Color(0x28e4f5)},
    uGlow: {value: 1.0},
  };
  const poolWaterMat = new THREE.ShaderMaterial({
    uniforms: poolUniforms,
    transparent: false,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 2.1 + uTime * 2.1) * 0.025 + cos(p.y * 2.7 - uTime * 1.7) * 0.02;
        p.z += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uBright;
      uniform float uGlow;
      varying vec2 vUv;
      varying float vWave;
      float caustic(vec2 p, float t) {
        vec2 a = p * 7.5 + vec2(t * 0.45, -t * 0.32);
        vec2 b = p * 11.2 - vec2(t * 0.38, t * 0.51);
        float c1 = abs(sin(a.x + sin(a.y + t)) + cos(a.y + cos(a.x - t)));
        float c2 = abs(sin(b.x - cos(b.y)) + cos(b.y + sin(b.x + t * 0.7)));
        return pow(clamp(1.0 - min(c1, c2) * 0.62, 0.0, 1.0), 3.4);
      }
      void main() {
        float c = caustic(vUv, uTime) * 0.85 + caustic(vUv * 1.6 + 0.3, uTime * 1.2) * 0.45;
        // Soft edge shadow near pool walls for depth realism
        float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(0.0, 0.08, 1.0 - vUv.x)
                   * smoothstep(0.0, 0.12, vUv.y) * smoothstep(0.0, 0.12, 1.0 - vUv.y);
        vec3 col = mix(uDeep * 0.65, uDeep, edge);
        col = mix(col, uBright, clamp(c * 0.78 + 0.1 + vWave * 3.0, 0.0, 1.0));
        col += uBright * c * 0.25 * uGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const poolWater = tag(new THREE.Mesh(new THREE.PlaneGeometry(10.24, 5.44, 32, 20), poolWaterMat), 'Backyard Turquoise Pool');
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(0, 0.09, -12.0);
  root.add(poolWater);

  const poolLight = new THREE.PointLight(0x28ecff, 1.5, 16, 1.5);
  poolLight.position.set(0, 0.35, -12.0);
  root.add(poolLight);

  // --- Stone Firepit + Rising Ember Particles ---
  const fireGroup = new THREE.Group();
  fireGroup.position.set(7.4, 0.14, -15.4);
  const stoneMat = new THREE.MeshStandardMaterial({color: 0x6f6960, roughness: 0.92});
  const fireRing = tag(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.24, 10, 18), stoneMat), 'Backyard Stone Firepit');
  fireRing.rotation.x = Math.PI / 2;
  fireRing.position.y = 0.24;
  fireRing.castShadow = true;
  fireGroup.add(fireRing);
  const coalMat = new THREE.MeshStandardMaterial({color: 0x2a140d, emissive: 0xff4b12, emissiveIntensity: 1.6});
  const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.18, 14), coalMat);
  coals.position.y = 0.14;
  fireGroup.add(coals);
  const flameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 0.78, 8),
    new THREE.MeshBasicMaterial({color: 0xff8a2b, transparent: true, opacity: 0.88}),
  );
  flameMesh.position.y = 0.56;
  fireGroup.add(flameMesh);
  const fireLight = new THREE.PointLight(0xff7a2a, 1.8, 11, 1.6);
  fireLight.position.set(0, 1.0, 0);
  fireGroup.add(fireLight);

  // Rising ember particles
  const emberCount = 46;
  const emberPos = new Float32Array(emberCount * 3);
  const emberVel = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 0.9;
    emberPos[i * 3 + 1] = Math.random() * 2.8;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
    emberVel[i] = 0.55 + Math.random() * 0.85;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({color: 0xffaa3b, size: 0.11, transparent: true, opacity: 0.9});
  const embers = new THREE.Points(emberGeo, emberMat);
  fireGroup.add(embers);
  root.add(fireGroup);

  // --- 2700K Edison String Lights Over Pool Deck ---
  const edisonLights = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b3,
    emissive: 0xffaa44,
    emissiveIntensity: 2.4,
    roughness: 0.2,
  });
  const cableMat = new THREE.LineBasicMaterial({color: 0x1a1a1a});
  const postMat = new THREE.MeshStandardMaterial({color: 0x3a2e25, roughness: 0.85});
  const postCoords = [[-10.2, -16.8], [10.2, -16.8], [-10.2, -7.2], [10.2, -7.2]];
  for (const [px, pz] of postCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.6, 8), postMat);
    post.position.set(px, 1.8, pz);
    post.castShadow = true;
    root.add(post);
  }
  const strands = [
    [[-10.2, 3.45, -7.2], [10.2, 3.45, -7.2]],
    [[-10.2, 3.45, -16.8], [10.2, 3.45, -16.8]],
    [[-10.2, 3.45, -7.2], [10.2, 3.45, -16.8]],
    [[10.2, 3.45, -7.2], [-10.2, 3.45, -16.8]],
  ];
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (const [a, b] of strands) {
    const pts = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sag = Math.sin(t * Math.PI) * 0.58;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t - sag;
      const z = a[2] + (b[2] - a[2]) * t;
      pts.push(new THREE.Vector3(x, y, z));
      if (i > 0 && i < steps && i % 2 === 0) {
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(x, y - 0.09, z);
        root.add(bulb);
      }
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cableMat));
  }
  for (const [lx, lz] of [[-5.5, -11.5], [5.5, -11.5], [0, -7.8]]) {
    const pl = new THREE.PointLight(0xffb45c, 1.2, 14, 1.6);
    pl.position.set(lx, 3.05, lz);
    root.add(pl);
    edisonLights.push(pl);
  }

  // --- Florida Stucco Architecture: 6 Enterable Bedrooms + Living + Kitchen + Garage ---
  const stuccoMat = new THREE.MeshStandardMaterial({map: tex.stucco, roughness: 0.86});
  const innerWallMat = new THREE.MeshStandardMaterial({color: 0xeae4d8, roughness: 0.88});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.5});
  const glassSliderMat = new THREE.MeshStandardMaterial({
    color: 0x99d6f2,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.2,
  });

  const H = 3.1;
  const addWall = (x, z, w, d, name, mat = stuccoMat, h = H) => {
    const m = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), name);
    m.position.set(x, h / 2 + 0.14, z);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // Exterior walls with open front door & wide open sliding patio doors to pool deck
  addWall(-11.1, 1.0, 0.24, 15.2, 'West Stucco Exterior Wall');
  addWall(11.1, 1.0, 0.24, 15.2, 'East Stucco Exterior Wall');
  // North/Pool-facing wall with 6m sliding glass opening into pool deck
  addWall(-7.6, -6.5, 7.2, 0.24, 'North Stucco Wall (West)');
  addWall(7.6, -6.5, 7.2, 0.24, 'North Stucco Wall (East)');
  const sliderL = new THREE.Mesh(new THREE.BoxGeometry(1.4, H - 0.3, 0.06), glassSliderMat);
  sliderL.position.set(-3.2, H / 2, -6.5);
  root.add(sliderL);
  const sliderR = new THREE.Mesh(new THREE.BoxGeometry(1.4, H - 0.3, 0.06), glassSliderMat);
  sliderR.position.set(3.2, H / 2, -6.5);
  root.add(sliderR);
  // South/Street-facing wall with front entry opening & 2-car garage door
  addWall(-6.8, 8.5, 8.8, 0.24, 'South Stucco Wall (West)');
  addWall(5.6, 8.5, 11.2, 0.24, 'South Stucco Wall (Garage Facade)');
  const garageDoor = tag(
    new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.35, 0.16), new THREE.MeshStandardMaterial({color: 0xd8d2c7, roughness: 0.65})),
    'Two-Car Garage Door',
  );
  garageDoor.position.set(5.2, 1.32, 8.64);
  root.add(garageDoor);

  // Interior partition walls carving the 6 enterable bedrooms with clean 1.3m doorways
  // West Wing: Bed 1 Kelsey (z -6.4..-1.0), Bed 2 Taran (z -1.0..4.8)
  addWall(-6.2, -4.4, 0.16, 4.0, 'Bed 1 Kelsey Partition', innerWallMat);
  addWall(-6.2, 3.0, 0.16, 3.8, 'Bed 2 Taran Partition', innerWallMat);
  addWall(-8.6, -1.0, 4.8, 0.16, 'Bed 1/2 Divider', innerWallMat);

  // South/Front-Interior Wing: Bed 3 Dustin (x -6.0..-0.8, z 4.2..8.4), Bed 4 Roddy (x 0.8..6.2, z 4.2..8.4)
  addWall(-3.9, 4.2, 3.4, 0.16, 'Bed 3 Dustin Front Wall', innerWallMat);
  addWall(3.9, 4.2, 3.4, 0.16, 'Bed 4 Roddy Front Wall', innerWallMat);
  addWall(0.0, 6.4, 0.16, 4.2, 'Bed 3/4 Divider', innerWallMat);

  // East Wing: Bed 5 Trevor (z -1.0..4.2), Bed 6 Jason (z -6.4..-1.0)
  addWall(6.4, -4.4, 0.16, 4.0, 'Bed 6 Jason Partition', innerWallMat);
  addWall(6.4, 2.2, 0.16, 3.6, 'Bed 5 Trevor Partition', innerWallMat);
  addWall(8.8, -1.0, 4.8, 0.16, 'Bed 5/6 Divider', innerWallMat);

  // --- Furnish all 6 Bedrooms with distinct accents & door nameplates ---
  const bedrooms = [
    {num: 1, owner: 'Kelsey (Owner)', x: -8.8, z: -4.2, accent: 0xf4b942, plate: [-6.08, -2.0, Math.PI / 2]},
    {num: 2, owner: 'Taran', x: -8.8, z: 2.0, accent: 0x38d9ff, plate: [-6.08, 0.6, Math.PI / 2]},
    {num: 3, owner: 'Dustin (You)', x: -3.2, z: 6.4, accent: 0xd4af37, plate: [-2.6, 4.08, Math.PI]},
    {num: 4, owner: 'Roddy', x: 3.4, z: 6.4, accent: 0xb04cff, plate: [2.6, 4.08, Math.PI]},
    {num: 5, owner: 'Trevor', x: 8.8, z: 1.8, accent: 0xff4f6d, plate: [6.28, 0.0, -Math.PI / 2]},
    {num: 6, owner: 'Jason', x: 8.8, z: -4.0, accent: 0x2ee699, plate: [6.28, -2.0, -Math.PI / 2]},
  ];
  for (const b of bedrooms) {
    const bedFrame = tag(
      new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 1.55), new THREE.MeshStandardMaterial({color: 0x3e3229, roughness: 0.78})),
      `Bedroom ${b.num} Bed (${b.owner})`,
    );
    bedFrame.position.set(b.x, 0.35, b.z);
    bedFrame.castShadow = true;
    root.add(bedFrame);

    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.2, 1.48),
      new THREE.MeshStandardMaterial({color: b.accent, roughness: 0.82}),
    );
    duvet.position.set(b.x, 0.62, b.z);
    root.add(duvet);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 1.2), trimMat);
    pillow.position.set(b.x - 0.65, 0.75, b.z);
    root.add(pillow);

    // Desk + subtle LED strip accent
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.76, 0.6), new THREE.MeshStandardMaterial({color: 0x262932, roughness: 0.6}));
    desk.position.set(b.x + 0.3, 0.52, b.z + (b.z > 0 ? 1.4 : -1.4));
    root.add(desk);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.05, 0.05),
      new THREE.MeshBasicMaterial({color: b.accent}),
    );
    led.position.set(b.x + 0.3, 1.35, b.z + (b.z > 0 ? 1.68 : -1.68));
    root.add(led);

    // Bedroom Door Nameplate
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.34),
      new THREE.MeshBasicMaterial({map: makeSignTex(`BED ${b.num}`, b.owner, '#111520', '#' + b.accent.toString(16).padStart(6, '0'))}),
    );
    sign.position.set(b.plate[0], 2.05, b.plate[1]);
    sign.rotation.y = b.plate[2];
    root.add(sign);
  }

  // --- Living Room Sectional, Rug, TV & Aux/DJ Corner ---
  const rug = tag(
    new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 3.2), new THREE.MeshStandardMaterial({color: 0x3b4252, roughness: 0.96})),
    'Living Room Rug (Grizzly Spot)',
  );
  rug.position.set(-2.2, 0.16, -1.6);
  rug.receiveShadow = true;
  root.add(rug);

  const couchMat = new THREE.MeshStandardMaterial({color: 0x2a2f3a, roughness: 0.88});
  const couchA = tag(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 0.95), couchMat), 'Living Room Sectional');
  couchA.position.set(-2.2, 0.53, 0.2);
  couchA.castShadow = true;
  root.add(couchA);
  const couchB = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 2.3), couchMat);
  couchB.position.set(-0.95, 0.53, -1.35);
  couchB.castShadow = true;
  root.add(couchB);

  // DJ / Aux Corner
  const djTable = tag(
    new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.94, 0.7), new THREE.MeshStandardMaterial({color: 0x151820, roughness: 0.45})),
    'Aux / DJ Corner (Crank Bass)',
  );
  djTable.position.set(-4.6, 0.61, -3.4);
  djTable.castShadow = true;
  root.add(djTable);
  const djDeck = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.08, 0.45),
    new THREE.MeshStandardMaterial({color: 0x1f2533, emissive: 0x00e5ff, emissiveIntensity: 0.85}),
  );
  djDeck.position.set(-4.6, 1.12, -3.4);
  root.add(djDeck);
  for (const sx of [-5.65, -3.55]) {
    const sub = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.05, 0.52), new THREE.MeshStandardMaterial({color: 0x101218, roughness: 0.6}));
    sub.position.set(sx, 0.66, -3.4);
    sub.castShadow = true;
    root.add(sub);
  }
  const djLight = new THREE.PointLight(0xff2ec4, 0.8, 12, 1.5);
  djLight.position.set(-4.6, 2.3, -3.2);
  root.add(djLight);

  // --- Kitchen Island & Beer-Pong Table ---
  const island = tag(
    new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.96, 1.05), new THREE.MeshStandardMaterial({color: 0xf0ece4, roughness: 0.22})),
    'Kitchen Island',
  );
  island.position.set(3.2, 0.62, 1.2);
  island.castShadow = true;
  root.add(island);

  const pongTable = tag(
    new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 0.92), new THREE.MeshStandardMaterial({color: 0x181c24, roughness: 0.35})),
    'Beer-Pong Table',
  );
  pongTable.position.set(3.2, 0.88, -2.4);
  pongTable.castShadow = true;
  root.add(pongTable);
  const legGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.78, 8);
  const legMat = new THREE.MeshStandardMaterial({color: 0x9aa4b2, metalness: 0.7, roughness: 0.3});
  for (const lx of [2.15, 4.25]) {
    for (const lz of [-2.78, -2.02]) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.5, lz);
      root.add(leg);
    }
  }
  // Red Solo cup triangles on both ends of pong table
  const cupGeo = new THREE.CylinderGeometry(0.055, 0.038, 0.13, 10);
  const cupMat = new THREE.MeshStandardMaterial({color: 0xe62929, roughness: 0.32});
  for (const endX of [2.25, 4.15]) {
    const dir = endX < 3.2 ? 1 : -1;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col <= row; col++) {
        const cup = new THREE.Mesh(cupGeo, cupMat);
        cup.position.set(endX + dir * row * 0.13, 0.985, -2.4 + (col - row / 2) * 0.14);
        root.add(cup);
      }
    }
  }

  // Knight House UCF Gold & Black Wall Banner
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.05),
    new THREE.MeshBasicMaterial({map: makeSignTex('KNIGHT HOUSE', 'EAST ORLANDO · EST. UCF', '#0e1016', '#e0b741')}),
  );
  banner.position.set(0.2, 2.25, -6.36);
  root.add(banner);

  // --- Backyard Patio Loungers & Cedar Privacy Fence ---
  const loungerMat = new THREE.MeshStandardMaterial({color: 0xdfd8cc, roughness: 0.75});
  for (const lx of [-7.8, -6.4, 6.4, 7.8]) {
    const ch = tag(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.32, 1.9), loungerMat), 'Poolside Lounger');
    ch.position.set(lx, 0.28, -11.6);
    ch.castShadow = true;
    root.add(ch);
  }

  const fenceMat = new THREE.MeshStandardMaterial({color: 0x7b5d42, roughness: 0.9});
  addWall(-11.4, -12.6, 0.16, 12.6, 'West Privacy Fence', fenceMat, 2.0);
  addWall(11.4, -12.6, 0.16, 12.6, 'East Privacy Fence', fenceMat, 2.0);
  addWall(0, -18.8, 23.0, 0.16, 'Back Privacy Fence', fenceMat, 2.0);

  // --- Removable Spanish Barrel-Tile Roof (1-tap Cutaway toggle!) ---
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Spanish Barrel-Tile Roof';
  const roofSlab = tag(
    new THREE.Mesh(new THREE.ConeGeometry(16.6, 3.6, 4), new THREE.MeshStandardMaterial({map: tex.roofTile, roughness: 0.78})),
    'Spanish Barrel-Tile Roof',
  );
  roofSlab.rotation.y = Math.PI / 4;
  roofSlab.scale.set(1.06, 1.0, 0.76);
  roofSlab.position.set(0, H + 1.9, 1.0);
  roofSlab.castShadow = true;
  roofGroup.add(roofSlab);
  root.add(roofGroup);

  // --- Swaying Florida Palm Trees ---
  const palms = [];
  for (const [idx, px, pz] of [
    [1, -13.2, -16.2],
    [2, 13.0, -16.0],
    [3, -13.5, -7.8],
    [4, 13.4, -8.2],
    [5, -9.8, 12.6],
    [6, 12.0, 12.4],
    [7, -4.5, -18.0],
    [8, 5.0, -18.2],
  ]) {
    const palm = buildPalmTree(idx);
    palm.position.set(px, 0, pz);
    root.add(palm);
    palms.push(palm);
  }

  // --- Parked Vehicles (Lifted Florida Pickup + Student Sedan) ---
  const pickup = buildVehicle(0x1e2530, true);
  pickup.position.set(2.9, 0.05, 13.4);
  pickup.rotation.y = Math.PI + 0.06;
  root.add(pickup);
  const sedan = buildVehicle(0xb82936, false);
  sedan.position.set(6.2, 0.05, 13.8);
  sedan.rotation.y = Math.PI - 0.05;
  root.add(sedan);

  // --- Persistent Party Clutter Group (syncs with Consequence Director!) ---
  const clutterGroup = new THREE.Group();
  clutterGroup.name = 'PersistentPartyClutter';
  root.add(clutterGroup);

  function syncClutter(items = []) {
    while (clutterGroup.children.length) clutterGroup.remove(clutterGroup.children[0]);
    for (const item of items) {
      if (item.kind === 'tire_tracks') {
        const trackMat = new THREE.MeshStandardMaterial({color: 0x38281c, roughness: 0.95});
        for (const dx of [-0.75, 0.75]) {
          const rut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 5.2), trackMat);
          rut.position.set(item.x + dx, 0.03, item.z);
          rut.rotation.y = 0.22;
          clutterGroup.add(rut);
        }
      } else if (item.kind === 'moved_chair') {
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 1.5), loungerMat);
        ch.position.set(item.x, 0.26, item.z);
        ch.rotation.set(0.3, 0.7, 0.45);
        clutterGroup.add(ch);
      } else {
        for (let i = 0; i < 8; i++) {
          const cup = new THREE.Mesh(cupGeo, cupMat);
          cup.position.set(
            item.x + Math.sin(i * 1.9) * 0.85,
            0.2,
            item.z + Math.cos(i * 2.3) * 0.85,
          );
          cup.rotation.z = (i % 3 === 0) ? Math.PI / 2 : 0;
          clutterGroup.add(cup);
        }
      }
    }
  }

  // --- World-Space 3D Spatial Pin Markers ---
  const pinMarkerGroup = new THREE.Group();
  root.add(pinMarkerGroup);
  function addPinMarker(pin) {
    const g = new THREE.Group();
    g.position.set(pin.coords.x, pin.coords.y, pin.coords.z);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8),
      new THREE.MeshBasicMaterial({color: 0x38e8ff}),
    );
    stem.position.y = 0.375;
    g.add(stem);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshBasicMaterial({color: 0xff3d7f}),
    );
    head.position.y = 0.78;
    g.add(head);
    pinMarkerGroup.add(g);
  }

  // --- Lights & Florida Sky Dome ---
  const hemi = new THREE.HemisphereLight(0xffcfa0, 0x3b3532, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe4c4, 1.72);
  sun.position.set(-22, 15, -20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Opposing cool sky fill (no shadow map cost) so character Skin SSS gets realistic cheek depth
  const fillLight = new THREE.DirectionalLight(0xc2dcff, 0.42);
  fillLight.position.set(18, 12, 16);
  scene.add(fillLight);

  const skyUniforms = {
    uTop: {value: new THREE.Color(0x264882)},
    uMid: {value: new THREE.Color(0xd97352)},
    uHorizon: {value: new THREE.Color(0xffb76b)},
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vPos;
        void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vPos;
        void main() {
          float h = clamp(normalize(vPos).y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
          col = mix(col, uTop, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  scene.add(skyDome);

  // PMREM HDR reflection environment (studio-balanced softboxes for crisp eye & skin clearcoat catchlights)
  const pmrem = new THREE.PMREMGenerator(renderer);
  let activeEnvRT = null;
  function rebuildEnv(preset) {
    const isNight = preset.sunIntensity < 0.5;
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(isNight ? 0x0b1224 : 0x26354a);
    const l1 = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshBasicMaterial({color: isNight ? 0x6c90d8 : 0xfff2e0, side: THREE.DoubleSide}),
    );
    l1.position.set(-10, 10, -10);
    l1.lookAt(0, 0, 0);
    envScene.add(l1);
    const l2 = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshBasicMaterial({color: isNight ? 0xffb35c : 0xcfe4ff, side: THREE.DoubleSide}),
    );
    l2.position.set(12, 7, 10);
    l2.lookAt(0, 0, 0);
    envScene.add(l2);
    const lTop = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshBasicMaterial({color: isNight ? 0x182542 : 0xddeeff, side: THREE.DoubleSide}),
    );
    lTop.position.set(0, 14, 0);
    lTop.lookAt(0, 0, 0);
    envScene.add(lTop);
    const nextRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = nextRT.texture;
    if (activeEnvRT) activeEnvRT.dispose();
    activeEnvRT = nextRT;
  }

  let currentPresetKey = 'Golden_Hour_PreGame';
  function applyLighting(key) {
    const p = LIGHTING_PRESETS[key] || LIGHTING_PRESETS.Golden_Hour_PreGame;
    currentPresetKey = key in LIGHTING_PRESETS ? key : 'Golden_Hour_PreGame';
    skyUniforms.uTop.value.setHex(p.skyTop);
    skyUniforms.uMid.value.setHex(p.skyMid);
    skyUniforms.uHorizon.value.setHex(p.skyHorizon);
    scene.fog = new THREE.FogExp2(p.fogColor, p.fogDensity);
    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);
    fillLight.color.setHex(p.fillColor ?? (p.sunIntensity < 0.5 ? 0x5c85c8 : 0xc8e0ff));
    fillLight.intensity = p.fillIntensity ?? (p.sunIntensity < 0.5 ? 0.18 : 0.45);
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;
    for (const el of edisonLights) el.intensity = p.edisonIntensity;
    bulbMat.emissiveIntensity = 0.3 + p.edisonIntensity * 1.4;
    poolLight.intensity = p.poolGlow;
    poolUniforms.uGlow.value = p.poolGlow;
    djLight.intensity = p.djIntensity;
    fireLight.intensity = p.fireIntensity;
    flameMesh.visible = p.fireIntensity > 0.3;
    embers.visible = p.fireIntensity > 0.3;
    asphaltMat.roughness = p.asphaltRoughness;
    pickup.userData.headMat.emissiveIntensity = p.headlights;
    sedan.userData.headMat.emissiveIntensity = p.headlights;
    renderer.toneMappingExposure = p.exposure;
    rebuildEnv(p);
    return currentPresetKey;
  }

  applyLighting('Golden_Hour_PreGame');

  function updateEnvironment(dt, elapsed, partyEnergy = 40) {
    poolUniforms.uTime.value = elapsed;
    // Gentle humid breeze swaying palms
    for (const p of palms) {
      const c = p.userData.crown;
      const s = p.userData.seed;
      c.rotation.z = Math.sin(elapsed * 1.15 + s) * 0.045;
      c.rotation.x = Math.cos(elapsed * 0.9 + s * 1.3) * 0.035;
    }
    // Flickering firepit + rising glowing embers
    const baseFire = LIGHTING_PRESETS[currentPresetKey].fireIntensity;
    if (baseFire > 0.3) {
      fireLight.intensity = baseFire * (0.85 + Math.sin(elapsed * 11.3) * 0.12 + Math.cos(elapsed * 17.7) * 0.08);
      flameMesh.scale.set(1, 0.88 + Math.sin(elapsed * 14) * 0.16, 1);
      const arr = emberGeo.attributes.position.array;
      for (let i = 0; i < emberCount; i++) {
        arr[i * 3 + 1] += emberVel[i] * dt;
        arr[i * 3] += Math.sin(elapsed * 3 + i) * 0.18 * dt;
        if (arr[i * 3 + 1] > 2.9) {
          arr[i * 3] = (Math.random() - 0.5) * 0.7;
          arr[i * 3 + 1] = 0.2;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;
    }
    // Subtle DJ corner pulse scaled by partyEnergy
    const djBase = LIGHTING_PRESETS[currentPresetKey].djIntensity;
    const pulse = 0.75 + Math.sin(elapsed * (4.5 + partyEnergy * 0.06)) * 0.35;
    djLight.intensity = djBase * pulse * (0.6 + partyEnergy / 80);
    djLight.color.setHSL((elapsed * 0.12) % 1, 0.92, 0.56);
  }

  return {
    root,
    roofGroup,
    pickables,
    applyLighting,
    syncClutter,
    addPinMarker,
    updateEnvironment,
    setCutaway(on) {
      roofGroup.visible = !on;
    },
  };
}
