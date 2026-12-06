// Photorealistic 2-Story 14431 Stamford Cir (University Estates · UCF East Orlando) Builder (Three.js r128).
// Exact Floor 1 (Dustin's hand-drawn sketch) & Floor 2 (Master left -> Movie Room w/ Projector -> 4 Beds -> Bath -> Open Atrium)
// upgraded with 512px Sobel PBR normal maps, alpha-card branching Florida Live Oaks + Spanish moss,
// sculpted multi-cushion furniture, kitchen island fixtures & pendants, foyer chandelier, ceiling fans,
// louvered shutters, architectural belly band, rain gutters, 14431 brass plaque, and cloudy Florida sky shader.

import {
  createHouseMaterials,
  makeSignTex,
  makePlaqueTex,
  makeMovieScreenTex,
  makeTvScreenTex,
} from './house-materials.mjs';
import {
  buildRealisticLiveOak,
  buildRealisticPalm,
  buildLandscapeBed,
  buildDetailedSectional,
  buildDetailedBed,
  buildKitchenIslandExtras,
  buildBarStool,
  buildChandelier,
  buildCeilingFan,
  buildTheaterRow,
  buildDetailedVehicle,
  buildDJBooth,
  buildMailbox,
} from './house-props.mjs';

export const LIGHTING_PRESETS = {
  Golden_Hour_PreGame: {
    label: 'Golden Hour Pre-Game',
    short: 'Golden Hour',
    skyTop: 0x163263,
    skyMid: 0xc25b3f,
    skyHorizon: 0xffa652,
    fogColor: 0xb66948,
    fogDensity: 0.0068,
    sunColor: 0xffe2be,
    sunIntensity: 1.85,
    sunPos: [-24, 17, 22],
    hemiSky: 0xbad8ff,
    hemiGround: 0x3b332b,
    hemiIntensity: 0.62,
    fillColor: 0xbedaff,
    fillIntensity: 0.44,
    edisonIntensity: 0.68,
    interiorIntensity: 0.72,
    djIntensity: 0.45,
    fireIntensity: 1.30,
    asphaltRoughness: 0.74,
    exposure: 0.96,
    headlights: 0.25,
  },
  '11PM_Rager_Night': {
    label: '11 PM Rager Night',
    short: '11PM Rager',
    skyTop: 0x03060f,
    skyMid: 0x081024,
    skyHorizon: 0x141c36,
    fogColor: 0x070d1b,
    fogDensity: 0.010,
    sunColor: 0x5c85d6,
    sunIntensity: 0.22,
    sunPos: [18, 28, -16],
    hemiSky: 0x1f3059,
    hemiGround: 0x0e0c14,
    hemiIntensity: 0.24,
    fillColor: 0x5c85c8,
    fillIntensity: 0.18,
    edisonIntensity: 1.25,
    interiorIntensity: 1.15,
    djIntensity: 1.65,
    fireIntensity: 2.0,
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
    fogDensity: 0.014,
    sunColor: 0x7b9fd6,
    sunIntensity: 0.18,
    sunPos: [10, 22, 18],
    hemiSky: 0x2c4463,
    hemiGround: 0x0d121a,
    hemiIntensity: 0.30,
    fillColor: 0x6280ad,
    fillIntensity: 0.20,
    edisonIntensity: 0.78,
    interiorIntensity: 0.72,
    djIntensity: 0.55,
    fireIntensity: 0.75,
    asphaltRoughness: 0.12,
    exposure: 0.96,
    headlights: 0.65,
  },
  Sunday_Noon_Recovery: {
    label: 'Sunday Noon Recovery',
    short: 'Sunday Noon',
    skyTop: 0x1664c4,
    skyMid: 0x58a6ea,
    skyHorizon: 0xcbe5ff,
    fogColor: 0xaad0f2,
    fogDensity: 0.0042,
    sunColor: 0xfff6e8,
    sunIntensity: 1.96,
    sunPos: [14, 36, 16],
    hemiSky: 0xcbe4ff,
    hemiGround: 0x5a5045,
    hemiIntensity: 0.74,
    fillColor: 0xd8ecff,
    fillIntensity: 0.48,
    edisonIntensity: 0.06,
    interiorIntensity: 0.42,
    djIntensity: 0.08,
    fireIntensity: 0.12,
    asphaltRoughness: 0.82,
    exposure: 0.94,
    headlights: 0.0,
  },
};

export const ROOM_WAYPOINTS = {
  exterior: {label: '14431 Front', pos: [4.2, 2.6, 22.6], look: [-0.4, 3.6, 4.0], cutaway: 0},
  lanai: {label: 'Lanai & Yard', pos: [-1.2, 2.2, -16.8], look: [-0.8, 2.6, -7.2], cutaway: 0},
  balcony: {label: '2F Balcony', pos: [-5.8, 5.0, -9.2], look: [2.8, 4.4, -7.6], cutaway: 0},
  kitchen: {label: 'Kitchen & Nook', pos: [2.3, 1.75, -5.0], look: [4.1, 1.25, 0.8], cutaway: 0},
  living: {label: 'Main Living Rm', pos: [-0.4, 1.72, -0.3], look: [-2.4, 1.35, -4.6], cutaway: 0},
  foyer: {label: 'Entry & Stairs', pos: [-3.2, 1.75, 5.9], look: [-0.8, 2.4, 0.8], cutaway: 0},
  kelsey: {label: '2F Master · Kelsey', pos: [-4.4, 5.0, -0.4], look: [-7.2, 4.4, -3.2], cutaway: 0},
  movie: {label: '2F Movie Room', pos: [-2.25, 5.0, -0.9], look: [-2.25, 4.75, -5.2], cutaway: 0},
  dustin: {label: '2F Corner · Dustin', pos: [2.7, 5.0, -1.2], look: [5.0, 4.3, -3.8], cutaway: 0},
  garage: {label: '3-Car Garage', pos: [17.8, 2.4, 9.2], look: [9.5, 2.2, 2.8], cutaway: 0},
  floor2: {label: '2F Cutaway', pos: [1.8, 21.8, 16.5], look: [-0.5, 3.6, 0.2], cutaway: 1},
  drone: {label: '1F Cutaway', pos: [1.8, 22.8, 16.5], look: [0.5, 0.5, -0.2], cutaway: 2},
};

