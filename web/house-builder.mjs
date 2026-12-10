// Photorealistic 2-Story 14431 Stamford Cir (University Estates · UCF East Orlando) Scene Loader (Three.js r128).
// Loads Blender 4.0.2 beveled architectural GLBs (house_f1.glb, house_f2.glb, house_roof.glb) with:
//   - 1024px Photographic PBR Albedo + 512px Normal Maps (stucco, charcoal shingles, ledger stone, European oak,
//     Giallo granite, travertine pavers, St. Augustine grass, asphalt street)
//   - True Cycles Raytraced 1.65m Ambient Occlusion maps baked onto UV2 (ao_floor1.jpg, ao_floor2.jpg, ao_roof.jpg)
//   - Photorealistic 2048x1024 Florida Golden-Hour Sunset Skybox
//   - Meshy-7.5 Sculpted 3D Hero Props (Lifted F-150 Pickup, Crimson Sport Sedan, Luxury Tufted L-Sectional,
//     Gnarled Mossy Florida Live Oak enhanced with dense instanced leaf canopy)
//   - Preserves 100% of Dustin's Floor 1 + Floor 2 room layout & 3-state Cutaway (Full / 2F Open / 1F Open).

import {
  createHouseMaterials,
  loadAoTex,
  loadLightMapTex,
  makeSignTex,
  makePlaqueTex,
  makeMovieScreenTex,
  makeTvScreenTex,
  makeSoftGlowTex,
  makeFlameTex,
} from './house-materials.mjs';
import {
  buildRealisticPalm,
  buildLandscapeBed,
  buildDetailedBed,
  buildKitchenIslandExtras,
  buildBarStool,
  buildChandelier,
  buildCeilingFan,
  buildTheaterRow,
  buildDJBooth,
  buildMailbox,
} from './house-props.mjs';

export const LIGHTING_PRESETS = {
  Golden_Hour_PreGame: {
    label: 'Golden Hour Pre-Game',
    short: 'Golden Hour',
    skyTint: 0xffffff,
    skyBrightness: 1.0,
    fogColor: 0xc27e58,
    fogDensity: 0.0052,
    sunColor: 0xffe2bc,
    sunIntensity: 1.92,
    sunPos: [-24, 17, 22],
    hemiSky: 0xc6ddff,
    hemiGround: 0x45392e,
    hemiIntensity: 0.68,
    fillColor: 0xbad7ff,
    fillIntensity: 0.45,
    edisonIntensity: 0.72,
    interiorIntensity: 0.78,
    djIntensity: 0.45,
    fireIntensity: 1.35,
    asphaltRoughness: 0.76,
    exposure: 0.98,
  },
  '11PM_Rager_Night': {
    label: '11 PM Rager Night',
    short: '11PM Rager',
    skyTint: 0x162448,
    skyBrightness: 0.24,
    fogColor: 0x070e1d,
    fogDensity: 0.0095,
    sunColor: 0x628ad8,
    sunIntensity: 0.26,
    sunPos: [18, 28, -16],
    hemiSky: 0x223462,
    hemiGround: 0x100d16,
    hemiIntensity: 0.28,
    fillColor: 0x5c85c8,
    fillIntensity: 0.20,
    edisonIntensity: 1.35,
    interiorIntensity: 1.25,
    djIntensity: 1.70,
    fireIntensity: 2.10,
    asphaltRoughness: 0.62,
    exposure: 1.0,
  },
  '230AM_Aftermath': {
    label: '2:30 AM Rain Aftermath',
    short: '2:30AM Rain',
    skyTint: 0x1d2d45,
    skyBrightness: 0.30,
    fogColor: 0x0f1a2b,
    fogDensity: 0.013,
    sunColor: 0x7fa2d8,
    sunIntensity: 0.22,
    sunPos: [10, 22, 18],
    hemiSky: 0x2c4463,
    hemiGround: 0x0e131c,
    hemiIntensity: 0.32,
    fillColor: 0x6280ad,
    fillIntensity: 0.22,
    edisonIntensity: 0.82,
    interiorIntensity: 0.78,
    djIntensity: 0.55,
    fireIntensity: 0.80,
    asphaltRoughness: 0.14,
    exposure: 0.98,
  },
  Sunday_Noon_Recovery: {
    label: 'Sunday Noon Recovery',
    short: 'Sunday Noon',
    skyTint: 0x9ed4ff,
    skyBrightness: 1.15,
    fogColor: 0xb2d5f4,
    fogDensity: 0.0036,
    sunColor: 0xfff8ec,
    sunIntensity: 2.05,
    sunPos: [14, 38, 16],
    hemiSky: 0xd4eaff,
    hemiGround: 0x615548,
    hemiIntensity: 0.78,
    fillColor: 0xd8ecff,
    fillIntensity: 0.50,
    edisonIntensity: 0.08,
    interiorIntensity: 0.45,
    djIntensity: 0.08,
    fireIntensity: 0.12,
    asphaltRoughness: 0.82,
    exposure: 0.96,
  },
};

export const ROOM_WAYPOINTS = {
  exterior: {label: 'Front Yard', pos: [4.2, 2.55, 22.8], look: [-0.4, 3.6, 4.0], cutaway: 0},
  lanai: {label: 'Lanai & Yard', pos: [-1.2, 2.2, -16.8], look: [-0.8, 2.6, -7.2], cutaway: 0},
  pool: {label: 'Backyard Hero', pos: [-0.8, 2.35, -18.2], look: [-1.0, 2.2, -9.8], cutaway: 0},
  firepit: {label: 'Firepit Circle', pos: [-0.6, 1.85, -17.2], look: [-4.2, 1.25, -14.2], cutaway: 0},
  balcony: {label: '2F Balcony', pos: [-5.8, 5.0, -9.2], look: [2.8, 4.4, -7.6], cutaway: 0},
  kitchen: {label: 'Kitchen & Nook', pos: [2.3, 1.75, -5.0], look: [4.1, 1.25, 0.8], cutaway: 0},
  living: {label: 'Main Living Rm', pos: [-0.4, 1.72, -0.3], look: [-2.4, 1.35, -4.6], cutaway: 0},
  dj: {label: 'Living & DJ', pos: [1.6, 1.78, -0.5], look: [-1.8, 1.35, -3.9], cutaway: 0},
  foyer: {label: 'Entry & Stairs', pos: [-3.2, 1.75, 5.9], look: [-0.8, 2.4, 0.8], cutaway: 0},
  kelsey: {label: '2F Master · Kelsey', pos: [-4.4, 5.0, -0.4], look: [-7.2, 4.4, -3.2], cutaway: 0},
  movie: {label: '2F Movie Room', pos: [-2.25, 5.0, -0.9], look: [-2.25, 4.75, -5.2], cutaway: 0},
  dustin: {label: '2F Corner · Dustin', pos: [2.7, 5.0, -1.2], look: [5.0, 4.3, -3.8], cutaway: 0},
  garage: {label: '3-Car Garage', pos: [19.4, 2.45, 9.6], look: [11.2, 1.9, 3.0], cutaway: 0},
  pong: {label: 'Garage Pong', pos: [12.4, 1.95, 5.2], look: [8.4, 1.25, 2.3], cutaway: 0},
  floor2: {label: '2F Cutaway', pos: [1.8, 21.8, 16.5], look: [-0.5, 3.6, 0.2], cutaway: 1},
  drone: {label: '1F Cutaway', pos: [1.8, 22.8, 16.5], look: [0.5, 0.5, -0.2], cutaway: 2},
};

async function parseGlbSafe(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  const prevBitmap = window.createImageBitmap;
  window.createImageBitmap = undefined;
  try {
    return await new Promise((ok, no) => new THREE.GLTFLoader().parse(buf, url, ok, no));
  } finally {
    window.createImageBitmap = prevBitmap;
  }
}

function fixLoadedPbrProp(model, envIntensity = 0.78) {
  model.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const hasVT = Boolean(o.geometry?.attributes?.tangent);
    for (const m of mats) {
      if (!m) continue;
      if (m.map) m.map.encoding = THREE.sRGBEncoding;
      if (m.normalMap && m.normalScale) {
        const s = Math.abs(m.normalScale.x || 1);
        m.normalScale.set(s, hasVT ? s : -s);
      }
      m.envMapIntensity = envIntensity;
      m.needsUpdate = true;
    }
  });
}

function normalizePropToSize(model, targetDim, axis = 'max') {
  const box = new THREE.Box3().setFromObject(model);
  const sz = box.getSize(new THREE.Vector3());
  const cur = axis === 'y' ? sz.y : axis === 'z' ? sz.z : axis === 'x' ? sz.x : Math.max(sz.x, sz.y, sz.z);
  const s = targetDim / Math.max(cur, 0.001);
  model.scale.setScalar(s);
  const box2 = new THREE.Box3().setFromObject(model);
  model.position.set(
    -(box2.min.x + box2.max.x) / 2,
    -box2.min.y,
    -(box2.min.z + box2.max.z) / 2,
  );
  const wrap = new THREE.Group();
  wrap.add(model);
  return wrap;
}

