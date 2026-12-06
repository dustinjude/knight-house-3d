// High-Detail Sculpted Architectural Props, Furniture, Vehicles & Realistic Florida Foliage (Three.js r128).

function seededRand(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Photorealistic Branching Florida Live Oak (gnarled trunk + limbs + 160 instanced alpha leaf cards + Spanish moss!)
export function buildRealisticLiveOak(seed, scale, mats) {
  const g = new THREE.Group();
  const rand = seededRand(seed + 101);
  const barkMat = new THREE.MeshStandardMaterial({color: 0x4b4036, roughness: 0.94, envMapIntensity: 0.16});

  // Flared root buttress + curved main trunk
  const baseTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.56 * scale, 1.5 * scale, 10), barkMat);
  baseTrunk.position.y = 0.75 * scale;
  baseTrunk.castShadow = true;
  baseTrunk.receiveShadow = true;
  g.add(baseTrunk);

  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 2.2 * scale, 9), barkMat);
  upperTrunk.position.set(0.12 * scale, 2.4 * scale, -0.08 * scale);
  upperTrunk.rotation.z = -0.09;
  upperTrunk.castShadow = true;
  g.add(upperTrunk);

  const crown = new THREE.Group();
  crown.position.set(0.16 * scale, 3.25 * scale, -0.1 * scale);
  g.add(crown);

  // 6 Spreading gnarled primary boughs + secondary forks
  const tipAnchors = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.7 + (rand() - 0.5) * 0.28;
    const len = (2.6 + rand() * 1.1) * scale;
    const pitch = 0.72 + rand() * 0.35;
    const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.19 * scale, len, 7), barkMat);
    const dx = Math.cos(a) * Math.sin(pitch) * len * 0.5;
    const dy = Math.cos(pitch) * len * 0.5;
    const dz = Math.sin(a) * Math.sin(pitch) * len * 0.5;
    bough.position.set(dx, dy, dz);
    bough.lookAt(dx * 2, dy * 2, dz * 2);
    bough.rotateX(Math.PI / 2);
    bough.castShadow = true;
    crown.add(bough);

    const tipX = dx * 2, tipY = dy * 2, tipZ = dz * 2;
    tipAnchors.push([tipX, tipY, tipZ]);

    // Secondary branch off each primary bough
    for (let k = -1; k <= 1; k += 2) {
      const a2 = a + k * 0.55;
      const l2 = (1.35 + rand() * 0.6) * scale;
      const sx = tipX + Math.cos(a2) * l2 * 0.45;
      const sy = tipY + l2 * 0.36;
      const sz = tipZ + Math.sin(a2) * l2 * 0.45;
      const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.085 * scale, l2, 6), barkMat);
      sub.position.set(sx, sy, sz);
      sub.lookAt(sx + Math.cos(a2), sy + 0.8, sz + Math.sin(a2));
      sub.rotateX(Math.PI / 2);
      crown.add(sub);
      tipAnchors.push([tipX + Math.cos(a2) * l2 * 0.85, tipY + l2 * 0.65, tipZ + Math.sin(a2) * l2 * 0.85]);
    }
  }
  tipAnchors.push([0, 2.35 * scale, 0], [0.8 * scale, 2.1 * scale, 0.6 * scale], [-0.8 * scale, 2.1 * scale, -0.5 * scale]);

  // Instanced crossed alpha-cutout Oak Leaf Cluster cards (168 cards -> 1 draw call per tree!)
  const cardCount = tipAnchors.length * 8;
  const cardGeo = new THREE.PlaneGeometry(1.75 * scale, 1.75 * scale);
  const inst = new THREE.InstancedMesh(cardGeo, mats.oakLeafMat, cardCount);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (const [ax, ay, az] of tipAnchors) {
    for (let c = 0; c < 8; c++) {
      dummy.position.set(
        ax + (rand() - 0.5) * 1.9 * scale,
        ay + (rand() - 0.3) * 1.35 * scale,
        az + (rand() - 0.5) * 1.9 * scale,
      );
      dummy.rotation.set((rand() - 0.5) * 1.4, rand() * Math.PI * 2, (rand() - 0.5) * 1.2);
      const sc = 0.72 + rand() * 0.68;
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  crown.add(inst);

  // Signature Florida hanging Spanish Moss drapes under lower boughs
  const mossGeo = new THREE.PlaneGeometry(0.68 * scale, 1.45 * scale);
  for (let m = 0; m < 6; m++) {
    const [ax, ay, az] = tipAnchors[m % tipAnchors.length];
    const moss = new THREE.Mesh(mossGeo, mats.mossMat);
    moss.position.set(ax * 0.75, ay - 0.65 * scale, az * 0.75);
    moss.rotation.y = rand() * Math.PI;
    crown.add(moss);
  }

  g.userData = {crown, seed, isOak: true};
  return g;
}

// Detailed Florida Queen Palm with curved ringed trunk + arched multi-blade fronds
export function buildRealisticPalm(seed) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({color: 0x6f6052, roughness: 0.90, envMapIntensity: 0.18});
  const frondMat = new THREE.MeshStandardMaterial({color: 0x2f6829, roughness: 0.66, side: THREE.DoubleSide, envMapIntensity: 0.28});
  const segs = 9;
  const leanX = Math.sin(seed * 3.1) * 0.52;
  const leanZ = Math.cos(seed * 2.3) * 0.52;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < segs; i++) {
    const r0 = 0.23 - i * 0.015;
    const r1 = 0.21 - i * 0.015;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.78, 9), trunkMat);
    const nx = leanX * (i / segs);
    const nz = leanZ * (i / segs);
    m.position.set(cx + nx * 0.3, cy + 0.39, cz + nz * 0.3);
    m.rotation.z = -nx * 0.15;
    m.rotation.x = nz * 0.15;
    m.castShadow = true;
    g.add(m);
    cx += nx * 0.25;
    cy += 0.74;
    cz += nz * 0.25;
  }
  const crown = new THREE.Group();
  crown.position.set(cx, cy, cz);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + seed;
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    // Two-segment arching palm frond
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.7, 5), frondMat);
    f1.scale.set(1.0, 1.0, 0.12);
    f1.position.set(0, 0.35, 0.78);
    f1.rotation.x = Math.PI * 0.36 + (i % 3) * 0.06;
    f1.castShadow = true;
    pivot.add(f1);

    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.55, 5), frondMat);
    f2.scale.set(1.0, 1.0, 0.10);
    f2.position.set(0, 0.32, 1.95);
    f2.rotation.x = Math.PI * 0.62 + (i % 3) * 0.08;
    f2.castShadow = true;
    pivot.add(f2);
    crown.add(pivot);
  }
  g.add(crown);
  g.userData = {crown, seed};
  return g;
}

