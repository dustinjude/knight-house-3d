// Reusable Three.js r128 Photorealistic Skin Shader (Pre-Integrated SSS + Dual-Lobe Clearcoat Sheen + Procedural Micro-Pores).
// Used on all human Knight House 3D cast members (Meshy-7 PBR GLBs).

export function createSkinSystem(renderer) {
  function makeSkinPoreTexture() {
    const N = 256;
    const h = new Float32Array(N * N);
    let seed = 133791;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < N * N; i++) h[i] = (rand() - 0.5) * 0.14;
    const h2 = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = ((y + dy + N) % N) * N;
          for (let dx = -1; dx <= 1; dx++) sum += h[yy + ((x + dx + N) % N)];
        }
        h2[y * N + x] = sum / 9;
      }
    }
    for (let p = 0; p < 420; p++) {
      const cx = rand() * N, cy = rand() * N;
      const r = 1.4 + rand() * 2.1;
      const depth = 0.28 + rand() * 0.35;
      const ri = Math.ceil(r + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        const y = (Math.floor(cy) + dy + N) % N;
        for (let dx = -ri; dx <= ri; dx++) {
          const x = (Math.floor(cx) + dx + N) % N;
          const d = Math.hypot(dx, dy) / r;
          if (d < 1.0) {
            const dimple = Math.cos(d * Math.PI * 0.5);
            h2[y * N + x] -= depth * dimple * dimple;
          }
        }
      }
    }
    const data = new Uint8Array(N * N * 4);
    const strength = 2.6;
    for (let y = 0; y < N; y++) {
      const ym = ((y - 1 + N) % N) * N, yp = ((y + 1) % N) * N;
      for (let x = 0; x < N; x++) {
        const xm = (x - 1 + N) % N, xp = (x + 1) % N;
        const dx = (h2[y * N + xp] - h2[y * N + xm]) * strength;
        const dy = (h2[yp + x] - h2[ym + x]) * strength;
        let nx = -dx, ny = -dy, nz = 1.0;
        const inv = 1 / Math.hypot(nx, ny, nz);
        nx *= inv; ny *= inv; nz *= inv;
        const idx = (y * N + x) * 4;
        data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.encoding = THREE.LinearEncoding;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate = true;
    return tex;
  }

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const skinUniforms = {
    uSkinEnabled: {value: 1.0},
    uSkinSSS: {value: 1.12},
    uSkinSheen: {value: 0.14},
    uPartySheen: {value: 0.0},
    uPoreStrength: {value: 0.30},
    uPoreScale: {value: 48.0},
    uPoreMap: {value: makeSkinPoreTexture()},
  };

  function upgradeToSkinMaterial(origMat, mesh) {
    const hasVT = Boolean(mesh.geometry?.attributes?.tangent);
    const ns = origMat.normalScale ? origMat.normalScale.clone() : new THREE.Vector2(1, 1);
    const s = Math.abs(ns.x || 1);
    ns.set(s, hasVT ? s : -s);

    const pm = new THREE.MeshPhysicalMaterial({
      color: origMat.color ? origMat.color.clone() : new THREE.Color(0xffffff),
      map: origMat.map || null,
      normalMap: origMat.normalMap || null,
      normalScale: ns,
      roughnessMap: origMat.roughnessMap || null,
      metalnessMap: origMat.metalnessMap || null,
      emissive: origMat.emissive ? origMat.emissive.clone() : new THREE.Color(0x000000),
      emissiveMap: origMat.emissiveMap || null,
      aoMap: origMat.aoMap || null,
      roughness: origMat.roughness ?? 1.0,
      metalness: origMat.metalness ?? 1.0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.48,
      reflectivity: 0.44,
      envMapIntensity: 0.80,
      side: origMat.side ?? THREE.FrontSide,
      skinning: Boolean(mesh.isSkinnedMesh),
      vertexTangents: hasVT,
    });
    if (pm.map) pm.map.encoding = THREE.sRGBEncoding;
    for (const tex of [pm.map, pm.normalMap, pm.roughnessMap, pm.metalnessMap, pm.aoMap]) {
      if (tex) {
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
      }
    }

    pm.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, skinUniforms);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
        uniform float uSkinEnabled;
        uniform float uSkinSSS;
        uniform float uSkinSheen;
        uniform float uPartySheen;
        uniform float uPoreStrength;
        uniform float uPoreScale;
        uniform sampler2D uPoreMap;
        float khSkinMask(vec3 linRgb) {
          float maxC = max(linRgb.r, max(linRgb.g, linRgb.b));
          float minC = min(linRgb.r, min(linRgb.g, linRgb.b));
          float sat = (maxC - minC) / max(maxC, 0.001);
          float warmRG = smoothstep(0.008, 0.070, linRgb.r - linRgb.g);
          float warmGB = smoothstep(-0.005, 0.042, linRgb.g - linRgb.b);
          float warmRB = smoothstep(0.022, 0.14, linRgb.r - linRgb.b);
          float notDark = smoothstep(0.014, 0.08, maxC);
          float notWhite = 1.0 - smoothstep(0.80, 0.96, minC);
          float satOk = smoothstep(0.14, 0.30, sat) * (1.0 - smoothstep(0.82, 0.96, sat));
          return clamp(warmRG * warmGB * warmRB * notDark * notWhite * satOk, 0.0, 1.0);
        }`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        'mapN.xy *= normalScale;',
        `mapN.xy *= normalScale;
        #ifdef USE_UV
          if (uSkinEnabled > 0.5 && uPoreStrength > 0.001) {
            float khPoreMask = khSkinMask(diffuseColor.rgb);
            vec3 poreN = texture2D(uPoreMap, vUv * uPoreScale).xyz * 2.0 - 1.0;
            poreN.y *= (normalScale.y < 0.0 ? -1.0 : 1.0);
            mapN.xy += poreN.xy * (uPoreStrength * khPoreMask);
          }
        #endif`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <clearcoat_normal_fragment_maps>',
        `#include <clearcoat_normal_fragment_maps>
        #ifdef CLEARCOAT
          if (uSkinEnabled > 0.5) {
            clearcoatNormal = normalize(mix(clearcoatNormal, normal, 0.85));
          }
        #endif`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        float khSkin = khSkinMask(diffuseColor.rgb);
        float khSkinActive = khSkin * step(0.5, uSkinEnabled);
        #ifdef CLEARCOAT
          material.clearcoat = (uSkinSheen + uPartySheen * 0.16) * khSkinActive;
          material.clearcoatRoughness = mix(0.62, mix(0.44, 0.32, uPartySheen), khSkinActive);
        #endif
        if (khSkinActive > 0.01) {
          // Enforce natural matte-velvet epidermis roughness floor so smooth spots never look waxy/plastic
          float targetRough = clamp(max(material.specularRoughness, 0.48), 0.48, 0.68);
          material.specularRoughness = mix(material.specularRoughness, targetRough, khSkinActive * 0.78);
        } else if (uSkinEnabled > 0.5 && metalnessFactor < 0.25 && material.specularRoughness < 0.58) {
          // Keep non-metallic clothing fabric authentic matte weave instead of vinyl gloss (preserves gold jewelry)
          material.specularRoughness = mix(material.specularRoughness, 0.66, 0.68);
        }`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        if (khSkinActive > 0.01 && uSkinSSS > 0.001) {
          vec3 sssTint = vec3(1.0, 0.30, 0.13);
          vec3 sssAccum = vec3(0.0);
          #if NUM_DIR_LIGHTS > 0
            for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
              vec3 lDir = directionalLights[i].direction;
              vec3 lCol = directionalLights[i].color;
              float ndl = dot(geometry.normal, lDir);
              float wrap = 0.44;
              float wrapDiff = max(0.0, (ndl + wrap) / ((1.0 + wrap) * (1.0 + wrap)));
              float stdDiff = max(0.0, ndl);
              float scatter = max(0.0, wrapDiff - stdDiff * 0.72);
              float termBand = exp(-pow((ndl - 0.04) * 2.7, 2.0)) * 0.38;
              float backScatter = pow(clamp(dot(geometry.viewDir, normalize(-lDir + geometry.normal * 0.45)), 0.0, 1.0), 3.0) * 0.22;
              sssAccum += lCol * (sssTint * (scatter * 0.95 + termBand + backScatter));
            }
          #endif
          float ndv = clamp(dot(geometry.normal, geometry.viewDir), 0.0, 1.0);
          float peachFuzz = pow(1.0 - ndv, 3.6) * 0.13;
          vec3 fuzzCol = diffuseColor.rgb * vec3(1.06, 0.92, 0.85) * peachFuzz;
          reflectedLight.directDiffuse *= mix(1.0, 0.89, khSkinActive * min(uSkinSSS, 1.2) * 0.58);
          reflectedLight.directDiffuse += (diffuseColor.rgb * sssAccum * 0.36 + fuzzCol) * (khSkinActive * uSkinSSS);
        }`
      );
    };
    pm.customProgramCacheKey = () => 'knight-house-skin-pbr-v2';
    return pm;
  }

  return {
    skinUniforms,
    upgradeToSkinMaterial,
    setEnabled(on) {
      skinUniforms.uSkinEnabled.value = on ? 1.0 : 0.0;
    },
    setPartyMood(partyEnergy = 42, isNight = false) {
      const hype = Math.max(0, Math.min(1, (partyEnergy - 55) / 45));
      skinUniforms.uPartySheen.value = isNight ? hype * 0.9 : hype * 0.4;
    },
  };
}