export function buildKnightHouseScene(scene, renderer) {
  const mats = createHouseMaterials();
  const {
    stoneMat, graniteMat, concreteMat, drivewayMat, lawnMat, asphaltMat,
    rugMat, subwayMat, darkMetalMat, glassMat, clearGlassMat, screenMeshMat,
    cabinetMat, islandBaseMat, steelMat, mahoganyMat, fenceMat, trimMat,
    tileFloorMat, oakLeafMat, byBlenderName, skySunsetTex,
  } = mats;

  const root = new THREE.Group();
  root.name = '14431 Stamford Cir (Knight House)';
  scene.add(root);

  const pickables = [];
  const tag = (mesh, label) => {
    mesh.name = label;
    pickables.push(mesh);
    return mesh;
  };

  const H1 = 3.25;
  const Y2 = 3.35;

  const floor1Group = new THREE.Group();
  floor1Group.name = 'Floor 1 (Ground)';
  root.add(floor1Group);

  const floor2Group = new THREE.Group();
  floor2Group.name = 'Floor 2 (Upstairs)';
  root.add(floor2Group);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Charcoal Shingle Hip Roof';
  root.add(roofGroup);

  function addBedTo(parent, x, yBase, z, label, accentHex, rotY = 0, isKing = false) {
    const bed = buildDetailedBed(mats, accentHex, isKing);
    bed.position.set(x, yBase, z);
    bed.rotation.y = rotY;
    bed.traverse(o => { if (o.isMesh) { o.name = label; pickables.push(o); } });
    parent.add(bed);
    return bed;
  }

  function addRoomSignTo() {
    // Removed floating debug room banners for photorealistic residential interiors
  }

  // =========================================================================
  // 1. PHOTOREALISTIC SITE: ST. AUGUSTINE LAWN, STAMFORD CIR CUL-DE-SAC, DRIVEWAY
  // =========================================================================
  const lawn = tag(new THREE.Mesh(new THREE.PlaneGeometry(130, 130), lawnMat), 'Stamford Cir Lawn');
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  root.add(lawn);

  const road = tag(new THREE.Mesh(new THREE.PlaneGeometry(78, 8.8), asphaltMat), 'Stamford Cir Street');
  road.rotation.x = -Math.PI / 2;
  road.position.set(-14, 0.02, 20.6);
  road.receiveShadow = true;
  root.add(road);

  const culDeSac = tag(new THREE.Mesh(new THREE.CircleGeometry(10.8, 48), asphaltMat), 'Stamford Cir Cul-de-Sac');
  culDeSac.rotation.x = -Math.PI / 2;
  culDeSac.position.set(22.5, 0.025, 16.5);
  culDeSac.receiveShadow = true;
  root.add(culDeSac);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(58, 0.14, 0.28), concreteMat);
  curb.position.set(-12, 0.07, 16.25);
  curb.receiveShadow = true;
  root.add(curb);

  const sidewalk = tag(new THREE.Mesh(new THREE.BoxGeometry(58, 0.07, 1.45), drivewayMat), 'Stamford Cir Sidewalk');
  sidewalk.position.set(-12, 0.035, 15.2);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  const frontWalk = tag(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 9.2), drivewayMat), 'Front Entry Walkway');
  frontWalk.position.set(-3.4, 0.04, 11.1);
  frontWalk.receiveShadow = true;
  root.add(frontWalk);

  const drivewayMain = tag(new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 10.6), drivewayMat), '3-Car Cul-de-Sac Driveway');
  drivewayMain.position.set(17.5, 0.04, 4.4);
  drivewayMain.receiveShadow = true;
  root.add(drivewayMain);

  const drivewayApron = tag(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.2), drivewayMat), 'Cul-de-Sac Driveway Apron');
  drivewayApron.position.set(19.8, 0.038, 10.8);
  drivewayApron.rotation.y = -0.26;
  drivewayApron.receiveShadow = true;
  root.add(drivewayApron);

  const mailbox = buildMailbox(mats);
  mailbox.position.set(1.2, 0.04, 15.8);
  root.add(mailbox);

  // Foundation Mulch & Alpha-Leaf Shrub Beds
  for (const [bx, bz, w] of [[-6.9, 7.85, 3.6], [2.4, 7.85, 6.4], [9.5, 8.65, 5.8]]) {
    const bed = buildLandscapeBed(w, 1.45, mats, Math.abs(Math.round(bx * 10)) + 1);
    bed.position.set(bx, 0.02, bz);
    root.add(bed);
  }

  // Cedar Privacy Fence + Posts & Cap Rail (seals backyard & side horizons cleanly)
  const fencePostMat = new THREE.MeshStandardMaterial({color: 0x6f4b32, roughness: 0.88});
  const addFence = (x, z, w, d, label) => {
    const f = tag(new THREE.Mesh(new THREE.BoxGeometry(w, 2.05, d), fenceMat), label);
    f.position.set(x, 1.02, z);
    f.castShadow = true;
    f.receiveShadow = true;
    root.add(f);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), fencePostMat);
    cap.position.set(x, 2.06, z);
    root.add(cap);
    const isZ = d > w;
    const span = isZ ? d : w;
    const steps = Math.max(2, Math.round(span / 2.6));
    for (let i = 0; i <= steps; i++) {
      const offset = -span / 2 + (i / steps) * span;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.18, 0.14), fencePostMat);
      post.position.set(isZ ? x : x + offset, 1.09, isZ ? z + offset : z);
      post.castShadow = true;
      root.add(post);
    }
  };
  addFence(-11.8, -7.8, 0.16, 24.8, 'West Privacy Fence');
  addFence(12.6, -7.8, 0.16, 24.8, 'East Privacy Fence');
  addFence(0.4, -20.2, 24.6, 0.16, 'Back Privacy Fence');

  // Lush Florida Perimeter Hedgerow & Neighboring University Estates House Silhouettes (removes empty void horizon)
  const hedgeMat = new THREE.MeshStandardMaterial({color: 0x1e3f1f, roughness: 0.96, flatShading: true, envMapIntensity: 0.10});
  const hedgeGeo = new THREE.DodecahedronGeometry(0.95, 1);
  const hedgeSpecs = [];
  for (let hx = -11.0; hx <= 11.8; hx += 1.55) {
    hedgeSpecs.push([hx, -19.5, 1.05], [hx + 0.4, -21.2, 1.35]);
  }
  for (let hz = -19.0; hz <= 4.0; hz += 1.65) {
    hedgeSpecs.push([-11.2, hz, 0.92], [-12.6, hz, 1.2], [11.9, hz, 0.92], [13.4, hz, 1.25]);
  }
  const hedgeInst = new THREE.InstancedMesh(hedgeGeo, hedgeMat, hedgeSpecs.length);
  hedgeInst.castShadow = true;
  hedgeInst.receiveShadow = true;
  {
    const hd = new THREE.Object3D();
    hedgeSpecs.forEach(([hx, hz, sc], idx) => {
      hd.position.set(hx, sc * 0.48, hz);
      hd.rotation.set(0, idx * 0.9, 0);
      hd.scale.set(sc * 0.92, sc * 0.64, sc * 0.92);
      hd.updateMatrix();
      hedgeInst.setMatrixAt(idx, hd.matrix);
    });
    hedgeInst.instanceMatrix.needsUpdate = true;
    root.add(hedgeInst);
  }

  const neighborWinMat = new THREE.MeshStandardMaterial({
    color: 0xffd28e,
    emissive: 0xffb347,
    emissiveIntensity: 0.42,
    roughness: 0.35,
  });
  for (const [nx, nz, ry, w, h, d] of [
    [-25.5, -24.0, 0.08, 11.5, 4.8, 9.0],
    [-10.5, -33.5, -0.06, 12.2, 5.4, 9.4],
    [7.5, -34.0, 0.10, 11.8, 5.2, 9.2],
    [25.5, -23.0, -0.14, 11.4, 4.9, 9.0],
    [-27.5, 2.5, 0.02, 10.6, 5.0, 10.5],
    [29.5, 1.5, -0.04, 11.2, 5.2, 10.4],
  ]) {
    const nb = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.stuccoMat);
    body.position.y = h / 2;
    body.receiveShadow = true;
    nb.add(body);
    const roofCap = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.74, 2.7, 4), mats.shingleMat);
    roofCap.position.y = h + 1.35;
    roofCap.rotation.y = Math.PI / 4;
    nb.add(roofCap);
    for (const wx of [-w * 0.25, w * 0.25]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.35), neighborWinMat);
      win.position.set(wx, h * 0.56, d / 2 + 0.04);
      nb.add(win);
      const winB = win.clone();
      winB.position.z = -d / 2 - 0.04;
      winB.rotation.y = Math.PI;
      nb.add(winB);
    }
    nb.position.set(nx, 0, nz);
    nb.rotation.y = ry;
    root.add(nb);
  }
  for (const [tx, tz] of [[-18.5, -25.0], [-4.5, -27.5], [14.5, -26.0], [21.5, -14.0], [-20.5, -9.0]]) {
    const bgPalm = buildRealisticPalm(Math.abs(Math.round(tx + tz)));
    bgPalm.position.set(tx, 0, tz);
    bgPalm.scale.setScalar(1.08);
    root.add(bgPalm);
  }

  // =========================================================================
  // 2. LOAD BLENDER 4.0.2 BEVELED ARCHITECTURAL GLBs + CYCLES GI LIGHTMAPS & AO!
  // =========================================================================
  const lightmappedMats = [];
  async function loadHouseShell(url, aoUrl, lmUrl, targetGroup, shellLabel) {
    const gltf = await parseGlbSafe(url);
    const aoTex = loadAoTex(aoUrl);
    const lmTex = lmUrl ? loadLightMapTex(lmUrl) : null;
    const matCache = new Map();
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      o.name = `${shellLabel} · ${o.material?.name || o.name}`;
      o.castShadow = true;
      o.receiveShadow = true;
      if (!o.geometry.attributes.uv2 && o.geometry.attributes.uv) {
        o.geometry.setAttribute('uv2', o.geometry.attributes.uv);
      }
      const rawName = (o.material?.name || 'stucco').replace(/\.\d+$/, '');
      if (!matCache.has(rawName)) {
        const base = byBlenderName[rawName] || byBlenderName.stucco;
        const cloned = base.clone();
        if (rawName !== 'window_glass' && rawName !== 'clear_glass') {
          cloned.aoMap = aoTex;
          cloned.aoMapIntensity = 0.72;
          if (lmTex) {
            cloned.lightMap = lmTex;
            cloned.lightMapIntensity = 0.78;
            lightmappedMats.push(cloned);
          }
        }
        cloned.needsUpdate = true;
        matCache.set(rawName, cloned);
      }
      o.material = matCache.get(rawName);
      pickables.push(o);
    });
    targetGroup.add(gltf.scene);
  }

  // Recessed LED Architectural Ceiling Can Lights (Floor 1 & Floor 2)
  const canTrimGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14);
  const canLensGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.035, 12);
  const canGlowMat = new THREE.MeshStandardMaterial({color: 0xfff4dd, emissive: 0xffd79a, emissiveIntensity: 1.8});
  const addCanLight = (parent, x, y, z) => {
    const ring = new THREE.Mesh(canTrimGeo, trimMat);
    ring.position.set(x, y, z);
    parent.add(ring);
    const lens = new THREE.Mesh(canLensGeo, canGlowMat);
    lens.position.set(x, y - 0.008, z);
    parent.add(lens);
  };
  for (const [cx, cz] of [
    [-6.3, 4.2], [-6.3, -3.2], [-7.0, 0.25], [-1.3, -2.5], [3.65, 1.4], [3.65, -0.8], [3.95, -4.0], [3.8, 5.2], [9.5, 2.9],
  ]) addCanLight(floor2Group, cx, Y2 - 0.21, cz);
  for (const [cx, cz] of [
    [-6.1, -2.2], [-6.1, 4.4], [-2.25, -3.0], [0.8, -3.2], [4.3, -3.2], [4.7, 0.35], [4.6, 2.8], [4.6, 5.4],
  ]) addCanLight(roofGroup, cx, 6.38, cz);

  // =========================================================================
  // 3. ARCHITECTURAL FIXTURES, INTERIORS & ANIMATED LIGHTING DETAILS
  // =========================================================================
  // Brass "14431 STAMFORD CIR" House Plaque + Exterior Lantern Sconces
  const plaque = tag(
    new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.04), new THREE.MeshBasicMaterial({map: makePlaqueTex('14431', 'STAMFORD CIR')})),
    '14431 Stamford Cir Address Plaque',
  );
  plaque.position.set(-1.85, 1.72, 7.12);
  floor1Group.add(plaque);

  const sconceMat = new THREE.MeshStandardMaterial({color: 0xffd58a, emissive: 0xffb347, emissiveIntensity: 1.5});
  for (const [sx, sy, sz] of [[-4.65, 2.25, 7.14], [-2.15, 2.25, 7.14], [12.74, 2.15, -1.05], [12.74, 2.15, 3.8], [12.74, 2.15, 7.1]]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.40, 0.20), darkMetalMat);
    housing.position.set(sx, sy, sz);
    floor1Group.add(housing);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.22), sconceMat);
    bulb.position.set(sx, sy, sz);
    floor1Group.add(bulb);
  }

  // White Corner Downspouts
  for (const [dx, dz] of [[-8.66, 7.05], [6.46, 7.05], [12.70, 7.82], [-8.66, -5.62]]) {
    const h = dx > 7 ? H1 : 6.5;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.10), trimMat);
    sp.position.set(dx, h / 2, dz);
    root.add(sp);
  }

  // --- Floor 1 Interior Fixtures (Exact Layout from Dustin's Sketch) ---
  // Mid-Left Bath Fixtures
  const bath1Vanity = tag(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 1.35), cabinetMat), '1F Bathroom Vanity');
  bath1Vanity.position.set(-8.05, 0.60, 0.75);
  floor1Group.add(bath1Vanity);
  const bath1Top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 1.40), graniteMat);
  bath1Top.position.set(-8.05, 1.06, 0.75);
  floor1Group.add(bath1Top);
  const bath1Tub = tag(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.82), cabinetMat), '1F Tub / Shower');
  bath1Tub.position.set(-7.55, 0.44, -0.45);
  floor1Group.add(bath1Tub);

  // Back-Left Bedroom (Bed 6 · Jason)
  addBedTo(floor1Group, -6.5, 0.20, -3.5, 'Bed 6 · Jason (1F Back-Left)', 0x3b6e8c, Math.PI / 2, false);
  addRoomSignTo(floor1Group, -6.3, 2.35, -5.25, 'BED 6 · JASON', '1F BACK-LEFT BEDROOM', 0);

  // Front-Left Living Area Rug + Coffee Table
  const frontRug = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.025, 2.8), rugMat);
  frontRug.position.set(-6.4, 0.22, 4.3);
  floor1Group.add(frontRug);
  const frontCoffee = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.40, 1.25), mahoganyMat);
  frontCoffee.position.set(-6.1, 0.40, 4.2);
  frontCoffee.castShadow = true;
  floor1Group.add(frontCoffee);

  // Formal Dining Room Table + 4 Chairs
  const diningTop = tag(new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 1.28), mahoganyMat), 'Formal Dining Table');
  diningTop.position.set(-0.1, 0.92, 4.7);
  diningTop.castShadow = true;
  floor1Group.add(diningTop);
  for (const [lx, lz] of [[-1.0, 4.2], [0.8, 4.2], [-1.0, 5.2], [0.8, 5.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), mahoganyMat);
    leg.position.set(lx, 0.54, lz);
    floor1Group.add(leg);
  }
  for (const [cx, cz, ry] of [[-0.6, 3.85, 0], [0.4, 3.85, 0], [-0.6, 5.55, Math.PI], [0.4, 5.55, Math.PI]]) {
    const ch = buildBarStool(mats);
    ch.scale.set(1.0, 0.65, 1.0);
    ch.position.set(cx, 0.20, cz);
    ch.rotation.y = ry;
    floor1Group.add(ch);
  }

  // Staircase Handrail + 2-Story Foyer Iron Chandelier
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.07, 0.08), mahoganyMat);
  stairRail.position.set(-1.15, 2.38, 1.66);
  stairRail.rotation.z = -0.63;
  floor1Group.add(stairRail);

  const chandelier = buildChandelier(mats);
  chandelier.position.set(-1.2, 5.15, 4.1);
  floor2Group.add(chandelier);

  // Main Living Room: Rug, Coffee Table, Glowing Firebox + Live UCF 75" TV, DJ Booth, Ceiling Fan
  // (The Meshy-7.5 Sculpted Luxury L-Sectional loads directly onto this rug!)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 3.0), rugMat);
  rug.position.set(-1.3, 0.22, -2.5);
  floor1Group.add(rug);

  const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.40, 0.85), mahoganyMat);
  coffeeTbl.position.set(-1.2, 0.40, -2.75);
  coffeeTbl.castShadow = true;
  floor1Group.add(coffeeTbl);

  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.84, 1.08),
    new THREE.MeshStandardMaterial({color: 0x1a120d, emissive: 0xff5a18, emissiveIntensity: 0.95}),
  );
  firebox.position.set(-3.42, 0.65, -3.1);
  floor1Group.add(firebox);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 1.74), darkMetalMat);
  tvFrame.position.set(-3.33, 2.38, -3.1);
  floor1Group.add(tvFrame);
  const tvScreen = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.92), new THREE.MeshBasicMaterial({map: makeTvScreenTex()})),
    '75" Living Room TV (UCF Live)',
  );
  tvScreen.position.set(-3.28, 2.38, -3.1);
  tvScreen.rotation.y = Math.PI / 2;
  floor1Group.add(tvScreen);

  const djBooth = buildDJBooth(mats);
  djBooth.position.set(0.35, 0.20, -4.65);
  djBooth.rotation.y = Math.PI;
  djBooth.traverse(o => { if (o.isMesh) { o.name = 'Knight House DJ Booth'; pickables.push(o); } });
  floor1Group.add(djBooth);
  const djLight = new THREE.PointLight(0xff3d9e, 0.5, 11);
  djLight.position.set(0.35, 2.35, -4.4);
  floor1Group.add(djLight);

  const fans = [];
  const livingFan = buildCeilingFan(mats);
  livingFan.position.set(-1.3, 3.05, -2.6);
  floor1Group.add(livingFan);
  fans.push(livingFan);
  const lanaiFan = buildCeilingFan(mats);
  lanaiFan.position.set(-1.0, 3.02, -8.0);
  floor1Group.add(lanaiFan);
  fans.push(lanaiFan);

  // Laundry & Kitchen Appliances, Subway Tile Backsplash, Island Sink/Pendants, Bar Stools & Round Nook
  for (const lx of [2.4, 3.35]) {
    const washer = tag(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.98, 0.78), cabinetMat), 'Washer / Dryer');
    washer.position.set(lx, 0.67, 6.25);
    floor1Group.add(washer);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14).rotateX(Math.PI / 2), glassMat);
    drum.position.set(lx, 0.70, 5.85);
    floor1Group.add(drum);
  }
  const southBacksplash = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 0.04), subwayMat);
  southBacksplash.position.set(3.9, 1.50, 3.19);
  floor1Group.add(southBacksplash);
  const eastBacksplash = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 5.0), subwayMat);
  eastBacksplash.position.set(6.14, 1.52, 0.35);
  floor1Group.add(eastBacksplash);

  // French-Door Stainless Fridge (with door seams, handles & illuminated ice dispenser)
  const fridge = tag(new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.08, 0.92), steelMat), 'Stainless Fridge');
  fridge.position.set(5.72, 1.22, 2.15);
  fridge.castShadow = true;
  floor1Group.add(fridge);
  const darkMetal = new THREE.MeshStandardMaterial({color: 0x1a1e26, roughness: 0.35, metalness: 0.7});
  const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.35, 0.015), darkMetal);
  fridgeSeam.position.set(5.24, 1.56, 2.15);
  floor1Group.add(fridgeSeam);
  const fridgeFreezerSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.90), darkMetal);
  fridgeFreezerSeam.position.set(5.24, 0.88, 2.15);
  floor1Group.add(fridgeFreezerSeam);
  for (const hz of [2.04, 2.26]) {
    const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8), steelMat);
    hdl.position.set(5.20, 1.48, hz);
    floor1Group.add(hdl);
  }
  const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.22), new THREE.MeshStandardMaterial({color: 0x0f141d, emissive: 0x162a3d, emissiveIntensity: 0.45, roughness: 0.25}));
  dispenser.position.set(5.24, 1.44, 1.92);
  floor1Group.add(dispenser);

  // GE Stainless Range (with oven glass window & black cooktop grates)
  const stove = tag(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.92), steelMat), 'GE Stainless Range');
  stove.position.set(5.78, 0.66, 0.15);
  floor1Group.add(stove);
  const cooktop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 0.88), darkMetal);
  cooktop.position.set(5.78, 1.15, 0.15);
  floor1Group.add(cooktop);
  const ovenWin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.68), new THREE.MeshStandardMaterial({color: 0x0c0e13, roughness: 0.12, metalness: 0.8}));
  ovenWin.position.set(5.35, 0.64, 0.15);
  floor1Group.add(ovenWin);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.45, 4), steelMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(5.75, 2.22, 0.15);
  floor1Group.add(hood);
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.32), steelMat);
  hoodFlue.position.set(5.82, 2.80, 0.15);
  floor1Group.add(hoodFlue);

  floor1Group.add(buildKitchenIslandExtras(mats, 3.65, 0.35));

  for (const sx of [2.65, 3.55, 4.45, 5.35]) {
    const stool = buildBarStool(mats);
    stool.position.set(sx, 0.20, -2.84);
    floor1Group.add(stool);
  }

  // Round Breakfast Nook Table ("O") + 4 Chairs
  const nookPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.38, 0.74, 14), mahoganyMat);
  nookPedestal.position.set(3.95, 0.55, -4.25);
  floor1Group.add(nookPedestal);
  const nookTop = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28), mahoganyMat), 'Round Breakfast Nook Table');
  nookTop.position.set(3.95, 0.94, -4.25);
  nookTop.castShadow = true;
  floor1Group.add(nookTop);
  for (let ci = 0; ci < 4; ci++) {
    const ang = (ci / 4) * Math.PI * 2 + Math.PI / 4;
    const ch = buildBarStool(mats);
    ch.scale.set(0.95, 0.65, 0.95);
    ch.position.set(3.95 + Math.cos(ang) * 0.98, 0.20, -4.25 + Math.sin(ang) * 0.98);
    ch.rotation.y = -ang - Math.PI / 2;
    floor1Group.add(ch);
  }

  const cupGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.12, 10);
  const cupMat = new THREE.MeshStandardMaterial({color: 0x9e0a1e, roughness: 0.38, envMapIntensity: 0.32});
  const cupRimMat = new THREE.MeshStandardMaterial({color: 0xf6f7fb, roughness: 0.28, envMapIntensity: 0.35});
  for (const [cx, cz] of [[3.5, 0.9], [3.8, 0.7], [3.6, -0.5], [3.4, -2.1], [4.2, -2.2]]) {
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(cx, 1.22, cz);
    floor1Group.add(cup);
  }

  // Upgraded 3-Car Garage Beer-Pong Table (procedural fallback; cleanly swapped for Tripo H3.5 prop_pong_table.glb on load)
  const pongFallbackGroup = new THREE.Group();
  floor1Group.add(pongFallbackGroup);
  const pongTop = tag(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 2.48), new THREE.MeshStandardMaterial({color: 0x161b24, roughness: 0.30, metalness: 0.18})), 'Garage Beer-Pong Table');
  pongTop.position.set(8.6, 0.92, 2.4);
  pongTop.castShadow = true;
  pongTop.receiveShadow = true;
  pongFallbackGroup.add(pongTop);
  const goldTrimMat = new THREE.MeshStandardMaterial({color: 0xe6b843, roughness: 0.28, metalness: 0.62});
  const pongMidLine = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.008, 0.035), goldTrimMat);
  pongMidLine.position.set(8.6, 0.959, 2.4);
  pongFallbackGroup.add(pongMidLine);
  const pongRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.21, 24).rotateX(-Math.PI / 2), goldTrimMat);
  pongRing.position.set(8.6, 0.96, 2.4);
  pongFallbackGroup.add(pongRing);
  // Folding aluminum legs + crossbars
  const legGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8);
  for (const lx of [8.12, 9.08]) {
    for (const lz of [1.38, 3.42]) {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(lx, 0.56, lz);
      leg.castShadow = true;
      pongFallbackGroup.add(leg);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.04, 8).rotateX(Math.PI / 2), steelMat);
    bar.position.set(lx, 0.36, 2.4);
    pongFallbackGroup.add(bar);
  }
  // 6-cup red Solo pyramids on BOTH ends with crisp white rims + ping-pong ball
  const addCupAt = (cx, cz) => {
    const c = new THREE.Mesh(cupGeo, cupMat);
    c.position.set(cx, 1.02, cz);
    c.castShadow = true;
    pongFallbackGroup.add(c);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.004, 6, 12).rotateX(Math.PI / 2), cupRimMat);
    rim.position.set(cx, 1.08, cz);
    pongFallbackGroup.add(rim);
  };
  for (const [dx, dz] of [[0, 0], [-0.06, -0.10], [0.06, -0.10], [-0.12, -0.20], [0, -0.20], [0.12, -0.20]]) {
    addCupAt(8.6 + dx, 1.62 + dz);
    addCupAt(8.6 + dx, 3.18 - dz);
  }
  const pongBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), cupRimMat);
  pongBall.position.set(8.52, 0.978, 2.25);
  pongFallbackGroup.add(pongBall);
  // Blue Party Cooler beside the garage table + overhead shop light
  const garageCooler = tag(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.84), new THREE.MeshStandardMaterial({color: 0x1e5c9e, roughness: 0.38})), 'Garage Party Cooler');
  garageCooler.position.set(9.75, 0.44, 2.4);
  garageCooler.castShadow = true;
  floor1Group.add(garageCooler);
  const garageCoolerLid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.86), cupRimMat);
  garageCoolerLid.position.set(9.75, 0.71, 2.4);
  floor1Group.add(garageCoolerLid);
  const garageLight = new THREE.PointLight(0xfff1dc, 0.75, 11);
  garageLight.position.set(8.6, 2.85, 2.4);
  floor1Group.add(garageLight);

  // --- Floor 2 Interior Fixtures (Exact Left->Right Layout!) ---
  // Master Bedroom + Master Bath (Left)
  addBedTo(floor2Group, -6.4, Y2, -2.2, 'Bed 1 · Kelsey (Master Suite)', 0xd9a84e, Math.PI / 2, true);
  addRoomSignTo(floor2Group, -6.1, Y2 + 2.35, -5.25, 'MASTER · KELSEY', 'UP STAIRS LEFT · SUITE', 0);
  const masterVanity = tag(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.90, 0.65), islandBaseMat), 'Master Dual-Sink Granite Vanity');
  masterVanity.position.set(-6.5, Y2 + 0.45, 2.25);
  floor2Group.add(masterVanity);
  const masterVanityTop = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 0.72), graniteMat);
  masterVanityTop.position.set(-6.5, Y2 + 0.92, 2.25);
  floor2Group.add(masterVanityTop);
  const masterMirror = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.02, 0.06), glassMat);
  masterMirror.position.set(-6.5, Y2 + 1.78, 1.94);
  floor2Group.add(masterMirror);
  const showerGlass = tag(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.28, 2.38), clearGlassMat), 'Dual-Head Tiled Walk-In Shower');
  showerGlass.position.set(-5.8, Y2 + 1.15, 5.4);
  floor2Group.add(showerGlass);
  const showerTile = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 2.4), tileFloorMat);
  showerTile.position.set(-7.1, Y2 + 0.04, 5.4);
  floor2Group.add(showerTile);

  // 2F Movie Room (120" Screen + Acoustic Panels + Projector + Volumetric Beam + Theater Recliners)
  const movieRug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.03, 4.2), new THREE.MeshStandardMaterial({color: 0x161922, roughness: 0.95}));
  movieRug.position.set(-2.25, Y2 + 0.02, -3.1);
  floor2Group.add(movieRug);
  const panelMat = new THREE.MeshStandardMaterial({color: 0x202532, roughness: 0.92});
  for (const pz of [-4.2, -2.8]) {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.85), panelMat);
    pL.position.set(-3.68, Y2 + 1.5, pz);
    floor2Group.add(pL);
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.85), panelMat);
    pR.position.set(-0.82, Y2 + 1.5, pz);
    floor2Group.add(pR);
  }
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.52, 0.07), darkMetalMat);
  screenFrame.position.set(-2.25, Y2 + 1.58, -5.24);
  floor2Group.add(screenFrame);
  const projScreen = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(2.40, 1.36), new THREE.MeshBasicMaterial({map: makeMovieScreenTex()})),
    'Movie Room 120" Projector Screen',
  );
  projScreen.position.set(-2.25, Y2 + 1.58, -5.19);
  floor2Group.add(projScreen);
  const projector = tag(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.38), darkMetalMat), 'Ceiling Movie Projector');
  projector.position.set(-2.25, Y2 + 2.86, -1.65);
  floor2Group.add(projector);
  const projLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.08, 12).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({color: 0x8be9ff, emissive: 0x38e8ff, emissiveIntensity: 2.5}),
  );
  projLens.position.set(-2.25, Y2 + 2.85, -1.86);
  floor2Group.add(projLens);
  const projBeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 3.35, 16, 1, true),
    new THREE.MeshBasicMaterial({color: 0x72d8ff, transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}),
  );
  projBeam.position.set(-2.25, Y2 + 2.24, -3.50);
  projBeam.rotation.x = Math.PI / 2 + 0.34;
  floor2Group.add(projBeam);
  const projLight = new THREE.PointLight(0x5ec8ff, 0.9, 7.5);
  projLight.position.set(-2.25, Y2 + 1.8, -4.3);
  floor2Group.add(projLight);

  // Living Room Sweeping Neon DJ Dancefloor Light Cones (active during 11PM Rager / high partyEnergy!)
  const djBeamGeo = new THREE.ConeGeometry(1.35, 3.6, 18, 1, true);
  djBeamGeo.translate(0, -1.8, 0);
  const djBeamMatL = new THREE.MeshBasicMaterial({color: 0x38e8ff, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending});
  const djBeamMatR = new THREE.MeshBasicMaterial({color: 0xff3d7f, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending});
  const djBeamL = new THREE.Mesh(djBeamGeo, djBeamMatL);
  djBeamL.position.set(-0.65, 2.95, -4.25);
  floor1Group.add(djBeamL);
  const djBeamR = new THREE.Mesh(djBeamGeo, djBeamMatR);
  djBeamR.position.set(1.35, 2.95, -4.25);
  floor1Group.add(djBeamR);

  const theaterRow = buildTheaterRow(mats);
  theaterRow.position.set(-2.25, Y2 + 0.04, -2.05);
  floor2Group.add(theaterRow);

  // Remaining 2F Bedrooms + Hall Bathroom
  addBedTo(floor2Group, 0.8, Y2, -3.4, 'Bed 4 · Roddy (2F Rear)', 0x8c3b55, 0, false);
  addRoomSignTo(floor2Group, 0.8, Y2 + 2.35, -5.25, 'BED 4 · RODDY', '2F REAR BEDROOM', 0);

  addBedTo(floor2Group, 4.7, Y2, -3.2, 'Bed 3 · Dustin (2F Corner)', 0x2c6fb8, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.3, Y2 + 2.35, -5.25, 'BED 3 · DUSTIN', '2F CORNER BEDROOM', 0);

  const bath2Vanity = tag(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 1.45), cabinetMat), '2F Hall Bath Vanity');
  bath2Vanity.position.set(5.85, Y2 + 0.45, 0.45);
  floor2Group.add(bath2Vanity);
  const bath2Top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 1.50), graniteMat);
  bath2Top.position.set(5.85, Y2 + 0.91, 0.45);
  floor2Group.add(bath2Top);
  const bath2Tub = tag(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.82), cabinetMat), '2F Hall Bath Tub/Shower');
  bath2Tub.position.set(4.2, Y2 + 0.28, -0.30);
  floor2Group.add(bath2Tub);

  addBedTo(floor2Group, 4.8, Y2, 2.8, 'Bed 5 · Trevor (2F Mid-East)', 0x7a5c9e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 6.08, Y2 + 2.35, 2.8, 'BED 5 · TREVOR', '2F EAST BEDROOM', -Math.PI / 2);

  addBedTo(floor2Group, 4.8, Y2, 5.4, 'Bed 2 · Taran (2F Front Corner)', 0x3b8c6e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.5, Y2 + 2.35, 6.65, 'BED 2 · TARAN', '2F FRONT CORNER', Math.PI);

  // Screened Lanai Mesh + Knight House Banner + Balcony Loungers + Stone Firepit + Embers + Edison Lights
  const lanaiScreenL = new THREE.Mesh(new THREE.PlaneGeometry(4.9, H1), screenMeshMat);
  lanaiScreenL.position.set(-7.75, H1 / 2 + 0.12, -8.0);
  lanaiScreenL.rotation.y = Math.PI / 2;
  floor1Group.add(lanaiScreenL);
  const lanaiScreenR = new THREE.Mesh(new THREE.PlaneGeometry(4.9, H1), screenMeshMat);
  lanaiScreenR.position.set(5.75, H1 / 2 + 0.12, -8.0);
  lanaiScreenR.rotation.y = Math.PI / 2;
  floor1Group.add(lanaiScreenR);

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.88),
    new THREE.MeshBasicMaterial({map: makeSignTex('KNIGHT HOUSE', 'EAST ORLANDO · UCF', '#0e1016', '#e0b741'), side: THREE.DoubleSide}),
  );
  banner.position.set(-1.0, 2.72, -10.56);
  banner.rotation.y = Math.PI;
  root.add(banner);

  const loungerMat = new THREE.MeshStandardMaterial({color: 0xe3dcd0, roughness: 0.80, envMapIntensity: 0.22});
  for (const bx of [-5.8, -3.6, 2.2, 4.2]) {
    const ch = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 1.65), loungerMat), 'Balcony Lounge Chair');
    ch.position.set(bx, Y2 + 0.24, -8.4);
    ch.castShadow = true;
    floor2Group.add(ch);
  }
  const cooler = tag(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.48), new THREE.MeshStandardMaterial({color: 0x1e6ab5, roughness: 0.42})), 'Balcony Party Cooler');
  cooler.position.set(-1.0, Y2 + 0.34, -7.2);
  floor2Group.add(cooler);

  // Backyard Set Dressing: 4 Adirondack Chairs around the Firepit + Lanai Drinks Cooler + Sun Loungers & Umbrella
  const adirondackMat = new THREE.MeshStandardMaterial({color: 0x8d5b3e, roughness: 0.78, envMapIntensity: 0.22});
  const adirondackFallbackGroup = new THREE.Group();
  root.add(adirondackFallbackGroup);
  for (let ai = 0; ai < 4; ai++) {
    const ang = ai * (Math.PI * 0.5) + 0.48;
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.10, 0.62), adirondackMat);
    seat.position.set(0, 0.36, 0);
    seat.rotation.x = -0.14;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.76, 0.09), adirondackMat);
    back.position.set(0, 0.68, -0.28);
    back.rotation.x = -0.28;
    for (const ax of [-0.30, 0.30]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.72), adirondackMat);
      arm.position.set(ax, 0.56, -0.02);
      chair.add(arm);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), adirondackMat);
      leg.position.set(ax, 0.26, 0.22);
      chair.add(leg);
    }
    chair.add(seat, back);
    chair.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.name = 'Firepit Adirondack Chair'; o.userData.khAction = { kind: 'world_action', reactionType: 'joined_smoke_circle', label: 'Sit by the Firepit' }; pickables.push(o); } });
    chair.position.set(-4.2 + Math.cos(ang) * 2.25, 0.08, -14.2 + Math.sin(ang) * 2.25);
    chair.lookAt(-4.2, 0.35, -14.2);
    adirondackFallbackGroup.add(chair);
  }
  const lanaiCooler = tag(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.52), new THREE.MeshStandardMaterial({color: 0x165aa6, roughness: 0.38})), 'Lanai Party Cooler');
  lanaiCooler.userData.khAction = { kind: 'world_action', reactionType: 'bought_round', label: 'Grab Drinks from Cooler' };
  lanaiCooler.position.set(2.4, 0.34, -10.8);
  lanaiCooler.rotation.y = -0.35;
  lanaiCooler.castShadow = true;
  root.add(lanaiCooler);
  const umbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.55, 10), darkMetalMat);
  umbrellaPole.position.set(4.5, 1.35, -14.4);
  const umbrellaCanopy = tag(new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.55, 8), new THREE.MeshStandardMaterial({color: 0xf4efe4, roughness: 0.72, side: THREE.DoubleSide})), 'Patio Market Umbrella');
  umbrellaCanopy.position.set(4.5, 2.55, -14.4);
  umbrellaCanopy.castShadow = true;
  root.add(umbrellaPole, umbrellaCanopy);
  for (const lx of [3.5, 5.4]) {
    const deckChair = tag(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 1.85), loungerMat), 'Backyard Deck Lounger');
    deckChair.position.set(lx, 0.22, -14.8);
    deckChair.rotation.y = -0.16;
    deckChair.castShadow = true;
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 1.25), new THREE.MeshStandardMaterial({color: lx < 4.5 ? 0x2de2e6 : 0xff3d9a, roughness: 0.85}));
    towel.position.set(lx, 0.38, -14.8);
    towel.rotation.y = -0.16;
    root.add(deckChair, towel);
  }

  const firepitRing = tag(new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.22, 0.48, 18), stoneMat), 'Backyard Stone Firepit');
  firepitRing.position.set(-4.2, 0.28, -14.2);
  firepitRing.castShadow = true;
  root.add(firepitRing);
  const fireLight = new THREE.PointLight(0xff7426, 1.35, 15);
  fireLight.position.set(-4.2, 0.95, -14.2);
  root.add(fireLight);

  // Organic 3-plane crossed campfire flames + additive core glow sprite (replaces geometric cone)
  const flameTex = makeFlameTex();
  const softGlowTex = makeSoftGlowTex();
  const flameMat = new THREE.MeshBasicMaterial({
    map: flameTex,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const flameGroup = new THREE.Group();
  flameGroup.position.set(-4.2, 0.44, -14.2);
  const flamePlanes = [];
  for (let i = 0; i < 3; i++) {
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.18), flameMat);
    fp.position.y = 0.56;
    fp.rotation.y = (i * Math.PI) / 3;
    flameGroup.add(fp);
    flamePlanes.push(fp);
  }
  const fireCoreSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softGlowTex,
    color: 0xff9a36,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  fireCoreSprite.position.y = 0.48;
  fireCoreSprite.scale.set(1.9, 1.9, 1.9);
  flameGroup.add(fireCoreSprite);
  root.add(flameGroup);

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
  const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({
    color: 0xffae42,
    map: makeSoftGlowTex('rgba(255,245,195,1)', 'rgba(255,120,25,0.55)'),
    size: 0.16,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  embers.position.set(-4.2, 0.45, -14.2);
  root.add(embers);

  // 3D Living Room DJ Floor Gold & Cyan Club Confetti / Party Sparkles (active at 11PM Rager or high Party Energy)
  const confettiCount = 96;
  const confettiGeo = new THREE.BufferGeometry();
  const confettiPos = new Float32Array(confettiCount * 3);
  const confettiCol = new Float32Array(confettiCount * 3);
  const confettiVel = new Float32Array(confettiCount);
  const palette = [new THREE.Color(0xf0c24b), new THREE.Color(0x38e8ff), new THREE.Color(0xff3d7f), new THREE.Color(0xffffff)];
  for (let i = 0; i < confettiCount; i++) {
    confettiPos[i * 3] = (Math.random() - 0.5) * 6.8;
    confettiPos[i * 3 + 1] = 0.6 + Math.random() * 2.5;
    confettiPos[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    const c = palette[i % palette.length];
    confettiCol[i * 3] = c.r;
    confettiCol[i * 3 + 1] = c.g;
    confettiCol[i * 3 + 2] = c.b;
    confettiVel[i] = 0.28 + Math.random() * 0.45;
  }
  confettiGeo.setAttribute('position', new THREE.BufferAttribute(confettiPos, 3));
  confettiGeo.setAttribute('color', new THREE.BufferAttribute(confettiCol, 3));
  const confettiMat = new THREE.PointsMaterial({size: 0.065, vertexColors: true, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending});
  const confettiPoints = new THREE.Points(confettiGeo, confettiMat);
  confettiPoints.position.set(0.0, 0.25, -2.8);
  floor1Group.add(confettiPoints);

  const edisonLights = [];
  const bulbMat = new THREE.MeshStandardMaterial({color: 0xffe4a8, emissive: 0xffb74d, emissiveIntensity: 1.2});
  const edisonHaloMat = new THREE.SpriteMaterial({
    map: softGlowTex,
    color: 0xffc66d,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wirePts = [];
  for (let i = 0; i < 11; i++) {
    const bx = -7.0 + i * 1.22;
    const by = Y2 + 1.18 - Math.sin((i / 10) * Math.PI) * 0.18;
    wirePts.push(new THREE.Vector3(bx, by + 0.06, -10.55));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), bulbMat);
    bulb.position.set(bx, by, -10.55);
    root.add(bulb);
    const halo = new THREE.Sprite(edisonHaloMat);
    halo.position.set(bx, by, -10.55);
    halo.scale.set(0.72, 0.72, 0.72);
    root.add(halo);
  }
  const edisonWire = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(wirePts),
    new THREE.LineBasicMaterial({color: 0x1a1e28}),
  );
  root.add(edisonWire);
  for (const ex of [-5.2, -1.0, 3.2]) {
    const pl = new THREE.PointLight(0xffb85c, 0.72, 13);
    pl.position.set(ex, 3.0, -9.2);
    root.add(pl);
    edisonLights.push(pl);
  }
  const interiorLights = [];
  for (const [ix, iy, iz] of [[3.8, 2.9, 0.2], [-1.3, 2.9, -2.5], [-1.2, 5.4, 4.0], [-6.0, 6.0, -2.0]]) {
    const il = new THREE.PointLight(0xffe0b2, 0.78, 14);
    il.position.set(ix, iy, iz);
    root.add(il);
    interiorLights.push(il);
  }

  let heatState = { stars: 0, houseHeat: 0, drama: 0 };
  const policeRedLight = new THREE.PointLight(0xff1b3a, 0, 28);
  policeRedLight.position.set(4.2, 2.1, 15.8);
  root.add(policeRedLight);
  const policeBlueLight = new THREE.PointLight(0x1b7cff, 0, 28);
  policeBlueLight.position.set(6.4, 2.1, 15.8);
  root.add(policeBlueLight);
  const dramaSpotLight = new THREE.PointLight(0xff2a6d, 0, 20);
  dramaSpotLight.position.set(-1.0, 4.4, -10.5);
  root.add(dramaSpotLight);

  // =========================================================================
  // 3B. 3D SHERIFF PATROL CRUISER (PULLS UP TO CURB AT 4-5 WANTED STARS)
  // =========================================================================
  const sheriffCruiser = new THREE.Group();
  sheriffCruiser.name = 'OrangeCountySheriffCruiser';
  const cruiserAction = { kind: 'heat_check', mode: 'bluff', label: '🚔 Sheriff Cruiser · Porch Bluff (Heat Check)' };
  const cruiserBlackMat = new THREE.MeshStandardMaterial({ color: 0x10141c, roughness: 0.28, metalness: 0.45 });
  const cruiserWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.30, metalness: 0.25 });
  const cruiserGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.32, metalness: 0.65 });
  const cruiserGlassMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.12, metalness: 0.85 });
  const cruiserTireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.88 });
  const cruiserRimMat = new THREE.MeshStandardMaterial({ color: 0xb8c4d4, roughness: 0.25, metalness: 0.85 });
  const cruiserRedBarMat = new THREE.MeshStandardMaterial({ color: 0xff1b3a, emissive: 0xff1b3a, emissiveIntensity: 0.2, roughness: 0.15 });
  const cruiserBlueBarMat = new THREE.MeshStandardMaterial({ color: 0x1b7cff, emissive: 0x1b7cff, emissiveIntensity: 0.2, roughness: 0.15 });
  const cruiserHeadMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xfff3d6, emissiveIntensity: 1.4, roughness: 0.2 });
  const cruiserTailMat = new THREE.MeshStandardMaterial({ color: 0xff2233, emissive: 0xff1122, emissiveIntensity: 1.2, roughness: 0.2 });

  const tagCruiser = (mesh) => {
    mesh.name = cruiserAction.label;
    mesh.userData.khAction = cruiserAction;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pickables.push(mesh);
    return mesh;
  };
  // Lower chassis (black front/rear + white middle patrol doors + gold sheriff stripe)
  const crFront = tagCruiser(new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.56, 1.55), cruiserBlackMat));
  crFront.position.set(0, 0.52, 1.62);
  sheriffCruiser.add(crFront);
  const crMid = tagCruiser(new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.58, 1.85), cruiserWhiteMat));
  crMid.position.set(0, 0.53, -0.05);
  sheriffCruiser.add(crMid);
  const crStripe = new THREE.Mesh(new THREE.BoxGeometry(1.97, 0.12, 1.86), cruiserGoldMat);
  crStripe.position.set(0, 0.55, -0.05);
  sheriffCruiser.add(crStripe);
  const crRear = tagCruiser(new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.58, 1.45), cruiserBlackMat));
  crRear.position.set(0, 0.53, -1.68);
  sheriffCruiser.add(crRear);
  // Cabin & tinted windows
  const crCabin = tagCruiser(new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 2.25), cruiserWhiteMat));
  crCabin.position.set(0, 1.06, -0.18);
  sheriffCruiser.add(crCabin);
  const crGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.42, 2.10), cruiserGlassMat);
  crGlass.position.set(0, 1.06, -0.18);
  sheriffCruiser.add(crGlass);
  // Front steel push-bumper (bullbar)
  for (const bx of [-0.46, 0.46]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.12), cruiserBlackMat);
    upright.position.set(bx, 0.52, 2.48);
    sheriffCruiser.add(upright);
  }
  const bullCross = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.10), cruiserBlackMat);
  bullCross.position.set(0, 0.62, 2.50);
  sheriffCruiser.add(bullCross);
  // Roof lightbar (red left, white center, blue right)
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.26), cruiserBlackMat);
  barBase.position.set(0, 1.37, -0.05);
  sheriffCruiser.add(barBase);
  const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.24), cruiserRedBarMat);
  barRed.position.set(-0.38, 1.44, -0.05);
  sheriffCruiser.add(barRed);
  const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.24), cruiserBlueBarMat);
  barBlue.position.set(0.38, 1.44, -0.05);
  sheriffCruiser.add(barBlue);
  // Headlights & Taillights
  for (const hx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), cruiserHeadMat);
    hl.position.set(hx, 0.58, 2.41);
    sheriffCruiser.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.06), cruiserTailMat);
    tl.position.set(hx, 0.62, -2.41);
    sheriffCruiser.add(tl);
  }
  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12).rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.92, 1.42], [0.92, 1.42], [-0.92, -1.48], [0.92, -1.48]]) {
    const w = new THREE.Mesh(wheelGeo, cruiserTireMat);
    w.position.set(wx, 0.34, wz);
    sheriffCruiser.add(w);
    const hub = new THREE.Mesh(hubGeo, cruiserRimMat);
    hub.position.set(wx, 0.34, wz);
    sheriffCruiser.add(hub);
  }
  sheriffCruiser.position.set(24.0, 0.04, 16.4);
  sheriffCruiser.rotation.y = -Math.PI * 0.48;
  sheriffCruiser.visible = false;
  root.add(sheriffCruiser);
  let cruiserProgress = 0; // 0 = offscreen, 1 = parked at curb

  // =========================================================================
  // 3C. WALKABLE 3D HOUSE HOTSPOTS (EXPLORE PROXIMITY + CLICK TO LAUNCH)
  // =========================================================================
  const hotspotGroup = new THREE.Group();
  hotspotGroup.name = 'WalkableHouseHotspots';
  root.add(hotspotGroup);
  const houseHotspots = [];
  const HOTSPOT_DEFS = [
    { id: 'front_door_bluff', pos: [-2.6, 0.22, 6.2], color: 0xff2b4a, action: { kind: 'heat_check', mode: 'bluff', label: '🚔 Front Door · Deputy Knock (Porch Bluff)' } },
    { id: 'garage_pong', pos: [8.6, 0.22, 2.4], color: 0x2de2e6, action: { kind: 'launch_minigame', game: 'beer_pong', label: '🏓 Garage Table · Play Beer Pong' } },
    { id: 'living_dj', pos: [0.35, 0.22, -4.65], color: 0xff3d9a, action: { kind: 'launch_minigame', game: 'dj_booth', label: '🎧 DJ Booth · Take the Decks' } },
    { id: 'pool_stunt', pos: [-1.0, 0.22, -11.2], color: 0xffb347, action: { kind: 'heat_check', mode: 'dare', label: '🌊 Pool Deck · Send It Stunt (Heat Check)' } },
    { id: 'kitchen_leak', pos: [3.6, 0.22, -0.4], color: 0xb48cff, action: { kind: 'heat_check', mode: 'leak', label: '📱 Kitchen Island · Intercept Leak (Heat Check)' } },
  ];
  for (const def of HOTSPOT_DEFS) {
    const hg = new THREE.Group();
    hg.position.set(def.pos[0], def.pos[1], def.pos[2]);
    const ringMat = new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28).rotateX(-Math.PI / 2), ringMat);
    ring.position.y = 0.03;
    ring.name = def.action.label;
    ring.userData.khAction = def.action;
    hg.add(ring);
    const orbMat = new THREE.MeshStandardMaterial({ color: def.color, emissive: def.color, emissiveIntensity: 1.35, roughness: 0.2 });
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), orbMat);
    orb.position.y = 1.24;
    orb.name = def.action.label;
    orb.userData.khAction = def.action;
    hg.add(orb);
    hotspotGroup.add(hg);
    pickables.push(ring, orb);
    houseHotspots.push({ id: def.id, group: hg, ring, orb, ringMat, orbMat, pos: new THREE.Vector3(...def.pos), action: def.action });
  }

  // Florida Queen Palms
  const palms = [];
  for (const [idx, px, pz] of [[1, -10.2, 13.0], [2, 14.4, -15.5], [3, -13.2, -16.2]]) {
    const palm = buildRealisticPalm(idx);
    palm.position.set(px, 0, pz);
    root.add(palm);
    palms.push(palm);
  }

  // =========================================================================
  // 4. LOAD MESHY-7.5 SCULPTED 3D HERO PROPS (F-150 Pickup, Sport Sedan,
  //    Luxury L-Sectional Sofa, & Gnarled Mossy Florida Live Oak Canopy!)
  // =========================================================================
  function buildLushCrownOverlay(scale = 1.0, seed = 1) {
    let s = (seed * 2654435761) >>> 0;
    const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const count = 95;
    const cardGeo = new THREE.PlaneGeometry(1.75 * scale, 1.75 * scale);
    const inst = new THREE.InstancedMesh(cardGeo, oakLeafMat, count);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const phi = rand() * Math.PI * 2;
      const r = (1.1 + rand() * 3.1) * scale;
      const y = (4.1 + (1.0 - r / (4.5 * scale)) * 2.4 + (rand() - 0.5) * 1.4) * scale;
      dummy.position.set(Math.cos(phi) * r, y, Math.sin(phi) * r);
      dummy.rotation.set((rand() - 0.5) * 1.4, rand() * Math.PI * 2, (rand() - 0.5) * 1.2);
      dummy.scale.setScalar(0.75 + rand() * 0.65);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    return inst;
  }

  const heroPropsLoaded = [];
  async function loadHeroProps() {
    // 1) Real Knight House Fleet (FJ Cruiser, BMW M3, VW Golf, 1990s Sedan)
    const fleet = [
      {file: 'prop_fj.glb', label: 'Toyota FJ Cruiser', len: 4.65, pos: [16.5, 0.08, 1.3], rotY: Math.PI - 0.06, env: 0.92},
      {file: 'prop_m3.glb', label: 'BMW M3 Coupe', len: 4.55, pos: [16.9, 0.08, 4.7], rotY: Math.PI + 0.05, env: 1.05},
      {file: 'prop_golf.glb', label: 'VW Golf Hatchback', len: 4.25, pos: [19.4, 0.08, 8.6], rotY: Math.PI + 0.28, env: 0.98},
      {file: 'prop_90s.glb', label: '1990s College Sedan', len: 4.60, pos: [-7.4, 0.04, 17.5], rotY: Math.PI / 2, env: 0.80},
    ];
    for (const v of fleet) {
      try {
        const g = await parseGlbSafe(`./models/props/${v.file}`);
        fixLoadedPbrProp(g.scene, v.env);
        const car = normalizePropToSize(g.scene, v.len, 'max');
        car.position.set(...v.pos);
        car.rotation.y = v.rotY;
        car.traverse(o => { if (o.isMesh) { o.name = v.label; o.userData.khAction = { kind: 'world_action', reactionType: 'suggested_road_trip', label: 'Pitch a Road Trip' }; pickables.push(o); } });
        root.add(car);
        heroPropsLoaded.push(v.file.replace('.glb', ''));
      } catch (e) { console.warn(`${v.file} load skipped:`, e.message); }
    }

    // 3) Luxury Tufted Charcoal L-Sectional Sofa in Main Living Room
    try {
      const g = await parseGlbSafe('./models/props/prop_sectional.glb');
      fixLoadedPbrProp(g.scene, 0.55);
      const sofa = normalizePropToSize(g.scene, 3.15, 'max');
      sofa.position.set(-1.35, 0.21, -1.35);
      sofa.rotation.y = Math.PI;
      sofa.traverse(o => { if (o.isMesh) { o.name = 'Main Living Room Luxury Sectional'; pickables.push(o); } });
      floor1Group.add(sofa);
      heroPropsLoaded.push('prop_sectional');
    } catch (e) { console.warn('prop_sectional load skipped:', e.message); }

    // 4) Sculpted Gnarled Mossy Florida Live Oaks (Trunk/Roots/Moss + Lush Leaf Canopy)
    try {
      const g = await parseGlbSafe('./models/props/prop_live_oak.glb');
      fixLoadedPbrProp(g.scene, 0.35);
      const baseOak = normalizePropToSize(g.scene, 8.2, 'y');
      const oakSpecs = [
        [1, 10.6, 13.8, 0.96, 0.4],
        [2, -13.0, 6.6, 1.04, 1.8],
        [3, -14.5, -10.0, 1.15, 2.7],
        [4, -8.8, -22.2, 1.22, 0.9],
        [5, 0.8, -23.0, 1.18, 3.8],
        [6, 10.6, -21.8, 1.16, 5.1],
        [7, 15.8, -9.8, 1.08, 4.2],
      ];
      for (const [seed, ox, oz, sc, ry] of oakSpecs) {
        const treeWrap = new THREE.Group();
        const clone = baseOak.clone(true);
        clone.scale.setScalar(sc);
        treeWrap.add(clone);
        treeWrap.add(buildLushCrownOverlay(sc, seed));
        treeWrap.position.set(ox, -0.08, oz);
        treeWrap.rotation.y = ry;
        root.add(treeWrap);
      }
      heroPropsLoaded.push('prop_live_oak');
    } catch (e) { console.warn('prop_live_oak load skipped:', e.message); }

    // 5) Wave 4 Tripo H3.5 Hero Party Props (Pro DJ Booth, Travertine Firepit, UCF Beer Pong Table)
    try {
      const g = await parseGlbSafe('./models/props/prop_dj_booth.glb');
      fixLoadedPbrProp(g.scene, 0.85);
      const djHero = normalizePropToSize(g.scene, 1.95, 'max');
      djHero.position.set(0.35, 0.20, -4.65);
      djHero.rotation.y = Math.PI;
      djHero.traverse(o => { if (o.isMesh) { o.name = 'Knight House DJ Booth'; o.userData.khAction = { kind: 'launch_minigame', game: 'dj_booth', label: 'Hop on the DJ Decks' }; pickables.push(o); } });
      djBooth.visible = false;
      floor1Group.add(djHero);
      heroPropsLoaded.push('prop_dj_booth');
    } catch (e) { console.warn('prop_dj_booth load skipped:', e.message); }

    try {
      const g = await parseGlbSafe('./models/props/prop_firepit.glb');
      fixLoadedPbrProp(g.scene, 0.55);
      const fpHero = normalizePropToSize(g.scene, 2.15, 'max');
      fpHero.position.set(-4.2, 0.08, -14.2);
      fpHero.traverse(o => { if (o.isMesh) { o.name = 'Backyard Stone Firepit'; o.userData.khAction = { kind: 'world_action', reactionType: 'started_chant', label: 'Rally Around the Firepit' }; pickables.push(o); } });
      firepitRing.visible = false;
      root.add(fpHero);
      heroPropsLoaded.push('prop_firepit');
    } catch (e) { console.warn('prop_firepit load skipped:', e.message); }

    try {
      const g = await parseGlbSafe('./models/props/prop_pong_table.glb');
      fixLoadedPbrProp(g.scene, 0.72);
      const pongHero = normalizePropToSize(g.scene, 2.45, 'max');
      pongHero.position.set(8.6, 0.20, 2.4);
      pongHero.rotation.y = Math.PI / 2;
      pongHero.traverse(o => { if (o.isMesh) { o.name = 'Garage Beer-Pong Table'; o.userData.khAction = { kind: 'launch_minigame', game: 'beer_pong', label: 'Play Garage Beer Pong' }; pickables.push(o); } });
      pongFallbackGroup.visible = false;
      floor1Group.add(pongHero);
      heroPropsLoaded.push('prop_pong_table');
    } catch (e) { console.warn('prop_pong_table load skipped:', e.message); }

    // 6) Phase 1 Tripo H3.5 Interactive World Props (Shot Tray, Lanai Party Cooler, Firepit Adirondacks)
    try {
      const g = await parseGlbSafe('./models/props/prop_shot_tray.glb');
      fixLoadedPbrProp(g.scene, 0.75);
      const trayHero = normalizePropToSize(g.scene, 0.52, 'max');
      trayHero.position.set(3.8, 0.96, -0.55);
      trayHero.traverse(o => {
        if (o.isMesh) {
          o.name = 'Kitchen Island Shot Tray';
          o.userData.khAction = { kind: 'world_action', reactionType: 'made_shots', label: 'Pour a Round of Shots' };
          pickables.push(o);
        }
      });
      floor1Group.add(trayHero);
      heroPropsLoaded.push('prop_shot_tray');
    } catch (e) { console.warn('prop_shot_tray load skipped:', e.message); }

    try {
      const g = await parseGlbSafe('./models/props/prop_cooler.glb');
      fixLoadedPbrProp(g.scene, 0.72);
      const coolerHero = normalizePropToSize(g.scene, 0.96, 'max');
      coolerHero.position.set(2.4, 0.08, -10.8);
      coolerHero.rotation.y = -0.35;
      coolerHero.traverse(o => {
        if (o.isMesh) {
          o.name = 'Lanai Party Cooler';
          o.userData.khAction = { kind: 'world_action', reactionType: 'bought_round', label: 'Grab Drinks from Cooler' };
          pickables.push(o);
        }
      });
      lanaiCooler.visible = false;
      root.add(coolerHero);
      heroPropsLoaded.push('prop_cooler');
    } catch (e) { console.warn('prop_cooler load skipped:', e.message); }

    try {
      const g = await parseGlbSafe('./models/props/prop_adirondack.glb');
      fixLoadedPbrProp(g.scene, 0.55);
      const baseChair = normalizePropToSize(g.scene, 0.92, 'y');
      for (let ai = 0; ai < 4; ai++) {
        const ang = ai * (Math.PI * 0.5) + 0.48;
        const ch = baseChair.clone(true);
        ch.position.set(-4.2 + Math.cos(ang) * 2.25, 0.08, -14.2 + Math.sin(ang) * 2.25);
        ch.lookAt(-4.2, 0.35, -14.2);
        ch.traverse(o => {
          if (o.isMesh) {
            o.name = 'Firepit Adirondack Chair';
            o.userData.khAction = { kind: 'world_action', reactionType: 'joined_smoke_circle', label: 'Sit by the Firepit' };
            pickables.push(o);
          }
        });
        root.add(ch);
      }
      adirondackFallbackGroup.visible = false;
      heroPropsLoaded.push('prop_adirondack');
    } catch (e) { console.warn('prop_adirondack load skipped:', e.message); }
  }

  let houseReady = false;
  const readyPromise = Promise.all([
    loadHouseShell('./models/house/house_f1.glb', './textures/ao_floor1.jpg', './textures/lm_floor1.jpg', floor1Group, 'Floor 1'),
    loadHouseShell('./models/house/house_f2.glb', './textures/ao_floor2.jpg', './textures/lm_floor2.jpg', floor2Group, 'Floor 2'),
    loadHouseShell('./models/house/house_roof.glb', './textures/ao_roof.jpg', null, roofGroup, 'Hip Roof'),
    loadHeroProps(),
  ]).then(() => {
    houseReady = true;
  }).catch(err => {
    console.error('House GLB load error:', err);
    houseReady = true;
  });

  // --- Persistent Party Clutter & Spatial Pins ---
  const clutterGroup = new THREE.Group();
  clutterGroup.name = 'PersistentPartyClutter';
  root.add(clutterGroup);
  const clutterPickables = [];

  function syncClutter(items = []) {
    if (clutterPickables.length) {
      const dead = new Set(clutterPickables);
      for (let i = pickables.length - 1; i >= 0; i--) {
        if (dead.has(pickables[i])) pickables.splice(i, 1);
      }
      clutterPickables.length = 0;
    }
    while (clutterGroup.children.length) clutterGroup.remove(clutterGroup.children[0]);
    const tagClutter = (mesh) => {
      mesh.name = 'Party Mess';
      mesh.userData.khAction = { kind: 'world_action', reactionType: 'cleaned_up', label: 'Clean Up the Mess' };
      pickables.push(mesh);
      clutterPickables.push(mesh);
      return mesh;
    };
    for (const item of items) {
      if (item.kind === 'tire_tracks') {
        const trackMat = new THREE.MeshStandardMaterial({color: 0x38281c, roughness: 0.95});
        for (const dx of [-0.75, 0.75]) {
          const rut = tagClutter(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 5.2), trackMat));
          rut.position.set(item.x + dx, 0.05, item.z);
          rut.rotation.y = 0.22;
          clutterGroup.add(rut);
        }
      } else if (item.kind === 'moved_chair') {
        const ch = tagClutter(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 1.5), loungerMat));
        ch.position.set(item.x, 0.26, item.z);
        ch.rotation.set(0.3, 0.7, 0.45);
        clutterGroup.add(ch);
      } else {
        for (let i = 0; i < 8; i++) {
          const cup = tagClutter(new THREE.Mesh(cupGeo, cupMat));
          cup.position.set(item.x + Math.sin(i * 1.9) * 0.85, 0.22, item.z + Math.cos(i * 2.3) * 0.85);
          cup.rotation.z = (i % 3 === 0) ? Math.PI / 2 : 0;
          clutterGroup.add(cup);
        }
      }
    }
  }

  const forensicGroup = new THREE.Group();
  forensicGroup.name = 'MorningAfterForensicEvidence';
  root.add(forensicGroup);
  const forensicRings = [];
  const forensicPickables = [];
  const forensicHotspots = [];

  function syncForensicEvidence(evidenceList = [], active = false) {
    if (forensicPickables.length) {
      const dead = new Set(forensicPickables);
      for (let i = pickables.length - 1; i >= 0; i--) {
        if (dead.has(pickables[i])) pickables.splice(i, 1);
      }
      forensicPickables.length = 0;
    }
    while (forensicGroup.children.length) forensicGroup.remove(forensicGroup.children[0]);
    forensicRings.length = 0;
    forensicHotspots.length = 0;
    if (!active) return;

    const pizzaMat = new THREE.MeshStandardMaterial({color: 0xe6d3b3, roughness: 0.72});
    const labelRedMat = new THREE.MeshStandardMaterial({color: 0xd92534, roughness: 0.5});
    const noteMat = new THREE.MeshStandardMaterial({color: 0xffeb3b, emissive: 0x554400, emissiveIntensity: 0.45, roughness: 0.5});
    const jacketMat = new THREE.MeshStandardMaterial({color: 0x2c5c94, roughness: 0.85});
    const beaconMat = new THREE.MeshBasicMaterial({color: 0xf0c24b, transparent: true, opacity: 0.92, side: THREE.DoubleSide});
    const coreMat = new THREE.MeshStandardMaterial({color: 0xff3d7f, emissive: 0xff3d7f, emissiveIntensity: 1.4, roughness: 0.25});

    for (const ev of evidenceList) {
      if (ev.cleaned) continue;
      const g = new THREE.Group();
      g.position.set(ev.pos[0], ev.pos[1], ev.pos[2]);
      const evAction = {
        kind: 'forensic_clue',
        clueId: ev.id,
        title: ev.title,
        detail: ev.detail || ev.summary || '',
        reactionType: 'cleaned_up',
        label: `🔍 Forensics · ${ev.title}`,
      };
      const tagEv = (mesh) => {
        mesh.name = evAction.label;
        mesh.userData.khAction = evAction;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        pickables.push(mesh);
        forensicPickables.push(mesh);
        return mesh;
      };

      if (ev.kind === 'pizza') {
        const box = tagEv(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), pizzaMat));
        box.position.y = 0.36;
        box.rotation.y = 0.35;
        g.add(box);
        const logo = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.065, 0.26), labelRedMat);
        logo.position.y = 0.36;
        logo.rotation.y = 0.35;
        g.add(logo);
      } else if (ev.kind === 'cups') {
        for (let i = 0; i < 6; i++) {
          const cup = tagEv(new THREE.Mesh(cupGeo, cupMat));
          cup.position.set((i - 2.5) * 0.14, 0.06, Math.sin(i * 1.4) * 0.16);
          cup.rotation.z = i % 2 === 0 ? Math.PI * 0.42 : 0;
          g.add(cup);
        }
      } else if (ev.kind === 'note') {
        const pad = tagEv(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), noteMat));
        pad.position.y = 0.12;
        pad.rotation.y = -0.3;
        g.add(pad);
      } else if (ev.kind === 'hoa') {
        const rutMat = new THREE.MeshStandardMaterial({color: 0x3b2a1e, roughness: 0.96});
        for (const dx of [-0.55, 0.55]) {
          const rut = tagEv(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 3.6), rutMat));
          rut.position.set(dx, -0.08, 0);
          rut.rotation.y = 0.15;
          g.add(rut);
        }
        const env = tagEv(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.18), noteMat));
        env.position.set(0, 0.18, 0);
        g.add(env);
      } else {
        const jkt = tagEv(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.34), jacketMat));
        jkt.position.y = 0.14;
        jkt.rotation.y = 0.5;
        g.add(jkt);
      }

      // Floating glowing clue ring + spinning diamond beacon
      const ring = tagEv(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 24).rotateX(Math.PI / 2), beaconMat));
      ring.position.y = 1.05;
      ring.userData.baseY = 1.05;
      g.add(ring);
      forensicRings.push(ring);

      const diamond = tagEv(new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), coreMat));
      diamond.position.y = 1.22;
      diamond.userData.baseY = 1.22;
      g.add(diamond);
      forensicRings.push(diamond);

      forensicGroup.add(g);
      forensicHotspots.push({ id: `clue_${ev.id}`, pos: new THREE.Vector3(ev.pos[0], ev.pos[1], ev.pos[2]), action: evAction });
    }
  }

  const pinMarkerGroup = new THREE.Group();
  root.add(pinMarkerGroup);
  function addPinMarker(pin) {
    const g = new THREE.Group();
    g.position.set(pin.coords.x, pin.coords.y, pin.coords.z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), new THREE.MeshBasicMaterial({color: 0x38e8ff}));
    stem.position.y = 0.375;
    g.add(stem);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshBasicMaterial({color: 0xff3d7f}));
    head.position.y = 0.78;
    g.add(head);
    pinMarkerGroup.add(g);
  }

  // =========================================================================
  // 5. PHOTOREALISTIC FLORIDA SUNSET SKY DOME + TRUE-HDR PMREM LIGHTING
  // =========================================================================
  const hemi = new THREE.HemisphereLight(0xc6ddff, 0x45392e, 0.68);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe2bc, 1.92);
  sun.position.set(-24, 17, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 96;
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xbad7ff, 0.45);
  fillLight.position.set(18, 12, -16);
  scene.add(fillLight);

  // Upper Hemisphere Photographic Florida Sunset Sky Dome!
  const skyMat = new THREE.MeshBasicMaterial({
    map: skySunsetTex,
    color: 0xffffff,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(118, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), skyMat);
  skyDome.position.y = -3.0;
  scene.add(skyDome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  let activeEnvRT = null;
  function rebuildEnv(preset) {
    const isNight = preset.sunIntensity < 0.5;
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(isNight ? 0x0b1224 : 0x2a3b52);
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
    skyMat.color.setHex(p.skyTint).multiplyScalar(p.skyBrightness);
    scene.fog = new THREE.FogExp2(p.fogColor, p.fogDensity);
    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);
    fillLight.color.setHex(p.fillColor);
    fillLight.intensity = p.fillIntensity;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;
    for (const el of edisonLights) el.intensity = p.edisonIntensity;
    for (const il of interiorLights) il.intensity = p.interiorIntensity;
    const lmScale = p.sunIntensity < 0.5 ? 0.34 : 0.78;
    for (const m of lightmappedMats) m.lightMapIntensity = lmScale;
    bulbMat.emissiveIntensity = 0.35 + p.edisonIntensity * 1.3;
    edisonHaloMat.opacity = Math.min(0.85, 0.12 + p.edisonIntensity * 0.52);
    sconceMat.emissiveIntensity = 0.35 + p.edisonIntensity * 1.4;
    djLight.intensity = p.djIntensity;
    const beamOp = p.djIntensity > 1.0 ? 0.14 : 0.0;
    djBeamMatL.opacity = beamOp;
    djBeamMatR.opacity = beamOp;
    fireLight.intensity = p.fireIntensity;
    flameGroup.visible = p.fireIntensity > 0.3;
    embers.visible = p.fireIntensity > 0.3;
    asphaltMat.roughness = p.asphaltRoughness;
    renderer.toneMappingExposure = p.exposure;
    rebuildEnv(p);
    return currentPresetKey;
  }

  applyLighting('Golden_Hour_PreGame');

  let cutawayMode = 0;
  function setCutaway(mode) {
    if (typeof mode === 'boolean') cutawayMode = mode ? 2 : 0;
    else cutawayMode = Math.max(0, Math.min(2, Number(mode) || 0));
    roofGroup.visible = cutawayMode === 0;
    floor2Group.visible = cutawayMode < 2;
    return cutawayMode;
  }

  let djFlashBoost = 0;
  function pulseDjLights(combo = 1) {
    djFlashBoost = Math.min(1.0, 0.55 + combo * 0.15);
  }

  function updateEnvironment(dt, elapsed, partyEnergy = 40, reactive = null) {
    for (const p of palms) {
      const c = p.userData.crown;
      const s = p.userData.seed;
      c.rotation.z = Math.sin(elapsed * 1.05 + s) * 0.04;
      c.rotation.x = Math.cos(elapsed * 0.85 + s * 1.3) * 0.032;
    }
    for (const f of fans) f.userData.blades.rotation.y += dt * 2.8;
    for (const r of forensicRings) {
      r.rotation.y += dt * 2.1;
      r.position.y = (r.userData.baseY || 1.1) + Math.sin(elapsed * 3.2) * 0.08;
    }
    const baseFire = LIGHTING_PRESETS[currentPresetKey].fireIntensity;
    if (baseFire > 0.3) {
      fireLight.intensity = baseFire * (0.85 + Math.sin(elapsed * 11.3) * 0.12 + Math.cos(elapsed * 17.7) * 0.08);
      for (let i = 0; i < flamePlanes.length; i++) {
        const fp = flamePlanes[i];
        const sy = 0.86 + Math.sin(elapsed * (11.5 + i * 2.3) + i) * 0.18 + Math.cos(elapsed * 17.1 + i) * 0.08;
        const sx = 0.94 + Math.cos(elapsed * (9.2 + i * 1.7)) * 0.10;
        fp.scale.set(sx, sy, 1);
      }
      const glowPulse = 1.75 + Math.sin(elapsed * 13.0) * 0.22;
      fireCoreSprite.scale.set(glowPulse, glowPulse, glowPulse);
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
    // Cinema screen subtle bounce flicker
    projLight.intensity = 0.78 + Math.sin(elapsed * 5.2) * 0.14 + Math.cos(elapsed * 9.7) * 0.08;

    // Sweeping Neon DJ Dancefloor Cones & Audio-Reactive Synesthesia Pulse
    if (djFlashBoost > 0) djFlashBoost = Math.max(0, djFlashBoost - dt * 1.6);
    const rxBass = reactive?.overall > 0.05 ? reactive.bass : 0;
    const rxHigh = reactive?.overall > 0.05 ? reactive.high : 0;
    const djBase = LIGHTING_PRESETS[currentPresetKey].djIntensity;
    const pulse = 0.75 + Math.sin(elapsed * (4.5 + partyEnergy * 0.06)) * 0.35 + djFlashBoost * 0.7 + rxBass * 1.25;
    djLight.intensity = djBase * pulse * (0.6 + partyEnergy / 80);
    djLight.color.setHSL((elapsed * (0.12 + rxHigh * 0.18)) % 1, 0.92, 0.56);

    const activeBeams = currentPresetKey === '11PM_Rager_Night' || partyEnergy >= 72 || djFlashBoost > 0.05 || rxBass > 0.28;
    const beamTargetOp = activeBeams ? Math.min(0.16, 0.065 + (partyEnergy / 100) * 0.04 + djFlashBoost * 0.06 + rxBass * 0.07) : 0.0;
    djBeamMatL.opacity = beamTargetOp;
    djBeamMatR.opacity = beamTargetOp;
    if (activeBeams) {
      const spd = 1 + rxBass * 0.85;
      djBeamL.rotation.z = Math.sin(elapsed * 1.9 * spd) * 0.48 + 0.18;
      djBeamL.rotation.x = Math.cos(elapsed * 1.4 * spd) * 0.28 + 0.16;
      djBeamR.rotation.z = -Math.sin(elapsed * 2.1 * spd + 1.2) * 0.48 - 0.18;
      djBeamR.rotation.x = Math.sin(elapsed * 1.5 * spd) * 0.28 + 0.16;
    }
    confettiMat.opacity = activeBeams ? Math.min(0.88, 0.42 + (partyEnergy / 100) * 0.35 + rxBass * 0.25) : 0.0;
    if (activeBeams) {
      const ca = confettiGeo.attributes.position.array;
      for (let i = 0; i < confettiCount; i++) {
        ca[i * 3 + 1] -= confettiVel[i] * dt * (1 + rxBass * 0.8);
        ca[i * 3] += Math.sin(elapsed * 2.2 + i * 0.7) * 0.22 * dt;
        if (ca[i * 3 + 1] < 0.35) {
          ca[i * 3] = (Math.random() - 0.5) * 6.8;
          ca[i * 3 + 1] = 2.95;
          ca[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
        }
      }
      confettiGeo.attributes.position.needsUpdate = true;
    }

    // 3+ Star Wanted Sheriff Cruiser Red/Blue Curb Strobes + 4-5 Star 3D Patrol Cruiser + Backyard Drama Spotlight
    const stars = Number(heatState.stars || 0);
    const heatVal = Number(heatState.houseHeat || 0);
    const strobeOn = stars >= 3 || heatVal >= 44;
    const cruiserActive = stars >= 4 || heatVal >= 62;
    const phase = Math.sin(elapsed * 14.5) > 0;
    if (strobeOn) {
      const amp = stars >= 5 ? 6.5 : stars >= 4 ? 4.8 : 2.6;
      policeRedLight.intensity = phase ? amp : 0.15;
      policeBlueLight.intensity = phase ? 0.15 : amp;
    } else {
      policeRedLight.intensity = 0;
      policeBlueLight.intensity = 0;
    }

    // Smoothly pull Sheriff patrol cruiser up to the cul-de-sac curb at 4-5 stars
    const targetCruiser = cruiserActive ? 1 : 0;
    const stepRate = Math.min(1, dt * 1.45);
    cruiserProgress += (targetCruiser - cruiserProgress) * stepRate;
    if (Math.abs(targetCruiser - cruiserProgress) < 0.01) cruiserProgress = targetCruiser;
    sheriffCruiser.visible = cruiserProgress > 0.02;
    if (sheriffCruiser.visible) {
      const ease = 1 - Math.pow(1 - cruiserProgress, 3);
      sheriffCruiser.position.x = 24.0 + (5.2 - 24.0) * ease;
      sheriffCruiser.position.z = 16.4;
      policeRedLight.position.set(sheriffCruiser.position.x - 0.5, 2.0, sheriffCruiser.position.z);
      policeBlueLight.position.set(sheriffCruiser.position.x + 0.5, 2.0, sheriffCruiser.position.z);
      cruiserRedBarMat.emissiveIntensity = phase ? 4.2 : 0.25;
      cruiserBlueBarMat.emissiveIntensity = phase ? 0.25 : 4.2;
      cruiserHeadMat.emissiveIntensity = phase ? 2.2 : 1.1;
    } else {
      policeRedLight.position.set(4.2, 2.1, 15.8);
      policeBlueLight.position.set(6.4, 2.1, 15.8);
    }

    // Pulse walkable 3D house hotspots (front door pulses red/blue during 3+ star heat)
    for (const hs of houseHotspots) {
      hs.orb.rotation.y = elapsed * 2.1;
      hs.orb.position.y = 1.22 + Math.sin(elapsed * 3.1 + hs.pos.x) * 0.09;
      const sc = 1 + Math.sin(elapsed * 3.5 + hs.pos.z) * 0.08;
      hs.ring.scale.set(sc, sc, 1);
      if (hs.id === 'front_door_bluff') {
        const col = strobeOn ? (phase ? 0xff1b3a : 0x1b7cff) : 0xffb347;
        hs.ringMat.color.setHex(col);
        hs.orbMat.color.setHex(col);
        hs.orbMat.emissive.setHex(col);
        hs.orbMat.emissiveIntensity = strobeOn ? 2.8 : 1.1;
      }
    }

    const dramaVal = Number(heatState.drama || 0);
    if (dramaVal >= 55) {
      dramaSpotLight.intensity = ((dramaVal - 45) / 55) * (1.2 + Math.sin(elapsed * 3.6) * 0.45);
    } else {
      dramaSpotLight.intensity = 0;
    }
  }

  return {
    root,
    floor1Group,
    floor2Group,
    roofGroup,
    pickables,
    heroPropsLoaded,
    applyLighting,
    syncClutter,
    syncForensicEvidence,
    addPinMarker,
    updateEnvironment,
    setHeatLevel(next = {}) {
      heatState = {
        stars: Number(next.stars ?? heatState.stars ?? 0),
        houseHeat: Number(next.houseHeat ?? heatState.houseHeat ?? 0),
        drama: Number(next.drama ?? heatState.drama ?? 0),
      };
      if (next.immediate) {
        const on = heatState.stars >= 4 || heatState.houseHeat >= 62;
        cruiserProgress = on ? 1 : 0;
        sheriffCruiser.visible = on;
        sheriffCruiser.position.x = on ? 5.2 : 24.0;
      }
    },
    getHotspots() {
      const list = [...houseHotspots, ...forensicHotspots];
      if (sheriffCruiser.visible) {
        list.push({ id: 'sheriff_cruiser', pos: sheriffCruiser.position.clone(), action: cruiserAction });
      }
      return list;
    },
    isSheriffCruiserVisible: () => sheriffCruiser.visible,
    pulseDjLights,
    setCutaway,
    getCutaway: () => cutawayMode,
    isReady: () => houseReady,
    readyPromise,
  };
}