// Manicured Florida Foundation Landscaping Bed (mulch + stone edging + boxwood hedges + agave/ferns + uplights)
export function buildLandscapeBed(w, d, mats, seed = 1) {
  const g = new THREE.Group();
  const rand = seededRand(seed * 71);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.mulchMat);
  bed.position.y = 0.04;
  bed.receiveShadow = true;
  g.add(bed);

  // Curved concrete curbing border
  const border = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.12, 0.12), mats.concreteMat);
  border.position.set(0, 0.06, d / 2 + 0.04);
  g.add(border);

  // Layered boxwood & tropical foliage shrubs using alpha leaf cluster cards
  const count = Math.max(3, Math.floor(w / 0.85));
  const cardGeo = new THREE.PlaneGeometry(0.95, 0.85);
  const shrubInst = new THREE.InstancedMesh(cardGeo, mats.oakLeafMat, count * 5);
  shrubInst.castShadow = true;
  shrubInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let sIdx = 0;
  for (let i = 0; i < count; i++) {
    const bx = -w / 2 + 0.55 + (i / Math.max(1, count - 1)) * Math.max(0.1, w - 1.1);
    for (let k = 0; k < 5; k++) {
      dummy.position.set(
        bx + (rand() - 0.5) * 0.35,
        0.38 + rand() * 0.16,
        (rand() - 0.5) * (d * 0.52),
      );
      dummy.rotation.set((rand() - 0.5) * 0.5, (k / 5) * Math.PI + rand() * 0.4, (rand() - 0.5) * 0.3);
      dummy.scale.setScalar(0.75 + rand() * 0.35);
      dummy.updateMatrix();
      shrubInst.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  shrubInst.instanceMatrix.needsUpdate = true;
  g.add(shrubInst);
  return g;
}

// Detailed Multi-Cushion Sectional Sofa with backrests, armrests, legs & throw pillows
export function buildDetailedSectional(mats, fabricHex = 0x414852, accentHex = 0xd9a84e) {
  const g = new THREE.Group();
  const fab = new THREE.MeshStandardMaterial({color: fabricHex, roughness: 0.90, envMapIntensity: 0.18});
  const pillMat = new THREE.MeshStandardMaterial({color: accentHex, roughness: 0.84, envMapIntensity: 0.20});

  // Base frame + wooden tapered legs
  const baseA = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.22, 0.96), fab);
  baseA.position.set(0, 0.21, 0);
  baseA.castShadow = true;
  g.add(baseA);
  const baseB = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 2.2), fab);
  baseB.position.set(-1.02, 0.21, -1.1);
  baseB.castShadow = true;
  g.add(baseB);

  // Backrests
  const backA = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.56, 0.22), fab);
  backA.position.set(0, 0.56, 0.38);
  backA.castShadow = true;
  g.add(backA);
  const backB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 2.15), fab);
  backB.position.set(-1.39, 0.56, -1.1);
  backB.castShadow = true;
  g.add(backB);

  // Individual plush seat cushions
  for (const cx of [-0.95, 0.0, 0.95]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.16, 0.74), fab);
    c.position.set(cx, 0.39, -0.06);
    c.castShadow = true;
    g.add(c);
  }
  for (const cz of [-1.05, -1.85]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), fab);
    c.position.set(-0.92, 0.39, cz);
    c.castShadow = true;
    g.add(c);
  }

  // Throw pillows
  for (const [px, pz, ry] of [[1.15, 0.18, -0.3], [-1.1, 0.18, 0.45], [-1.18, -1.45, 1.35]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.14), pillMat);
    p.position.set(px, 0.62, pz);
    p.rotation.set(-0.18, ry, 0.06);
    g.add(p);
  }

  // Armrests
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.44, 0.96), fab);
  armR.position.set(1.42, 0.48, 0);
  g.add(armR);
  return g;
}

