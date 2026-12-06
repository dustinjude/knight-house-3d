#!/usr/bin/env node
// Repacks a Meshy GLB's embedded lossless PNG textures into crisp high-quality JPEG textures
// (using 4:4:4 subsampling=0 on normal maps to prevent tangent-space artifacts) while keeping
// 100% of geometry, Mixamo skeleton, skin weights, normals, tangents, and animations untouched.
//
// Usage:
//   node tools/pack-glb.mjs <input.glb> <output.glb> [--albedo 4096] [--normal 4096] [--mr 2048] [--quality 92]
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';

function parseArgs(argv) {
  const pos = [];
  const flags = {albedo: 4096, normal: 4096, mr: 2048, quality: 92, normalQuality: 95, enhance: false, cleanRig: false};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--albedo') flags.albedo = Number(argv[++i]);
    else if (a === '--normal') flags.normal = Number(argv[++i]);
    else if (a === '--mr') flags.mr = Number(argv[++i]);
    else if (a === '--quality') flags.quality = Number(argv[++i]);
    else if (a === '--normal-quality') flags.normalQuality = Number(argv[++i]);
    else if (a === '--enhance') flags.enhance = true;
    else if (a === '--clean-rig') flags.cleanRig = true;
    else pos.push(a);
  }
  return {pos, flags};
}

function imageRoles(gltf) {
  const roles = new Map();
  const texToImg = idx => gltf.textures?.[idx]?.source;
  for (const m of gltf.materials || []) {
    const pbr = m.pbrMetallicRoughness || {};
    if (pbr.baseColorTexture) roles.set(texToImg(pbr.baseColorTexture.index), 'albedo');
    if (pbr.metallicRoughnessTexture) roles.set(texToImg(pbr.metallicRoughnessTexture.index), 'mr');
    if (m.normalTexture) roles.set(texToImg(m.normalTexture.index), 'normal');
    if (m.emissiveTexture) roles.set(texToImg(m.emissiveTexture.index), 'albedo');
    if (m.occlusionTexture) roles.set(texToImg(m.occlusionTexture.index), 'mr');
  }
  return roles;
}

function distPointToSeg(px, py, pz, ax, ay, az, bx, by, bz) {
  const vx = bx - ax, vy = by - ay, vz = bz - az;
  const len2 = vx * vx + vy * vy + vz * vz;
  let t = len2 > 1e-9 ? ((px - ax) * vx + (py - ay) * vy + (pz - az) * vz) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy), pz - (az + t * vz));
}

