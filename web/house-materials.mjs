// Photorealistic 1024px PBR Material Library + Cycles Baked Ambient Occlusion + Florida Sunset Skybox.
// Loads real photographic 1024px albedo + 512px Sobel normal maps from ./textures/ for 14431 Stamford Cir.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 8;
  return tex;
}

const loader = new THREE.TextureLoader();

function loadPbrTex(url, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = loader.load(url);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 8;
  return tex;
}

export function loadAoTex(url) {
  const tex = loader.load(url);
  tex.flipY = false; // glTF UV2 convention!
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function loadLightMapTex(url) {
  const tex = loader.load(url);
  tex.flipY = false;
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function makeSignTex(title, subtitle, bg = '#0f131c', accent = '#e0b741') {
  const c = makeCanvas(512, 192);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, '#070a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 86);
  ctx.fillStyle = '#edf2fa';
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(subtitle, 256, 140);
  return finalizeTex(c, 1, 1, true);
}

export function makePlaqueTex(numberStr, streetStr) {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = '#f4d378';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(numberStr, 128, 70);
  ctx.fillStyle = '#cfd5df';
  ctx.font = '600 18px -apple-system, sans-serif';
  ctx.fillText(streetStr, 128, 102);
  return finalizeTex(c, 1, 1, true);
}

export function makeMovieScreenTex() {
  const c = makeCanvas(512, 288);
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(256, 130, 18, 256, 144, 280);
  grad.addColorStop(0, '#2a4d7d');
  grad.addColorStop(0.55, '#121d34');
  grad.addColorStop(1, '#060911');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);
  ctx.fillStyle = '#030407';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillRect(0, 260, 512, 28);
  ctx.fillStyle = 'rgba(240,194,75,0.24)';
  ctx.beginPath();
  ctx.arc(256, 182, 130, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f0c24b';
  ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KNIGHT HOUSE CINEMA', 256, 134);
  ctx.fillStyle = '#9be8ff';
  ctx.font = '600 19px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('UCF NIGHTS · 120" 4K PROJECTOR', 256, 170);
  return finalizeTex(c, 1, 1, true);
}

export function makeSoftGlowTex(innerRgba = 'rgba(255,244,210,1)', midRgba = 'rgba(255,168,68,0.45)') {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.0, innerRgba);
  g.addColorStop(0.32, midRgba);
  g.addColorStop(1.0, 'rgba(255,120,24,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function makeFlameTex() {
  const c = makeCanvas(128, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);
  const drawTongue = (cx, baseY, rx, ry, topColor, midColor) => {
    const g = ctx.createRadialGradient(cx, baseY - ry * 0.28, 2, cx, baseY - ry * 0.42, ry);
    g.addColorStop(0.0, topColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(0.85, 'rgba(255,72,12,0.28)');
    g.addColorStop(1.0, 'rgba(255,40,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - rx, baseY);
    ctx.bezierCurveTo(cx - rx * 1.05, baseY - ry * 0.5, cx - rx * 0.35, baseY - ry * 0.9, cx, baseY - ry);
    ctx.bezierCurveTo(cx + rx * 0.35, baseY - ry * 0.9, cx + rx * 1.05, baseY - ry * 0.5, cx + rx, baseY);
    ctx.closePath();
    ctx.fill();
  };
  drawTongue(42, 232, 26, 148, 'rgba(255,190,65,0.85)', 'rgba(255,105,20,0.65)');
  drawTongue(86, 234, 26, 152, 'rgba(255,180,60,0.85)', 'rgba(255,95,18,0.65)');
  drawTongue(64, 240, 38, 206, 'rgba(255,250,210,0.98)', 'rgba(255,148,38,0.82)');
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function makeTvScreenTex() {
  const c = makeCanvas(512, 288);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 288);
  g.addColorStop(0, '#0a1f14');
  g.addColorStop(0.5, '#174728');
  g.addColorStop(1, '#0a1812');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 288);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let x = 48; x < 480; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, 258);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(10,12,18,0.88)';
  ctx.fillRect(28, 226, 456, 42);
  ctx.fillStyle = '#f0c24b';
  ctx.font = 'bold 22px -apple-system, sans-serif';
  ctx.fillText('UCF KNIGHTS  34', 44, 254);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('BOUNCE HOUSE LIVE', 268, 254);
  return finalizeTex(c, 1, 1, true);
}

function makeOakLeafClusterTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  let s = 4431;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const greens = ['#1f3d1c', '#294e23', '#34602b', '#3e6e32', '#23441e', '#497a38'];
  for (let i = 0; i < 82; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.62) * 96;
    const x = 128 + Math.cos(ang) * rad;
    const y = 124 + Math.sin(ang) * rad * 0.92;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, 11 + rand() * 14, 6 + rand() * 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function createHouseMaterials() {
  // Photorealistic 1024px Albedo + 512px Normal Maps (tiled on world-meter Blender UV0!)
  const stuccoMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/stucco_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/stucco_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.90,
    envMapIntensity: 0.25,
  });

  const shingleMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/shingle_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/shingle_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughness: 0.84,
    envMapIntensity: 0.30,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/stone_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/stone_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(1.30, 1.30),
    roughness: 0.88,
    envMapIntensity: 0.24,
  });

  const woodFloorMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/oak_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/oak_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.40,
    metalness: 0.04,
    envMapIntensity: 0.45,
  });

  const graniteMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/granite_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/granite_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.14,
    metalness: 0.16,
    envMapIntensity: 0.88,
  });

  const paverMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/travertine_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/travertine_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.72,
    envMapIntensity: 0.28,
  });

  const lawnMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/lawn_albedo.jpg', 34, 34, true),
    normalMap: loadPbrTex('./textures/lawn_normal.jpg', 34, 34, false),
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.94,
    envMapIntensity: 0.16,
  });

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/asphalt_albedo.jpg', 16, 10, true),
    normalMap: loadPbrTex('./textures/asphalt_normal.jpg', 16, 10, false),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.76,
    envMapIntensity: 0.34,
  });

  // Ground/driveway concrete using travertine/stucco micro-grain tinted cool concrete
  const concreteMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/stucco_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/stucco_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0xc8c8c5,
    roughness: 0.86,
    envMapIntensity: 0.24,
  });

  const drivewayMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/stucco_albedo.jpg', 6, 6, true),
    normalMap: loadPbrTex('./textures/stucco_normal.jpg', 6, 6, false),
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: 0xc8c8c4,
    roughness: 0.86,
    envMapIntensity: 0.24,
  });

  // Ceramic kitchen/bath tile using subtle warm travertine polished glaze
  const tileFloorMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/travertine_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/travertine_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.4, 0.4),
    color: 0xebe6de,
    roughness: 0.32,
    envMapIntensity: 0.46,
  });

  // Composite Espresso Decking (oak plank texture stained warm espresso)
  const deckWoodMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/oak_albedo.jpg', 1, 1, true),
    normalMap: loadPbrTex('./textures/oak_normal.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: 0x7b5c44,
    roughness: 0.66,
    envMapIntensity: 0.30,
  });

  const fenceMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/oak_albedo.jpg', 3, 2, true),
    normalMap: loadPbrTex('./textures/oak_normal.jpg', 3, 2, false),
    color: 0x8f7458,
    roughness: 0.90,
    envMapIntensity: 0.18,
  });

  // Plush Carpet + Patterned Rug + Subway Backsplash + Mulch
  const carpetMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/stucco_albedo.jpg', 2, 2, true),
    color: 0xcbc2b6,
    roughness: 0.96,
    envMapIntensity: 0.16,
  });

  const rugC = makeCanvas(256, 256);
  {
    const ctx = rugC.getContext('2d');
    ctx.fillStyle = '#263040';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#c8b89a';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.strokeStyle = 'rgba(200,184,154,0.34)';
    ctx.lineWidth = 3;
    for (let y = 36; y < 224; y += 24) {
      for (let x = 36; x < 224; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y);
        ctx.closePath(); ctx.stroke();
      }
    }
  }
  const rugMat = new THREE.MeshStandardMaterial({map: finalizeTex(rugC, 1, 1, true), roughness: 0.94, envMapIntensity: 0.18});

  const subC = makeCanvas(256, 256);
  {
    const ctx = subC.getContext('2d');
    ctx.fillStyle = '#b4afa7';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const off = ((y / 32) % 2) * 32;
      for (let x = -32; x < 288; x += 64) {
        ctx.fillStyle = '#f2eee7';
        ctx.fillRect(x + off + 2, y + 2, 60, 28);
      }
    }
  }
  const subwayMat = new THREE.MeshStandardMaterial({map: finalizeTex(subC, 4, 2, true), roughness: 0.24, envMapIntensity: 0.48});

  const mulchMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/asphalt_albedo.jpg', 3, 2, true),
    normalMap: loadPbrTex('./textures/asphalt_normal.jpg', 3, 2, false),
    color: 0x4f321c,
    roughness: 0.95,
    envMapIntensity: 0.14,
  });

  // Solid & Architectural Finish Materials
  const interiorWallMat = new THREE.MeshStandardMaterial({color: 0xe2dcd2, roughness: 0.88, envMapIntensity: 0.22});
  const ceilingMat = new THREE.MeshStandardMaterial({color: 0xf4f2ee, roughness: 0.92, envMapIntensity: 0.18});
  const cinemaWallMat = new THREE.MeshStandardMaterial({color: 0x1d222e, roughness: 0.92, envMapIntensity: 0.18});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xf0ece4, roughness: 0.54, envMapIntensity: 0.28});
  const shutterMat = new THREE.MeshStandardMaterial({color: 0x242a34, roughness: 0.62, envMapIntensity: 0.30});
  const darkMetalMat = new THREE.MeshStandardMaterial({color: 0x1e232b, roughness: 0.34, metalness: 0.80, envMapIntensity: 0.72});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xd8b154, roughness: 0.26, metalness: 0.90, envMapIntensity: 0.95});
  const garageFloorMat = new THREE.MeshStandardMaterial({color: 0x626870, roughness: 0.62, envMapIntensity: 0.26});
  const garageDoorMat = new THREE.MeshStandardMaterial({color: 0xdcd5c8, roughness: 0.64, envMapIntensity: 0.26});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x16283b, transparent: true, opacity: 0.82, roughness: 0.05, metalness: 0.78, envMapIntensity: 1.25,
  });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0x90c6e4, transparent: true, opacity: 0.30, roughness: 0.05, metalness: 0.28, envMapIntensity: 0.95,
  });
  const screenMeshMat = new THREE.MeshStandardMaterial({
    color: 0x15181e, transparent: true, opacity: 0.13, roughness: 0.9, side: THREE.DoubleSide,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({color: 0xede8df, roughness: 0.42, envMapIntensity: 0.30});
  const islandBaseMat = new THREE.MeshStandardMaterial({color: 0x233246, roughness: 0.46, envMapIntensity: 0.34});
  const steelMat = new THREE.MeshStandardMaterial({color: 0xc6cfd8, roughness: 0.20, metalness: 0.88, envMapIntensity: 0.92});
  const mahoganyMat = new THREE.MeshStandardMaterial({
    map: loadPbrTex('./textures/oak_albedo.jpg', 1, 1, true),
    color: 0x5c3420,
    roughness: 0.40,
    envMapIntensity: 0.42,
  });

  const oakLeafMat = new THREE.MeshStandardMaterial({
    map: makeOakLeafClusterTex(),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.78,
    envMapIntensity: 0.26,
  });

  // Material slot lookup map matching Blender's material names in tools/build-house-blender.py!
  const byBlenderName = {
    stucco: stuccoMat,
    shingle: shingleMat,
    stone: stoneMat,
    oak: woodFloorMat,
    granite: graniteMat,
    travertine: paverMat,
    concrete: concreteMat,
    tile: tileFloorMat,
    deck: deckWoodMat,
    carpet: carpetMat,
    interior_wall: interiorWallMat,
    ceiling: ceilingMat,
    cinema_wall: cinemaWallMat,
    trim: trimMat,
    shutter: shutterMat,
    dark_metal: darkMetalMat,
    brass: brassMat,
    garage_floor: garageFloorMat,
    garage_door: garageDoorMat,
    window_glass: glassMat,
    clear_glass: clearGlassMat,
    cabinet: cabinetMat,
    navy_cabinet: islandBaseMat,
    mahogany: mahoganyMat,
  };

  const skySunsetTex = loadPbrTex('./textures/sky_fl_sunset.jpg', 1, 1, true);
  skySunsetTex.wrapS = THREE.RepeatWrapping;
  skySunsetTex.wrapT = THREE.ClampToEdgeWrapping;

  return {
    stuccoMat, shingleMat, stoneMat, woodFloorMat, tileFloorMat, graniteMat,
    paverMat, concreteMat, drivewayMat, lawnMat, asphaltMat, deckWoodMat, carpetMat, rugMat,
    subwayMat, mulchMat, interiorWallMat, cinemaWallMat, trimMat, shutterMat, darkMetalMat,
    brassMat, garageFloorMat, garageDoorMat, glassMat, clearGlassMat, screenMeshMat,
    cabinetMat, islandBaseMat, steelMat, mahoganyMat, fenceMat, oakLeafMat,
    byBlenderName, skySunsetTex,
  };
}