// Sculpted High-Detail Bed with Tufted Headboard, Duvet, Folded Throw & Nightstands w/ Warm Lamps
export function buildDetailedBed(mats, accentHex, isKing = false) {
  const g = new THREE.Group();
  const bw = isKing ? 2.02 : 1.56;
  const bl = 2.12;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.12, 0.30, bl + 0.12), mats.mahoganyMat);
  frame.position.y = 0.21;
  frame.castShadow = true;
  g.add(frame);

  // Tufted upholstered headboard
  const hbFrame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.16, 1.24, 0.12), mats.mahoganyMat);
  hbFrame.position.set(0, 0.64, -bl / 2 - 0.04);
  hbFrame.castShadow = true;
  g.add(hbFrame);
  const hbPad = new THREE.Mesh(
    new THREE.BoxGeometry(bw - 0.02, 1.02, 0.08),
    new THREE.MeshStandardMaterial({color: 0xd6cfc5, roughness: 0.88}),
  );
  hbPad.position.set(0, 0.68, -bl / 2 + 0.03);
  g.add(hbPad);

  // Mattress + Duvet + Folded Foot Runner
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(bw, 0.24, bl),
    new THREE.MeshStandardMaterial({color: 0xf4f0e8, roughness: 0.88}),
  );
  mattress.position.y = 0.46;
  g.add(mattress);

  const duvet = new THREE.Mesh(
    new THREE.BoxGeometry(bw + 0.06, 0.15, bl * 0.68),
    new THREE.MeshStandardMaterial({color: accentHex, roughness: 0.84, envMapIntensity: 0.20}),
  );
  duvet.position.set(0, 0.58, bl * 0.15);
  duvet.castShadow = true;
  g.add(duvet);

  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(bw + 0.09, 0.05, 0.42),
    new THREE.MeshStandardMaterial({color: 0x262c35, roughness: 0.90}),
  );
  runner.position.set(0, 0.66, bl * 0.34);
  g.add(runner);

  // Stacked Pillows
  const pillMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.84});
  for (const px of [-bw * 0.24, bw * 0.24]) {
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.40, 0.18, 0.42), pillMat);
    p1.position.set(px, 0.64, -bl * 0.34);
    p1.rotation.x = 0.22;
    g.add(p1);
  }

  // Matching Nightstands + Warm Lamps (left & right for King, one side for Queen)
  const nsSides = isKing ? [-(bw / 2 + 0.42), (bw / 2 + 0.42)] : [(bw / 2 + 0.38)];
  const shadeMat = new THREE.MeshStandardMaterial({color: 0xfff1d6, emissive: 0xffc26b, emissiveIntensity: 0.65, roughness: 0.7});
  for (const nx of nsSides) {
    const ns = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.46), mats.mahoganyMat);
    ns.position.set(nx, 0.28, -bl / 2 + 0.25);
    ns.castShadow = true;
    g.add(ns);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.26, 8), mats.brassMat);
    stem.position.set(nx, 0.69, -bl / 2 + 0.25);
    g.add(stem);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.22, 12), shadeMat);
    shade.position.set(nx, 0.88, -bl / 2 + 0.25);
    g.add(shade);
  }
  return g;
}