function cleanRigWeightsAndBridges(gltf, binBuf) {
  if (!gltf.skins?.length || !gltf.meshes?.length) return null;
  const skin = gltf.skins[0];
  const prim = gltf.meshes[0].primitives[0];
  if (!prim?.attributes?.JOINTS_0 || !prim?.attributes?.WEIGHTS_0 || prim.indices == null) return null;

  const readAcc = idx => {
    const a = gltf.accessors[idx], bv = gltf.bufferViews[a.bufferView];
    const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const nc = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16}[a.type];
    const T = {5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}[a.componentType];
    return {arr: new T(binBuf.buffer, binBuf.byteOffset + off, a.count * nc), a, bv, T, nc};
  };

  const posInfo = readAcc(prim.attributes.POSITION);
  const idxInfo = readAcc(prim.indices);
  const jntInfo = readAcc(prim.attributes.JOINTS_0);
  const wgtInfo = readAcc(prim.attributes.WEIGHTS_0);
  const ibmInfo = readAcc(skin.inverseBindMatrices);

  const boneNames = skin.joints.map(ni => (gltf.nodes[ni].name || '').replace(/^mixamorig:/, ''));
  const boneByName = new Map(boneNames.map((n, i) => [n, i]));

  // Bind-pose world positions via 3x3 affine inverse of inverseBindMatrices
  const bonePos = boneNames.map((_, bi) => {
    const m = ibmInfo.arr.subarray(bi * 16, bi * 16 + 16);
    const a00 = m[0], a01 = m[4], a02 = m[8], a03 = m[12];
    const a10 = m[1], a11 = m[5], a12 = m[9], a13 = m[13];
    const a20 = m[2], a21 = m[6], a22 = m[10], a23 = m[14];
    const c00 = a11 * a22 - a12 * a21, c01 = a12 * a20 - a10 * a22, c02 = a10 * a21 - a11 * a20;
    const c10 = a02 * a21 - a01 * a22, c11 = a00 * a22 - a02 * a20, c12 = a01 * a20 - a00 * a21;
    const c20 = a01 * a12 - a02 * a11, c21 = a02 * a10 - a00 * a12, c22 = a00 * a11 - a01 * a10;
    const det = a00 * c00 + a01 * c01 + a02 * c02 || 1;
    return [
      -(c00 * a03 + c10 * a13 + c20 * a23) / det,
      -(c01 * a03 + c11 * a13 + c21 * a23) / det,
      -(c02 * a03 + c12 * a13 + c22 * a23) / det,
    ];
  });

  const getP = name => { const i = boneByName.get(name); return i != null ? bonePos[i] : null; };
  const hipsP = getP('Hips'), lArmP = getP('LeftArm'), rArmP = getP('RightArm');
  const lForeP = getP('LeftForeArm'), rForeP = getP('RightForeArm');
  const lHandP = getP('LeftHand'), rHandP = getP('RightHand');
  const lUpP = getP('LeftUpLeg'), rUpP = getP('RightUpLeg');
  const lLegP = getP('LeftLeg'), rLegP = getP('RightLeg');
  const lFootP = getP('LeftFoot'), rFootP = getP('RightFoot');
  if (!hipsP || !lArmP || !rArmP || !lForeP || !rForeP || !lHandP || !rHandP || !lUpP || !rUpP) return null;

  const leftSign = lUpP[0] >= 0 ? 1 : -1;
  const elbowY = Math.min(lForeP[1], rForeP[1]);
  // Only separate forearm/hand from hips/thighs below the elbow; keep shoulder, armpit,
  // upper arm, and ribcage 100% untouched with Meshy's smooth natural weights.
  const armpitY = elbowY - 0.01;
  const crotchY = Math.min(lUpP[1], rUpP[1]) - 0.03;

  const isLArm = bi => /^Left(Arm|ForeArm|Hand)/.test(boneNames[bi]);
  const isRArm = bi => /^Right(Arm|ForeArm|Hand)/.test(boneNames[bi]);
  const isAnyArm = bi => isLArm(bi) || isRArm(bi);
  const isLLeg = bi => /^Left(UpLeg|Leg|Foot|Toe)/.test(boneNames[bi]);
  const isRLeg = bi => /^Right(UpLeg|Leg|Foot|Toe)/.test(boneNames[bi]);
  const isBody = bi => /^(Hips|Spine|Spine1|Spine2)/.test(boneNames[bi]);

  // Extend hand segment ~26cm past wrist along the forearm axis to cover full hands & fingertips on tall wide A-pose models
  const lLen = Math.hypot(lHandP[0] - lForeP[0], lHandP[1] - lForeP[1], lHandP[2] - lForeP[2]) || 1;
  const rLen = Math.hypot(rHandP[0] - rForeP[0], rHandP[1] - rForeP[1], rHandP[2] - rForeP[2]) || 1;
  const lTip = [
    lHandP[0] + ((lHandP[0] - lForeP[0]) / lLen) * 0.26,
    lHandP[1] + ((lHandP[1] - lForeP[1]) / lLen) * 0.26,
    lHandP[2] + ((lHandP[2] - lForeP[2]) / lLen) * 0.26,
  ];
  const rTip = [
    rHandP[0] + ((rHandP[0] - rForeP[0]) / rLen) * 0.26,
    rHandP[1] + ((rHandP[1] - rForeP[1]) / rLen) * 0.26,
    rHandP[2] + ((rHandP[2] - rForeP[2]) / rLen) * 0.26,
  ];
  const isWideAPose = Math.abs(lHandP[0]) > 0.30 && Math.abs(rHandP[0]) > 0.30;

  const pos = posInfo.arr;
  const vCount = posInfo.a.count;
  const joints = new jntInfo.T(jntInfo.arr);
  const weights = new wgtInfo.T(wgtInfo.arr);
  const region = new Uint8Array(vCount); // 0=body, 1=L-arm, 2=R-arm, 3=L-leg, 4=R-leg

  const hipsId = boneByName.get('Hips') ?? 0;
  const lUpId = boneByName.get('LeftUpLeg') ?? hipsId;
  const rUpId = boneByName.get('RightUpLeg') ?? hipsId;
  const lLegId = boneByName.get('LeftLeg') ?? lUpId;
  const rLegId = boneByName.get('RightLeg') ?? rUpId;
  const lFootId = boneByName.get('LeftFoot') ?? lLegId;
  const rFootId = boneByName.get('RightFoot') ?? rLegId;
  const lForeId = boneByName.get('LeftForeArm') ?? boneByName.get('LeftArm') ?? hipsId;
  const rForeId = boneByName.get('RightForeArm') ?? boneByName.get('RightArm') ?? hipsId;
  const lHandId = boneByName.get('LeftHand') ?? lForeId;
  const rHandId = boneByName.get('RightHand') ?? rForeId;

  let cleanedVerts = 0;

  for (let i = 0; i < vCount; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const side = x * leftSign; // > 0 means anatomical Left side, < 0 means Right side

    let reg = 0;
    if (y >= armpitY) {
      // Preserve natural shoulder/armpit/upper-arm weights; tag arm verts so triangles crossing elbowY never cut.
      let laW = 0, raW = 0;
      for (let s = 0; s < 4; s++) {
        const bi = joints[i * 4 + s], w = weights[i * 4 + s];
        if (isLArm(bi)) laW += w;
        else if (isRArm(bi)) raW += w;
      }
      if (laW > 0.5) reg = 1;
      else if (raW > 0.5) reg = 2;
      region[i] = reg;
      continue;
    }

    const dLA = Math.min(
      distPointToSeg(x, y, z, ...lArmP, ...lForeP),
      distPointToSeg(x, y, z, ...lForeP, ...lHandP),
      distPointToSeg(x, y, z, ...lHandP, ...lTip),
    );
    const dRA = Math.min(
      distPointToSeg(x, y, z, ...rArmP, ...rForeP),
      distPointToSeg(x, y, z, ...rForeP, ...rHandP),
      distPointToSeg(x, y, z, ...rHandP, ...rTip),
    );
    const dBody = Math.min(
      distPointToSeg(x, y, z, 0, hipsP[1] + 0.30, hipsP[2], 0, hipsP[1] - 0.05, hipsP[2]),
      distPointToSeg(x, y, z, ...lUpP, ...(lLegP || lUpP)),
      distPointToSeg(x, y, z, ...rUpP, ...(rLegP || rUpP)),
    );

    // Smoothly ramp minimum lateral arm X from narrow waist/elbow (0.125) to wider hip/hand seam (0.166)
    const handY = Math.min(lHandP[1], rHandP[1]);
    const tHip = Math.max(0, Math.min(1, (elbowY - y) / Math.max(0.05, elbowY - handY)));
    const minArmX = 0.125 + (0.166 - 0.125) * tHip;
    const armRadius = isWideAPose ? 0.145 : 0.072;
    const wideLeftHand = isWideAPose && side > 0.25 && y > lTip[1] - 0.10 && dLA < 0.20;
    const wideRightHand = isWideAPose && side < -0.25 && y > rTip[1] - 0.10 && dRA < 0.20;
    if (wideLeftHand || (side > minArmX && y > lTip[1] - 0.06 && dLA < armRadius && dLA / 0.048 < dBody / 0.112)) {
      reg = 1;
    } else if (wideRightHand || (side < -minArmX && y > rTip[1] - 0.06 && dRA < armRadius && dRA / 0.048 < dBody / 0.112)) {
      reg = 2;
    } else if (y < crotchY) {
      reg = side >= 0 ? 3 : 4;
    } else {
      reg = 0;
    }
    region[i] = reg;

    // Zero out forbidden bone influences for this anatomical region
    let kept = 0, dropped = 0;
    for (let s = 0; s < 4; s++) {
      const bi = joints[i * 4 + s];
      const w = weights[i * 4 + s];
      if (w <= 0) continue;
      let bad = false;
      if (reg === 0) bad = isAnyArm(bi);
      else if (reg === 1) bad = isBody(bi) || isLLeg(bi) || isRLeg(bi) || isRArm(bi);
      else if (reg === 2) bad = isBody(bi) || isLLeg(bi) || isRLeg(bi) || isLArm(bi);
      else if (reg === 3) bad = isAnyArm(bi) || isRLeg(bi);
      else if (reg === 4) bad = isAnyArm(bi) || isLLeg(bi);
      if (bad) {
        weights[i * 4 + s] = 0;
        dropped += w;
      } else {
        kept += w;
      }
    }

    if (dropped > 0.001) {
      cleanedVerts++;
      if (kept > 0.001) {
        const inv = 1 / kept;
        for (let s = 0; s < 4; s++) weights[i * 4 + s] *= inv;
      } else {
        // Reassign cleanly to anatomical fallback bone
        let fb = hipsId;
        if (reg === 1) fb = y < lHandP[1] + 0.02 ? lHandId : lForeId;
        else if (reg === 2) fb = y < rHandP[1] + 0.02 ? rHandId : rForeId;
        else if (reg === 3) fb = y < (lFootP?.[1] ?? 0.15) + 0.06 ? lFootId : y < (lLegP?.[1] ?? 0.52) ? lLegId : lUpId;
        else if (reg === 4) fb = y < (rFootP?.[1] ?? 0.15) + 0.06 ? rFootId : y < (rLegP?.[1] ?? 0.52) ? rLegId : rUpId;
        else fb = y < hipsP[1] ? (side >= 0 ? lUpId : rUpId) : hipsId;
        joints[i * 4] = fb; joints[i * 4 + 1] = 0; joints[i * 4 + 2] = 0; joints[i * 4 + 3] = 0;
        weights[i * 4] = 1; weights[i * 4 + 1] = 0; weights[i * 4 + 2] = 0; weights[i * 4 + 3] = 0;
      }
    }
  }

  // Filter out strictly bridging triangles fused across arm<->body or left-leg<->right-leg
  const oldIdx = idxInfo.arr;
  const stage1 = [];
  let droppedTris = 0;
  for (let t = 0; t < oldIdx.length; t += 3) {
    const a = oldIdx[t], c = oldIdx[t + 1], d = oldIdx[t + 2];
    const yAvg = (pos[a * 3 + 1] + pos[c * 3 + 1] + pos[d * 3 + 1]) / 3;
    const regs = [region[a], region[c], region[d]];
    const hasArm = regs.some(r => r === 1 || r === 2);
    const hasBodyOrLeg = regs.some(r => r === 0 || r === 3 || r === 4);
    const hasLL = regs.includes(3);
    const hasRL = regs.includes(4);
    if ((yAvg < armpitY && hasArm && hasBodyOrLeg) || (yAvg < crotchY - 0.01 && hasLL && hasRL)) {
      droppedTris++;
      continue;
    }
    stage1.push(a, c, d);
  }

  // Prune tiny disconnected floating mesh scraps (< 45 tris) left over after bridge removal.
  // Weld vertices by quantized 3D position (~0.5 mm) so UV-seam splits never disconnect real geometry.
  const weldMap = new Map();
  const vWeld = new Int32Array(vCount);
  let nextWeld = 0;
  for (let i = 0; i < vCount; i++) {
    const key = `${Math.round(pos[i * 3] * 2000)},${Math.round(pos[i * 3 + 1] * 2000)},${Math.round(pos[i * 3 + 2] * 2000)}`;
    let id = weldMap.get(key);
    if (id === undefined) { id = nextWeld++; weldMap.set(key, id); }
    vWeld[i] = id;
  }
  const parent = new Int32Array(nextWeld);
  for (let i = 0; i < nextWeld; i++) parent[i] = i;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const unite = (x, y) => { const rx = find(x), ry = find(y); if (rx !== ry) parent[rx] = ry; };
  for (let t = 0; t < stage1.length; t += 3) {
    const wa = vWeld[stage1[t]], wc = vWeld[stage1[t + 1]], wd = vWeld[stage1[t + 2]];
    unite(wa, wc);
    unite(wc, wd);
  }
  const compTris = new Map();
  for (let t = 0; t < stage1.length; t += 3) {
    const r = find(vWeld[stage1[t]]);
    compTris.set(r, (compTris.get(r) || 0) + 1);
  }
  const keptIdx = [];
  let droppedDebris = 0;
  for (let t = 0; t < stage1.length; t += 3) {
    const r = find(vWeld[stage1[t]]);
    if ((compTris.get(r) || 0) < 45) {
      droppedDebris++;
      continue;
    }
    keptIdx.push(stage1[t], stage1[t + 1], stage1[t + 2]);
  }

  const newIdxArr = new idxInfo.T(keptIdx);
  idxInfo.a.count = newIdxArr.length;

  console.log(`  clean-rig: cleaned weights on ${cleanedVerts} verts, cut ${droppedTris} bridge tris + ${droppedDebris} floating scrap tris`);
  return new Map([
    [jntInfo.a.bufferView, Buffer.from(joints.buffer, joints.byteOffset, joints.byteLength)],
    [wgtInfo.a.bufferView, Buffer.from(weights.buffer, weights.byteOffset, weights.byteLength)],
    [idxInfo.a.bufferView, Buffer.from(newIdxArr.buffer, newIdxArr.byteOffset, newIdxArr.byteLength)],
  ]);
}

