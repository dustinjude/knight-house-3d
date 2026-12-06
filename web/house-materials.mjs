// High-Resolution Procedural PBR Material Generator (Albedo + Sobel Normal + Roughness + Alpha Foliage).
// Designed for 14431 Stamford Cir (Knight House) in Three.js r128 with ACESFilmicToneMapping.

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Convert a grayscale height canvas into a true tangent-space Normal Map via Sobel filter
function heightCanvasToNormalTex(heightCanvas, strength = 2.4, repeatX = 1, repeatY = 1) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const outC = makeCanvas(w, h);
  const outCtx = outC.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x, y) => {
    const xx = ((x % w) + w) % w;
    const yy = ((y % h) + h) % h;
    return src[(yy * w + xx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1), t = sample(x, y - 1), tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y), r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1), b = sample(x, y + 1), br = sample(x + 1, y + 1);
      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv; ny *= inv; nz *= inv;
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(outC);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 8;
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
  // Cinematic widescreen letterbox bars
  ctx.fillStyle = '#030407';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillRect(0, 260, 512, 28);
  // Glowing horizon / UCF stadium night lights silhouette
  ctx.fillStyle = 'rgba(240,194,75,0.22)';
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

export function makeTvScreenTex() {
  const c = makeCanvas(512, 288);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 288);
  g.addColorStop(0, '#0a1f14');
  g.addColorStop(0.5, '#174728');
  g.addColorStop(1, '#0a1812');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 288);
  // Football yard lines
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let x = 48; x < 480; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, 258);
    ctx.stroke();
  }
  // Scorebug bar
  ctx.fillStyle = 'rgba(10,12,18,0.88)';
  ctx.fillRect(28, 226, 456, 42);
  ctx.fillStyle = '#f0c24b';
  ctx.font = 'bold 22px -apple-system, sans-serif';
  ctx.fillText('UCF KNIGHTS  34', 44, 254);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('BOUNCE HOUSE LIVE', 268, 254);
  return finalizeTex(c, 1, 1, true);
}

export function makeOakLeafClusterTex() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const rand = seededRand(4431);
  // Fine woody twig lines inside cluster
  ctx.strokeStyle = '#3b2e21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 232);
  ctx.quadraticCurveTo(124, 148, 128, 56);
  ctx.moveTo(126, 155); ctx.lineTo(68, 102);
  ctx.moveTo(126, 140); ctx.lineTo(192, 92);
  ctx.stroke();

  // 75 overlapping Florida Live Oak elliptical leaves with specular/shade depth
  const greens = ['#1f3d1c', '#294e23', '#34602b', '#3e6e32', '#23441e', '#497a38'];
  for (let i = 0; i < 78; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.62) * 96;
    const x = 128 + Math.cos(ang) * rad;
    const y = 124 + Math.sin(ang) * rad * 0.92;
    const rw = 11 + rand() * 14;
    const rh = 6 + rand() * 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    // Subtle sun-lit leaf midrib
    ctx.strokeStyle = 'rgba(180,215,120,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rw * 0.7, 0);
    ctx.lineTo(rw * 0.7, 0);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