// Detailed Kitchen Island Fixtures (Recessed Sink + Gooseneck Faucet + 3 Brass-and-Glass Pendant Lights)
export function buildKitchenIslandExtras(mats, x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Recessed stainless farmhouse sink basin
  const sink = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.84), mats.steelMat);
  sink.position.set(0.0, 1.15, 0.0);
  g.add(sink);
  const basinDark = new THREE.Mesh(
    new THREE.BoxGeometry(0.50, 0.04, 0.76),
    new THREE.MeshStandardMaterial({color: 0x3d444d, roughness: 0.32, metalness: 0.75}),
  );
  basinDark.position.set(0.0, 1.165, 0.0);
  g.add(basinDark);

  // Curved Gooseneck Faucet
  const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.34, 8), mats.steelMat);
  fPost.position.set(0.32, 1.32, 0.0);
  g.add(fPost);
  const fArc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 14, Math.PI), mats.steelMat);
  fArc.position.set(0.21, 1.48, 0.0);
  g.add(fArc);

  // 3 Hanging Brass & Warm Glass Pendant Lights over Island
  const glowMat = new THREE.MeshStandardMaterial({color: 0xffe8ba, emissive: 0xffc05e, emissiveIntensity: 1.4, roughness: 0.2});
  for (const pz of [-0.85, 0.0, 0.85]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.05, 6), mats.brassMat);
    rod.position.set(0, 2.72, pz);
    g.add(rod);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 14, 1, true), mats.brassMat);
    dome.position.set(0, 2.18, pz);
    g.add(dome);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), glowMat);
    bulb.position.set(0, 2.12, pz);
    g.add(bulb);
  }
  return g;
}

// Detailed Backed Bar Stool (leather cushion + backrest + footrest ring)
export function buildBarStool(mats) {
  const g = new THREE.Group();
  const leather = new THREE.MeshStandardMaterial({color: 0x4c3020, roughness: 0.58, envMapIntensity: 0.30});
  for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.72, 6), mats.darkMetalMat);
    leg.position.set(lx, 0.36, lz);
    g.add(leg);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.014, 6, 12).rotateX(Math.PI / 2), mats.darkMetalMat);
  ring.position.y = 0.26;
  g.add(ring);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.08, 0.38), leather);
  seat.position.y = 0.74;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.30, 0.07), leather);
  back.position.set(0, 0.92, -0.16);
  g.add(back);
  return g;
}

// 2-Story Foyer Iron & Warm Candle Chandelier
export function buildChandelier(mats) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 6), mats.darkMetalMat);
  chain.position.y = 0.68;
  g.add(chain);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.032, 8, 24).rotateX(Math.PI / 2), mats.darkMetalMat);
  g.add(ring);
  const bulbMat = new THREE.MeshStandardMaterial({color: 0xfff0cc, emissive: 0xffc66d, emissiveIntensity: 1.8});
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6), mats.darkMetalMat);
    arm.position.set(Math.cos(a) * 0.31, 0.08, Math.sin(a) * 0.31);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = -a;
    g.add(arm);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), bulbMat);
    candle.position.set(Math.cos(a) * 0.62, 0.10, Math.sin(a) * 0.62);
    g.add(candle);
  }
  return g;
}

// Florida Ceiling Fan (5 blades + warm glass light kit)
export function buildCeilingFan(mats) {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), mats.darkMetalMat);
  rod.position.y = 0.16;
  g.add(rod);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.10, 12), mats.darkMetalMat);
  g.add(hub);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({color: 0xfff3d8, emissive: 0xffd28a, emissiveIntensity: 0.9}),
  );
  globe.position.y = -0.10;
  g.add(globe);
  const blades = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.016, 0.64), mats.mahoganyMat);
    b.position.set(Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42);
    b.rotation.y = a;
    blades.add(b);
  }
  g.add(blades);
  g.userData = {blades};
  return g;
}