export function buildKnightHouseScene(scene, renderer) {
  const mats = createHouseMaterials();
  const {
    stuccoMat, shingleMat, stoneMat, woodFloorMat, tileFloorMat, graniteMat,
    paverMat, concreteMat, lawnMat, asphaltMat, deckWoodMat, carpetMat, rugMat,
    subwayMat, interiorWallMat, trimMat, shutterMat, darkMetalMat,
    brassMat, garageFloorMat, glassMat, clearGlassMat, screenMeshMat,
    cabinetMat, islandBaseMat, steelMat, mahoganyMat, fenceMat,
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
  const H2 = 3.15;
  const YROOF = Y2 + H2;

  const floor1Group = new THREE.Group();
  floor1Group.name = 'Floor 1 (Ground)';
  root.add(floor1Group);

  const floor2Group = new THREE.Group();
  floor2Group.name = 'Floor 2 (Upstairs)';
  root.add(floor2Group);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Charcoal Shingle Hip Roof';
  root.add(roofGroup);

  function addWallTo(parent, x, yBase, z, w, d, label, mat = stuccoMat, h = H1, addBaseboard = false) {
    const m = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), label);
    m.position.set(x, yBase + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (addBaseboard) {
      const bb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.13, d + 0.03), trimMat);
      bb.position.set(x, yBase + 0.07, z);
      parent.add(bb);
    }
    return m;
  }

  // Sculpted Architectural Window with 3D Crown Header, Sill, Divided Mullions & Louvered Shutters
  function addWindowTo(parent, x, yCenter, z, w, h, rotY = 0, label = 'Window', shutters = true) {
    const g = new THREE.Group();
    g.position.set(x, yCenter, z);
    g.rotation.y = rotY;
    // Outer trim casing
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.24), trimMat);
    frame.castShadow = true;
    g.add(frame);
    // Recessed dark reflective glass
    const pane = tag(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), glassMat), label);
    g.add(pane);
    // 6-lite colonial mullions
    const midV = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.30), trimMat);
    g.add(midV);
    for (const fy of [-h * 0.18, h * 0.18]) {
      const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.30), trimMat);
      mh.position.y = fy;
      g.add(mh);
    }
    // 3D Protruding Stucco Sill + Crown Header
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.10, 0.38), trimMat);
    sill.position.y = -h / 2 - 0.09;
    sill.castShadow = true;
    g.add(sill);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.38, 0.13, 0.36), trimMat);
    crown.position.y = h / 2 + 0.11;
    crown.castShadow = true;
    g.add(crown);

    if (shutters) {
      const sw = Math.min(0.44, w * 0.26);
      for (const sx of [-(w / 2 + sw / 2 + 0.11), (w / 2 + sw / 2 + 0.11)]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(sw, h + 0.06, 0.09), shutterMat);
        sh.position.set(sx, 0, 0.15);
        sh.castShadow = true;
        g.add(sh);
        // Raised horizontal louver slats on each shutter
        for (let ly = -h * 0.42; ly <= h * 0.42; ly += 0.16) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(sw - 0.08, 0.03, 0.03), darkMetalMat);
          slat.position.set(sx, ly, 0.20);
          g.add(slat);
        }
      }
    }
    parent.add(g);
    return g;
  }

  function addBedTo(parent, x, yBase, z, label, accentHex, rotY = 0, isKing = false) {
    const bed = buildDetailedBed(mats, accentHex, isKing);
    bed.position.set(x, yBase, z);
    bed.rotation.y = rotY;
    bed.traverse(o => { if (o.isMesh) { o.name = label; pickables.push(o); } });
    parent.add(bed);
    return bed;
  }

  function addRoomSignTo(parent, x, y, z, title, sub, rotY = 0) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 0.60),
      new THREE.MeshBasicMaterial({map: makeSignTex(title, sub), side: THREE.DoubleSide}),
    );
    sign.position.set(x, y, z);
    sign.rotation.y = rotY;
    parent.add(sign);
  }

  // =========================================================================
  // 1. GROUND, STAMFORD CIR CUL-DE-SAC, CURBING, DRIVEWAY, WALKWAY & MAILBOX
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

  const culDeSac = tag(new THREE.Mesh(new THREE.CircleGeometry(10.8, 44), asphaltMat), 'Stamford Cir Cul-de-Sac');
  culDeSac.rotation.x = -Math.PI / 2;
  culDeSac.position.set(22.5, 0.025, 16.5);
  culDeSac.receiveShadow = true;
  root.add(culDeSac);

  // Concrete street curb + sidewalk
  const curb = new THREE.Mesh(new THREE.BoxGeometry(58, 0.14, 0.26), concreteMat);
  curb.position.set(-12, 0.07, 16.25);
  root.add(curb);

  const sidewalk = tag(new THREE.Mesh(new THREE.BoxGeometry(58, 0.07, 1.45), concreteMat), 'Stamford Cir Sidewalk');
  sidewalk.position.set(-12, 0.035, 15.2);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  // Front Entry Walkway aligned with Front Door (x = -3.4) + Driveway to Cul-de-Sac
  const frontWalk = tag(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 9.2), concreteMat), 'Front Entry Walkway');
  frontWalk.position.set(-3.4, 0.04, 11.1);
  frontWalk.receiveShadow = true;
  root.add(frontWalk);

  const drivewayMain = tag(new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.08, 10.6), concreteMat), '3-Car Cul-de-Sac Driveway');
  drivewayMain.position.set(17.4, 0.04, 4.4);
  drivewayMain.receiveShadow = true;
  root.add(drivewayMain);

  const drivewayApron = tag(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.08, 6.2), concreteMat), 'Cul-de-Sac Driveway Apron');
  drivewayApron.position.set(19.8, 0.038, 10.8);
  drivewayApron.rotation.y = -0.26;
  drivewayApron.receiveShadow = true;
  root.add(drivewayApron);

  // Stamford Cir Curbside Mailbox
  const mailbox = buildMailbox(mats);
  mailbox.position.set(1.2, 0.04, 15.8);
  root.add(mailbox);

  // Manicured Florida Foundation Landscaping Beds along Front & Garage!
  const frontBedL = buildLandscapeBed(3.6, 1.45, mats, 1);
  frontBedL.position.set(-6.9, 0.02, 7.85);
  root.add(frontBedL);
  const frontBedMid = buildLandscapeBed(6.4, 1.45, mats, 2);
  frontBedMid.position.set(2.4, 0.02, 7.85);
  root.add(frontBedMid);
  const frontBedGar = buildLandscapeBed(5.8, 1.45, mats, 3);
  frontBedGar.position.set(9.5, 0.02, 8.65);
  root.add(frontBedGar);

  // =========================================================================
  // 2. FLOOR 1 SLABS, ROOM FLOORS & WALLS (Exact 1-for-1 Match to Dustin's Sketch!)
  // =========================================================================
  const mainSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 13.0), concreteMat), 'House Foundation');
  mainSlab.position.set(-1.1, 0.08, 0.8);
  mainSlab.receiveShadow = true;
  floor1Group.add(mainSlab);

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

  const centerFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 12.4), woodFloorMat), 'Center Entry / Dining / Living Floor');
  centerFloor.position.set(-1.3, 0.17, 0.7);
  centerFloor.receiveShadow = true;
  floor1Group.add(centerFloor);

  const kitchenLaundryFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.04, 12.4), tileFloorMat), 'Laundry & Kitchen Ceramic Tile');
  kitchenLaundryFloor.position.set(3.9, 0.17, 0.7);
  kitchenLaundryFloor.receiveShadow = true;
  floor1Group.add(kitchenLaundryFloor);

  const garageSlab = tag(new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 9.8), garageFloorMat), '3-Car Garage Slab');
  garageSlab.position.set(9.5, 0.07, 2.9);
  garageSlab.receiveShadow = true;
  floor1Group.add(garageSlab);

  // --- Floor 1 Exterior Walls + Architectural Trim Band ---
  addWallTo(floor1Group, -8.5, 0.16, 0.7, 0.28, 12.6, 'West Stucco Wall (1F)', stuccoMat, H1);
  addWallTo(floor1Group, -6.3, 0.16, -5.5, 4.6, 0.28, '1F Bedroom Rear Wall', stuccoMat, H1);
  addWindowTo(floor1Group, -6.4, 1.85, -5.52, 1.9, 1.55, Math.PI, '1F Bedroom Rear Window');
  addWallTo(floor1Group, 5.6, 0.16, -5.5, 1.6, 0.28, 'Rear Wall East (1F)', stuccoMat, H1);

  const sliderFrame = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 0.26), darkMetalMat);
  sliderFrame.position.set(0.4, 2.66, -5.5);
  floor1Group.add(sliderFrame);
  for (const sx of [-2.8, 3.4]) {
    const glassDoor = tag(new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.46, 0.07), clearGlassMat), 'Lanai Sliding Glass Door');
    glassDoor.position.set(sx, 1.38, -5.5);
    floor1Group.add(glassDoor);
    const doorStile = new THREE.Mesh(new THREE.BoxGeometry(2.36, 2.50, 0.04), darkMetalMat);
    doorStile.position.set(sx, 1.38, -5.5);
    doorStile.visible = false;
  }

  // Front Wall + Stacked Stone Entry Wainscot + Raised-Panel Double Mahogany Doors (x = -3.4)
  addWallTo(floor1Group, -6.5, 0.16, 6.9, 4.2, 0.28, 'Front Wall West (1F)', stuccoMat, H1);
  addWallTo(floor1Group, 2.0, 0.16, 6.9, 8.8, 0.28, 'Front Wall East (1F)', stuccoMat, H1);

  // Continuous front stone wainscot plinth along entry portico & garage corners
  const frontStoneL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.18, 0.36), stoneMat);
  frontStoneL.position.set(-4.95, 0.75, 6.96);
  frontStoneL.castShadow = true;
  floor1Group.add(frontStoneL);
  const frontStoneR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.18, 0.36), stoneMat);
  frontStoneR.position.set(-1.85, 0.75, 6.96);
  frontStoneR.castShadow = true;
  floor1Group.add(frontStoneR);

  for (const dx of [-3.92, -2.88]) {
    const door = tag(new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.48, 0.11), mahoganyMat), 'Front Double Entry Door');
    door.position.set(dx, 1.40, 6.92);
    door.castShadow = true;
    floor1Group.add(door);
    // Brass pull handle + recessed door glass lite
    const dLite = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 0.13), glassMat);
    dLite.position.set(dx, 1.78, 6.92);
    floor1Group.add(dLite);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), brassMat);
    handle.position.set(dx + (dx < -3.4 ? 0.36 : -0.36), 1.25, 7.02);
    floor1Group.add(handle);
  }
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.56, 0.16), glassMat);
  doorHeader.position.set(-3.4, 2.95, 6.92);
  floor1Group.add(doorHeader);
  const doorCasing = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.34), trimMat);
  doorCasing.position.set(-3.4, 3.26, 6.96);
  floor1Group.add(doorCasing);

  // Brass "14431 STAMFORD CIR" House Address Plaque right beside front entry!
  const plaque = tag(
    new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.04), new THREE.MeshBasicMaterial({map: makePlaqueTex('14431', 'STAMFORD CIR')})),
    '14431 Stamford Cir Address Plaque',
  );
  plaque.position.set(-1.85, 1.72, 7.08);
  floor1Group.add(plaque);

  // Covered 2-Story Front Entry Portico Porch + Stone-Base Columns + Capitals
  const porchFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.20, 2.7), paverMat), 'Front Entry Porch');
  porchFloor.position.set(-3.4, 0.10, 8.25);
  porchFloor.receiveShadow = true;
  floor1Group.add(porchFloor);
  for (const cx of [-5.45, -1.35]) {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.12, 0.62), stoneMat);
    colBase.position.set(cx, 0.66, 9.15);
    colBase.castShadow = true;
    floor1Group.add(colBase);
    const colCapBase = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.10, 0.70), trimMat);
    colCapBase.position.set(cx, 1.24, 9.15);
    floor1Group.add(colCapBase);
    const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.15, 16), trimMat);
    colShaft.position.set(cx, 3.82, 9.15);
    colShaft.castShadow = true;
    root.add(colShaft);
    const colCapTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.56), trimMat);
    colCapTop.position.set(cx, 6.38, 9.15);
    root.add(colCapTop);
  }
  // Portico Entablature Beam connecting top of columns
  const porticoBeam = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.42, 0.48), trimMat);
  porticoBeam.position.set(-3.4, 6.42, 9.15);
  porticoBeam.castShadow = true;
  roofGroup.add(porticoBeam);

  // Exterior Warm Coach Lantern Sconces
  const sconceMat = new THREE.MeshStandardMaterial({color: 0xffd58a, emissive: 0xffb347, emissiveIntensity: 1.5});
  for (const sx of [-4.65, -2.15]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.22), darkMetalMat);
    housing.position.set(sx, 2.25, 7.12);
    floor1Group.add(housing);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.24), sconceMat);
    bulb.position.set(sx, 2.25, 7.12);
    floor1Group.add(bulb);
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
  // Stone accent plinth along front base of garage wall
  const garStone = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.92, 0.34), stoneMat);
  garStone.position.set(9.45, 0.56, 7.74);
  floor1Group.add(garStone);

  addWindowTo(floor1Group, 8.2, 1.95, 7.72, 1.4, 1.35, 0, 'Garage Front Window L');
  addWindowTo(floor1Group, 10.7, 1.95, 7.72, 1.4, 1.35, 0, 'Garage Front Window R');
  addWindowTo(floor1Group, 6.32, 1.85, -3.8, 1.6, 1.45, Math.PI / 2, 'Breakfast Nook East Window');

  addWallTo(floor1Group, 12.55, 0.16, 7.2, 0.28, 1.1, 'Garage Pier North', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 0.16, 3.8, 0.28, 0.55, 'Garage Pier Mid', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 0.16, -1.35, 0.28, 0.95, 'Garage Pier South', stuccoMat, H1);
  addWallTo(floor1Group, 12.55, 2.58, 2.95, 0.28, 9.6, 'Garage Header Beam', stuccoMat, 0.82);

  const garageDoorMat = new THREE.MeshStandardMaterial({color: 0xd9d2c5, roughness: 0.66, envMapIntensity: 0.24});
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
    // Carriage-house iron strap hinges + handles
    for (const hz of [dz - dw * 0.44, dz + dw * 0.44]) {
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.34), darkMetalMat);
      hinge.position.set(12.58, 1.55, hz);
      floor1Group.add(hinge);
    }
    const lite = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, dw * 0.88), glassMat);
    lite.position.set(12.58, 2.24, dz);
    floor1Group.add(lite);
  }
  for (const lz of [-1.05, 3.8, 7.1]) {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.36, 0.20), sconceMat);
    cl.position.set(12.74, 2.15, lz);
    floor1Group.add(cl);
  }

  // White Architectural Stucco Belly Band separating Floor 1 & Floor 2 on Exterior!
  const bellyFront = new THREE.Mesh(new THREE.BoxGeometry(15.3, 0.24, 0.38), trimMat);
  bellyFront.position.set(-1.1, Y2, 6.92);
  floor2Group.add(bellyFront);
  const bellyWest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 12.8), trimMat);
  bellyWest.position.set(-8.52, Y2, 0.7);
  floor2Group.add(bellyWest);
  const bellyEast = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 12.8), trimMat);
  bellyEast.position.set(6.32, Y2, 0.7);
  floor2Group.add(bellyEast);

  // Corner White Rain Downspouts
  for (const [dx, dz] of [[-8.66, 7.05], [6.46, 7.05], [12.70, 7.82], [-8.66, -5.62]]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.10, dx > 7 ? H1 : YROOF, 0.10), trimMat);
    sp.position.set(dx, (dx > 7 ? H1 : YROOF) / 2, dz);
    root.add(sp);
  }

  // =========================================================================
  // 3. FLOOR 1 INTERIOR WALLS, SCULPTED FURNITURE & FIXTURES (Dustin's Sketch)
  // =========================================================================
  // --- LEFT COLUMN: Front-Left Living Area | Mid-Left Bath | Back-Left Bedroom ---
  addWallTo(floor1Group, -7.0, 0.16, 1.5, 3.0, 0.18, 'Bath-FrontLiving Wall', interiorWallMat, H1, true);
  addWallTo(floor1Group, -6.3, 0.16, -1.0, 4.4, 0.18, 'Bath-Bedroom Wall', interiorWallMat, H1, true);
  addWallTo(floor1Group, -5.5, 0.16, 0.65, 0.18, 1.7, 'Bath East Wall', interiorWallMat, H1, true);
  const bath1Vanity = tag(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 1.35), cabinetMat), '1F Bathroom Vanity');
  bath1Vanity.position.set(-8.05, 0.60, 0.75);
  floor1Group.add(bath1Vanity);
  const bath1Top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 1.40), graniteMat);
  bath1Top.position.set(-8.05, 1.06, 0.75);
  floor1Group.add(bath1Top);
  const bath1Mirror = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 1.15), glassMat);
  bath1Mirror.position.set(-8.32, 1.85, 0.75);
  floor1Group.add(bath1Mirror);
  const bath1Tub = tag(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.82), cabinetMat), '1F Tub / Shower');
  bath1Tub.position.set(-7.55, 0.44, -0.45);
  floor1Group.add(bath1Tub);

  // Back-Left Bedroom (Bed 6 · Jason)
  addWallTo(floor1Group, -4.1, 0.16, -3.7, 0.18, 3.5, '1F Bedroom East Wall', interiorWallMat, H1, true);
  addBedTo(floor1Group, -6.5, 0.16, -3.5, 'Bed 6 · Jason (1F Back-Left)', 0x3b6e8c, Math.PI / 2, false);
  addRoomSignTo(floor1Group, -6.3, 2.35, -5.25, 'BED 6 · JASON', '1F BACK-LEFT BEDROOM', 0);

  // Front-Left Living Area (Sculpted sofa, patterned rug, coffee table)
  const frontRug = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.025, 2.8), rugMat);
  frontRug.position.set(-6.4, 0.20, 4.3);
  floor1Group.add(frontRug);
  const frontSofa = buildDetailedSectional(mats, 0x5d564f, 0x387c76);
  frontSofa.scale.set(0.75, 0.95, 0.75);
  frontSofa.rotation.y = Math.PI / 2;
  frontSofa.position.set(-7.2, 0.18, 4.2);
  floor1Group.add(frontSofa);
  const frontCoffee = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.40, 1.25), mahoganyMat);
  frontCoffee.position.set(-6.05, 0.37, 4.2);
  frontCoffee.castShadow = true;
  floor1Group.add(frontCoffee);

  // --- CENTER COLUMN: Front Dining | Left-Climbing Stairs | Back-Center Main Living Room ---
  const diningTop = tag(new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 1.28), mahoganyMat), 'Formal Dining Table');
  diningTop.position.set(-0.1, 0.92, 4.7);
  diningTop.castShadow = true;
  floor1Group.add(diningTop);
  for (const [lx, lz] of [[-1.0, 4.2], [0.8, 4.2], [-1.0, 5.2], [0.8, 5.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), mahoganyMat);
    leg.position.set(lx, 0.54, lz);
    floor1Group.add(leg);
  }
  // 4 Dining Chairs around table
  for (const [cx, cz, ry] of [[-0.6, 3.85, 0], [0.4, 3.85, 0], [-0.6, 5.55, Math.PI], [0.4, 5.55, Math.PI]]) {
    const ch = buildBarStool(mats);
    ch.scale.set(1.0, 0.65, 1.0);
    ch.position.set(cx, 0.18, cz);
    ch.rotation.y = ry;
    floor1Group.add(ch);
  }

  // Center Staircase running RIGHT-TO-LEFT (matching Dustin's sketch!) with handrail + iron balusters
  const stepCount = 15;
  for (let i = 0; i < stepCount; i++) {
    const sx = 0.95 - i * 0.30;
    const sy = 0.24 + i * (Y2 / stepCount);
    const tread = tag(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.32), woodFloorMat), 'Center Staircase');
    tread.position.set(sx, sy, 1.05);
    tread.castShadow = true;
    tread.receiveShadow = true;
    floor1Group.add(tread);
    if (i % 2 === 0) {
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.92, 6), darkMetalMat);
      bal.position.set(sx, sy + 0.48, 1.66);
      floor1Group.add(bal);
    }
  }
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.07, 0.08), mahoganyMat);
  stairRail.position.set(-1.15, 2.38, 1.66);
  stairRail.rotation.z = -0.63;
  floor1Group.add(stairRail);
  addWallTo(floor1Group, -1.25, 0.16, 0.32, 4.6, 0.16, 'Staircase Back Wall', interiorWallMat, 1.45, true);

  // 2-Story Foyer Iron Chandelier hanging in the Open Atrium!
  const chandelier = buildChandelier(mats);
  chandelier.position.set(-1.2, 5.15, 4.1);
  floor2Group.add(chandelier);

  // Back-Center Main Living Room (Sculpted Sectional, Woven Rug, Stacked-Stone Fireplace + Live UCF 75" TV, DJ Rig, Ceiling Fan)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 3.0), rugMat);
  rug.position.set(-1.3, 0.20, -2.5);
  floor1Group.add(rug);

  const mainSectional = buildDetailedSectional(mats, 0x3f4652, 0xd9a84e);
  mainSectional.position.set(-1.25, 0.18, -1.05);
  mainSectional.traverse(o => { if (o.isMesh) { o.name = 'Main Living Room Sectional'; pickables.push(o); } });
  floor1Group.add(mainSectional);

  const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.40, 0.88), mahoganyMat);
  coffeeTbl.position.set(-1.1, 0.38, -2.6);
  coffeeTbl.castShadow = true;
  floor1Group.add(coffeeTbl);

  const hearth = tag(new THREE.Mesh(new THREE.BoxGeometry(0.68, 3.25, 2.15), stoneMat), 'Living Room Stone Fireplace');
  hearth.position.set(-3.72, 1.78, -3.1);
  hearth.castShadow = true;
  floor1Group.add(hearth);
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.15, 2.38), mahoganyMat);
  mantle.position.set(-3.68, 1.65, -3.1);
  mantle.castShadow = true;
  floor1Group.add(mantle);
  const firebox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.84, 1.08),
    new THREE.MeshStandardMaterial({color: 0x1a120d, emissive: 0xff5a18, emissiveIntensity: 0.95}),
  );
  firebox.position.set(-3.45, 0.65, -3.1);
  floor1Group.add(firebox);
  // 75" Live UCF Knights Football TV above Mantle
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 1.74), darkMetalMat);
  tvFrame.position.set(-3.36, 2.38, -3.1);
  floor1Group.add(tvFrame);
  const tvScreen = tag(
    new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.92), new THREE.MeshBasicMaterial({map: makeTvScreenTex()})),
    '75" Living Room TV (UCF Live)',
  );
  tvScreen.position.set(-3.31, 2.38, -3.1);
  tvScreen.rotation.y = Math.PI / 2;
  floor1Group.add(tvScreen);

  // Exterior Chimney Chase (matching IMG_7948!)
  const chimney = tag(new THREE.Mesh(new THREE.BoxGeometry(0.98, 8.85, 1.68), stuccoMat), 'Fireplace Chimney');
  chimney.position.set(-8.65, 4.55, -3.2);
  chimney.castShadow = true;
  root.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 1.86), darkMetalMat);
  chimneyCap.position.set(-8.65, 9.04, -3.2);
  root.add(chimneyCap);

  // Sculpted DJ Rig + Dual PA Speakers in Back-Center Living Room
  const djBooth = buildDJBooth(mats);
  djBooth.position.set(0.35, 0.18, -4.65);
  djBooth.rotation.y = Math.PI;
  djBooth.traverse(o => { if (o.isMesh) { o.name = 'Knight House DJ Booth'; pickables.push(o); } });
  floor1Group.add(djBooth);
  const djLight = new THREE.PointLight(0xff3d9e, 0.5, 11);
  djLight.position.set(0.35, 2.35, -4.4);
  floor1Group.add(djLight);

  // Spinning Ceiling Fans (Main Living Room + Screened Lanai)
  const fans = [];
  const livingFan = buildCeilingFan(mats);
  livingFan.position.set(-1.3, 3.05, -2.6);
  floor1Group.add(livingFan);
  fans.push(livingFan);

  const lanaiFan = buildCeilingFan(mats);
  lanaiFan.position.set(-1.0, 3.02, -8.0);
  floor1Group.add(lanaiFan);
  fans.push(lanaiFan);

  // --- RIGHT-CENTER COLUMN: Front Laundry | Remodeled Kitchen | Rear Round Breakfast Nook ---
  addWallTo(floor1Group, 1.5, 0.16, 5.1, 0.18, 3.6, 'Dining-Laundry Wall', interiorWallMat, H1, true);
  addWallTo(floor1Group, 3.9, 0.16, 3.3, 4.8, 0.18, 'Laundry-Kitchen Wall', interiorWallMat, H1, true);
  for (const lx of [2.4, 3.35]) {
    const washer = tag(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.98, 0.78), cabinetMat), 'Washer / Dryer');
    washer.position.set(lx, 0.65, 6.25);
    floor1Group.add(washer);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14).rotateX(Math.PI / 2), glassMat);
    drum.position.set(lx, 0.68, 5.85);
    floor1Group.add(drum);
  }
  const laundrySink = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.90, 0.65), cabinetMat), 'Laundry Utility Sink');
  laundrySink.position.set(4.5, 0.61, 6.32);
  floor1Group.add(laundrySink);

  // Kitchen Shaker Cabinets + Subway Tile Backsplash + Granite Tops + Range Hood + French-Door Fridge
  const southCabinets = tag(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.92, 0.72), cabinetMat), 'Kitchen Cabinets (Front)');
  southCabinets.position.set(3.9, 0.62, 2.85);
  floor1Group.add(southCabinets);
  const southGranite = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.08, 0.78), graniteMat);
  southGranite.position.set(3.9, 1.10, 2.85);
  floor1Group.add(southGranite);
  const southBacksplash = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 0.04), subwayMat);
  southBacksplash.position.set(3.9, 1.50, 3.19);
  floor1Group.add(southBacksplash);
  const southUpperCabs = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.88, 0.42), cabinetMat);
  southUpperCabs.position.set(3.8, 2.28, 3.0);
  floor1Group.add(southUpperCabs);

  const eastCabinets = tag(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 5.1), cabinetMat), 'Kitchen Cabinets (Garage Wall)');
  eastCabinets.position.set(5.82, 0.62, 0.35);
  floor1Group.add(eastCabinets);
  const eastGranite = tag(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 5.15), graniteMat), 'Kitchen Granite Counter');
  eastGranite.position.set(5.80, 1.10, 0.35);
  floor1Group.add(eastGranite);
  const eastBacksplash = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.76, 5.0), subwayMat);
  eastBacksplash.position.set(6.15, 1.52, 0.35);
  floor1Group.add(eastBacksplash);

  // Stainless French-Door Fridge with handles + Water Dispenser
  const fridge = tag(new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.08, 0.92), steelMat), 'Stainless Fridge');
  fridge.position.set(5.72, 1.20, 2.15);
  fridge.castShadow = true;
  floor1Group.add(fridge);
  const dispenser = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.24), darkMetalMat);
  dispenser.position.set(5.23, 1.48, 2.34);
  floor1Group.add(dispenser);
  for (const hz of [2.08, 2.22]) {
    const fh = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.68, 8), darkMetalMat);
    fh.position.set(5.21, 1.55, hz);
    floor1Group.add(fh);
  }

  // GE Stainless Range + Chimney Range Hood
  const stove = tag(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.92), steelMat), 'GE Stainless Range');
  stove.position.set(5.78, 0.64, 0.15);
  floor1Group.add(stove);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.45, 4), steelMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(5.75, 2.22, 0.15);
  floor1Group.add(hood);
  const hoodFlue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.32), steelMat);
  hoodFlue.position.set(5.82, 2.80, 0.15);
  floor1Group.add(hoodFlue);

  // Center Kitchen Island + Sink + Gooseneck Faucet + 3 Brass-and-Glass Pendant Lights!
  const islandBase = tag(new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.94, 2.45), islandBaseMat), 'Granite Kitchen Island');
  islandBase.position.set(3.65, 0.63, 0.35);
  islandBase.castShadow = true;
  floor1Group.add(islandBase);
  const islandTop = tag(new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 2.72), graniteMat), 'Granite Island Countertop');
  islandTop.position.set(3.65, 1.12, 0.35);
  islandTop.castShadow = true;
  floor1Group.add(islandTop);
  floor1Group.add(buildKitchenIslandExtras(mats, 3.65, 0.35));

  // Horizontal Peninsula "Counter" / Breakfast Bar + 4 Backed Leather Bar Stools
  const barBase = tag(new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.94, 0.72), islandBaseMat), 'Kitchen Counter / Breakfast Bar');
  barBase.position.set(4.15, 0.63, -2.05);
  barBase.castShadow = true;
  floor1Group.add(barBase);
  const barTop = tag(new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.09, 1.05), graniteMat), 'Breakfast Bar Granite Counter');
  barTop.position.set(4.15, 1.12, -2.15);
  barTop.castShadow = true;
  floor1Group.add(barTop);

  for (const sx of [2.65, 3.55, 4.45, 5.35]) {
    const stool = buildBarStool(mats);
    stool.position.set(sx, 0.18, -2.84);
    floor1Group.add(stool);
  }

  // Round Breakfast Nook Table ("O" in Dustin's sketch) + 4 Chairs
  const nookPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.38, 0.74, 14), mahoganyMat);
  nookPedestal.position.set(3.95, 0.53, -4.25);
  floor1Group.add(nookPedestal);
  const nookTop = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 28), mahoganyMat), 'Round Breakfast Nook Table');
  nookTop.position.set(3.95, 0.92, -4.25);
  nookTop.castShadow = true;
  floor1Group.add(nookTop);
  for (let ci = 0; ci < 4; ci++) {
    const ang = (ci / 4) * Math.PI * 2 + Math.PI / 4;
    const ch = buildBarStool(mats);
    ch.scale.set(0.95, 0.65, 0.95);
    ch.position.set(3.95 + Math.cos(ang) * 0.98, 0.18, -4.25 + Math.sin(ang) * 0.98);
    ch.rotation.y = -ang - Math.PI / 2;
    floor1Group.add(ch);
  }

  // Red Solo cups on Granite Island & Breakfast Bar
  const cupGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.12, 10);
  const cupMat = new THREE.MeshStandardMaterial({color: 0xd92534, roughness: 0.35});
  for (const [cx, cz] of [[3.5, 0.9], [3.8, 0.7], [3.6, -0.5], [3.4, -2.1], [4.2, -2.2]]) {
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(cx, 1.22, cz);
    floor1Group.add(cup);
  }

  // Garage Beer-Pong Table with Rack of Red Solo Cups inside 3-Car Garage!
  const pongTop = tag(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 2.45), new THREE.MeshStandardMaterial({color: 0x171a20, roughness: 0.36})), 'Garage Beer-Pong Table');
  pongTop.position.set(8.6, 0.92, 2.4);
  pongTop.castShadow = true;
  floor1Group.add(pongTop);
  for (const pz of [1.45, 3.35]) {
    for (const px of [8.42, 8.6, 8.78]) {
      const c = new THREE.Mesh(cupGeo, cupMat);
      c.position.set(px, 1.02, pz);
      floor1Group.add(c);
    }
  }

  // =========================================================================
  // 4. FLOOR 2 — EXACT LEFT-TO-RIGHT LAYOUT FROM DUSTIN
  // =========================================================================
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

  // L-Shaped Catwalk Railing + Corner Newel Posts overlooking Open Atrium
  const catRailH = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.09), mahoganyMat);
  catRailH.position.set(-1.0, Y2 + 0.96, 1.65);
  floor2Group.add(catRailH);
  for (let bx = -3.7; bx <= 1.75; bx += 0.36) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.95, 6), darkMetalMat);
    bal.position.set(bx, Y2 + 0.48, 1.65);
    floor2Group.add(bal);
  }
  const catRailV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 5.1), mahoganyMat);
  catRailV.position.set(1.75, Y2 + 0.96, 4.2);
  floor2Group.add(catRailV);
  for (let bz = 1.8; bz <= 6.6; bz += 0.38) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.95, 6), darkMetalMat);
    bal.position.set(1.75, Y2 + 0.48, bz);
    floor2Group.add(bal);
  }
  const newel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.08, 0.14), mahoganyMat);
  newel.position.set(1.75, Y2 + 0.54, 1.65);
  floor2Group.add(newel);

  // --- Floor 2 Exterior Walls ---
  addWallTo(floor2Group, -8.5, Y2, 0.7, 0.28, 12.6, 'West Stucco Wall (2F)', stuccoMat, H2);
  addWallTo(floor2Group, 6.3, Y2, 0.7, 0.28, 12.6, 'East Stucco Wall (2F)', stuccoMat, H2);
  addWallTo(floor2Group, -1.1, Y2, 6.9, 15.0, 0.28, 'Front Stucco Wall (2F)', stuccoMat, H2);
  addWallTo(floor2Group, -6.9, Y2, -5.5, 3.4, 0.28, 'Rear Wall West (2F)', stuccoMat, H2);
  addWallTo(floor2Group, 4.8, Y2, -5.5, 3.2, 0.28, 'Rear Wall East (2F)', stuccoMat, H2);
  addWallTo(floor2Group, -1.1, Y2 + 2.45, -5.5, 8.6, 0.28, 'Balcony Slider Header (2F)', stuccoMat, 0.72);
  for (const bx of [-4.0, -1.2, 1.8]) {
    const bDoor = tag(new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.38, 0.07), clearGlassMat), '2F Balcony Glass Door');
    bDoor.position.set(bx, Y2 + 1.22, -5.5);
    floor2Group.add(bDoor);
  }

  // Floor 2 Windows
  addWindowTo(floor2Group, -6.5, Y2 + 1.65, 6.92, 2.0, 1.55, 0, '2F Master Bath Front Window');
  addWindowTo(floor2Group, -3.4, Y2 + 1.80, 6.92, 2.2, 1.95, 0, '2F Open Atrium Grand Window');
  addWindowTo(floor2Group, 0.1, Y2 + 1.80, 6.92, 2.1, 1.85, 0, '2F Open Atrium East Window');
  addWindowTo(floor2Group, 4.3, Y2 + 1.65, 6.92, 2.0, 1.55, 0, '2F Front Corner Bedroom Window');
  addWindowTo(floor2Group, -8.52, Y2 + 1.65, -2.0, 1.9, 1.55, Math.PI / 2, '2F Master West Window');
  addWindowTo(floor2Group, 6.32, Y2 + 1.65, -3.0, 1.8, 1.50, Math.PI / 2, '2F Corner Bedroom East Window');
  addWindowTo(floor2Group, 6.32, Y2 + 1.65, 2.8, 1.6, 1.45, Math.PI / 2, '2F Mid-East Bedroom Window');

  // 1) MASTER BEDROOM + REMODELED DUAL-HEAD MASTER BATH (Up stairs LEFT)
  addWallTo(floor2Group, -3.8, Y2, -1.6, 0.18, 7.6, 'Master Suite East Wall', interiorWallMat, H2, true);
  addWallTo(floor2Group, -3.8, Y2, 4.4, 0.18, 4.8, 'Master Bath Atrium Wall', interiorWallMat, H2, true);
  addWallTo(floor2Group, -6.1, Y2, 1.8, 4.6, 0.18, 'Master Bath Partition', interiorWallMat, H2, true);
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

  // 2) MOVIE ROOM WITH 120" PROJECTOR, VOLUMETRIC BEAM & RECLINING LEATHER THEATER SEATS
  addWallTo(floor2Group, -0.7, Y2, -3.0, 0.18, 4.8, 'Movie Room East Wall', interiorWallMat, H2, true);
  addWallTo(floor2Group, -2.6, Y2, -0.6, 2.2, 0.18, 'Movie Room Hall Wall', interiorWallMat, H2, true);
  const movieRug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.03, 4.2), new THREE.MeshStandardMaterial({color: 0x161922, roughness: 0.95}));
  movieRug.position.set(-2.25, Y2 + 0.02, -3.1);
  floor2Group.add(movieRug);
  // Acoustic cinema wall panels
  const panelMat = new THREE.MeshStandardMaterial({color: 0x202532, roughness: 0.92});
  for (const pz of [-4.2, -2.8]) {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.85), panelMat);
    pL.position.set(-3.68, Y2 + 1.5, pz);
    floor2Group.add(pL);
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.85), panelMat);
    pR.position.set(-0.82, Y2 + 1.5, pz);
    floor2Group.add(pR);
  }
  // Solid dark cinema wall behind the 120" projector screen (blocks daylight behind screen)
  addWallTo(floor2Group, -2.25, Y2, -5.42, 3.05, 0.18, 'Movie Room Cinema Screen Wall', panelMat, H2);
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
  // Subtle Volumetric Projector Light Beam Cone!
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x72d8ff, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide,
  });
  const projBeam = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.35, 16, 1, true), beamMat);
  projBeam.position.set(-2.25, Y2 + 2.24, -3.50);
  projBeam.rotation.x = Math.PI / 2 + 0.34;
  floor2Group.add(projBeam);

  const theaterRow = buildTheaterRow(mats);
  theaterRow.position.set(-2.25, Y2 + 0.04, -2.05);
  theaterRow.traverse(o => { if (o.isMesh) { o.name = 'Movie Room Reclining Theater Seats'; pickables.push(o); } });
  floor2Group.add(theaterRow);

  // 3) REAR BEDROOM (Bed 4 · Roddy)
  addWallTo(floor2Group, 2.3, Y2, -3.0, 0.18, 4.8, 'Bed 4-Corner Partition', interiorWallMat, H2, true);
  addWallTo(floor2Group, 0.5, Y2, -0.6, 2.2, 0.18, 'Bed 4 Hall Wall', interiorWallMat, H2, true);
  addBedTo(floor2Group, 0.8, Y2, -3.4, 'Bed 4 · Roddy (2F Rear)', 0x8c3b55, 0, false);
  addRoomSignTo(floor2Group, 0.8, Y2 + 2.35, -5.25, 'BED 4 · RODDY', '2F REAR BEDROOM', 0);

  // 4) REAR-RIGHT CORNER BEDROOM (Bed 3 · Dustin)
  addWallTo(floor2Group, 4.3, Y2, -0.8, 3.9, 0.18, 'Corner Bed-Bath Wall', interiorWallMat, H2, true);
  addBedTo(floor2Group, 4.7, Y2, -3.2, 'Bed 3 · Dustin (2F Corner)', 0x2c6fb8, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.3, Y2 + 2.35, -5.25, 'BED 3 · DUSTIN', '2F CORNER BEDROOM', 0);

  // 5) UPSTAIRS HALL BATHROOM
  addWallTo(floor2Group, 3.1, Y2, 0.5, 0.18, 1.9, '2F Hall Bath West Wall', interiorWallMat, H2, true);
  addWallTo(floor2Group, 4.7, Y2, 1.5, 3.1, 0.18, '2F Hall Bath South Wall', interiorWallMat, H2, true);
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

  // 6) MID-EAST BEDROOM (Bed 5 · Trevor)
  addWallTo(floor2Group, 2.8, Y2, 2.9, 0.18, 2.0, 'Bed 5 Hall Wall', interiorWallMat, H2, true);
  addWallTo(floor2Group, 4.5, Y2, 4.1, 3.4, 0.18, 'Bed 5-FrontCorner Wall', interiorWallMat, H2, true);
  addBedTo(floor2Group, 4.8, Y2, 2.8, 'Bed 5 · Trevor (2F Mid-East)', 0x7a5c9e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 6.08, Y2 + 2.35, 2.8, 'BED 5 · TREVOR', '2F EAST BEDROOM', -Math.PI / 2);

  // 7) FRONT-RIGHT CORNER BEDROOM (Bed 2 · Taran)
  addWallTo(floor2Group, 2.8, Y2, 5.6, 0.18, 2.2, 'Bed 2 Hall Wall', interiorWallMat, H2, true);
  addBedTo(floor2Group, 4.8, Y2, 5.4, 'Bed 2 · Taran (2F Front Corner)', 0x3b8c6e, -Math.PI / 2, false);
  addRoomSignTo(floor2Group, 4.5, Y2 + 2.35, 6.65, 'BED 2 · TARAN', '2F FRONT CORNER', Math.PI);

  // =========================================================================
  // 5. SCREENED LANAI (1F) + HUGE UPSTAIRS BALCONY (2F) + FIREPIT PATIO
  // =========================================================================
  const lanaiFloor = tag(new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.18, 5.1), paverMat), 'Screened Lanai Floor');
  lanaiFloor.position.set(-1.0, 0.09, -8.0);
  lanaiFloor.receiveShadow = true;
  floor1Group.add(lanaiFloor);

  for (const px of [-7.75, -3.5, 1.5, 5.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, H1 + 0.1, 0.18), darkMetalMat);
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

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.88),
    new THREE.MeshBasicMaterial({map: makeSignTex('KNIGHT HOUSE', '14431 STAMFORD CIR · UCF', '#0e1016', '#e0b741'), side: THREE.DoubleSide}),
  );
  banner.position.set(-1.0, 2.72, -10.56);
  banner.rotation.y = Math.PI;
  root.add(banner);

  // HUGE Upstairs Balcony with Composite Decking & Wrought-Iron Railings
  const balconyDeck = tag(new THREE.Mesh(new THREE.BoxGeometry(13.9, 0.24, 5.2), deckWoodMat), 'Huge Upstairs Balcony');
  balconyDeck.position.set(-1.0, Y2 - 0.05, -8.0);
  balconyDeck.castShadow = true;
  balconyDeck.receiveShadow = true;
  floor2Group.add(balconyDeck);

  const railBack = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.07, 0.07), darkMetalMat);
  railBack.position.set(-1.0, Y2 + 1.05, -10.48);
  floor2Group.add(railBack);
  for (let rx = -7.7; rx <= 5.7; rx += 0.42) {
    const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.02, 6), darkMetalMat);
    picket.position.set(rx, Y2 + 0.54, -10.48);
    floor2Group.add(picket);
  }
  for (const sx of [-7.75, 5.75]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 5.0), darkMetalMat);
    sideRail.position.set(sx, Y2 + 1.05, -8.0);
    floor2Group.add(sideRail);
    for (let rz = -10.2; rz <= -5.8; rz += 0.42) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.02, 6), darkMetalMat);
      sp.position.set(sx, Y2 + 0.54, rz);
      floor2Group.add(sp);
    }
  }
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

  // Backyard Extended Paver Patio + Stacked Stone Firepit + Adirondack Ring
  const yardPatio = tag(new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.10, 6.4), paverMat), 'Backyard Party Patio');
  yardPatio.position.set(-1.0, 0.05, -13.6);
  yardPatio.receiveShadow = true;
  root.add(yardPatio);

  const firepitRing = tag(new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.22, 0.48, 18), stoneMat), 'Backyard Stone Firepit');
  firepitRing.position.set(-4.2, 0.28, -14.2);
  firepitRing.castShadow = true;
  root.add(firepitRing);
  const fireLight = new THREE.PointLight(0xff7426, 1.30, 15);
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

  // Backyard String Edison Lights + Cable Wire
  const edisonLights = [];
  const bulbMat = new THREE.MeshStandardMaterial({color: 0xffe4a8, emissive: 0xffb74d, emissiveIntensity: 1.2});
  for (let i = 0; i < 11; i++) {
    const bx = -7.0 + i * 1.22;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), bulbMat);
    bulb.position.set(bx, Y2 + 1.18 - Math.sin((i / 10) * Math.PI) * 0.14, -10.55);
    root.add(bulb);
  }
  for (const ex of [-5.2, -1.0, 3.2]) {
    const pl = new THREE.PointLight(0xffb85c, 0.68, 13);
    pl.position.set(ex, 3.0, -9.2);
    root.add(pl);
    edisonLights.push(pl);
  }
  const interiorLights = [];
  for (const [ix, iy, iz] of [[3.8, 2.9, 0.2], [-1.3, 2.9, -2.5], [-1.2, 5.4, 4.0], [-6.0, 6.0, -2.0]]) {
    const il = new THREE.PointLight(0xffe0b2, 0.72, 13);
    il.position.set(ix, iy, iz);
    root.add(il);
    interiorLights.push(il);
  }

  // Cedar Privacy Fence
  addWallTo(root, -11.8, 0, -12.6, 0.16, 15.2, 'West Privacy Fence', fenceMat, 2.0);
  addWallTo(root, 12.6, 0, -12.6, 0.16, 15.2, 'East Privacy Fence', fenceMat, 2.0);
  addWallTo(root, 0.4, 0, -20.2, 24.6, 0.16, 'Back Privacy Fence', fenceMat, 2.0);

  // =========================================================================
  // 6. ARCHITECTURAL CHARCOAL SHINGLE HIP ROOFS + SOFFITS, GUTTERS & RIDGE CAPS
  // =========================================================================
  const mainRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(12.2, 3.45, 4), shingleMat), 'Main 2F Charcoal Hip Roof');
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.03, 1.0, 0.89);
  mainRoof.position.set(-1.1, YROOF + 1.70, 0.7);
  mainRoof.castShadow = true;
  roofGroup.add(mainRoof);

  const porticoRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.25, 4), shingleMat), 'Front Portico Hip Roof');
  porticoRoof.rotation.y = Math.PI / 4;
  porticoRoof.scale.set(1.06, 1.0, 0.94);
  porticoRoof.position.set(-3.4, YROOF + 1.08, 6.85);
  porticoRoof.castShadow = true;
  roofGroup.add(porticoRoof);

  const garageRoof = tag(new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.30, 4), shingleMat), '3-Car Garage Hip Roof');
  garageRoof.rotation.y = Math.PI / 4;
  garageRoof.scale.set(0.85, 1.0, 1.18);
  garageRoof.position.set(9.45, H1 + 1.30, 2.95);
  garageRoof.castShadow = true;
  roofGroup.add(garageRoof);

  // White Fascia, Overhanging Soffits & Gutter Lips
  const fascia2F = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.26, 14.0), trimMat);
  fascia2F.position.set(-1.1, YROOF + 0.02, 0.7);
  roofGroup.add(fascia2F);

  const fasciaGarage = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 10.6), trimMat);
  fasciaGarage.position.set(9.45, H1 + 0.22, 2.95);
  roofGroup.add(fasciaGarage);

  // =========================================================================
  // 7. REALISTIC BRANCHING FLORIDA LIVE OAKS (ALPHA LEAF CARDS + SPANISH MOSS)
  // =========================================================================
  const trees = [];
  const oakSpecs = [
    [1, 10.2, 13.6, 0.92],  // Signature front-right mature Live Oak framing driveway!
    [2, -12.6, 6.4, 1.02],  // Left front yard oak
    [3, -14.2, -9.8, 1.18], // Backyard west canopy
    [4, -8.5, -21.8, 1.25], // Backyard woods west
    [5, 0.8, -22.5, 1.22],  // Backyard woods center
    [6, 10.2, -21.2, 1.18], // Backyard woods east
    [7, 15.4, -9.5, 1.10],  // Side east canopy
  ];
  for (const [seed, ox, oz, sc] of oakSpecs) {
    const oak = buildRealisticLiveOak(seed, sc, mats);
    oak.position.set(ox, 0, oz);
    root.add(oak);
    trees.push(oak);
  }

  for (const [idx, px, pz] of [
    [1, -9.8, 12.8],
    [2, 14.4, -15.5],
    [3, -13.2, -16.2],
  ]) {
    const palm = buildRealisticPalm(idx);
    palm.position.set(px, 0, pz);
    root.add(palm);
    trees.push(palm);
  }

  // Sculpted Parked Vehicles on Side-Entry 3-Car Cul-de-Sac Driveway!
  const pickup = buildDetailedVehicle(0x1b2432, true);
  pickup.position.set(16.6, 0.08, 1.5);
  pickup.rotation.y = Math.PI / 2 - 0.07;
  root.add(pickup);

  const sedan = buildDetailedVehicle(0xa8202c, false);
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

  // --- Lights & Procedural Cloudy Florida Sky Dome ---
  const hemi = new THREE.HemisphereLight(0xffcfa0, 0x3b3532, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe2be, 1.85);
  sun.position.set(-24, 17, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 96;
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.bias = -0.00045;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xbedaff, 0.44);
  fillLight.position.set(18, 12, -16);
  scene.add(fillLight);

  const skyUniforms = {
    uTop: {value: new THREE.Color(0x163263)},
    uMid: {value: new THREE.Color(0xc25b3f)},
    uHorizon: {value: new THREE.Color(0xffa652)},
    uSunDir: {value: new THREE.Vector3(-0.6, 0.42, 0.55).normalize()},
    uCloudTint: {value: new THREE.Color(0xffcfa2)},
    uTime: {value: 0},
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(115, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vDir;
        void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uCloudTint;
        uniform float uTime;
        varying vec3 vDir;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0; float a = 0.5;
          for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
          return v;
        }
        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
          col = mix(col, uTop, smoothstep(0.20, 0.78, h));
          // Atmospheric Mie sun glow
          float sd = max(dot(d, normalize(uSunDir)), 0.0);
          col += uCloudTint * pow(sd, 12.0) * 0.45 + vec3(1.0, 0.96, 0.85) * smoothstep(0.996, 0.9995, sd) * 1.4;
          // Soft Florida wispy clouds above horizon
          if (d.y > 0.03) {
            vec2 uv = d.xz / (d.y + 0.22) * 1.35 + vec2(uTime * 0.008, 0.0);
            float c = smoothstep(0.46, 0.76, fbm(uv)) * smoothstep(0.03, 0.20, d.y) * 0.55;
            col = mix(col, uCloudTint, c);
          }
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
    skyUniforms.uSunDir.value.set(...p.sunPos).normalize();
    skyUniforms.uCloudTint.value.setHex(p.sunIntensity < 0.5 ? 0x202d48 : (key === 'Sunday_Noon_Recovery' ? 0xf5f9ff : 0xffcaa0));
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
    for (const il of interiorLights) il.intensity = p.interiorIntensity ?? 0.72;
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

  let cutawayMode = 0;
  function setCutaway(mode) {
    if (typeof mode === 'boolean') cutawayMode = mode ? 2 : 0;
    else cutawayMode = Math.max(0, Math.min(2, Number(mode) || 0));
    roofGroup.visible = cutawayMode === 0;
    floor2Group.visible = cutawayMode < 2;
    return cutawayMode;
  }

  function updateEnvironment(dt, elapsed, partyEnergy = 40) {
    skyUniforms.uTime.value = elapsed;
    for (const t of trees) {
      const c = t.userData.crown;
      const s = t.userData.seed;
      const amp = t.userData.isOak ? 0.012 : 0.040;
      c.rotation.z = Math.sin(elapsed * 1.05 + s) * amp;
      c.rotation.x = Math.cos(elapsed * 0.85 + s * 1.3) * (amp * 0.8);
    }
    for (const f of fans) {
      f.userData.blades.rotation.y += dt * 2.8;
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
