// Photorealistic 2-Story 14431 Stamford Cir (University Estates · UCF East Orlando) Builder (Three.js r128).
// Modeled from satellite cul-de-sac footprint (IMG_7948) + 2015 MLS (#O5380940) specs:
// 2-story Florida masonry/stucco, dark charcoal shingle hip roof, side-entry 3-car garage on cul-de-sac,
// straight front walkway + giant mature live oak, 2-story entry foyer & staircase, formal living/dining,
// open remodeled granite-island kitchen, fireplace family room & DJ corner, screened lanai,
// huge upstairs balcony, 6 enterable labeled bedrooms + 3 baths (remodeled dual-head master shower),
// wooded Florida live-oak backyard with stone firepit, and 3-state cutaway (Full / Floor 2 / Floor 1).

export const LIGHTING_PRESETS = {
  Golden_Hour_PreGame: {
    label: 'Golden Hour Pre-Game',
    short: 'Golden Hour',
    skyTop: 0x1b376b,
    skyMid: 0xc95e42,
    skyHorizon: 0xffa857,
    fogColor: 0xb86748,
    fogDensity: 0.0075,
    sunColor: 0xffe4c4,
    sunIntensity: 1.78,
    sunPos: [-24, 18, 22],
    hemiSky: 0xbad8ff,
    hemiGround: 0x3b332b,
    hemiIntensity: 0.64,
    fillColor: 0xc2dcff,
    fillIntensity: 0.44,
    edisonIntensity: 0.62,
    interiorIntensity: 0.65,
    djIntensity: 0.45,
    fireIntensity: 1.25,
    asphaltRoughness: 0.74,
    exposure: 0.96,
    headlights: 0.25,
  },
  '11PM_Rager_Night': {
    label: '11 PM Rager Night',
    short: '11PM Rager',
    skyTop: 0x040710,
    skyMid: 0x091126,
    skyHorizon: 0x161d38,
    fogColor: 0x080e1d,
    fogDensity: 0.011,
    sunColor: 0x5c85d6,
    sunIntensity: 0.22,
    sunPos: [18, 28, -16],
    hemiSky: 0x1f3059,
    hemiGround: 0x0e0c14,
    hemiIntensity: 0.24,
    fillColor: 0x5c85c8,
    fillIntensity: 0.18,
    edisonIntensity: 1.15,
    interiorIntensity: 1.05,
    djIntensity: 1.55,
    fireIntensity: 1.95,
    asphaltRoughness: 0.62,
    exposure: 0.98,
    headlights: 1.45,
  },
  '230AM_Aftermath': {
    label: '2:30 AM Rain Aftermath',
    short: '2:30AM Rain',
    skyTop: 0x050a14,
    skyMid: 0x0e192c,
    skyHorizon: 0x1d2d45,
    fogColor: 0x0f1a2b,
    fogDensity: 0.015,
    sunColor: 0x7b9fd6,
    sunIntensity: 0.18,
    sunPos: [10, 22, 18],
    hemiSky: 0x2c4463,
    hemiGround: 0x0d121a,
    hemiIntensity: 0.30,
    fillColor: 0x6280ad,
    fillIntensity: 0.20,
    edisonIntensity: 0.75,
    interiorIntensity: 0.68,
    djIntensity: 0.55,
    fireIntensity: 0.75,
    asphaltRoughness: 0.12,
    exposure: 0.96,
    headlights: 0.65,
  },
  Sunday_Noon_Recovery: {
    label: 'Sunday Noon Recovery',
    short: 'Sunday Noon',
    skyTop: 0x1968c7,
    skyMid: 0x5ba8eb,
    skyHorizon: 0xc9e4ff,
    fogColor: 0xaad0f2,
    fogDensity: 0.0045,
    sunColor: 0xfff5e4,
    sunIntensity: 1.92,
    sunPos: [14, 36, 16],
    hemiSky: 0xcbe4ff,
    hemiGround: 0x5a5045,
    hemiIntensity: 0.74,
    fillColor: 0xd8ecff,
    fillIntensity: 0.48,
    edisonIntensity: 0.06,
    interiorIntensity: 0.38,
    djIntensity: 0.08,
    fireIntensity: 0.12,
    asphaltRoughness: 0.82,
    exposure: 0.94,
    headlights: 0.0,
  },
};

export const ROOM_WAYPOINTS = {
  exterior: {label: '14431 Front', pos: [4.8, 2.8, 22.8], look: [-0.2, 3.6, 3.5], cutaway: 0},
  lanai: {label: 'Lanai & Yard', pos: [-1.2, 2.2, -16.8], look: [-0.8, 2.6, -7.2], cutaway: 0},
  balcony: {label: '2F Balcony', pos: [-5.8, 5.0, -9.2], look: [2.8, 4.4, -7.6], cutaway: 0},
  kitchen: {label: 'Kitchen & Nook', pos: [2.4, 1.75, -5.0], look: [4.2, 1.15, 0.8], cutaway: 0},
  living: {label: 'Main Living Rm', pos: [-0.6, 1.75, -0.4], look: [-2.2, 1.25, -5.2], cutaway: 0},
  foyer: {label: 'Entry & Stairs', pos: [-3.2, 1.75, 5.9], look: [-0.8, 2.2, 0.8], cutaway: 0},
  kelsey: {label: '2F Master · Kelsey', pos: [-4.4, 5.0, -0.4], look: [-7.2, 4.4, -3.2], cutaway: 0},
  movie: {label: '2F Movie Room', pos: [-2.3, 5.0, -1.2], look: [-2.3, 4.7, -5.2], cutaway: 0},
  dustin: {label: '2F Corner · Dustin', pos: [2.7, 5.0, -1.2], look: [5.0, 4.3, -3.8], cutaway: 0},
  garage: {label: '3-Car Garage', pos: [17.8, 2.4, 9.2], look: [9.5, 2.2, 2.8], cutaway: 0},
  floor2: {label: '2F Cutaway', pos: [1.8, 21.8, 16.5], look: [-0.5, 3.6, 0.2], cutaway: 1},
  drone: {label: '1F Cutaway', pos: [1.8, 22.8, 16.5], look: [0.5, 0.5, -0.2], cutaway: 2},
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
    ctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 86);
    ctx.fillStyle = '#e5ebf5';
    ctx.font = '600 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(subtitle, w / 2, 140);
  }, 1, 1, true);
}