// Movie Room Reclining Leather Theater Row (3 plush seats w/ headrests & console cupholders)
export function buildTheaterRow(mats) {
  const g = new THREE.Group();
  const leather = new THREE.MeshStandardMaterial({color: 0x1e2128, roughness: 0.46, envMapIntensity: 0.35});
  for (const sx of [-0.78, 0.0, 0.78]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.68), leather);
    seat.position.set(sx, 0.32, 0);
    seat.castShadow = true;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.20), leather);
    back.position.set(sx, 0.68, 0.28);
    back.rotation.x = 0.18;
    back.castShadow = true;
    g.add(back);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.26, 0.12), leather);
    foot.position.set(sx, 0.22, -0.36);
    foot.rotation.x = -0.35;
    g.add(foot);
  }
  for (const ax of [-1.14, -0.39, 0.39, 1.14]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.72), leather);
    arm.position.set(ax, 0.42, 0.02);
    g.add(arm);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), mats.steelMat);
    cup.position.set(ax, 0.64, -0.22);
    g.add(cup);
  }
  return g;
}

// Detailed Sculpted Florida Vehicle (Crew-Cab Pickup or Sport Sedan)
export function buildDetailedVehicle(colorHex, isPickup = false) {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color: colorHex, roughness: 0.20, metalness: 0.76, envMapIntensity: 1.0});
  const trim = new THREE.MeshStandardMaterial({color: 0x171a20, roughness: 0.55, metalness: 0.3});
  const chrome = new THREE.MeshStandardMaterial({color: 0xd8dfe8, roughness: 0.18, metalness: 0.92, envMapIntensity: 1.1});
  const glass = new THREE.MeshStandardMaterial({color: 0x101c28, roughness: 0.08, metalness: 0.88, envMapIntensity: 1.1});
  const tireMat = new THREE.MeshStandardMaterial({color: 0x14161a, roughness: 0.88});
  const headMat = new THREE.MeshStandardMaterial({color: 0xfff7e2, emissive: 0xffe4a8, emissiveIntensity: 0.25});
  const tailMat = new THREE.MeshStandardMaterial({color: 0x9c161e, emissive: 0xff2230, emissiveIntensity: 0.35});

  const bodyLen = isPickup ? 5.15 : 4.55;
  const bodyY = isPickup ? 0.88 : 0.64;

  // Lower chassis + sculpted main body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, bodyLen - 0.15), trim);
  chassis.position.set(0, bodyY - 0.26, 0);
  g.add(chassis);

  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, bodyLen), paint);
  lowerBody.position.set(0, bodyY + 0.04, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  g.add(lowerBody);

  // Hood slope + Cabin greenhouse + Pillars
  const cabLen = isPickup ? 2.08 : 2.38;
  const cabZ = isPickup ? 0.32 : -0.14;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.62, cabLen), glass);
  cab.position.set(0, bodyY + 0.58, cabZ);
  cab.castShadow = true;
  g.add(cab);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, cabLen - 0.24), paint);
  roof.position.set(0, bodyY + 0.90, cabZ);
  roof.castShadow = true;
  g.add(roof);

  // Pickup bed recess OR Sedan trunk lip
  if (isPickup) {
    const bedLiner = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 1.72), trim);
    bedLiner.position.set(0, bodyY + 0.32, -1.62);
    g.add(bedLiner);
  }

  // Front Chrome Grille + Bumpers + Headlights + Taillights + Side Mirrors
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.32, 0.08), chrome);
  grille.position.set(0, bodyY + 0.04, bodyLen / 2 + 0.02);
  g.add(grille);

  const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.20, 0.16), chrome);
  fBumper.position.set(0, bodyY - 0.20, bodyLen / 2 + 0.04);
  g.add(fBumper);
  const rBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.20, 0.16), chrome);
  rBumper.position.set(0, bodyY - 0.20, -bodyLen / 2 - 0.04);
  g.add(rBumper);

  for (const sx of [-0.74, 0.74]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.09), headMat);
    hl.position.set(sx, bodyY + 0.08, bodyLen / 2 + 0.03);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.09), tailMat);
    tl.position.set(sx, bodyY + 0.08, -bodyLen / 2 - 0.03);
    g.add(tl);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.12), paint);
    mirror.position.set(sx * 1.38, bodyY + 0.44, cabZ + cabLen * 0.32);
    g.add(mirror);
  }

  // Wheels + Alloy Rims + Brake Discs
  const r = isPickup ? 0.45 : 0.35;
  const wheelGeo = new THREE.CylinderGeometry(r, r, 0.27, 20).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.29, 14).rotateZ(Math.PI / 2);
  for (const sx of [-0.96, 0.96]) {
    for (const sz of [-1.52, 1.52]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(sx, r, sz);
      w.castShadow = true;
      g.add(w);
      const rim = new THREE.Mesh(rimGeo, chrome);
      rim.position.copy(w.position);
      g.add(rim);
    }
  }

  g.userData = {headMat};
  return g;
}