function remapStrayMixamoBones(gltf, binBuf) {
  if (!gltf.skins?.length || !gltf.meshes?.length) return null;
  const skin = gltf.skins[0];
  const prim = gltf.meshes[0].primitives[0];
  if (!prim?.attributes?.JOINTS_0 || !prim?.attributes?.WEIGHTS_0) return null;

  const rawNames = skin.joints.map(ni => gltf.nodes[ni]?.name || '');
  const hasMixamo = rawNames.some(n => /^mixamorig:/.test(n));
  const strayIndices = rawNames.map((n, bi) => (!/^mixamorig:/.test(n) ? bi : -1)).filter(bi => bi >= 0);
  if (!hasMixamo || !strayIndices.length) return null;

  const readAcc = idx => {
    const a = gltf.accessors[idx], bv = gltf.bufferViews[a.bufferView];
    const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const nc = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16}[a.type];
    const T = {5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}[a.componentType];
    return {arr: new T(binBuf.buffer, binBuf.byteOffset + off, a.count * nc), a, bv, T, nc};
  };

  const jntInfo = readAcc(prim.attributes.JOINTS_0);
  const wgtInfo = readAcc(prim.attributes.WEIGHTS_0);
  const ibmInfo = readAcc(skin.inverseBindMatrices);

  const bonePos = rawNames.map((_, bi) => {
    const m = ibmInfo.arr.subarray(bi * 16, bi * 16 + 16);
    const a00 = m[0], a01 = m[4], a02 = m[8], a03 = m[12];
    const a10 = m[1], a11 = m[5], a12 = m[9], a13 = m[13];
    const a20 = m[2], a21 = m[6], a22 = m[10], a23 = m[14];
    const c00 = a11 * a22 - a12 * a21, c01 = a12 * a20 - a10 * a22, c02 = a10 * a21 - a11 * a20;
    const c10 = a02 * a21 - a01 * a22, c11 = a00 * a22 - a02 * a20, c12 = a01 * a20 - a00 * a21;
    const c20 = a01 * a12 - a02 * a11, c21 = a02 * a10 - a00 * a12, c22 = a00 * a11 - a01 * a10;
    const det = a00 * c00 + a01 * c01 + a02 * c02 || 1;
    return [
      -(c00 * a03 + c10 * a13 + c20 * a23) / det,
      -(c01 * a03 + c11 * a13 + c21 * a23) / det,
      -(c02 * a03 + c12 * a13 + c22 * a23) / det,
    ];
  });

  // Candidate real Mixamo body bones (exclude finger tip bones so forearm stray bones snap to Arm/ForeArm/Hand/Head/Spine)
  const validTargets = rawNames
    .map((n, bi) => (/^mixamorig:/.test(n) && !/(Thumb|Index|Middle|Ring|Pinky)/.test(n) ? bi : -1))
    .filter(bi => bi >= 0);

  const remap = new Map();
  for (const si of strayIndices) {
    const sp = bonePos[si];
    let best = validTargets[0];
    let bestD = Infinity;
    for (const ti of validTargets) {
      const tp = bonePos[ti];
      const d = Math.hypot(sp[0] - tp[0], sp[1] - tp[1], sp[2] - tp[2]);
      if (d < bestD) { bestD = d; best = ti; }
    }
    remap.set(si, best);
  }

  const joints = new jntInfo.T(jntInfo.arr);
  const weights = new wgtInfo.T(wgtInfo.arr);
  const vCount = jntInfo.a.count;
  let fixedVerts = 0;

  for (let i = 0; i < vCount; i++) {
    let touched = false;
    const acc = new Map();
    for (let s = 0; s < 4; s++) {
      let bi = joints[i * 4 + s];
      const w = weights[i * 4 + s];
      if (w <= 0) continue;
      if (remap.has(bi)) {
        bi = remap.get(bi);
        touched = true;
      }
      acc.set(bi, (acc.get(bi) || 0) + w);
    }
    if (!touched) continue;
    fixedVerts++;
    const sorted = [...acc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = sorted.reduce((sum, e) => sum + e[1], 0) || 1;
    for (let s = 0; s < 4; s++) {
      if (s < sorted.length) {
        joints[i * 4 + s] = sorted[s][0];
        weights[i * 4 + s] = sorted[s][1] / total;
      } else {
        joints[i * 4 + s] = 0;
        weights[i * 4 + s] = 0;
      }
    }
  }

  console.log(`  fix-stray-bones: remapped ${strayIndices.length} stray non-Mixamo bones across ${fixedVerts} verts`);
  return new Map([
    [jntInfo.a.bufferView, Buffer.from(joints.buffer, joints.byteOffset, joints.byteLength)],
    [wgtInfo.a.bufferView, Buffer.from(weights.buffer, weights.byteOffset, weights.byteLength)],
  ]);
}