function createTextures() {
  // Warm Florida sand-trowel stucco (balanced albedo for ACES + HDR IBL)
  const stucco = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c9b8a0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const v = 186 + ((i * 37) % 28);
      ctx.fillStyle = `rgb(${v},${v - 14},${v - 30})`;
      ctx.fillRect((i * 73) % w, (i * 131) % h, 2, 2);
    }
  }, 6, 3);

  const stuccoBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) {
      const v = 100 + ((i * 53) % 58);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect((i * 67) % w, (i * 139) % h, 2, 2);
    }
  }, 6, 3, false);

  // Dark charcoal architectural composition shingles (matching IMG_7948 satellite!)
  const shingle = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#333840';
    ctx.fillRect(0, 0, w, h);
    const rowH = 24;
    for (let y = 0; y < h; y += rowH) {
      const off = ((y / rowH) % 2) * 28;
      for (let x = -32; x < w + 32; x += 48) {
        const shade = 46 + (((x * 13 + y * 29) & 31) % 22);
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 9})`;
        ctx.fillRect(x + off + 1, y + 1, 46, rowH - 3);
        ctx.fillStyle = 'rgba(12,14,18,0.55)';
        ctx.fillRect(x + off, y + rowH - 3, 48, 3);
      }
      for (let g = 0; g < 90; g++) {
        const v = 56 + ((g * 17 + y) % 28);
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
        ctx.fillRect((g * 37 + y * 5) % w, y + (g % (rowH - 4)), 2, 2);
      }
    }
  }, 10, 8);

  const shingleBump = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      ctx.fillStyle = '#303030';
      ctx.fillRect(0, y + 21, w, 3);
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(0, y, w, 2);
    }
  }, 10, 8, false);

  // Warm oak wood-plank flooring
  const wood = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b6342';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      const tone = y % 64 === 0 ? '#825b3b' : '#966c49';
      ctx.fillStyle = tone;
      ctx.fillRect(0, y, w, 30);
      ctx.fillStyle = '#5a3d25';
      ctx.fillRect(0, y + 30, w, 2);
      const seamX = ((y * 7) % 180) + 32;
      ctx.fillRect(seamX, y, 2, 30);
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(42,22,10,0.11)';
        ctx.fillRect((i * 41 + y * 3) % w, y + (i % 28), 44, 1);
      }
    }
  }, 7, 6);

  // Ceramic kitchen & foyer tile
  const tile = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cfc7bc';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        const s = 216 + (((x + y) * 11) % 12);
        ctx.fillStyle = `rgb(${s},${s - 4},${s - 10})`;
        ctx.fillRect(x + 2, y + 2, 60, 60);
      }
    }
  }, 6, 6);

  // Remodeled speckled granite countertop
  const granite = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#403c38';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4800; i++) {
      const pick = i % 5;
      ctx.fillStyle = pick === 0 ? '#d8d0c4' : pick === 1 ? '#8a8177' : pick === 2 ? '#23201e' : '#b7aa99';
      ctx.fillRect((i * 61) % w, (i * 113) % h, (i % 3) + 1, (i % 2) + 1);
    }
  }, 3, 2);

  // Travertine lanai pavers
  const pavers = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a89c8a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      const off = (y / 64) % 2 ? 32 : 0;
      for (let x = -32; x < w; x += 64) {
        const shade = 186 + (((x + y) * 19) & 15);
        ctx.fillStyle = `rgb(${shade},${shade - 10},${shade - 22})`;
        ctx.fillRect(x + off + 2, y + 2, 60, 60);
      }
    }
  }, 6, 4);

  // Brushed concrete driveway & sidewalk
  const concrete = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c7c3ba';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const v = 186 + ((i * 29) % 24);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      ctx.fillRect((i * 83) % w, (i * 149) % h, 2, 2);
    }
    ctx.fillStyle = 'rgba(95,90,82,0.38)';
    ctx.fillRect(0, 126, w, 3);
    ctx.fillRect(126, 0, 3, h);
  }, 5, 5);

  // Stacked stone fireplace & portico wainscot
  const stone = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#625b53';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) {
      const off = ((y / 22) % 2) * 24;
      for (let x = -24; x < w; x += 48) {
        const v = 112 + (((x * 17 + y * 31) & 31) % 38);
        ctx.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
        ctx.fillRect(x + off + 2, y + 2, 44, 18);
      }
    }
  }, 2, 3);

  // St. Augustine Florida lawn
  const lawn = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#335927';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const g = 74 + ((i * 29) % 44);
      ctx.fillStyle = `rgb(${Math.round(g * 0.56)},${g},${Math.round(g * 0.40)})`;
      ctx.fillRect((i * 89) % w, (i * 173) % h, 2, 3);
    }
  }, 22, 22);

  // Cul-de-sac asphalt
  const asphalt = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#31363f';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const v = 38 + ((i * 43) % 26);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
    }
  }, 12, 8);

  // Bedroom plush carpet
  const carpet = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c4bab0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5500; i++) {
      const v = 180 + ((i * 23) % 22);
      ctx.fillStyle = `rgb(${v},${v - 6},${v - 12})`;
      ctx.fillRect((i * 71) % w, (i * 127) % h, 2, 2);
    }
  }, 4, 4);

  // Composite balcony decking
  const deckWood = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6c5340';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 20) {
      ctx.fillStyle = y % 40 === 0 ? '#654d3b' : '#735945';
      ctx.fillRect(0, y, w, 17);
      ctx.fillStyle = '#38291f';
      ctx.fillRect(0, y + 17, w, 3);
    }
  }, 5, 4);

  return {stucco, stuccoBump, shingle, shingleBump, wood, tile, granite, pavers, concrete, stone, lawn, asphalt, carpet, deckWood};
}

// Spreading mature Florida Live Oak (iconic in University Estates / IMG_7948!)
function buildLiveOak(seed, scale = 1.0) {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({color: 0x4f4338, roughness: 0.94});
  const leafColors = [0x2a5324, 0x35642c, 0x22461e, 0x3f6e33];

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 3.4 * scale, 9), barkMat);
  trunk.position.y = 1.7 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 3.2 * scale;
  const limbs = 5;
  for (let i = 0; i < limbs; i++) {
    const a = (i / limbs) * Math.PI * 2 + seed * 1.1;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 2.8 * scale, 7), barkMat);
    limb.position.set(Math.cos(a) * 1.1 * scale, 0.95 * scale, Math.sin(a) * 1.1 * scale);
    limb.rotation.z = -Math.cos(a) * 0.65;
    limb.rotation.x = Math.sin(a) * 0.65;
    limb.castShadow = true;
    crown.add(limb);

    const clusterMat = new THREE.MeshStandardMaterial({
      color: leafColors[i % leafColors.length],
      roughness: 0.86,
    });
    for (let j = 0; j < 2; j++) {
      const r = (1.85 + ((i + j) % 3) * 0.35) * scale;
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), clusterMat);
      puff.scale.set(1.25, 0.72, 1.15);
      puff.position.set(
        Math.cos(a + j * 0.35) * (1.8 + j * 0.9) * scale,
        (1.6 + j * 0.7) * scale,
        Math.sin(a + j * 0.35) * (1.8 + j * 0.9) * scale,
      );
      puff.castShadow = true;
      puff.receiveShadow = true;
      crown.add(puff);
    }
  }
  const topPuff = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.3 * scale, 1),
    new THREE.MeshStandardMaterial({color: 0x315f29, roughness: 0.85}),
  );
  topPuff.scale.set(1.2, 0.72, 1.2);
  topPuff.position.set(0, 2.65 * scale, 0);
  topPuff.castShadow = true;
  crown.add(topPuff);

  g.add(crown);
  g.userData = {crown, seed, isOak: true};
  return g;
}

function buildPalmTree(seed) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({color: 0x6e5c4b, roughness: 0.92});
  const frondMat = new THREE.MeshStandardMaterial({color: 0x2d642b, roughness: 0.72, side: THREE.DoubleSide});
  const segs = 7;
  const leanX = Math.sin(seed * 3.1) * 0.42;
  const leanZ = Math.cos(seed * 2.3) * 0.42;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < segs; i++) {
    const r0 = 0.22 - i * 0.016;
    const r1 = 0.20 - i * 0.016;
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
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.40, 2.6, 5), frondMat);
    frond.scale.set(1.0, 1.0, 0.16);
    frond.position.set(0, 0.2, 1.22);
    frond.rotation.x = Math.PI * 0.44 + (i % 3) * 0.08;
    frond.castShadow = true;
    pivot.add(frond);
    crown.add(pivot);
  }
  g.add(crown);
  g.userData = {crown, seed};
  return g;
}

function buildVehicle(colorHex, isPickup = false) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color: colorHex, roughness: 0.24, metalness: 0.68});
  const glass = new THREE.MeshStandardMaterial({color: 0x162230, roughness: 0.12, metalness: 0.85});
  const wheelMat = new THREE.MeshStandardMaterial({color: 0x15171c, roughness: 0.85});
  const rimMat = new THREE.MeshStandardMaterial({color: 0xc8cfd8, roughness: 0.25, metalness: 0.85});
  const headMat = new THREE.MeshStandardMaterial({color: 0xfff5dc, emissive: 0xffe4a8, emissiveIntensity: 0.2});

  const bodyLen = isPickup ? 4.9 : 4.35;
  const bodyY = isPickup ? 0.88 : 0.66;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.66, bodyLen), paint);
  body.position.set(0, bodyY, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.64, isPickup ? 2.05 : 2.3), glass);
  cab.position.set(0, bodyY + 0.56, isPickup ? 0.35 : -0.1);
  cab.castShadow = true;
  g.add(cab);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, isPickup ? 1.88 : 1.98), paint);
  roof.position.set(0, bodyY + 0.88, isPickup ? 0.35 : -0.1);
  g.add(roof);

  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), headMat);
    hl.position.set(sx, bodyY + 0.04, bodyLen / 2 + 0.02);
    g.add(hl);
  }
  const wheelGeo = new THREE.CylinderGeometry(isPickup ? 0.44 : 0.34, isPickup ? 0.44 : 0.34, 0.26, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-1.42, 1.42]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(sx, isPickup ? 0.44 : 0.34, sz);
      w.castShadow = true;
      g.add(w);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12).rotateZ(Math.PI / 2), rimMat);
      rim.position.copy(w.position);
      g.add(rim);
    }
  }
  g.userData = {headMat};
  return g;
}

export function buildKnightHouseScene(scene, renderer) {
  const tex = createTextures();
  const root = new THREE.Group();
  root.name = '14431 Stamford Cir (Knight House)';
  scene.add(root);

  const pickables = [];
  const tag = (mesh, label) => {
    mesh.name = label;
    pickables.push(mesh);
    return mesh;
  };

  // --- Shared Photorealistic Architectural Materials ---
  const stuccoMat = new THREE.MeshStandardMaterial({
    map: tex.stucco, bumpMap: tex.stuccoBump, bumpScale: 0.035, roughness: 0.92, envMapIntensity: 0.22,
  });
  const interiorWallMat = new THREE.MeshStandardMaterial({color: 0xd9d1c5, roughness: 0.88, envMapIntensity: 0.22});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xeae5dc, roughness: 0.62, envMapIntensity: 0.25});
  const shutterMat = new THREE.MeshStandardMaterial({color: 0x262c34, roughness: 0.68, envMapIntensity: 0.28});
  const darkMetalMat = new THREE.MeshStandardMaterial({color: 0x22262d, roughness: 0.38, metalness: 0.72, envMapIntensity: 0.6});
  const shingleMat = new THREE.MeshStandardMaterial({
    map: tex.shingle, bumpMap: tex.shingleBump, bumpScale: 0.05, roughness: 0.86, envMapIntensity: 0.28,
  });
  const woodFloorMat = new THREE.MeshStandardMaterial({map: tex.wood, roughness: 0.56, envMapIntensity: 0.32});
  const tileFloorMat = new THREE.MeshStandardMaterial({map: tex.tile, roughness: 0.42, envMapIntensity: 0.28});
  const carpetMat = new THREE.MeshStandardMaterial({map: tex.carpet, roughness: 0.96, envMapIntensity: 0.18});
  const graniteMat = new THREE.MeshStandardMaterial({map: tex.granite, roughness: 0.22, metalness: 0.16, envMapIntensity: 0.65});
  const stoneMat = new THREE.MeshStandardMaterial({map: tex.stone, roughness: 0.90, envMapIntensity: 0.22});
  const paverMat = new THREE.MeshStandardMaterial({map: tex.pavers, roughness: 0.80, envMapIntensity: 0.22});
  const concreteMat = new THREE.MeshStandardMaterial({map: tex.concrete, roughness: 0.88, envMapIntensity: 0.20});
  const deckWoodMat = new THREE.MeshStandardMaterial({map: tex.deckWood, roughness: 0.76, envMapIntensity: 0.24});
  const garageFloorMat = new THREE.MeshStandardMaterial({color: 0x626870, roughness: 0.66, envMapIntensity: 0.22});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x162433, transparent: true, opacity: 0.82, roughness: 0.08, metalness: 0.68, envMapIntensity: 1.0,
  });
  const screenMeshMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24, transparent: true, opacity: 0.14, roughness: 0.9, side: THREE.DoubleSide,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({color: 0xe6e1d8, roughness: 0.48, envMapIntensity: 0.25});
  const islandBaseMat = new THREE.MeshStandardMaterial({color: 0x2a3647, roughness: 0.52, envMapIntensity: 0.28});
  const steelMat = new THREE.MeshStandardMaterial({color: 0xc2cbd4, roughness: 0.26, metalness: 0.82, envMapIntensity: 0.8});
  const mahoganyMat = new THREE.MeshStandardMaterial({color: 0x4c2818, roughness: 0.46, envMapIntensity: 0.35});

  const H1 = 3.25; // Floor 1 wall height
  const Y2 = 3.35; // Floor 2 slab top
  const H2 = 3.15; // Floor 2 wall height
  const YROOF = Y2 + H2; // 6.50 m

  // Cutaway Layer Groups
  const floor1Group = new THREE.Group();
  floor1Group.name = 'Floor 1 (Ground)';
  root.add(floor1Group);

  const floor2Group = new THREE.Group();
  floor2Group.name = 'Floor 2 (Upstairs)';
  root.add(floor2Group);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Charcoal Shingle Hip Roof';
  root.add(roofGroup);

  function addWallTo(parent, x, yBase, z, w, d, label, mat = stuccoMat, h = H1) {
    const m = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), label);
    m.position.set(x, yBase + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function addWindowTo(parent, x, yCenter, z, w, h, rotY = 0, label = 'Window', shutters = true) {
    const g = new THREE.Group();
    g.position.set(x, yCenter, z);
    g.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.22), trimMat);
    frame.castShadow = true;
    g.add(frame);
    const pane = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.26), glassMat), label);
    g.add(pane);
    const midV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.28), trimMat);
    g.add(midV);
    const midH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.28), trimMat);
    g.add(midH);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.09, 0.34), trimMat);
    sill.position.y = -h / 2 - 0.08;
    g.add(sill);
    if (shutters) {
      const sw = Math.min(0.42, w * 0.26);
      for (const sx of [-(w / 2 + sw / 2 + 0.10), (w / 2 + sw / 2 + 0.10)]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(sw, h + 0.06, 0.10), shutterMat);
        sh.position.set(sx, 0, 0.14);
        sh.castShadow = true;
        g.add(sh);
      }
    }
    parent.add(g);
    return g;
  }

  function addBedTo(parent, x, yBase, z, label, accentHex, rotY = 0, isKing = false) {
    const g = new THREE.Group();
    g.position.set(x, yBase, z);
    g.rotation.y = rotY;
    const bw = isKing ? 2.05 : 1.58;
    const bl = 2.15;
    const frame = tag(new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.34, bl + 0.1), mahoganyMat), label);
    frame.position.y = 0.17;
    frame.castShadow = true;
    g.add(frame);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.14, 1.12, 0.12), mahoganyMat);
    headboard.position.set(0, 0.56, -bl / 2);
    headboard.castShadow = true;
    g.add(headboard);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(bw, 0.24, bl),
      new THREE.MeshStandardMaterial({color: 0xf5f2eb, roughness: 0.86}),
    );
    mattress.position.y = 0.44;
    g.add(mattress);
    const duvet = tag(
      new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.15, bl * 0.68), new THREE.MeshStandardMaterial({color: accentHex, roughness: 0.82})),
      label,
    );
    duvet.position.set(0, 0.56, bl * 0.16);
    g.add(duvet);
    const pillowMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.8});
    for (const px of [-bw * 0.24, bw * 0.24]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.38, 0.15, 0.42), pillowMat);
      p.position.set(px, 0.62, -bl * 0.32);
      g.add(p);
    }
    parent.add(g);
  }

  function addRoomSignTo(parent, x, y, z, title, sub, rotY = 0) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 0.62),
      new THREE.MeshBasicMaterial({map: makeSignTex(title, sub), side: THREE.DoubleSide}),
    );
    sign.position.set(x, y, z);
    sign.rotation.y = rotY;
    parent.add(sign);
  }

  // =========================================================================
  // 1. GROUND, STAMFORD CIR STREET + CUL-DE-SAC, CURVED DRIVEWAY & WALKWAY
  // =========================================================================
  const lawn = tag(new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({map: tex.lawn, roughness: 0.95})), 'Stamford Cir Lawn');
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  root.add(lawn);

  // Stamford Cir Street (front road running along +Z) + Circular Cul-de-Sac on front-right!
  const asphaltMat = new THREE.MeshStandardMaterial({map: tex.asphalt, roughness: 0.74});
  const road = tag(new THREE.Mesh(new THREE.PlaneGeometry(76, 8.8), asphaltMat), 'Stamford Cir Street');
  road.rotation.x = -Math.PI / 2;
  road.position.set(-14, 0.02, 20.6);
  road.receiveShadow = true;
  root.add(road);

  const culDeSac = tag(new THREE.Mesh(new THREE.CircleGeometry(10.6, 40), asphaltMat), 'Stamford Cir Cul-de-Sac');
  culDeSac.rotation.x = -Math.PI / 2;
  culDeSac.position.set(22.5, 0.025, 16.5);
  culDeSac.receiveShadow = true;
  root.add(culDeSac);

  // Street sidewalk along Stamford Cir
  const sidewalk = tag(new THREE.Mesh(new THREE.BoxGeometry(58, 0.07, 1.45), concreteMat), 'Stamford Cir Sidewalk');
  sidewalk.position.set(-12, 0.035, 15.2);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  // Straight Front Walkway aligned to Front Door on Dustin's sketch (x = -3.4)
  const frontWalk = tag(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 9.2), concreteMat), 'Front Entry Walkway');
  frontWalk.position.set(-3.4, 0.04, 11.1);
  frontWalk.receiveShadow = true;
  root.add(frontWalk);

  // Wide Side-Entry Concrete Driveway leading from 3-Car Garage (+X) out to Cul-de-Sac!
  const drivewayMain = tag(new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.08, 10.6), concreteMat), '3-Car Cul-de-Sac Driveway');
  drivewayMain.position.set(17.4, 0.04, 4.4);
  drivewayMain.receiveShadow = true;
  root.add(drivewayMain);

  const drivewayApron = tag(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.2), concreteMat), 'Cul-de-Sac Driveway Apron');
  drivewayApron.position.set(19.8, 0.038, 10.8);
  drivewayApron.rotation.y = -0.26;
  drivewayApron.receiveShadow = true;
  root.add(drivewayApron);

  // =========================================================================
  // 2. FLOOR 1 SLABS, ROOM FLOORS & WALLS (Exact 1-for-1 Match to Dustin's Sketch!)
  // =========================================================================
  const mainSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 13.0), concreteMat), 'House Foundation');
  mainSlab.position.set(-1.1, 0.08, 0.8);
  mainSlab.receiveShadow = true;
  floor1Group.add(mainSlab);

  // Left Column Floors: Front-Left Living Area + Mid-Left Bath + Back-Left Bedroom
  const frontLivingFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 5.4), woodFloorMat), 'Front Living Area Floor');
  frontLivingFloor.position.set(-6.3, 0.17, 4.2);
  frontLivingFloor.receiveShadow = true;
  floor1Group.add(frontLivingFloor);

  const downBathFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.04, 2.5), tileFloorMat), '1F Bathroom Tile');
  downBathFloor.position.set(-7.0, 0.17, 0.25);
  downBathFloor.receiveShadow = true;
  floor1Group.add(downBathFloor);

  const downBedFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 4.6), carpetMat), '1F Bedroom Carpet');
  downBedFloor.position.set(-6.3, 0.17, -3.2);
  downBedFloor.receiveShadow = true;
  floor1Group.add(downBedFloor);

  // Center Column Floors: Entry / Dining Room (front) + Main Living Room (rear center)
  const centerFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 12.4), woodFloorMat), 'Center Entry / Dining / Living Floor');
  centerFloor.position.set(-1.3, 0.17, 0.7);
  centerFloor.receiveShadow = true;
  floor1Group.add(centerFloor);

  // Right-Center Column Floors: Front Laundry + Mid Kitchen + Rear Breakfast Nook
  const kitchenLaundryFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.04, 12.4), tileFloorMat), 'Laundry & Kitchen Ceramic Tile');
  kitchenLaundryFloor.position.set(3.9, 0.17, 0.7);
  kitchenLaundryFloor.receiveShadow = true;
  floor1Group.add(kitchenLaundryFloor);

  // Far-Right Column Floor: Side-Entry 3-Car Garage (x = 6.4..12.6, z = -1.8..7.8)
  const garageSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 9.8), garageFloorMat), '3-Car Garage Slab');
  garageSlab.position.set(9.5, 0.07, 2.9);
  garageSlab.receiveShadow = true;
  floor1Group.add(garageSlab);

  // --- Floor 1 Exterior Walls ---
  addWallTo(floor1Group, -8.5, 0.16, 0.7, 0.28, 12.6, 'West Stucco Wall (1F)', stuccoMat, H1);
  // Rear wall (z = -5.5): solid behind Back-Left Bedroom, wide sliding glass doors behind Center Living Room & Breakfast Nook!
  addWallTo(floor1Group, -6.3, 0.16, -5.5, 4.6, 0.28, '1F Bedroom Rear Wall', stuccoMat, H1);
  addWindowTo(floor1Group, -6.4, 1.85, -5.52, 1.9, 1.55, Math.PI, '1F Bedroom Rear Window');
  addWallTo(floor1Group, 5.6, 0.16, -5.5, 1.6, 0.28, 'Rear Wall East (1F)', stuccoMat, H1);
  // Glass sliding doors from Center Living Room & Breakfast Nook out to Screened Lanai
  const sliderFrame = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 0.24), darkMetalMat);
  sliderFrame.position.set(0.4, 2.65, -5.5);
  floor1Group.add(sliderFrame);
  for (const sx of [-2.8, 3.4]) {
    const glassDoor = tag(new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.45, 0.07), glassMat), 'Lanai Sliding Glass Door');
    glassDoor.position.set(sx, 1.38, -5.5);
    floor1Group.add(glassDoor);
  }

  // Front wall (z = +6.9) with Double Front Doors at x = -3.4 (matching Dustin's sketch!)
  addWallTo(floor1Group, -6.5, 0.16, 6.9, 4.2, 0.28, 'Front Wall West (1F)', stuccoMat, H1);
  addWallTo(floor1Group, 2.0, 0.16, 6.9, 8.8, 0.28, 'Front Wall East (1F)', stuccoMat, H1);
  // Front entry portico stone wainscot + double mahogany doors at x = -3.4
  const frontStoneL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.34), stoneMat);
  frontStoneL.position.set(-4.95, 0.74, 6.94);
  floor1Group.add(frontStoneL);
  const frontStoneR = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.34), stoneMat);
  frontStoneR.position.set(-1.85, 0.74, 6.94);
  floor1Group.add(frontStoneR);

  for (const dx of [-3.92, -2.88]) {
    const door = tag(new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.48, 0.10), mahoganyMat), 'Front Double Entry Door');
    door.position.set(dx, 1.40, 6.92);
    door.castShadow = true;
    floor1Group.add(door);
  }
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.56, 0.14), glassMat);
  doorHeader.position.set(-3.4, 2.95, 6.92);
  floor1Group.add(doorHeader);

  // Covered 2-Story Front Entry Portico Porch + Tall White Columns aligned at x = -3.4
  const porchFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 2.6), paverMat), 'Front Entry Porch');
  porchFloor.position.set(-3.4, 0.09, 8.2);
  porchFloor.receiveShadow = true;
  floor1Group.add(porchFloor);
  for (const cx of [-5.45, -1.35]) {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.05, 0.56), stoneMat);
    colBase.position.set(cx, 0.62, 9.1);
    colBase.castShadow = true;
    floor1Group.add(colBase);
    const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 5.2, 12), trimMat);
    colShaft.position.set(cx, 3.7, 9.1);
    colShaft.castShadow = true;
    root.add(colShaft);
  }
  const sconceMat = new THREE.MeshStandardMaterial({color: 0xffd58a, emissive: 0xffb347, emissiveIntensity: 1.4});
  for (const sx of [-4.65, -2.15]) {
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.18), sconceMat);
    sconce.position.set(sx, 2.25, 7.12);
    floor1Group.add(sconce);
  }

  // Front & West Windows (1F)
  addWindowTo(floor1Group, -6.7, 1.85, 6.92, 1.9, 1.65, 0, 'Front Living Area Window');
  addWindowTo(floor1Group, 0.1, 1.85, 6.92, 2.1, 1.65, 0, 'Formal Dining Window');
  addWindowTo(floor1Group, 4.1, 1.85, 6.92, 1.6, 1.45, 0, 'Laundry Front Window');
  addWindowTo(floor1Group, -8.52, 1.85, 4.2, 1.8, 1.55, Math.PI / 2, 'West Living Area Window');
  addWindowTo(floor1Group, -8.52, 1.85, -3.2, 1.8, 1.55, Math.PI / 2, 'West 1F Bedroom Window');

  // --- Side-Entry 3-Car Garage Wing (Far-Right Column: x = 6.3..12.6, z = -1.8..7.7) ---
  addWallTo(floor1Group, 6.3, 0.16, 0.7, 0.26, 12.6, 'House-Garage Firewall', stuccoMat, H1);
  addWallTo(floor1Group, 9.45, 0.16, 7.7, 6.4, 0.28, 'Garage Front Wall (1F)', stuccoMat, H1);
  addWallTo(floor1Group, 9.45, 0.16, -1.8, 6.4, 0.28, 'Garage Rear Wall', stuccoMat, H1);
  // Front-facing decorative windows on garage front wall (faces Stamford Cir)
  addWindowTo(floor1Group, 8.2, 1.85, 7.72, 1.4, 1.35, 0, 'Garage Front Window L');
  addWindowTo(floor1Group, 10.7, 1.85, 7.72, 1.4, 1.35, 0, 'Garage Front Window R');
  // Rear kitchen side window looking east behind garage
  addWindowTo(floor1Group, 6.32, 1.85, -3.8, 1.6, 1.45, Math.PI / 2, 'Breakfast Nook East Window');

  // Side-Entry 3-Car Garage Doors facing +X (toward the Cul-de-Sac!)
  addWallTo(floor1Group, 12.55, 0.16, 7.2, 0.28, 1.1, 'Garage Pier North', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 0.16, 3.8, 0.28, 0.55, 'Garage Pier Mid', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 0.16, -1.35, 0.28, 0.95, 'Garage Pier South', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 2.58, 2.95, 0.28, 9.6, 'Garage Header Beam', stuccoMat, 0.82);

  const garageDoorMat = new THREE.MeshStandardMaterial({color: 0xd9d2c5, roughness: 0.68, envMapIntensity: 0.22});
  const doorDouble = tag(new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.38, 4.45), garageDoorMat), '3-Car Garage Double Door');
  doorDouble.position.set(12.55, 1.34, 1.35);
  floor1Group.add(doorDouble);
  const doorSingle = tag(new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.38, 2.55), garageDoorMat), '3-Car Garage Single Door');
  doorSingle.position.set(12.55, 1.34, 5.45);
  floor1Group.add(doorSingle);
  for (const [dz, dw] of [[1.35, 4.35], [5.45, 2.45]]) {
    for (const ry of [0.65, 1.25, 1.85]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, dw), darkMetalMat);
      rib.position.set(12.58, ry, dz);
      floor1Group.add(rib);
    }
    const lite = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, dw * 0.88), glassMat);
    lite.position.set(12.58, 2.24, dz);
    floor1Group.add(lite);
  }
  for (const lz of [-1.05, 3.8, 7.1]) {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.18), sconceMat);
    cl.position.set(12.74, 2.15, lz);
    floor1Group.add(cl);
  }

  // =========================================================================
  // 3. FLOOR 1 INTERIOR WALLS & ROOMS (Exact Layout from Dustin's Sketch!)
  // =========================================================================
  // --- LEFT COLUMN: Front-Left Living Area | Mid-Left Bath | Back-Left Bedroom ---
  // Mid-Left Bath enclosure (x = -8.4..-5.5, z = -1.0..+1.5)
  addWallTo(floor1Group, -7.0, 0.16, 1.5, 3.0, 0.18, 'Bath-FrontLiving Wall', interiorWallMat, H1);
  addWallTo(floor1Group, -6.3, 0.16, -1.0, 4.4, 0.18, 'Bath-Bedroom Wall', interiorWallMat, H1);
  addWallTo(floor1Group, -5.5, 0.16, 0.65, 0.18, 1.7, 'Bath East Wall', interiorWallMat, H1);
  // Bath Vanity + Tub/Shower
  const bath1Vanity = tag(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 1.35), cabinetMat), '1F Bathroom Vanity');
  bath1Vanity.position.set(-8.05, 0.60, 0.75);
  floor1Group.add(bath1Vanity);
  const bath1Top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 1.40), graniteMat);
  bath1Top.position.set(-8.05, 1.06, 0.75);
  floor1Group.add(bath1Top);
  const bath1Tub = tag(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.82), cabinetMat), '1F Tub / Shower');
  bath1Tub.position.set(-7.55, 0.44, -0.45);
  floor1Group.add(bath1Tub);

  // Back-Left Bedroom (x = -8.4..-4.1, z = -5.4..-1.0) — Bed 6 · Jason!
  addWallTo(floor1Group, -4.1, 0.16, -3.7, 0.18, 3.5, '1F Bedroom East Wall', interiorWallMat, H1);
  addBedTo(floor1Group, -6.5, 0.16, -3.5, 'Bed 6 · Jason (1F Back-Left)', 0x3b6e8c, Math.PI / 2, false);
  addRoomSignTo(floor1Group, -6.3, 2.35, -5.25, 'BED 6 · JASON', '1F BACK-LEFT BEDROOM', 0);

  // Front-Left Living Area (x = -8.4..-4.3, z = 1.6..6.8)
  const sofaMat = new THREE.MeshStandardMaterial({color: 0x454b54, roughness: 0.86});
  const frontRug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.025, 2.6), new THREE.MeshStandardMaterial({color: 0x695a4c, roughness: 0.94}));
  frontRug.position.set(-6.4, 0.20, 4.3);
  floor1Group.add(frontRug);
  const frontSofa = tag(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 2.4), sofaMat), 'Front Living Area Sofa');
  frontSofa.position.set(-7.75, 0.54, 4.2);
  frontSofa.castShadow = true;
  floor1Group.add(frontSofa);
  const frontCoffee = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.40, 1.25), mahoganyMat);
  frontCoffee.position.set(-6.35, 0.37, 4.2);
  floor1Group.add(frontCoffee);

  // --- CENTER COLUMN: Front Dining Room | Mid Left-Climbing Stairs | Back-Center Living Room ---
  // Formal Dining Room (right of front door: x = -1.6..+1.5, z = 2.6..6.8)
  const diningTop = tag(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 1.25), mahoganyMat), 'Formal Dining Table');
  diningTop.position.set(-0.1, 0.92, 4.7);
  diningTop.castShadow = true;
  floor1Group.add(diningTop);
  for (const [lx, lz] of [[-1.0, 4.2], [0.8, 4.2], [-1.0, 5.2], [0.8, 5.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), mahoganyMat);
    leg.position.set(lx, 0.54, lz);
    floor1Group.add(leg);
  }

  // Center Staircase running RIGHT-TO-LEFT (arrow UP to the left, matching Dustin's sketch!)
  // Starts at x = +0.95 (bottom step) and climbs left to x = -3.45 (top at Floor 2, y = 3.35m)
  const stepCount = 15;
  for (let i = 0; i < stepCount; i++) {
    const tread = tag(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.32), woodFloorMat), 'Center Staircase');
    tread.position.set(0.95 - i * 0.30, 0.24 + i * (Y2 / stepCount), 1.05);
    tread.castShadow = true;
    tread.receiveShadow = true;
    floor1Group.add(tread);
  }
  // Half-wall under rear edge of stairs separating Stairs from Back-Center Living Room
  addWallTo(floor1Group, -1.25, 0.16, 0.32, 4.6, 0.16, 'Staircase Back Wall', interiorWallMat, 1.45);

  // Back-Center Main Living Room (x = -4.0..+1.5, z = -5.4..+0.2)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 3.0), new THREE.MeshStandardMaterial({color: 0x3b4454, roughness: 0.94}));
  rug.position.set(-1.3, 0.20, -2.5);
  floor1Group.add(rug);

  const sofaMain = tag(new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.72, 0.95), sofaMat), 'Main Living Room Sectional');
  sofaMain.position.set(-1.3, 0.54, -1.05);
  sofaMain.castShadow = true;
  floor1Group.add(sofaMain);
  const sofaChaise = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 2.2), sofaMat);
  sofaChaise.position.set(-2.3, 0.54, -2.15);
  sofaChaise.castShadow = true;
  floor1Group.add(sofaChaise);

  const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 0.92), mahoganyMat);
  coffeeTbl.position.set(-1.1, 0.38, -2.6);
  floor1Group.add(coffeeTbl);

  // Stone Fireplace + 75" TV on West wall of Center Living Room (x = -3.85, z = -3.1)
  const hearth = tag(new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.25, 2.05), stoneMat), 'Living Room Stone Fireplace');
  hearth.position.set(-3.72, 1.78, -3.1);
  hearth.castShadow = true;
  floor1Group.add(hearth);
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 2.25), mahoganyMat);
  mantle.position.set(-3.68, 1.65, -3.1);
  floor1Group.add(mantle);
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.82, 1.05),
    new THREE.MeshStandardMaterial({color: 0x1a120d, emissive: 0xff5a18, emissiveIntensity: 0.85}),
  );
  firebox.position.set(-3.45, 0.65, -3.1);
  floor1Group.add(firebox);
  const tv = tag(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 1.64), new THREE.MeshStandardMaterial({color: 0x0e1116, roughness: 0.18, metalness: 0.4})), '75" Living Room TV');
  tv.position.set(-3.36, 2.38, -3.1);
  floor1Group.add(tv);

  // Exterior Chimney Chase rising through roof (rear-left, matching IMG_7948!)
  const chimney = tag(new THREE.Mesh(new THREE.BoxGeometry(0.95, 8.8, 1.65), stuccoMat), 'Fireplace Chimney');
  chimney.position.set(-8.65, 4.55, -3.2);
  chimney.castShadow = true;
  root.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.8), darkMetalMat);
  chimneyCap.position.set(-8.65, 9.02, -3.2);
  root.add(chimneyCap);

  // DJ Corner in Back-Center Living Room by Lanai sliders
  const djDesk = tag(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.96, 0.72), darkMetalMat), 'Knight House DJ Booth');
  djDesk.position.set(0.35, 0.64, -4.75);
  floor1Group.add(djDesk);
  const djLight = new THREE.PointLight(0xff3d9e, 0.5, 11);
  djLight.position.set(0.35, 2.35, -4.5);
  floor1Group.add(djLight);

  // --- RIGHT-CENTER COLUMN: Front Laundry | Mid Kitchen (Cabinets + Island + Counter) | Rear Round Breakfast Nook ---
  // Laundry Room (Front-Right inside from Garage: x = +1.5..+6.2, z = +3.3..+6.8)
  addWallTo(floor1Group, 1.5, 0.16, 5.1, 0.18, 3.6, 'Dining-Laundry Wall', interiorWallMat, H1);
  addWallTo(floor1Group, 3.9, 0.16, 3.3, 4.8, 0.18, 'Laundry-Kitchen Wall', interiorWallMat, H1);
  for (const lx of [2.4, 3.35]) {
    const washer = tag(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.98, 0.78), cabinetMat), 'Washer / Dryer');
    washer.position.set(lx, 0.65, 6.25);
    floor1Group.add(washer);
  }
  const laundrySink = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.90, 0.65), cabinetMat), 'Laundry Utility Sink');
  laundrySink.position.set(4.5, 0.61, 6.32);
  floor1Group.add(laundrySink);

  // Kitchen Cabinets along Laundry Wall (z = +2.85) + Garage Wall (x = +5.85)
  const southCabinets = tag(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.92, 0.72), cabinetMat), 'Kitchen Cabinets (Front)');
  southCabinets.position.set(3.9, 0.62, 2.85);
  floor1Group.add(southCabinets);
  const southGranite = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.08, 0.78), graniteMat);
  southGranite.position.set(3.9, 1.10, 2.85);
  floor1Group.add(southGranite);
  const southUpperCabs = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.88, 0.42), cabinetMat);
  southUpperCabs.position.set(3.8, 2.28, 3.0);
  floor1Group.add(southUpperCabs);

  const eastCabinets = tag(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 5.1), cabinetMat), 'Kitchen Cabinets (Garage Wall)');
  eastCabinets.position.set(5.82, 0.62, 0.35);
  floor1Group.add(eastCabinets);
  const eastGranite = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 5.15), graniteMat), 'Kitchen Granite Counter');
  eastGranite.position.set(5.80, 1.10, 0.35);
  floor1Group.add(eastGranite);

  // Stainless French-Door Fridge + GE Range along Garage Wall
  const fridge = tag(new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.08, 0.92), steelMat), 'Stainless Fridge');
  fridge.position.set(5.72, 1.20, 2.15);
  fridge.castShadow = true;
  floor1Group.add(fridge);
  const stove = tag(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.92), steelMat), 'GE Stainless Range');
  stove.position.set(5.78, 0.64, 0.15);
  floor1Group.add(stove);

  // Center Kitchen Island (matching "Island" box in Dustin's sketch!)
  const islandBase = tag(new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.94, 2.45), islandBaseMat), 'Granite Kitchen Island');
  islandBase.position.set(3.65, 0.63, 0.35);
  islandBase.castShadow = true;
  floor1Group.add(islandBase);
  const islandTop = tag(new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 2.72), graniteMat), 'Granite Island Countertop');
  islandTop.position.set(3.65, 1.12, 0.35);
  islandTop.castShadow = true;
  floor1Group.add(islandTop);

  // Horizontal Peninsula "Counter" / Breakfast Bar across the back of Kitchen (z = -2.1, matching Dustin's sketch!)
  const barBase = tag(new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.94, 0.72), cabinetMat), 'Kitchen Counter / Breakfast Bar');
  barBase.position.set(4.15, 0.63, -2.05);
  barBase.castShadow = true;
  floor1Group.add(barBase);
  const barTop = tag(new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.09, 1.05), graniteMat), 'Breakfast Bar Granite Counter');
  barTop.position.set(4.15, 1.12, -2.15);
  barTop.castShadow = true;
  floor1Group.add(barTop);

  // Bar stools along the Breakfast Bar facing the Round Breakfast Nook
  const stoolMat = new THREE.MeshStandardMaterial({color: 0x3b2c22, roughness: 0.65});
  for (const sx of [2.65, 3.55, 4.45, 5.35]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.72, 8), darkMetalMat);
    leg.position.set(sx, 0.52, -2.82);
    floor1Group.add(leg);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.08, 12), stoolMat);
    seat.position.set(sx, 0.89, -2.82);
    floor1Group.add(seat);
  }

  // Round Breakfast Nook Table ("O" at rear-right of Kitchen in Dustin's sketch!)
  const nookPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.74, 12), mahoganyMat);
  nookPedestal.position.set(3.95, 0.53, -4.25);
  floor1Group.add(nookPedestal);
  const nookTop = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 24), mahoganyMat), 'Round Breakfast Nook Table');
  nookTop.position.set(3.95, 0.92, -4.25);
  nookTop.castShadow = true;
  floor1Group.add(nookTop);
  for (let ci = 0; ci < 4; ci++) {
    const ang = (ci / 4) * Math.PI * 2 + Math.PI / 4;
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), stoolMat);
    chair.position.set(3.95 + Math.cos(ang) * 0.95, 0.42, -4.25 + Math.sin(ang) * 0.95);
    floor1Group.add(chair);
  }

  // Red Solo cups on Granite Island & Breakfast Bar
  const cupGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.12, 10);
  const cupMat = new THREE.MeshStandardMaterial({color: 0xd92534, roughness: 0.35});
  for (const [cx, cz] of [[3.5, 0.8], [3.8, 0.5], [3.6, -0.3], [3.4, -2.1], [4.2, -2.2]]) {
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(cx, 1.22, cz);
    floor1Group.add(cup);
  }

  // Garage Beer-Pong Table inside 3-Car Garage!
  const pongTop = tag(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 2.45), new THREE.MeshStandardMaterial({color: 0x171a20, roughness: 0.4})), 'Garage Beer-Pong Table');
  pongTop.position.set(8.6, 0.92, 2.4);
  pongTop.castShadow = true;
  floor1Group.add(pongTop);

  // =========================================================================
  // 4. FLOOR 2 — EXACT LEFT-TO-RIGHT LAYOUT FROM DUSTIN:
  //    Up stairs to the left: Master Suite -> Movie Room w/ Projector -> Bedroom ->
  //    Corner Bedroom -> Hall Bathroom -> Bedroom -> Front Corner Bedroom,
  //    with the entire opposite front/center side OPEN TO DOWNSTAIRS!
  // =========================================================================
  // Floor 2 Slabs wrapping around the wide open-to-downstairs atrium (open at x=-3.8..+1.8, z=+1.6..+6.8)
  const f2MasterSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 12.6), woodFloorMat), 'Floor 2 Master Slab');
  f2MasterSlab.position.set(-6.1, Y2 - 0.11, 0.7);
  f2MasterSlab.receiveShadow = true;
  floor2Group.add(f2MasterSlab);

  const f2RearSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.22, 7.2), carpetMat), 'Floor 2 Rear Wing & Catwalk Slab');
  f2RearSlab.position.set(1.2, Y2 - 0.11, -1.9);
  f2RearSlab.receiveShadow = true;
  floor2Group.add(f2RearSlab);

  const f2EastSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 5.4), carpetMat), 'Floor 2 East Wing Slab');
  f2EastSlab.position.set(4.0, Y2 - 0.11, 4.2);
  f2EastSlab.receiveShadow = true;
  floor2Group.add(f2EastSlab);

  // L-Shaped Open Catwalk Railing overlooking the 2-Story Open-to-Downstairs Atrium!
  const catRailH = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.08), mahoganyMat);
  catRailH.position.set(-1.0, Y2 + 0.96, 1.65);
  floor2Group.add(catRailH);
  for (let bx = -3.7; bx <= 1.75; bx += 0.45) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 6), darkMetalMat);
    bal.position.set(bx, Y2 + 0.48, 1.65);
    floor2Group.add(bal);
  }
  const catRailV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 5.1), mahoganyMat);
  catRailV.position.set(1.75, Y2 + 0.96, 4.2);
  floor2Group.add(catRailV);
  for (let bz = 1.8; bz <= 6.6; bz += 0.48) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 6), darkMetalMat);
    bal.position.set(1.75, Y2 + 0.48, bz);
    floor2Group.add(bal);
  }

  // --- Floor 2 Exterior Walls ---
  addWallTo(floor2Group, -8.5, Y2, 0.7, 0.28, 12.6, 'West Stucco Wall (2F)', stuccoMat, H2);
  addWallTo(floor2Group, 6.3, Y2, 0.7, 0.28, 12.6, 'East Stucco Wall (2F)', stuccoMat, H2);
  addWallTo(floor2Group, -1.1, Y2, 6.9, 15.0, 0.28, 'Front Stucco Wall (2F)', stuccoMat, H2);
  // Rear wall (2F) with glass doors opening out to the HUGE Upstairs Balcony
  addWallTo(floor2Group, -6.9, Y2, -5.5, 3.4, 0.28, 'Rear Wall West (2F)', stuccoMat, H2);
  addWallTo(floor2Group, 4.8, Y2, -5.5, 3.2, 0.28, 'Rear Wall East (2F)', stuccoMat, H2);
  addWallTo(floor2Group, -1.1, Y2 + 2.45, -5.5, 8.6, 0.28, 'Balcony Slider Header (2F)', stuccoMat, 0.72);
  for (const bx of [-4.0, -1.2, 1.8]) {
    const bDoor = tag(new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.38, 0.07), glassMat), '2F Balcony Glass Door');
    bDoor.position.set(bx, Y2 + 1.22, -5.5);
    floor2Group.add(bDoor);
  }

  // Floor 2 Windows (matching front facade + east/west sides)
  addWindowTo(floor2Group, -6.5, Y2 + 1.65, 6.92, 2.0, 1.55, 0, '2F Master Bath Front Window');
  addWindowTo(floor2Group, -3.4, Y2 + 1.80, 6.92, 2.2, 1.95, 0, '2F Open Atrium Grand Window');
  addWindowTo(floor2Group, 0.1, Y2 + 1.80, 6.92, 2.1, 1.85, 0, '2F Open Atrium East Window');
  addWindowTo(floor2Group, 4.3, Y2 + 1.65, 6.92, 2.0, 1.55, 0, '2F Front Corner Bedroom Window');
  addWindowTo(floor2Group, -8.52, Y2 + 1.65, -2.0, 1.9, 1.55, Math.PI / 2, '2F Master West Window');
  addWindowTo(floor2Group, 6.32, Y2 + 1.65, -3.0, 1.8, 1.50, Math.PI / 2, '2F Corner Bedroom East Window');
  addWindowTo(floor2Group, 6.32, Y2 + 1.65, 2.8, 1.6, 1.45, Math.PI / 2, '2F Mid-East Bedroom Window');

  // 1) MASTER BEDROOM (Up stairs to the LEFT: x = -8.4..-3.8, z = -5.4..+6.8)
  addWallTo(floor2Group, -3.8, Y2, -1.6, 0.18, 7.6, 'Master Suite East Wall', interiorWallMat, H2);
  addWallTo(floor2Group, -3.8, Y2, 4.4, 0.18, 4.8, 'Master Bath Atrium Wall', interiorWallMat, H2);
  addWallTo(floor2Group, -6.1, Y2, 1.8, 4.6, 0.18, 'Master Bath Partition', interiorWallMat, H2);
  addBedTo(floor2Group, -6.4, Y2, -2.2, 'Bed 1 · Kelsey (Master Suite)', 0xd9a84e, Math.PI / 2, true);
  addRoomSignTo(floor2Group, -6.1, Y2 + 2.35, -5.25, 'MASTER · KELSEY', 'UP STAIRS LEFT · SUITE', 0);

  // Remodeled Master Bath (front-left of Master: dual-sink granite vanity + dual-head glass tiled shower!)
  const masterVanity = tag(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.90, 0.65), cabinetMat), 'Master Dual-Sink Granite Vanity');
  masterVanity.position.set(-6.5, Y2 + 0.45, 2.25);
  floor2Group.add(masterVanity);
  const masterVanityTop = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 0.72), graniteMat);
  masterVanityTop.position.set(-6.5, Y2 + 0.92, 2.25);
  floor2Group.add(masterVanityTop);
  const showerGlass = tag(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.25, 2.35), glassMat), 'Dual-Head Tiled Walk-In Shower');
  showerGlass.position.set(-5.8, Y2 + 1.15, 5.4);
  floor2Group.add(showerGlass);
  const showerTile = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 2.4), tileFloorMat);
  showerTile.position.set(-7.1, Y2 + 0.04, 5.4);
  floor2Group.add(showerTile);

  // 2) MOVIE ROOM WITH PROJECTOR SETUP (x = -3.8..-0.7, z = -5.4..-0.6)
  addWallTo(floor2Group, -0.7, Y2, -3.0, 0.18, 4.8, 'Movie Room East Wall', interiorWallMat, H2);
  addWallTo(floor2Group, -2.6, Y2, -0.6, 2.2, 0.18, 'Movie Room Hall Wall', interiorWallMat, H2);
  // Darkened theater rug + 120" Projector Screen + Ceiling Projector + Theater Recliner Couch!
  const movieRug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 3.6), new THREE.MeshStandardMaterial({color: 0x1e222b, roughness: 0.95}));
  movieRug.position.set(-2.25, Y2 + 0.02, -3.1);
  floor2Group.add(movieRug);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.48, 0.06), darkMetalMat);
  screenFrame.position.set(-2.25, Y2 + 1.55, -5.25);
  floor2Group.add(screenFrame);
  const projScreen = tag(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2.30, 1.32),
      new THREE.MeshBasicMaterial({map: makeSignTex('MOVIE ROOM', '120" PROJECTOR · UCF NIGHTS', '#0c1324', '#38e8ff')}),
    ),
    'Movie Room 120" Projector Screen',
  );
  projScreen.position.set(-2.25, Y2 + 1.55, -5.20);
  floor2Group.add(projScreen);
  // Ceiling-mounted Projector + subtle blue lens glow
  const projector = tag(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.36), darkMetalMat), 'Ceiling Movie Projector');
  projector.position.set(-2.25, Y2 + 2.85, -1.65);
  floor2Group.add(projector);
  const projLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({color: 0x8be9ff, emissive: 0x38e8ff, emissiveIntensity: 2.2}),
  );
  projLens.position.set(-2.25, Y2 + 2.84, -1.85);
  floor2Group.add(projLens);
  const theaterCouch = tag(new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.78, 0.98), new THREE.MeshStandardMaterial({color: 0x262930, roughness: 0.85})), 'Movie Room Theater Couch');
  theaterCouch.position.set(-2.25, Y2 + 0.40, -1.95);
  theaterCouch.castShadow = true;
  floor2Group.add(theaterCouch);

  // 3) REAR BEDROOM (x = -0.7..+2.3, z = -5.4..-0.6) — Bed 4 · Roddy
  addWallTo(floor2Group, 2.3, Y2, -3.0, 0.18, 4.8, 'Bed 4-Corner Partition', interiorWallMat, H2);
  addWallTo(floor2Group, 0.5, Y2, -0.6, 2.2, 0.18, 'Bed 4 Hall Wall', interiorWallMat, H2);
  addBedTo(floor2Group, 0.8, Y2, -3.4, 'Bed 4 · Roddy (2F Rear)', 0x8c3b55, 0, false);
  addRoomSignTo(floor2Group, 0.8, Y2 + 2.35, -5.25, 'BED 4 · RODDY', '2F REAR BEDROOM', 0);

  // 4) REAR-RIGHT CORNER BEDROOM (x = +2.3..+6.2, z = -5.4..-0.8) — Bed 3 · Dustin (Your Room!)
  addWallTo(floor2Group, 4.3, Y2, -0.8, 3.9, 0.18, 'Corner Bed-Bath Wall', interiorWallMat, H2);
  addBedTo(floor2Group, 4.7, Y2, -3.2, 'Bed 3 · Dustin (2F Corner)', 0x2c6fb8, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.3, Y2 + 2.35, -5.25, 'BED 3 · DUSTIN', '2F CORNER BEDROOM', 0);

  // 5) UPSTAIRS HALL BATHROOM (x = +3.1..+6.2, z = -0.8..+1.5)
  addWallTo(floor2Group, 3.1, Y2, 0.5, 0.18, 1.9, '2F Hall Bath West Wall', interiorWallMat, H2);
  addWallTo(floor2Group, 4.7, Y2, 1.5, 3.1, 0.18, '2F Hall Bath South Wall', interiorWallMat, H2);
  const bath2Tile = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.05, 2.2), tileFloorMat);
  bath2Tile.position.set(4.65, Y2 + 0.03, 0.35);
  floor2Group.add(bath2Tile);
  const bath2Vanity = tag(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 1.45), cabinetMat), '2F Hall Bath Vanity');
  bath2Vanity.position.set(5.85, Y2 + 0.45, 0.45);
  floor2Group.add(bath2Vanity);
  const bath2Top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 1.50), graniteMat);
  bath2Top.position.set(5.85, Y2 + 0.91, 0.45);
  floor2Group.add(bath2Top);
  const bath2Tub = tag(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.82), cabinetMat), '2F Hall Bath Tub/Shower');
  bath2Tub.position.set(4.2, Y2 + 0.28, -0.30);
  floor2Group.add(bath2Tub);

  // 6) MID-EAST BEDROOM (x = +2.8..+6.2, z = +1.5..+4.1) — Bed 5 · Trevor
  addWallTo(floor2Group, 2.8, Y2, 2.9, 0.18, 2.0, 'Bed 5 Hall Wall', interiorWallMat, H2);
  addWallTo(floor2Group, 4.5, Y2, 4.1, 3.4, 0.18, 'Bed 5-FrontCorner Wall', interiorWallMat, H2);
  addBedTo(floor2Group, 4.8, Y2, 2.8, 'Bed 5 · Trevor (2F Mid-East)', 0x7a5c9e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 6.08, Y2 + 2.35, 2.8, 'BED 5 · TREVOR', '2F EAST BEDROOM', -Math.PI / 2);

  // 7) FRONT-RIGHT CORNER BEDROOM (x = +2.8..+6.2, z = +4.1..+6.8) — Bed 2 · Taran
  addWallTo(floor2Group, 2.8, Y2, 5.6, 0.18, 2.2, 'Bed 2 Hall Wall', interiorWallMat, H2);
  addBedTo(floor2Group, 4.8, Y2, 5.4, 'Bed 2 · Taran (2F Front Corner)', 0x3b8c6e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.5, Y2 + 2.35, 6.65, 'BED 2 · TARAN', '2F FRONT CORNER', Math.PI);

  // =========================================================================
  // 5. SCREENED LANAI (1F) + HUGE UPSTAIRS BALCONY (2F) + WOODED BACKYARD!
  // =========================================================================
  // 1F Screened Lanai Floor (x = -7.8..5.8, z = -10.4..-5.5)
  const lanaiFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.18, 5.1), paverMat), 'Screened Lanai Floor');
  lanaiFloor.position.set(-1.0, 0.09, -8.0);
  lanaiFloor.receiveShadow = true;
  floor1Group.add(lanaiFloor);

  // Bronze Screen Enclosure Posts + Fine Screen Mesh Panels (with open rear exit to yard)
  for (const px of [-7.75, -3.5, 1.5, 5.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, H1 + 0.1, 0.16), darkMetalMat);
    post.position.set(px, H1 / 2 + 0.12, -10.45);
    post.castShadow = true;
    floor1Group.add(post);
  }
  const lanaiScreenL = new THREE.Mesh(new THREE.PlaneGeometry(4.9, H1), screenMeshMat);
  lanaiScreenL.position.set(-7.75, H1 / 2 + 0.12, -8.0);
  lanaiScreenL.rotation.y = Math.PI / 2;
  floor1Group.add(lanaiScreenL);
  const lanaiScreenR = new THREE.Mesh(new THREE.PlaneGeometry(4.9, H1), screenMeshMat);
  lanaiScreenR.position.set(5.75, H1 / 2 + 0.12, -8.0);
  lanaiScreenR.rotation.y = Math.PI / 2;
  floor1Group.add(lanaiScreenR);

  // Knight House Banner under Lanai / Balcony Facia
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.88),
    new THREE.MeshBasicMaterial({map: makeSignTex('KNIGHT HOUSE', '14431 STAMFORD CIR · UCF', '#0e1016', '#e0b741'), side: THREE.DoubleSide}),
  );
  banner.position.set(-1.0, 2.72, -10.56);
  banner.rotation.y = Math.PI;
  root.add(banner);

  // HUGE Upstairs Balcony directly over the Screened Lanai (y = 3.35 m, x = -7.8..5.8, z = -10.5..-5.5)!
  const balconyDeck = tag(new THREE.Mesh(new THREE.BoxGeometry(13.9, 0.24, 5.2), deckWoodMat), 'Huge Upstairs Balcony');
  balconyDeck.position.set(-1.0, Y2 - 0.05, -8.0);
  balconyDeck.castShadow = true;
  balconyDeck.receiveShadow = true;
  floor2Group.add(balconyDeck);

  // Balcony Wrought-Iron Railings
  const railBack = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.07, 0.07), darkMetalMat);
  railBack.position.set(-1.0, Y2 + 1.05, -10.48);
  floor2Group.add(railBack);
  for (let rx = -7.7; rx <= 5.7; rx += 0.45) {
    const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.02, 6), darkMetalMat);
    picket.position.set(rx, Y2 + 0.54, -10.48);
    floor2Group.add(picket);
  }
  for (const sx of [-7.75, 5.75]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 5.0), darkMetalMat);
    sideRail.position.set(sx, Y2 + 1.05, -8.0);
    floor2Group.add(sideRail);
    for (let rz = -10.2; rz <= -5.8; rz += 0.45) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.02, 6), darkMetalMat);
      sp.position.set(sx, Y2 + 0.54, rz);
      floor2Group.add(sp);
    }
  }
  // Upstairs Balcony Lounge Chairs & Cooler
  const loungerMat = new THREE.MeshStandardMaterial({color: 0xe3dcd0, roughness: 0.78});
  for (const bx of [-5.8, -3.6, 2.2, 4.2]) {
    const ch = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 1.65), loungerMat), 'Balcony Lounge Chair');
    ch.position.set(bx, Y2 + 0.25, -8.4);
    ch.castShadow = true;
    floor2Group.add(ch);
  }
  const cooler = tag(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.48), new THREE.MeshStandardMaterial({color: 0x1e6ab5, roughness: 0.42})), 'Balcony Party Cooler');
  cooler.position.set(-1.0, Y2 + 0.34, -7.2);
  floor2Group.add(cooler);

  // Backyard Extended Paver Patio + Stone Firepit + Glowing Embers!
  const yardPatio = tag(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.10, 6.4), paverMat), 'Backyard Party Patio');
  yardPatio.position.set(-1.0, 0.05, -13.6);
  yardPatio.receiveShadow = true;
  root.add(yardPatio);

  // Stone Firepit at (-4.2, 0, -14.2)
  const firepitRing = tag(new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, 0.46, 16), stoneMat), 'Backyard Stone Firepit');
  firepitRing.position.set(-4.2, 0.28, -14.2);
  firepitRing.castShadow = true;
  root.add(firepitRing);
  const fireLight = new THREE.PointLight(0xff7426, 1.25, 14);
  fireLight.position.set(-4.2, 0.95, -14.2);
  root.add(fireLight);
  const flameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.85, 8),
    new THREE.MeshBasicMaterial({color: 0xff8c2b, transparent: true, opacity: 0.88}),
  );
  flameMesh.position.set(-4.2, 0.72, -14.2);
  root.add(flameMesh);

  const emberCount = 26;
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);
  const emberVel = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 0.65;
    emberPos[i * 3 + 1] = Math.random() * 2.4;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
    emberVel[i] = 0.5 + Math.random() * 0.8;
  }
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({color: 0xffae42, size: 0.08, transparent: true, opacity: 0.92}));
  embers.position.set(-4.2, 0.45, -14.2);
  root.add(embers);

  // Outdoor Backyard String Edison Lights (along Balcony Rail & Patio)
  const edisonLights = [];
  const bulbMat = new THREE.MeshStandardMaterial({color: 0xffe4a8, emissive: 0xffb74d, emissiveIntensity: 1.1});
  for (let i = 0; i < 11; i++) {
    const bx = -7.0 + i * 1.22;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bulbMat);
    bulb.position.set(bx, Y2 + 1.18 - Math.sin((i / 10) * Math.PI) * 0.14, -10.55);
    root.add(bulb);
  }
  for (const ex of [-5.2, -1.0, 3.2]) {
    const pl = new THREE.PointLight(0xffb85c, 0.62, 13);
    pl.position.set(ex, 3.0, -9.2);
    root.add(pl);
    edisonLights.push(pl);
  }
  // Warm interior architectural lights (Kitchen, Family Room, Foyer, Master)
  const interiorLights = [];
  for (const [ix, iy, iz] of [[3.2, 2.9, -2.0], [-4.2, 2.9, -2.2], [-1.2, 5.6, 4.0], [-5.2, 6.0, -2.0]]) {
    const il = new THREE.PointLight(0xffe0b2, 0.65, 12);
    il.position.set(ix, iy, iz);
    root.add(il);
    interiorLights.push(il);
  }

  // Cedar Privacy Fence enclosing wooded backyard
  const fenceMat = new THREE.MeshStandardMaterial({color: 0x7b5d42, roughness: 0.90});
  addWallTo(root, -11.8, 0, -12.6, 0.16, 15.2, 'West Privacy Fence', fenceMat, 2.0);
  addWallTo(root, 12.6, 0, -12.6, 0.16, 15.2, 'East Privacy Fence', fenceMat, 2.0);
  addWallTo(root, 0.4, 0, -20.2, 24.6, 0.16, 'Back Privacy Fence', fenceMat, 2.0);

  // =========================================================================
  // 6. DARK CHARCOAL SHINGLE HIP ROOF SYSTEM (Matching IMG_7948 Satellite!)
  // =========================================================================
  // Main 2-Story Hip Roof (centered over main 2-story volume)
  const mainRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(12.2, 3.35, 4), shingleMat), 'Main 2F Charcoal Hip Roof');
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.02, 1.0, 0.88);
  mainRoof.position.set(-1.1, YROOF + 1.65, 0.7);
  mainRoof.castShadow = true;
  roofGroup.add(mainRoof);

  // Front-Left Projecting Entry Portico Hip Roof (aligned with x = -3.4 front entry!)
  const porticoRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), shingleMat), 'Front Portico Hip Roof');
  porticoRoof.rotation.y = Math.PI / 4;
  porticoRoof.scale.set(1.05, 1.0, 0.92);
  porticoRoof.position.set(-3.4, YROOF + 1.05, 6.8);
  porticoRoof.castShadow = true;
  roofGroup.add(porticoRoof);

  // Side-Entry 3-Car Garage 1-Story Hip Roof (on the RIGHT facing cul-de-sac!)
  const garageRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.25, 4), shingleMat), '3-Car Garage Hip Roof');
  garageRoof.rotation.y = Math.PI / 4;
  garageRoof.scale.set(0.84, 1.0, 1.16);
  garageRoof.position.set(9.45, H1 + 1.28, 2.95);
  garageRoof.castShadow = true;
  roofGroup.add(garageRoof);

  // White Fascia & Eaves Trim Band
  const fascia2F = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.24, 13.8), trimMat);
  fascia2F.position.set(-1.1, YROOF + 0.02, 0.7);
  roofGroup.add(fascia2F);

  const fasciaGarage = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.22, 10.4), trimMat);
  fasciaGarage.position.set(9.45, H1 + 0.22, 2.95);
  roofGroup.add(fasciaGarage);

  // =========================================================================
  // 7. SIGNATURE FLORIDA LIVE OAKS + QUEEN PALMS + PARKED CARS ON CUL-DE-SAC
  // =========================================================================
  const trees = [];
  // Giant signature mature Live Oak right on front-right between front walkway & cul-de-sac driveway (from IMG_7948!)
  const oakSpecs = [
    [1, 9.8, 13.5, 0.94],   // Signature front-right mature Live Oak framing driveway!
    [2, -12.6, 6.2, 1.05],  // Left front yard oak
    [3, -14.2, -9.8, 1.25], // Backyard west canopy
    [4, -8.5, -21.8, 1.35], // Backyard deep woods west
    [5, 0.8, -22.5, 1.30],  // Backyard deep woods center
    [6, 10.2, -21.2, 1.25], // Backyard deep woods east
    [7, 15.2, -9.5, 1.15],  // Side east canopy
  ];
  for (const [seed, ox, oz, sc] of oakSpecs) {
    const oak = buildLiveOak(seed, sc);
    oak.position.set(ox, 0, oz);
    root.add(oak);
    trees.push(oak);
  }

  for (const [idx, px, pz] of [
    [1, -9.6, 12.8],
    [2, 14.4, -15.5],
    [3, -13.2, -16.2],
  ]) {
    const palm = buildPalmTree(idx);
    palm.position.set(px, 0, pz);
    root.add(palm);
    trees.push(palm);
  }

  // Parked Vehicles on the Side-Entry 3-Car Cul-de-Sac Driveway!
  const pickup = buildVehicle(0x1e2530, true);
  pickup.position.set(16.6, 0.08, 1.6);
  pickup.rotation.y = Math.PI / 2 - 0.08;
  root.add(pickup);

  const sedan = buildVehicle(0xb82936, false);
  sedan.position.set(17.2, 0.08, 5.4);
  sedan.rotation.y = Math.PI / 2 + 0.06;
  root.add(sedan);

  // --- Persistent Party Clutter Group ---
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
          rut.position.set(item.x + dx, 0.05, item.z);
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
            0.22,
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

  const sun = new THREE.DirectionalLight(0xffe4c4, 1.78);
  sun.position.set(-24, 18, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 96;
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xc2dcff, 0.44);
  fillLight.position.set(18, 12, -16);
  scene.add(fillLight);

  const skyUniforms = {
    uTop: {value: new THREE.Color(0x264882)},
    uMid: {value: new THREE.Color(0xd97352)},
    uHorizon: {value: new THREE.Color(0xffb76b)},
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(110, 24, 16),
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

  // True-HDR PMREM IBL
  const pmrem = new THREE.PMREMGenerator(renderer);
  let activeEnvRT = null;
  function rebuildEnv(preset) {
    const isNight = preset.sunIntensity < 0.5;
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(isNight ? 0x0b1224 : 0x26354a);
    const addHdr = (w, h, r, g, b, pos) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({color: new THREE.Color().setRGB(r, g, b), side: THREE.DoubleSide}),
      );
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    if (isNight) {
      addHdr(14, 8, 2.8, 2.0, 1.1, [8, 8, -8]);
      addHdr(12, 8, 0.9, 1.9, 3.2, [-10, 6, 8]);
      addHdr(16, 16, 0.5, 0.8, 1.5, [0, 14, 0]);
    } else {
      addHdr(16, 10, 4.4, 3.7, 3.0, [-10, 10, 10]);
      addHdr(14, 9, 2.2, 2.7, 3.4, [12, 7, -10]);
      addHdr(18, 18, 2.8, 3.0, 3.2, [0, 14, 0]);
    }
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
    for (const il of interiorLights) il.intensity = p.interiorIntensity ?? 0.65;
    bulbMat.emissiveIntensity = 0.35 + p.edisonIntensity * 1.3;
    sconceMat.emissiveIntensity = 0.35 + p.edisonIntensity * 1.4;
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

  let cutawayMode = 0; // 0 = Full 2-Story, 1 = Floor 2 Cutaway (Roof off), 2 = Floor 1 Cutaway (Roof + Floor 2 off)
  function setCutaway(mode) {
    if (typeof mode === 'boolean') cutawayMode = mode ? 2 : 0;
    else cutawayMode = Math.max(0, Math.min(2, Number(mode) || 0));
    roofGroup.visible = cutawayMode === 0;
    floor2Group.visible = cutawayMode < 2;
    return cutawayMode;
  }

  function updateEnvironment(dt, elapsed, partyEnergy = 40) {
    for (const t of trees) {
      const c = t.userData.crown;
      const s = t.userData.seed;
      const amp = t.userData.isOak ? 0.014 : 0.042;
      c.rotation.z = Math.sin(elapsed * 1.1 + s) * amp;
      c.rotation.x = Math.cos(elapsed * 0.85 + s * 1.3) * (amp * 0.8);
    }
    const baseFire = LIGHTING_PRESETS[currentPresetKey].fireIntensity;
    if (baseFire > 0.3) {
      fireLight.intensity = baseFire * (0.85 + Math.sin(elapsed * 11.3) * 0.12 + Math.cos(elapsed * 17.7) * 0.08);
      flameMesh.scale.set(1, 0.88 + Math.sin(elapsed * 14) * 0.16, 1);
      const arr = emberGeo.attributes.position.array;
      for (let i = 0; i < emberCount; i++) {
        arr[i * 3 + 1] += emberVel[i] * dt;
        arr[i * 3] += Math.sin(elapsed * 3 + i) * 0.18 * dt;
        if (arr[i * 3 + 1] > 2.9) {
          arr[i * 3] = (Math.random() - 0.5) * 0.65;
          arr[i * 3 + 1] = 0.2;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;
    }
    const djBase = LIGHTING_PRESETS[currentPresetKey].djIntensity;
    const pulse = 0.75 + Math.sin(elapsed * (4.5 + partyEnergy * 0.06)) * 0.35;
    djLight.intensity = djBase * pulse * (0.6 + partyEnergy / 80);
    djLight.color.setHSL((elapsed * 0.12) % 1, 0.92, 0.56);
  }

  return {
    root,
    floor1Group,
    floor2Group,
    roofGroup,
    pickables,
    applyLighting,
    syncClutter,
    addPinMarker,
    updateEnvironment,
    setCutaway,
    getCutaway: () => cutawayMode,
  };
}