// DJ Booth with Dual Turntables, Mixer, Glowing LED Strip & Dual PA Speakers
export function buildDJBooth(mats) {
  const g = new THREE.Group();
  const deskMat = new THREE.MeshStandardMaterial({color: 0x151923, roughness: 0.34, metalness: 0.45});
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.96, 0.74), deskMat);
  desk.position.y = 0.48;
  desk.castShadow = true;
  desk.receiveShadow = true;
  g.add(desk);

  // Dual glowing front LED accent bars (cyan top + gold UCF bottom)
  const ledCyan = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.045, 0.03), new THREE.MeshBasicMaterial({color: 0x38e8ff}));
  ledCyan.position.set(0, 0.87, 0.375);
  g.add(ledCyan);
  const ledPink = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.035, 0.03), new THREE.MeshBasicMaterial({color: 0xff3d9e}));
  ledPink.position.set(0, 0.14, 0.375);
  g.add(ledPink);

  // DJ Controller console + glowing jog wheels + center mixer faders
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.045, 0.44), new THREE.MeshStandardMaterial({color: 0x0d1016, roughness: 0.28, metalness: 0.65}));
  deckBase.position.set(0, 0.985, 0.04);
  g.add(deckBase);
  for (const dx of [-0.30, 0.30]) {
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.028, 20), mats.steelMat);
    platter.position.set(dx, 1.015, 0.04);
    g.add(platter);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({color: dx < 0 ? 0x38e8ff : 0xff3d9e}));
    ring.position.set(dx, 1.03, 0.04);
    g.add(ring);
  }
  for (let vi = 0; vi < 6; vi++) {
    const vu = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.015, 0.04 + (vi % 3) * 0.04),
      new THREE.MeshBasicMaterial({color: vi < 2 ? 0x38e59c : vi < 4 ? 0xf0c24b : 0xff3d7f}),
    );
    vu.position.set(-0.06 + vi * 0.024, 1.015, 0.04);
    g.add(vu);
  }

  // Open DJ Laptop with glowing waveform screen
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.24), mats.steelMat);
  lapBase.position.set(-0.56, 0.975, -0.12);
  lapBase.rotation.y = 0.28;
  g.add(lapBase);
  const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.23, 0.015), new THREE.MeshBasicMaterial({color: 0x193452}));
  lapScreen.position.set(-0.58, 1.09, -0.22);
  lapScreen.rotation.set(-0.22, 0.28, 0);
  g.add(lapScreen);

  // Dual PA Speaker Towers flanking DJ desk with dual woofers + neon trim rings
  for (const sx of [-1.08, 1.08]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.98, 0.40), deskMat);
    spk.position.set(sx, 0.49, -0.04);
    spk.castShadow = true;
    g.add(spk);
    for (const cy of [0.30, 0.68]) {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.04, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({color: 0x262c38, roughness: 0.4, metalness: 0.5}));
      cone.position.set(sx, cy, 0.16);
      g.add(cone);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 20), new THREE.MeshBasicMaterial({color: cy > 0.5 ? 0x38e8ff : 0xf0c24b}));
      glow.position.set(sx, cy, 0.17);
      g.add(glow);
    }
  }
  return g;
}

// Suburban Mailbox at Stamford Cir curb
export function buildMailbox(mats) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.18, 0.12), mats.trimMat);
  post.position.y = 0.59;
  post.castShadow = true;
  g.add(post);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.52), mats.darkMetalMat);
  box.position.set(0, 1.24, 0.08);
  box.castShadow = true;
  g.add(box);
  const flag = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.18, 0.08),
    new THREE.MeshStandardMaterial({color: 0xd92534, roughness: 0.45}),
  );
  flag.position.set(0.14, 1.28, 0.14);
  g.add(flag);
  return g;
}