export function makeSpanishMossTex() {
  const c = makeCanvas(128, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);
  const rand = seededRand(8821);
  for (let s = 0; s < 16; s++) {
    let x = 22 + rand() * 84;
    const len = 110 + rand() * 130;
    ctx.strokeStyle = s % 2 ? 'rgba(148,158,132,0.78)' : 'rgba(118,128,104,0.72)';
    ctx.lineWidth = 2.2 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 16; y < len; y += 16) {
      x += (rand() - 0.5) * 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function createHouseMaterials() {
  // 1. Florida Sand-Trowel Stucco (512x512 Albedo + Sobel Normal)
  const stuccoC = makeCanvas(512, 512);
  const stuccoH = makeCanvas(512, 512);
  {
    const ctx = stuccoC.getContext('2d');
    const hctx = stuccoH.getContext('2d');
    const rand = seededRand(14431);
    ctx.fillStyle = '#c8b8a2';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, 512, 512);
    // Subtle plaster trowel clouds
    for (let i = 0; i < 420; i++) {
      const x = rand() * 512, y = rand() * 512, r = 14 + rand() * 34;
      const d = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgba(${198 + d},${182 + d},${158 + d},0.16)`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      const hv = 128 + d * 2;
      hctx.fillStyle = `rgba(${hv},${hv},${hv},0.22)`;
      hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.fill();
    }
    // Fine sand aggregate speckles
    for (let i = 0; i < 14000; i++) {
      const x = rand() * 512, y = rand() * 512;
      const v = 178 + Math.floor(rand() * 40);
      ctx.fillStyle = `rgb(${v},${v - 14},${v - 30})`;
      ctx.fillRect(x, y, 2, 2);
      const hv = 90 + Math.floor(rand() * 80);
      hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hctx.fillRect(x, y, 2, 2);
    }
  }
  const stuccoMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(stuccoC, 6, 3, true),
    normalMap: heightCanvasToNormalTex(stuccoH, 1.35, 6, 3),
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.90,
    envMapIntensity: 0.24,
  });

  // 2. Architectural Charcoal Shingle Roof (512x512 Albedo + Deep Sobel Normal + Roughness)
  const shC = makeCanvas(512, 512);
  const shH = makeCanvas(512, 512);
  {
    const ctx = shC.getContext('2d');
    const hctx = shH.getContext('2d');
    const rand = seededRand(9902);
    ctx.fillStyle = '#252930';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#404040';
    hctx.fillRect(0, 0, 512, 512);
    const rowH = 32;
    for (let y = 0; y < 512; y += rowH) {
      const off = ((y / rowH) % 2) * 34;
      for (let x = -64; x < 576; x += 64) {
        const w = 48 + Math.floor(rand() * 14);
        const shade = 40 + Math.floor(rand() * 26);
        // Architectural dimensional tab gradient (darker near top shadow, lighter lip)
        const g = ctx.createLinearGradient(0, y, 0, y + rowH);
        g.addColorStop(0, `rgb(${shade - 10},${shade - 8},${shade - 4})`);
        g.addColorStop(0.75, `rgb(${shade + 6},${shade + 9},${shade + 14})`);
        g.addColorStop(1, `rgb(${shade + 12},${shade + 15},${shade + 20})`);
        ctx.fillStyle = g;
        ctx.fillRect(x + off + 1, y + 1, w, rowH - 3);
        // Shadow reveal line beneath each shingle course
        ctx.fillStyle = 'rgba(8,10,14,0.75)';
        ctx.fillRect(x + off, y + rowH - 3, 64, 3);

        const hg = hctx.createLinearGradient(0, y, 0, y + rowH);
        hg.addColorStop(0, '#555555');
        hg.addColorStop(0.85, '#e2e2e2');
        hg.addColorStop(1, '#181818');
        hctx.fillStyle = hg;
        hctx.fillRect(x + off + 1, y + 1, w, rowH - 2);
      }
    }
    // Mineral granule grit
    for (let i = 0; i < 16000; i++) {
      const v = 30 + Math.floor(rand() * 52);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.35)`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }
  }
  const shingleMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(shC, 9, 7, true),
    normalMap: heightCanvasToNormalTex(shH, 3.0, 9, 7),
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughness: 0.85,
    envMapIntensity: 0.30,
  });

  // 3. Stacked Florida Ledger Stone (Fireplace + Front Entry Wainscot + Columns)
  const stC = makeCanvas(512, 512);
  const stH = makeCanvas(512, 512);
  {
    const ctx = stC.getContext('2d');
    const hctx = stH.getContext('2d');
    const rand = seededRand(32826);
    ctx.fillStyle = '#403b35';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#181818';
    hctx.fillRect(0, 0, 512, 512);
    let y = 0;
    while (y < 512) {
      const rh = 24 + Math.floor(rand() * 18);
      let x = -Math.floor(rand() * 40);
      while (x < 512) {
        const rw = 52 + Math.floor(rand() * 68);
        const base = 115 + Math.floor(rand() * 55);
        const warm = Math.floor(rand() * 18);
        ctx.fillStyle = `rgb(${base + warm},${base + Math.floor(warm * 0.6) - 6},${base - 16})`;
        ctx.fillRect(x + 2, y + 2, rw - 4, rh - 4);
        // Chiseled stone face highlight
        ctx.fillStyle = 'rgba(255,248,235,0.12)';
        ctx.fillRect(x + 3, y + 3, rw - 6, 4);
        const hv = 150 + Math.floor(rand() * 90);
        hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
        hctx.fillRect(x + 2, y + 2, rw - 4, rh - 4);
        x += rw;
      }
      y += rh;
    }
  }
  const stoneMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(stC, 2, 3, true),
    normalMap: heightCanvasToNormalTex(stH, 3.2, 2, 3),
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughness: 0.88,
    envMapIntensity: 0.24,
  });

  // 4. Warm Engineered Oak Hardwood Planks (Albedo + Normal + Roughness)
  const wdC = makeCanvas(512, 512);
  const wdH = makeCanvas(512, 512);
  {
    const ctx = wdC.getContext('2d');
    const hctx = wdH.getContext('2d');
    const rand = seededRand(5150);
    ctx.fillStyle = '#7b5535';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#c8c8c8';
    hctx.fillRect(0, 0, 512, 512);
    const pH = 42;
    for (let row = 0; row * pH < 512; row++) {
      const y = row * pH;
      const joint = Math.floor(rand() * 380) + 60;
      const tones = ['#845c3a', '#916742', '#765031', '#8a603d', '#996f4a'];
      ctx.fillStyle = tones[row % tones.length];
      ctx.fillRect(0, y, joint, pH - 2);
      ctx.fillStyle = tones[(row + 2) % tones.length];
      ctx.fillRect(joint, y, 512 - joint, pH - 2);
      // Plank grain fibers
      for (let g = 0; g < 38; g++) {
        ctx.fillStyle = g % 2 ? 'rgba(42,20,8,0.11)' : 'rgba(215,175,125,0.08)';
        ctx.fillRect(rand() * 440, y + rand() * (pH - 4), 40 + rand() * 90, 1.5);
      }
      // Beveled plank seams
      ctx.fillStyle = '#3c2514';
      ctx.fillRect(0, y + pH - 2, 512, 2);
      ctx.fillRect(joint, y, 2, pH);
      hctx.fillStyle = '#242424';
      hctx.fillRect(0, y + pH - 2, 512, 2);
      hctx.fillRect(joint, y, 2, pH);
    }
  }
  const woodFloorMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(wdC, 6, 6, true),
    normalMap: heightCanvasToNormalTex(wdH, 1.8, 6, 6),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.42,
    metalness: 0.04,
    envMapIntensity: 0.42,
  });

  // 5. Large-Format Ceramic Tile (Kitchen, Baths, Laundry)
  const tlC = makeCanvas(512, 512);
  const tlH = makeCanvas(512, 512);
  {
    const ctx = tlC.getContext('2d');
    const hctx = tlH.getContext('2d');
    const rand = seededRand(777);
    ctx.fillStyle = '#9c9489';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#282828';
    hctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        const s = 205 + Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${s},${s - 5},${s - 12})`;
        ctx.fillRect(x + 3, y + 3, 122, 122);
        // Subtle porcelain veining
        ctx.strokeStyle = 'rgba(155,145,132,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 20 + rand() * 80);
        ctx.bezierCurveTo(x + 40, y + rand() * 120, x + 80, y + rand() * 120, x + 118, y + rand() * 120);
        ctx.stroke();
        hctx.fillStyle = '#dadada';
        hctx.fillRect(x + 3, y + 3, 122, 122);
      }
    }
  }
  const tileFloorMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(tlC, 5, 5, true),
    normalMap: heightCanvasToNormalTex(tlH, 1.5, 5, 5),
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.34,
    envMapIntensity: 0.40,
  });

  // 6. Polished Speckled Granite Countertops
  const grC = makeCanvas(512, 512);
  {
    const ctx = grC.getContext('2d');
    const rand = seededRand(6161);
    ctx.fillStyle = '#2f2c29';
    ctx.fillRect(0, 0, 512, 512);
    const cols = ['#d8cfc4', '#8f867b', '#1b1917', '#b5a694', '#58524c', '#efe9e0'];
    for (let i = 0; i < 16000; i++) {
      ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
      ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 3.5, 1 + rand() * 3.5);
    }
  }
  const graniteMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(grC, 2, 2, true),
    roughness: 0.16,
    metalness: 0.14,
    envMapIntensity: 0.78,
  });

  // 7. Travertine Patio Pavers (Screened Lanai & Backyard Patio)
  const pvC = makeCanvas(512, 512);
  const pvH = makeCanvas(512, 512);
  {
    const ctx = pvC.getContext('2d');
    const hctx = pvH.getContext('2d');
    const rand = seededRand(3003);
    ctx.fillStyle = '#6c6256';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#202020';
    hctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      const off = ((y / 64) % 2) * 32;
      for (let x = -64; x < 576; x += 64) {
        const s = 172 + Math.floor(rand() * 28);
        ctx.fillStyle = `rgb(${s},${s - 10},${s - 22})`;
        ctx.fillRect(x + off + 2, y + 2, 60, 60);
        hctx.fillStyle = '#d4d4d4';
        hctx.fillRect(x + off + 2, y + 2, 60, 60);
      }
    }
  }
  const paverMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(pvC, 6, 4, true),
    normalMap: heightCanvasToNormalTex(pvH, 2.2, 6, 4),
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.76,
    envMapIntensity: 0.25,
  });

  // 8. Brushed Concrete Driveway & Expansion Joints
  const cnC = makeCanvas(512, 512);
  const cnH = makeCanvas(512, 512);
  {
    const ctx = cnC.getContext('2d');
    const hctx = cnH.getContext('2d');
    const rand = seededRand(2211);
    ctx.fillStyle = '#beb9ae';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#a0a0a0';
    hctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 12000; i++) {
      const v = 170 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }
    ctx.fillStyle = 'rgba(72,68,62,0.55)';
    ctx.fillRect(0, 254, 512, 4);
    ctx.fillRect(254, 0, 4, 512);
    hctx.fillStyle = '#202020';
    hctx.fillRect(0, 254, 512, 4);
    hctx.fillRect(254, 0, 4, 512);
  }
  const concreteMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(cnC, 5, 5, true),
    normalMap: heightCanvasToNormalTex(cnH, 1.5, 5, 5),
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.86,
    envMapIntensity: 0.22,
  });

  // 9. Rich St. Augustine Florida Lawn (mowed stripes + natural blade variation)
  const lwC = makeCanvas(512, 512);
  const lwH = makeCanvas(512, 512);
  {
    const ctx = lwC.getContext('2d');
    const hctx = lwH.getContext('2d');
    const rand = seededRand(8080);
    ctx.fillStyle = '#2e5222';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle lawnmower stripes
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = (x / 64) % 2 ? 'rgba(78,124,48,0.16)' : 'rgba(20,42,14,0.12)';
      ctx.fillRect(x, 0, 64, 512);
    }
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24000; i++) {
      const g = 62 + Math.floor(rand() * 56);
      ctx.fillStyle = `rgb(${Math.round(g * 0.54)},${g},${Math.round(g * 0.36)})`;
      const x = rand() * 512, y = rand() * 512;
      ctx.fillRect(x, y, 2, 4);
      const hv = 80 + Math.floor(rand() * 110);
      hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hctx.fillRect(x, y, 2, 3);
    }
  }
  const lawnMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(lwC, 18, 18, true),
    normalMap: heightCanvasToNormalTex(lwH, 1.2, 18, 18),
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.94,
    envMapIntensity: 0.16,
  });

  // 10. Stamford Cir Cul-de-Sac Asphalt (with normal grain)
  const asC = makeCanvas(512, 512);
  const asH = makeCanvas(512, 512);
  {
    const ctx = asC.getContext('2d');
    const hctx = asH.getContext('2d');
    const rand = seededRand(9090);
    ctx.fillStyle = '#2a2e36';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#808080';
    hctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 18000; i++) {
      const v = 32 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      const x = rand() * 512, y = rand() * 512;
      ctx.fillRect(x, y, 2, 2);
      const hv = 75 + Math.floor(rand() * 110);
      hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hctx.fillRect(x, y, 2, 2);
    }
  }
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(asC, 12, 8, true),
    normalMap: heightCanvasToNormalTex(asH, 1.4, 12, 8),
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.74,
    envMapIntensity: 0.35,
  });

  // 11. Composite Balcony Decking (rich cedar/espresso boards + normal)
  const dkC = makeCanvas(512, 512);
  const dkH = makeCanvas(512, 512);
  {
    const ctx = dkC.getContext('2d');
    const hctx = dkH.getContext('2d');
    const rand = seededRand(4040);
    ctx.fillStyle = '#5e4634';
    ctx.fillRect(0, 0, 512, 512);
    hctx.fillStyle = '#c8c8c8';
    hctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = (y / 32) % 2 ? '#594231' : '#674d3a';
      ctx.fillRect(0, y, 512, 28);
      for (let g = 0; g < 22; g++) {
        ctx.fillStyle = 'rgba(28,16,8,0.14)';
        ctx.fillRect(rand() * 440, y + rand() * 26, 65, 1.5);
      }
      ctx.fillStyle = '#251a12';
      ctx.fillRect(0, y + 28, 512, 4);
      hctx.fillStyle = '#181818';
      hctx.fillRect(0, y + 28, 512, 4);
    }
  }
  const deckWoodMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(dkC, 5, 4, true),
    normalMap: heightCanvasToNormalTex(dkH, 2.2, 5, 4),
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.68,
    envMapIntensity: 0.28,
  });

  // 12. Plush Bedroom Carpet + Woven Living Rug
  const cpC = makeCanvas(256, 256);
  {
    const ctx = cpC.getContext('2d');
    const rand = seededRand(1212);
    ctx.fillStyle = '#bfb4a7';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8000; i++) {
      const v = 172 + Math.floor(rand() * 28);
      ctx.fillStyle = `rgb(${v},${v - 7},${v - 14})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
  }
  const carpetMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(cpC, 4, 4, true),
    roughness: 0.96,
    envMapIntensity: 0.16,
  });

  const rugC = makeCanvas(256, 256);
  {
    const ctx = rugC.getContext('2d');
    ctx.fillStyle = '#2b3444';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#c8b89a';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.strokeStyle = 'rgba(200,184,154,0.35)';
    ctx.lineWidth = 3;
    for (let y = 36; y < 224; y += 24) {
      for (let x = 36; x < 224; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y);
        ctx.closePath(); ctx.stroke();
      }
    }
  }
  const rugMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(rugC, 1, 1, true),
    roughness: 0.94,
    envMapIntensity: 0.18,
  });

  // 13. Kitchen Subway Tile Backsplash
  const subC = makeCanvas(256, 256);
  const subH = makeCanvas(256, 256);
  {
    const ctx = subC.getContext('2d');
    const hctx = subH.getContext('2d');
    ctx.fillStyle = '#b9b4ac';
    ctx.fillRect(0, 0, 256, 256);
    hctx.fillStyle = '#303030';
    hctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const off = ((y / 32) % 2) * 32;
      for (let x = -32; x < 288; x += 64) {
        ctx.fillStyle = '#f0ece5';
        ctx.fillRect(x + off + 2, y + 2, 60, 28);
        hctx.fillStyle = '#e0e0e0';
        hctx.fillRect(x + off + 2, y + 2, 60, 28);
      }
    }
  }
  const subwayMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(subC, 4, 2, true),
    normalMap: heightCanvasToNormalTex(subH, 1.6, 4, 2),
    roughness: 0.25,
    envMapIntensity: 0.45,
  });

  // 14. Rich Mulch Bed Soil
  const mulchC = makeCanvas(256, 256);
  {
    const ctx = mulchC.getContext('2d');
    const rand = seededRand(5656);
    ctx.fillStyle = '#332014';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const v = 35 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v + 18},${v + 4},${v - 8})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 5, 2);
    }
  }
  const mulchMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(mulchC, 4, 2, true),
    roughness: 0.95,
    envMapIntensity: 0.14,
  });

  // Shared Solid Architectural Materials
  const interiorWallMat = new THREE.MeshStandardMaterial({color: 0xddd6ca, roughness: 0.88, envMapIntensity: 0.20});
  const trimMat = new THREE.MeshStandardMaterial({color: 0xede9e1, roughness: 0.56, envMapIntensity: 0.28});
  const shutterMat = new THREE.MeshStandardMaterial({color: 0x252b34, roughness: 0.64, envMapIntensity: 0.30});
  const darkMetalMat = new THREE.MeshStandardMaterial({color: 0x1f242c, roughness: 0.36, metalness: 0.78, envMapIntensity: 0.65});
  const brassMat = new THREE.MeshStandardMaterial({color: 0xd4ad52, roughness: 0.28, metalness: 0.88, envMapIntensity: 0.90});
  const garageFloorMat = new THREE.MeshStandardMaterial({color: 0x626870, roughness: 0.64, envMapIntensity: 0.24});
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x182b3e, transparent: true, opacity: 0.78, roughness: 0.06, metalness: 0.72, envMapIntensity: 1.1,
  });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc2e0, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.25, envMapIntensity: 0.9,
  });
  const screenMeshMat = new THREE.MeshStandardMaterial({
    color: 0x15181e, transparent: true, opacity: 0.14, roughness: 0.9, side: THREE.DoubleSide,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({color: 0xeae5dc, roughness: 0.44, envMapIntensity: 0.28});
  const islandBaseMat = new THREE.MeshStandardMaterial({color: 0x243347, roughness: 0.48, envMapIntensity: 0.32});
  const steelMat = new THREE.MeshStandardMaterial({color: 0xc4cdd6, roughness: 0.22, metalness: 0.86, envMapIntensity: 0.88});
  const mahoganyMat = new THREE.MeshStandardMaterial({color: 0x4b2818, roughness: 0.42, envMapIntensity: 0.38});
  const fenceMat = new THREE.MeshStandardMaterial({
    map: finalizeTex(dkC, 3, 2, true),
    color: 0x9c8266,
    roughness: 0.90,
    envMapIntensity: 0.18,
  });

  // Alpha Leaf Card & Spanish Moss Materials for Photorealistic Florida Live Oaks!
  const oakLeafMat = new THREE.MeshStandardMaterial({
    map: makeOakLeafClusterTex(),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.78,
    envMapIntensity: 0.26,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    map: makeSpanishMossTex(),
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.95,
    envMapIntensity: 0.15,
  });

  return {
    stuccoMat, shingleMat, stoneMat, woodFloorMat, tileFloorMat, graniteMat,
    paverMat, concreteMat, lawnMat, asphaltMat, deckWoodMat, carpetMat, rugMat,
    subwayMat, mulchMat, interiorWallMat, trimMat, shutterMat, darkMetalMat,
    brassMat, garageFloorMat, glassMat, clearGlassMat, screenMeshMat,
    cabinetMat, islandBaseMat, steelMat, mahoganyMat, fenceMat,
    oakLeafMat, mossMat,
  };
}