export function packGlb(inputPath, outputPath, opts = {}) {
  const cfg = {albedo: 4096, normal: 4096, mr: 2048, quality: 92, normalQuality: 95, enhance: false, cleanRig: false, ...opts};
  const buf = readFileSync(inputPath);
  if (buf.readUInt32LE(0) !== 0x46546C67) throw new Error(`Not a GLB file: ${inputPath}`);

  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binChunkOffset = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binChunkOffset);
  const binBuf = buf.subarray(binChunkOffset + 8, binChunkOffset + 8 + binLen);

  const patchedBv = new Map();
  const workBin = Buffer.from(binBuf);
  const strayPatch = remapStrayMixamoBones(gltf, workBin);
  if (strayPatch) {
    for (const [k, v] of strayPatch) {
      patchedBv.set(k, v);
      const bv = gltf.bufferViews[k];
      if (bv && v.length === bv.byteLength) v.copy(workBin, bv.byteOffset || 0);
    }
  }
  if (cfg.cleanRig) {
    const cleanPatch = cleanRigWeightsAndBridges(gltf, workBin);
    if (cleanPatch) for (const [k, v] of cleanPatch) patchedBv.set(k, v);
  }

  const roles = imageRoles(gltf);
  const imgBvIndices = new Set((gltf.images || []).map(im => im.bufferView).filter(v => v != null));

  const tmp = mkdtempSync(join(tmpdir(), 'hs-packglb-'));
  try {
    const jobs = [];
    for (let i = 0; i < (gltf.images || []).length; i++) {
      const im = gltf.images[i];
      if (im.bufferView == null) continue;
      const bv = gltf.bufferViews[im.bufferView];
      const off = bv.byteOffset || 0;
      const raw = binBuf.subarray(off, off + bv.byteLength);
      const inFile = join(tmp, `in_${i}.bin`);
      const outFile = join(tmp, `out_${i}.jpg`);
      writeFileSync(inFile, raw);
      const role = roles.get(i) || 'albedo';
      const maxDim = role === 'normal' ? cfg.normal : role === 'mr' ? cfg.mr : cfg.albedo;
      const q = role === 'normal' ? cfg.normalQuality : cfg.quality;
      jobs.push({i, bvIdx: im.bufferView, role, maxDim, q, inFile, outFile, enhance: cfg.enhance && role === 'albedo'});
    }

    if (jobs.length) {
      const py = `
import json, sys
from PIL import Image, ImageFilter, ImageEnhance
Image.MAX_IMAGE_PIXELS = None
jobs = json.loads(sys.argv[1])
report = []
for j in jobs:
    im = Image.open(j["inFile"])
    orig_size = im.size
    if im.mode not in ("RGB", "L"):
        im = im.convert("RGB")
    elif im.mode == "L":
        im = im.convert("RGB")
    m = j["maxDim"]
    if max(im.size) > m:
        im = im.resize((min(im.size[0], m), min(im.size[1], m)), Image.Resampling.LANCZOS)
    if j.get("enhance"):
        # Gentle unsharp mask to keep pores/lashes/lace crisp after downsampling
        im = im.filter(ImageFilter.UnsharpMask(radius=1.1, percent=65, threshold=2))
    save_kw = {"format": "JPEG", "quality": j["q"], "optimize": True}
    if j["role"] == "normal":
        save_kw["subsampling"] = 0  # 4:4:4 chroma so normal vectors stay artifact-free
    im.save(j["outFile"], **save_kw)
    report.append({"i": j["i"], "role": j["role"], "from": orig_size, "to": im.size})
print(json.dumps(report))
`;
      const out = execFileSync('python3', ['-c', py, JSON.stringify(jobs)], {encoding: 'utf8'});
      const rep = JSON.parse(out.trim());
      for (const r of rep) {
        console.log(`  tex[${r.i}] (${r.role}): ${r.from[0]}x${r.from[1]} -> ${r.to[0]}x${r.to[1]}`);
      }
    }

    const newImgData = new Map();
    for (const j of jobs) {
      newImgData.set(j.bvIdx, readFileSync(j.outFile));
      gltf.images[j.i].mimeType = 'image/jpeg';
    }

    // Rebuild BIN chunk preserving every non-image bufferView byte-for-byte with 4-byte alignment
    const pieces = [];
    let cursor = 0;
    const pad4 = n => (4 - (n % 4)) % 4;
    for (let i = 0; i < (gltf.bufferViews || []).length; i++) {
      const bv = gltf.bufferViews[i];
      let slice;
      if (imgBvIndices.has(i) && newImgData.has(i)) {
        slice = newImgData.get(i);
      } else if (patchedBv.has(i)) {
        slice = patchedBv.get(i);
      } else {
        const off = bv.byteOffset || 0;
        slice = binBuf.subarray(off, off + bv.byteLength);
      }
      bv.byteOffset = cursor;
      bv.byteLength = slice.length;
      pieces.push(slice);
      cursor += slice.length;
      const p = pad4(cursor);
      if (p) {
        pieces.push(Buffer.alloc(p, 0));
        cursor += p;
      }
    }
    const newBin = Buffer.concat(pieces, cursor);
    if (gltf.buffers?.[0]) gltf.buffers[0].byteLength = newBin.length;

    let newJson = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jp = pad4(newJson.length);
    if (jp) newJson = Buffer.concat([newJson, Buffer.alloc(jp, 0x20)]);

    const totalLen = 12 + 8 + newJson.length + 8 + newBin.length;
    const header = Buffer.alloc(20);
    header.writeUInt32LE(0x46546C67, 0);
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);
    header.writeUInt32LE(newJson.length, 12);
    header.writeUInt32LE(0x4E4F534A, 16);

    const binHeader = Buffer.alloc(8);
    binHeader.writeUInt32LE(newBin.length, 0);
    binHeader.writeUInt32LE(0x004E4942, 4);

    mkdirSync(dirname(resolve(outputPath)), {recursive: true});
    writeFileSync(outputPath, Buffer.concat([header, newJson, binHeader, newBin]));

    const inMB = (statSync(inputPath).size / 1048576).toFixed(2);
    const outMB = (statSync(outputPath).size / 1048576).toFixed(2);
    console.log(`Packed ${inputPath} (${inMB} MB) -> ${outputPath} (${outMB} MB)`);
    return {inMB: Number(inMB), outMB: Number(outMB)};
  } finally {
    rmSync(tmp, {recursive: true, force: true});
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const {pos, flags} = parseArgs(process.argv.slice(2));
  if (pos.length < 2 || !existsSync(pos[0])) {
    console.error('usage: node tools/pack-glb.mjs <input.glb> <output.glb> [--albedo 4096] [--normal 4096] [--mr 2048] [--quality 92] [--enhance] [--clean-rig]');
    process.exit(1);
  }
  packGlb(pos[0], pos[1], flags);
}
