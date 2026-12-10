// Knight House Phone-First 3D Runtime (Three.js r128 + Meshy-7 Cast & Grizzly + Skin SSS + Consequence Director + 30s Pin Debugger + Live Audio/Pong/GroupChat).
import {buildKnightHouseScene, LIGHTING_PRESETS, ROOM_WAYPOINTS} from './house-builder.mjs';
import {SpatialPinDebugger} from './pin-debugger.mjs';
import {createSkinSystem} from './skin-shader.mjs';
import {createAudioEngine} from './audio-engine.mjs';
import {createBeerPongGame} from './beer-pong.mjs';
import {createDjMixer} from './dj-mixer.mjs';
import {createMinimap} from './minimap.mjs';
import {createSr528Game} from './sr528-run.mjs';
import {createPhotoMode} from './photo-mode.mjs';
import {renderSocialWeb} from './social-web.mjs';
import {createGossipEngine} from './gossip-engine.mjs';
import {buildForensicEvidence, loadCleanedEvidenceSet, saveCleanedEvidenceSet} from './morning-after.mjs';
import {createPartyPassController} from './party-pass.mjs';
import {createPartyTimeline} from './party-timeline.mjs';
import {createNpcChatEngine} from './npc-chat.mjs';
import {NIGHT_SLOTS, INITIAL_MESSAGES, reactionMessagesForAction, evaluateNightEnding} from './group-chat.mjs';
import {createDirector3DBridge} from './director-bridge.mjs';
import {createDowntownVenues, normalize3dVenueId, VENUE_CAMERA_PRESETS, VENUE_STAGE_SLOTS} from './venues-3d.mjs';

const qs = new URLSearchParams(location.search);
if (qs.get('clean') === '1') document.body.classList.add('clean');
const manualMode = qs.get('manual') === '1';
const audio = createAudioEngine();
const partyTimeline = createPartyTimeline();

// Dynamic import of shared Consequence Director core (works under /3d/, legacy server, and static Netlify preview)
const {createInitialState, evaluateConsequence} = await import('./director-core.mjs')
  .catch(() => import('./shared/director-core.mjs'))
  .catch(() => import('../server/director-core.mjs'));

// --- Renderer setup (ACES Filmic + sRGB + Shadows) ---
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true, // Needed for instant Spatial Pin screenshot capture
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.90;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const isSoftwareGl = (() => {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const name = `${gl.getParameter(gl.RENDERER) || ''} ${dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '' : ''}`;
    return /swiftshader|llvmpipe|software/i.test(name);
  } catch {
    return false;
  }
})();
if (isSoftwareGl) {
  renderer.setPixelRatio(1);
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 160);

// --- Load Cast Seed + Friday Night Scenes + Hydrate State (before queueing 3D prop/texture downloads) ---
const STATE_KEY = 'knight_house_state_v1';
let apiAvailable = false;
let castSeed = null;
let fridayScenes = [];
let gameState = null;
let directorBridge = null;

async function initBackend() {
  try {
    const sRes = await fetch('./friday_night_scenes.json')
      .then((r) => (r.ok ? r : fetch('./data/friday_night_scenes.json')))
      .then((r) => (r.ok ? r : fetch('/data/friday_night_scenes.json')));
    if (sRes?.ok) {
      const sp = await sRes.json();
      fridayScenes = sp.scenes || [];
    }
  } catch {}
  try {
    const r = await fetch('/api/state', {cache: 'no-store'});
    if (r.ok) {
      const data = await r.json();
      if (data?.state?.relationships) {
        apiAvailable = true;
        gameState = data.state;
        const cRes = await fetch('/data/cast_seed.json').catch(() => fetch('./cast_seed.json'));
        castSeed = await cRes.json();
        return data.pins || [];
      }
    }
  } catch {
    // Static Netlify / standalone or Consequence Director server mode
  }
  const cRes = await fetch('./cast_seed.json')
    .catch(() => fetch('./data/cast_seed.json'))
    .catch(() => fetch('/data/cast_seed.json'));
  castSeed = await cRes.json();
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
    gameState = saved?.relationships ? saved : createInitialState(castSeed);
  } catch {
    gameState = createInitialState(castSeed);
  }
  return [];
}

const initialPins = await initBackend();
if (!Array.isArray(gameState.completedScenes)) gameState.completedScenes = [];

const world = buildKnightHouseScene(scene, renderer);
const venues3d = createDowntownVenues(scene);
let activeVenue3d = 'knight_house';
let activeHotspot = null;
let twoShotActive = false;
const hotspotPromptEl = document.getElementById('hotspotPrompt');
for (const pin of initialPins) world.addPinMarker(pin);
world.syncClutter(gameState.clutter || []);

// --- Procedural Ground Contact Shadows (grounds all 11 Cast + Grizzly cleanly on grass/patio/wood/epoxy) ---
const contactShadowMat = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  rad.addColorStop(0, 'rgba(6, 9, 16, 0.58)');
  rad.addColorStop(0.55, 'rgba(6, 9, 16, 0.28)');
  rad.addColorStop(1, 'rgba(6, 9, 16, 0.0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, opacity: 0.9});
})();

function makeContactShadow(radius = 0.44) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), contactShadowMat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.014;
  m.renderOrder = 2;
  return m;
}

// --- Grizzly (3D Meshy-7 Quadruped Golden Retriever / Lab Mix) ---
const grizzly = {
  group: new THREE.Group(),
  mixer: null,
  actions: {},
  activeAction: null,
  loaded: false,
  modelStats: null,
  waypoints: [
    new THREE.Vector3(-4.2, 0.19, -2.0), // Family room rug
    new THREE.Vector3(1.8, 0.19, -2.1),  // Granite kitchen island
    new THREE.Vector3(-0.8, 0.18, -8.2), // Screened lanai
    new THREE.Vector3(-4.8, 0.10, -12.0),// Backyard patio west
    new THREE.Vector3(2.8, 0.10, -14.2), // Backyard patio east
    new THREE.Vector3(-1.2, 0.10, -13.2),// Backyard center
  ],
  wpIndex: 3,
  speed: 1.15,
  pauseTimer: 0,
  zoomieTimer: 0,
};
grizzly.group.name = 'Grizzly (House Dog)';
grizzly.group.position.set(-1.6, 0.10, -14.8);
grizzly.group.rotation.y = Math.PI - 0.25;
grizzly.group.add(makeContactShadow(0.48));
scene.add(grizzly.group);

// Fallback visible collar beacon while GLB loads
const fallbackDog = new THREE.Mesh(
  new THREE.BoxGeometry(0.45, 0.52, 0.88),
  new THREE.MeshStandardMaterial({color: 0xd9a14a, roughness: 0.8}),
);
fallbackDog.position.y = 0.26;
fallbackDog.castShadow = true;
grizzly.group.add(fallbackDog);

async function parseGlbSafe(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  // iOS Safari r128 GLTFLoader createImageBitmap workaround
  const prevBitmap = window.createImageBitmap;
  window.createImageBitmap = undefined;
  try {
    return await new Promise((ok, no) => new THREE.GLTFLoader().parse(buf, url, ok, no));
  } finally {
    window.createImageBitmap = prevBitmap;
  }
}

async function loadGrizzly() {
  try {
    const gltf = await parseGlbSafe('./models/grizzly.glb');
    const model = gltf.scene;
    let tris = 0;
    let bones = 0;
    model.traverse(o => {
      if (o.isBone) bones++;
      if (o.isMesh) {
        o.name = 'Grizzly (House Dog)';
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        const g = o.geometry;
        if (g?.index) tris += g.index.count / 3;
        else if (g?.attributes?.position) tris += g.attributes.position.count / 3;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const hasVT = Boolean(g?.attributes?.tangent);
        for (const m of mats) {
          if (!m) continue;
          if (m.map) m.map.encoding = THREE.sRGBEncoding;
          if (m.normalMap && m.normalScale) {
            const s = Math.abs(m.normalScale.x || 1);
            m.normalScale.set(s, hasVT ? s : -s);
          }
          m.envMapIntensity = 0.72;
          m.needsUpdate = true;
        }
      }
    });

    // Normalize Grizzly to realistic Golden/Lab shoulder height (~0.78m total height)
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 0.78 / Math.max(size.y, 0.01);
    model.scale.setScalar(scale);
    const box2 = new THREE.Box3().setFromObject(model);
    model.position.set(
      -(box2.min.x + box2.max.x) / 2,
      -box2.min.y,
      -(box2.min.z + box2.max.z) / 2,
    );

    grizzly.group.remove(fallbackDog);
    grizzly.group.add(model);
    grizzly.loaded = true;
    grizzly.model = model;
    grizzly.baseY = model.position.y;
    grizzly.bones = {};
    grizzly.restRot = {};
    model.traverse(o => {
      if (o.isBone && /^joint_(09|10|11|12|30|31|32|33)$/.test(o.name)) {
        grizzly.bones[o.name] = o;
        grizzly.restRot[o.name] = o.rotation.clone();
      }
    });
    grizzly.modelStats = {tris: Math.round(tris), bones};
    world.pickables.push(model);

    if (gltf.animations?.length) {
      grizzly.mixer = new THREE.AnimationMixer(model);
      for (const c of gltf.animations) {
        const key = /run/i.test(c.name) ? 'Run' : 'Walk';
        if (!grizzly.actions[key]) grizzly.actions[key] = grizzly.mixer.clipAction(c);
      }
      if (grizzly.actions.Walk) {
        grizzly.activeAction = grizzly.actions.Walk;
        grizzly.activeAction.play();
      }
    }
  } catch (err) {
    console.warn('Grizzly GLB fallback active:', err.message);
  }
}

loadGrizzly();

// --- Photorealistic Skin SSS + Live Multi-Character 3D Cast ---
const skinSystem = createSkinSystem(renderer);

const CAST_SPECS = [
  {
    id: 'crew_girl2', label: 'Girl #2 (Cream Halter)', sub: 'Wave 2 80K · Kitchen / Living Arch', height: 1.65,
    pos: [2.05, 0.20, -2.55], rotY: -Math.PI * 0.42, phase: 0.52,
    waypoints: [[2.05, 0.20, -2.55], [2.45, 0.20, -3.75], [1.85, 0.20, -2.15]],
  },
  {
    id: 'crew_guy2', label: 'Guy #2 (Athletic)', sub: 'UCF Party Edition 80K · Patio East', height: 1.81,
    pos: [1.5, 0.10, -11.8], rotY: Math.PI + 0.08, phase: 0.62,
    waypoints: [[1.5, 0.10, -11.8], [3.8, 0.10, -12.6], [2.2, 0.10, -14.2]],
  },
  {
    id: 'julia', label: 'Julia', sub: 'Main Crew · Screened Lanai', height: 1.68,
    pos: [-2.4, 0.10, -11.8], rotY: Math.PI - 0.05, phase: 0.12,
    waypoints: [[-2.4, 0.10, -11.8], [1.6, 0.10, -11.8], [3.2, 0.10, -13.4], [-2.0, 0.10, -12.6]],
  },
  {
    id: 'crew_guy4', label: 'Guy #4 (Off-White Shirt)', sub: 'Wave 2 80K · Huge 2F Balcony', height: 1.78,
    pos: [-1.4, 3.40, -8.55], rotY: Math.PI, phase: 0.29,
    waypoints: [[-1.4, 3.40, -8.55], [1.6, 3.40, -8.65], [-3.8, 3.40, -8.55]],
  },
  {
    id: 'sister_a', label: 'Sister A (#5 Left)', sub: 'UCF Party Edition 80K · Backyard', height: 1.62,
    pos: [-1.1, 0.10, -11.7], rotY: Math.PI, phase: 0.44,
    waypoints: [[-1.1, 0.10, -11.7], [-3.4, 0.10, -12.2], [-1.5, 0.10, -13.0]],
  },
  {
    id: 'sister_b', label: 'Sister B (#5 Right)', sub: 'UCF Party Edition 80K · Backyard', height: 1.66,
    pos: [0.2, 0.10, -11.7], rotY: Math.PI, phase: 0.78,
    waypoints: [[0.2, 0.10, -11.7], [3.0, 0.10, -12.0], [2.4, 0.10, -13.6]],
  },
  {
    id: 'crew_guy1', label: 'Guy #1 (Curly Hair)', sub: 'UCF Party Edition 80K · Lanai', height: 1.80,
    pos: [-3.8, 0.10, -11.6], rotY: Math.PI - 0.12, phase: 0.35,
    waypoints: [[-3.8, 0.10, -11.6], [-5.2, 0.10, -12.2], [-2.2, 0.10, -11.8]],
  },
  {
    id: 'crew_girl1', label: 'Girl #1 (Dark Hair)', sub: 'UCF Party Edition 80K · Firepit', height: 1.66,
    pos: [2.8, 0.10, -11.6], rotY: Math.PI + 0.16, phase: 0.22,
    waypoints: [[2.8, 0.10, -11.6], [3.6, 0.10, -13.8], [0.8, 0.10, -14.4]],
  },
  {
    id: 'crew_guy3', label: 'Guy #3 (Navy Henley)', sub: 'Wave 2 80K · Garage Beer Pong North', height: 1.80,
    pos: [8.6, 0.20, 0.55], rotY: 0, phase: 0.18,
    waypoints: [[8.6, 0.20, 0.55], [7.7, 0.20, 0.95], [8.6, 0.20, 0.55]],
  },
  {
    id: 'crew_guy6', label: 'Guy #6 (Slate Tee)', sub: 'Wave 2 80K · Garage Beer Pong South', height: 1.82,
    pos: [8.6, 0.20, 4.25], rotY: Math.PI, phase: 0.65,
    waypoints: [[8.6, 0.20, 4.25], [9.4, 0.20, 3.85], [8.6, 0.20, 4.25]],
  },
  {
    id: 'crew_guy5', label: 'Guy #5 (Beard & Glasses)', sub: 'Wave 2 80K · Living Room DJ Booth', height: 1.83,
    pos: [0.35, 0.20, -3.55], rotY: Math.PI, phase: 0.40,
    waypoints: [[0.35, 0.20, -3.55], [-0.45, 0.20, -3.45], [0.95, 0.20, -3.55]],
  },
  {
    id: 'crew_girl3', label: 'Girl #3 (Blonde Curvy)', sub: 'Wave 3 Tripo H3.5 8K · Backyard Firepit', height: 1.69, rotYOffset: -Math.PI / 2, walkSpeed: 0.94, hasIdle: true,
    pos: [-3.6, 0.10, -13.4], rotY: Math.PI * 0.2, phase: 0.15,
    waypoints: [[-3.6, 0.10, -13.4], [-2.0, 0.10, -12.6], [-4.8, 0.10, -13.8]],
  },
  {
    id: 'crew_girl4', label: 'Girl #4 (Latina Curls)', sub: 'Wave 3 Tripo H3.5 8K · Kitchen Island', height: 1.63, rotYOffset: -Math.PI / 2, walkSpeed: 0.90, hasIdle: true,
    pos: [3.6, 0.20, -1.7], rotY: -Math.PI * 0.65, phase: 0.42,
    waypoints: [[3.6, 0.20, -1.7], [2.4, 0.20, -3.4], [4.5, 0.20, -2.5]],
  },
  {
    id: 'crew_girl5', label: 'Girl #5 (Auburn Athlete)', sub: 'Wave 3 Tripo H3.5 8K · 2F Balcony East', height: 1.75, rotYOffset: -Math.PI / 2, walkSpeed: 1.05, hasIdle: true,
    pos: [2.1, 3.40, -8.55], rotY: Math.PI, phase: 0.58,
    waypoints: [[2.1, 3.40, -8.55], [4.3, 3.40, -8.45], [0.2, 3.40, -8.65]],
  },
  {
    id: 'crew_girl6', label: 'Girl #6 (Braids Hourglass)', sub: 'Wave 3 Tripo H3.5 8K · Living Room DJ Floor', height: 1.67, rotYOffset: -Math.PI / 2, walkSpeed: 0.92, hasIdle: true,
    pos: [-1.5, 0.20, -3.7], rotY: 0.35, phase: 0.25,
    waypoints: [[-1.5, 0.20, -3.7], [-0.4, 0.20, -3.2], [-2.1, 0.20, -2.1]],
  },
  {
    id: 'crew_guy7', label: 'Guy #7 (Surfer Athlete)', sub: 'Wave 3 Tripo H3.5 8K · Living Foyer Entry', height: 1.91, rotYOffset: -Math.PI / 2, walkSpeed: 1.08, hasIdle: true,
    pos: [-0.8, 0.20, 2.7], rotY: Math.PI, phase: 0.71,
    waypoints: [[-0.8, 0.20, 2.7], [0.8, 0.20, 2.2], [-2.4, 0.20, 3.5]],
  },
  {
    id: 'crew_girl7', label: 'Girl #7 (Wolf Cut Curvy)', sub: 'Wave 4 Tripo H3.5 8K · Living Room DJ Floor', height: 1.66, rotYOffset: -Math.PI / 2, walkSpeed: 0.93, hasIdle: true,
    pos: [1.55, 0.20, -4.15], rotY: -0.35, phase: 0.31,
    waypoints: [[1.55, 0.20, -4.15], [0.85, 0.20, -2.55], [2.15, 0.20, -3.25]],
  },
  {
    id: 'crew_guy8', label: 'Guy #8 (UCF Varsity)', sub: 'Wave 4 Tripo H3.5 8K · 3-Car Garage Pong', height: 1.86, rotYOffset: -Math.PI / 2, walkSpeed: 1.04, hasIdle: true,
    pos: [7.25, 0.20, 2.55], rotY: Math.PI / 2, phase: 0.54,
    waypoints: [[7.25, 0.20, 2.55], [7.65, 0.20, 1.45], [7.15, 0.20, 3.55]],
  },
  {
    id: 'crew_girl8', label: 'Girl #8 (Wine Dress Curvy)', sub: 'Wave 5 Tripo H3.5 8K · Screened Lanai', height: 1.72, rotYOffset: -Math.PI / 2, walkSpeed: 0.92, hasIdle: true,
    pos: [-1.85, 0.10, -14.1], rotY: 0.28, phase: 0.19,
    waypoints: [[-1.85, 0.10, -14.1], [-0.45, 0.10, -13.4], [-2.95, 0.10, -14.6]],
  },
  {
    id: 'crew_girl9', label: 'Girl #9 (Vintage Denim)', sub: 'Wave 5 Tripo H3.5 8K · Kitchen & Nook', height: 1.61, rotYOffset: -Math.PI / 2, walkSpeed: 0.91, hasIdle: true,
    pos: [3.2, 0.20, -4.1], rotY: -0.75, phase: 0.47,
    waypoints: [[3.2, 0.20, -4.1], [2.2, 0.20, -3.1], [4.1, 0.20, -3.4]],
  },
  {
    id: 'crew_girl10', label: 'Girl #10 (Cobalt & Linen)', sub: 'Wave 5 Tripo H3.5 8K · Huge 2F Balcony', height: 1.69, rotYOffset: -Math.PI / 2, walkSpeed: 0.95, hasIdle: true,
    pos: [-3.4, 3.40, -8.55], rotY: Math.PI, phase: 0.63,
    waypoints: [[-3.4, 3.40, -8.55], [-0.5, 3.40, -8.65], [-4.6, 3.40, -8.55]],
  },
  {
    id: 'crew_guy9', label: 'Guy #9 (Miami Linen)', sub: 'Wave 5 Tripo H3.5 8K · Backyard Firepit', height: 1.83, rotYOffset: -Math.PI / 2, walkSpeed: 1.02, hasIdle: true,
    pos: [-5.6, 0.10, -13.8], rotY: Math.PI * 0.42, phase: 0.37,
    waypoints: [[-5.6, 0.10, -13.8], [-4.2, 0.10, -12.6], [-6.1, 0.10, -14.8]],
  },
  {
    id: 'hero_sara', label: 'Sara (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · Poolside Hero', height: 1.67, rotYOffset: -Math.PI / 2, walkSpeed: 0.96, hasIdle: true,
    pos: [1.4, 0.12, -13.2], rotY: Math.PI * 0.15, phase: 0.11,
    waypoints: [[1.4, 0.12, -13.2], [3.0, 0.12, -11.4], [0.2, 0.12, -14.2]],
  },
  {
    id: 'hero_kelsey', label: 'Kelsey (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · House Mom Hero', height: 1.68, rotYOffset: -Math.PI / 2, walkSpeed: 0.96, hasIdle: true,
    pos: [-2.4, 0.12, -11.8], rotY: -Math.PI * 0.25, phase: 0.35,
    waypoints: [[-2.4, 0.12, -11.8], [-1.0, 0.12, -10.2], [-3.8, 0.12, -12.6]],
  },
  {
    id: 'hero_taran', label: 'Taran (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · House Dad Hero', height: 1.82, rotYOffset: -Math.PI / 2, walkSpeed: 0.98, hasIdle: true,
    pos: [-3.2, 0.12, -14.4], rotY: Math.PI * 0.4, phase: 0.65,
    waypoints: [[-3.2, 0.12, -14.4], [-1.5, 0.12, -15.4], [-4.6, 0.12, -13.6]],
  },
  {
    id: 'hero_izzy', label: 'Izzy (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · Wildcard Hero', height: 1.62, rotYOffset: -Math.PI / 2, walkSpeed: 1.0, hasIdle: true,
    pos: [4.6, 0.12, -12.8], rotY: -Math.PI * 0.7, phase: 1.05,
    waypoints: [[4.6, 0.12, -12.8], [5.8, 0.12, -14.0], [3.6, 0.12, -11.0]],
  },
  {
    id: 'hero_mikey', label: 'Mikey (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · Downtown Hero', height: 1.80, rotYOffset: -Math.PI / 2, walkSpeed: 0.97, hasIdle: true,
    pos: [4.2, 0.12, -9.8], rotY: Math.PI * 0.85, phase: 1.45,
    waypoints: [[4.2, 0.12, -9.8], [5.4, 0.12, -11.2], [2.6, 0.12, -9.2]],
  },
  {
    id: 'hero_lianna', label: 'Lianna (Wave 6 H3.5 150K)', sub: 'Wave 6 Tripo H3.5 150K 4K · Late Night Hero', height: 1.66, rotYOffset: -Math.PI / 2, walkSpeed: 0.96, hasIdle: true,
    pos: [-0.8, 0.12, -15.6], rotY: Math.PI * 0.05, phase: 1.85,
    waypoints: [[-0.8, 0.12, -15.6], [1.0, 0.12, -16.4], [-2.2, 0.12, -14.8]],
  },
];

const castActors = new Map();
for (const spec of CAST_SPECS) {
  const actor = {
    ...spec,
    walkSpeed: spec.walkSpeed || 0.98,
    group: new THREE.Group(),
    model: null,
    baseY: 0,
    mixer: null,
    actions: {},
    activeAnim: 'Rest',
    loaded: false,
    modelStats: null,
    waypointsVec: spec.waypoints.map(p => new THREE.Vector3(...p)),
    wpIndex: 0,
    strolling: true,
    pauseTimer: 2.0 + spec.phase * 4.0,
  };
  actor.group.name = `${spec.label} (3D Cast)`;
  actor.group.position.set(...spec.pos);
  actor.group.rotation.y = spec.rotY;
  actor.shadow = makeContactShadow(0.44);
  actor.shadow.visible = false;
  actor.group.add(actor.shadow);
  scene.add(actor.group);
  castActors.set(spec.id, actor);
}

function setActorAnim(actor, name, timeSec = null) {
  actor.activeAnim = name;
  if (!actor.mixer) return;
  if (name === 'Rest') {
    for (const a of Object.values(actor.actions)) a.stop();
    actor.group.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.pose(); });
    return;
  }
  const next = actor.actions[name];
  if (!next) return;
  for (const [k, a] of Object.entries(actor.actions)) {
    if (k !== name) a.stop();
  }
  if (timeSec != null) {
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    actor.mixer.setTime(timeSec);
    actor.mixer.update(0);
  } else {
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.2).play();
  }
}

let loadedCastCount = 0;
async function loadActor(actor) {
  try {
    // Prefer lightweight 2K multi-cast world LOD for iPhone Safari VRAM headroom; fallback to 4K master
    let gltf;
    try {
      gltf = await parseGlbSafe(`./models/world/${actor.id}.glb`);
    } catch {
      gltf = await parseGlbSafe(`./models/${actor.id}.glb`);
    }
    const model = gltf.scene;
    let tris = 0;
    let bones = 0;
    model.traverse(o => {
      if (o.isBone) bones++;
      if (o.isMesh) {
        o.name = `${actor.label} (3D Cast)`;
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        const g = o.geometry;
        if (g?.index) tris += g.index.count / 3;
        else if (g?.attributes?.position) tris += g.attributes.position.count / 3;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const upgraded = mats.map(m => (m ? skinSystem.upgradeToSkinMaterial(m, o) : m));
        o.material = Array.isArray(o.material) ? upgraded : upgraded[0];
      }
    });

    // Cache armature bones for natural arm-relaxation & subtle idle breathing/head-turn
    actor.rigBones = {};
    actor.rigRest = {};
    model.traverse(o => {
      if (!o.isBone) return;
      const n = String(o.name || '').toLowerCase();
      if (!actor.rigBones.leftArm && (/left.?arm|upperarm_l|l_upperarm|upper_arm\.l/.test(n) && !/fore/.test(n))) actor.rigBones.leftArm = o;
      else if (!actor.rigBones.rightArm && (/right.?arm|upperarm_r|r_upperarm|upper_arm\.r/.test(n) && !/fore/.test(n))) actor.rigBones.rightArm = o;
      else if (!actor.rigBones.spine && /spine.?0?2|chest|spine1/.test(n)) actor.rigBones.spine = o;
      else if (!actor.rigBones.neck && /neck/.test(n)) actor.rigBones.neck = o;
      else if (!actor.rigBones.head && /head/.test(n)) actor.rigBones.head = o;
    });
    for (const [k, b] of Object.entries(actor.rigBones)) {
      if (b) actor.rigRest[k] = {x: b.rotation.x, y: b.rotation.y, z: b.rotation.z};
    }

    if (actor.rotYOffset) model.rotation.y = actor.rotYOffset;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = actor.height / Math.max(size.y, 0.01);
    model.scale.setScalar(scale);
    const box2 = new THREE.Box3().setFromObject(model);
    model.position.set(
      -(box2.min.x + box2.max.x) / 2,
      -box2.min.y,
      -(box2.min.z + box2.max.z) / 2,
    );

    actor.group.add(model);
    actor.model = model;
    actor.baseY = model.position.y;
    actor.baseScale = scale;
    actor.loaded = true;
    if (actor.shadow) actor.shadow.visible = true;
    actor.modelStats = {tris: Math.round(tris), bones};
    world.pickables.push(model);

    actor.mixer = new THREE.AnimationMixer(model);
    const animUrls = [['Walk', `./models/${actor.id}-walk.glb`], ['Run', `./models/${actor.id}-run.glb`]];
    if (actor.hasIdle) animUrls.unshift(['Idle', `./models/${actor.id}-idle.glb`]);
    for (const [clipName, url] of animUrls) {
      try {
        const ag = await parseGlbSafe(url);
        if (ag.animations?.[0]) {
          actor.actions[clipName] = actor.mixer.clipAction(ag.animations[0]);
        }
      } catch {
        // Optional clip
      }
    }
    // Always evaluate an initial animated frame immediately so no character ever stands in bind A-pose
    if (actor.actions.Idle) {
      setActorAnim(actor, 'Idle', actor.phase);
    } else if (actor.actions.Walk) {
      const dur = actor.actions.Walk.getClip()?.duration || 1.0;
      setActorAnim(actor, 'Walk', dur * 0.25);
    } else if (actor.rigBones.leftArm && actor.rigBones.rightArm) {
      actor.rigBones.leftArm.rotation.z -= 0.62;
      actor.rigBones.rightArm.rotation.z += 0.62;
    }
    loadedCastCount++;
  } catch (err) {
    console.warn(`Cast 3D skipped for ${actor.id}:`, err.message);
  }
}

// Stagger actor loading cleanly so iPhone Safari & CPU renderers never spike decode memory or block UI clicks
const forceAllCast = new URLSearchParams(location.search).get('allcast') === '1';
(async () => {
  const ordered = [
    ...[...castActors.values()].filter((a) => a.id.startsWith('hero_')),
    ...[...castActors.values()].filter((a) => !a.id.startsWith('hero_')),
  ];
  let count = 0;
  for (const actor of ordered) {
    if (isSoftwareGl && !forceAllCast && count >= 6) break;
    await new Promise((r) => setTimeout(r, isSoftwareGl ? 120 : 30));
    await loadActor(actor);
    count++;
  }
})();

function setGrizzlyAnim(name) {
  const next = grizzly.actions[name];
  if (!next || next === grizzly.activeAction) return;
  next.reset().fadeIn(0.22).play();
  if (grizzly.activeAction) grizzly.activeAction.fadeOut(0.22);
  grizzly.activeAction = next;
}

// --- Player & Camera Controller (1st-Person Walk + Floorplan Cutaway Drone + Smooth Cinema Glide) ---
const player = {
  pos: new THREE.Vector3(0.0, 2.25, -17.3),
  yaw: Math.PI,
  pitch: -0.10,
  droneMode: false,
  moveX: 0,
  moveY: 0,
  keys: {},
};

let cameraGoal = null;
let lastUserCamAt = 0;
let venueBackdropActive = false;
let activeRoomHint = 'pool';

function markUserCameraControl() {
  cameraGoal = null;
  lastUserCamAt = performance.now();
}

function setVenueBackdrop({ active = false, src = '', tint = null } = {}) {
  const wrap = document.getElementById('venueBackdrop');
  const img = document.getElementById('venueBackdropImg');
  const scrim = document.getElementById('venueBackdropScrim');
  venueBackdropActive = Boolean(active && src);
  if (!wrap || !img) return;
  if (venueBackdropActive) {
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    if (scrim && Array.isArray(tint) && tint.length >= 2) {
      scrim.style.background = `radial-gradient(circle at 50% 38%, rgba(8,12,24,0.06) 0%, rgba(5,8,16,0.58) 100%), linear-gradient(180deg, ${tint[0]}26 0%, transparent 28%, transparent 56%, rgba(6,9,18,0.90) 100%)`;
    }
    wrap.classList.add('show');
  } else {
    wrap.classList.remove('show');
  }
}

function setVenueStage(venueId = 'knight_house') {
  const next = normalize3dVenueId(venueId);
  const changed = next !== activeVenue3d;
  activeVenue3d = next;
  venues3d.setActiveVenue(next);
  const isHouse = next === 'knight_house';
  world.root.visible = isHouse;
  if (grizzly?.group) grizzly.group.visible = isHouse;
  if (!isHouse) {
    setVenueBackdrop({ active: false });
    world.setCutaway(0);
    syncCutawayBtn(0);
    player.droneMode = false;
    setLighting('11PM_Rager_Night');
    const preset = VENUE_CAMERA_PRESETS[next];
    if (preset && (changed || manualMode)) {
      cameraGoal = null;
      player.pos.set(...preset.pos);
      const look = new THREE.Vector3(...preset.look);
      const dir = look.sub(player.pos).normalize();
      player.yaw = Math.atan2(-dir.x, -dir.z);
      player.pitch = Math.asin(Math.max(-0.92, Math.min(0.85, dir.y)));
      syncCamera();
    }
    // Stage loaded cast onto the 3D downtown venue slots if not already positioned there
    const cfg = VENUE_STAGE_SLOTS[next];
    if (cfg && changed) {
      const loaded = [...castActors.values()].filter((a) => a.loaded);
      const assignments = loaded.slice(0, cfg.slots.length).map((a, idx) => {
        const pos = cfg.slots[idx];
        const peer = cfg.slots[(idx + 1) % Math.min(loaded.length, cfg.slots.length)] || cfg.lookAt;
        return { actorId: a.id, pos, lookAt: peer };
      });
      stageCastForRoom(assignments);
    }
  } else if (changed) {
    glideToRoom('pool', 0.8);
  }
  if (manualMode) renderer.render(scene, camera);
  return activeVenue3d;
}

function focusChoiceTwoShot(actorIds = [], { duration = 0.82, immediate = false } = {}) {
  const loaded = (actorIds || [])
    .map((id) => castActors.get(id))
    .filter((a) => a && a.loaded && a.group.visible);
  if (!loaded.length) {
    for (const a of castActors.values()) {
      if (a.loaded && a.group.visible) {
        loaded.push(a);
        if (loaded.length >= 2) break;
      }
    }
  }
  if (!loaded.length) return false;
  const a1 = loaded[0];
  const a2 = loaded[1] || null;
  let mid;
  let toPos;
  if (a2) {
    // Position the two actors in a tight conversational face-to-face beat (~1.35m apart)
    const center = a1.group.position.clone().add(a2.group.position).multiplyScalar(0.5);
    const axis = a2.group.position.clone().sub(a1.group.position);
    axis.y = 0;
    if (axis.lengthSq() < 0.04) axis.set(1, 0, 0);
    axis.normalize();
    const halfSpan = 0.68;
    a1.staged = true;
    a2.staged = true;
    a1.group.position.set(center.x - axis.x * halfSpan, a1.group.position.y, center.z - axis.z * halfSpan);
    a2.group.position.set(center.x + axis.x * halfSpan, a2.group.position.y, center.z + axis.z * halfSpan);
    a1.group.rotation.y = Math.atan2(axis.x, axis.z);
    a2.group.rotation.y = Math.atan2(-axis.x, -axis.z);
    if (a1.actions?.Idle && a1.activeAnim !== 'Idle') setActorAnim(a1, 'Idle', a1.phase);
    if (a2.actions?.Idle && a2.activeAnim !== 'Idle') setActorAnim(a2, 'Idle', a2.phase + 0.35);

    const perp = new THREE.Vector3(-axis.z, 0, axis.x).normalize();
    // Pick the camera side closer to the current camera so we don't clip behind walls
    const curSide = player.pos.clone().sub(center);
    if (curSide.dot(perp) < 0) perp.negate();
    const baseY = Math.max(a1.group.position.y, a2.group.position.y);
    mid = new THREE.Vector3(center.x, baseY + 1.44, center.z);
    toPos = new THREE.Vector3(
      center.x + perp.x * 2.15 + axis.x * 0.42,
      baseY + 1.54,
      center.z + perp.z * 2.15 + axis.z * 0.42,
    );
  } else {
    const fwd = new THREE.Vector3(Math.sin(a1.group.rotation.y), 0, Math.cos(a1.group.rotation.y)).normalize();
    const baseY = a1.group.position.y;
    mid = new THREE.Vector3(a1.group.position.x, baseY + 1.46, a1.group.position.z);
    toPos = new THREE.Vector3(
      a1.group.position.x + fwd.x * 1.85,
      baseY + 1.56,
      a1.group.position.z + fwd.z * 1.85,
    );
  }
  const dir = mid.clone().sub(toPos).normalize();
  const toYaw = Math.atan2(-dir.x, -dir.z);
  const toPitch = Math.asin(Math.max(-0.85, Math.min(0.75, dir.y)));
  world.setCutaway(0);
  syncCutawayBtn(0);
  player.droneMode = false;
  twoShotActive = true;
  if (manualMode || immediate || duration <= 0.05) {
    cameraGoal = null;
    player.pos.copy(toPos);
    player.yaw = toYaw;
    player.pitch = toPitch;
    syncCamera();
    if (manualMode) renderer.render(scene, camera);
  } else {
    cameraGoal = {
      fromPos: player.pos.clone(),
      fromYaw: player.yaw,
      fromPitch: player.pitch,
      toPos,
      toYaw,
      toPitch,
      t: 0,
      duration,
    };
  }
  return true;
}

function clearChoiceTwoShot() {
  twoShotActive = false;
}

function getAllActivePickables() {
  return activeVenue3d === 'knight_house' ? world.pickables : venues3d.pickables;
}

function triggerHotspotAction(act) {
  if (!act) return;
  if (embeddedInShell) {
    if (act.kind === 'launch_minigame') {
      directorBridge?.postToShell?.({ type: 'launch_minigame', game: act.game, label: act.label });
    } else if (act.kind === 'heat_check') {
      directorBridge?.postToShell?.({ type: 'heat_check', mode: act.mode || null, label: act.label });
    } else if (act.kind === 'forensic_clue') {
      directorBridge?.markForensicClueCleaned?.(act.clueId);
      directorBridge?.postToShell?.({
        type: 'forensic_clue',
        clueId: act.clueId,
        title: act.title,
        detail: act.detail,
        reactionType: act.reactionType || 'cleaned_up',
        label: act.label,
      });
    } else {
      directorBridge?.postToShell?.({ type: 'world_action', reactionType: act.reactionType, label: act.label });
    }
  } else {
    if (act.kind === 'launch_minigame' && act.game === 'beer_pong') {
      document.getElementById('btnPong')?.click();
    } else if (act.kind === 'forensic_clue') {
      directorBridge?.markForensicClueCleaned?.(act.clueId);
      showToast(`🔍 ${act.title}`, act.detail || 'Clue logged and cleaned up.', 'Morning Forensics', 'CLEARED');
    } else {
      showToast(act.label || 'Hotspot', 'Walkable 3D hotspot triggered.', 'Knight House', '3D');
    }
  }
}

if (hotspotPromptEl) {
  hotspotPromptEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeHotspot?.action) triggerHotspotAction(activeHotspot.action);
  });
}

function updateHotspotProximity() {
  if (!hotspotPromptEl) return;
  if (venueBackdropActive || twoShotActive) {
    activeHotspot = null;
    hotspotPromptEl.hidden = true;
    return;
  }
  const exploreOn = document.body.classList.contains('explore-on');
  const pool = activeVenue3d === 'knight_house' ? (world.getHotspots?.() || []) : (venues3d.getHotspots?.() || []);
  let nearest = null;
  let bestDist = exploreOn ? 3.4 : 2.6;
  for (const hs of pool) {
    const d = Math.hypot(player.pos.x - hs.pos.x, player.pos.z - hs.pos.z);
    if (d < bestDist) {
      bestDist = d;
      nearest = hs;
    }
  }
  activeHotspot = nearest;
  if (!nearest) {
    hotspotPromptEl.hidden = true;
    return;
  }
  const keyBadge = document.createElement('kbd');
  keyBadge.textContent = 'E';
  hotspotPromptEl.replaceChildren(keyBadge, document.createTextNode(nearest.action.label));
  hotspotPromptEl.hidden = false;
}

function stageCastForRoom(assignments = []) {
  const assignedIds = new Set();
  for (const item of assignments) {
    const actor = castActors.get(item.actorId);
    if (!actor) continue;
    assignedIds.add(actor.id);
    actor.staged = true;
    actor.group.position.set(item.pos[0], item.pos[1], item.pos[2]);
    if (item.lookAt) {
      const dx = item.lookAt[0] - item.pos[0];
      const dz = item.lookAt[2] - item.pos[2];
      actor.group.rotation.y = Math.atan2(dx, dz);
    } else if (typeof item.rotY === 'number') {
      actor.group.rotation.y = item.rotY;
    }
    if (actor.actions?.Idle && actor.activeAnim !== 'Idle') {
      setActorAnim(actor, 'Idle', actor.phase);
    } else if (actor.actions?.Walk && actor.activeAnim !== 'Idle') {
      const dur = actor.actions.Walk.getClip()?.duration || 1.0;
      setActorAnim(actor, 'Walk', dur * 0.25);
    }
  }
  for (const actor of castActors.values()) {
    if (!assignedIds.has(actor.id)) actor.staged = false;
  }
  if (manualMode) renderer.render(scene, camera);
}

function syncCutawayBtn(mode) {
  const chip = document.getElementById('chipCutaway');
  if (!chip) return;
  chip.classList.toggle('on', mode > 0);
  chip.textContent = mode === 0 ? 'Roof: Full' : mode === 1 ? '2F Cut' : '1F Cut';
}

function glideToRoom(key, duration = 1.05, { userTriggered = false } = {}) {
  const wp = ROOM_WAYPOINTS[key];
  if (!wp) return false;
  activeRoomHint = key;
  if (userTriggered) lastUserCamAt = 0;
  const cut = typeof wp.cutaway === 'number' ? wp.cutaway : (wp.cutaway ? 2 : 0);
  player.droneMode = cut > 0;
  world.setCutaway(cut);
  syncCutawayBtn(cut);
  const toPos = new THREE.Vector3(...wp.pos);
  const look = new THREE.Vector3(...wp.look);
  const dir = look.sub(toPos).normalize();
  const toYaw = Math.atan2(-dir.x, -dir.z);
  const toPitch = Math.asin(Math.max(-0.92, Math.min(0.85, dir.y)));
  const crossCut = player.pos.distanceTo(toPos) > 7.5 || Math.abs(player.pos.y - toPos.y) > 1.8;
  if (manualMode || duration <= 0.05 || crossCut) {
    cameraGoal = null;
    player.pos.copy(toPos);
    player.yaw = toYaw;
    player.pitch = toPitch;
    syncCamera();
    if (manualMode) renderer.render(scene, camera);
    return true;
  }
  cameraGoal = {
    fromPos: player.pos.clone(),
    fromYaw: player.yaw,
    fromPitch: player.pitch,
    toPos,
    toYaw,
    toPitch,
    t: 0,
    duration,
  };
  return true;
}

function jumpToRoom(key) {
  cameraGoal = null;
  const wp = ROOM_WAYPOINTS[key];
  if (!wp) return;
  activeRoomHint = key;
  player.pos.set(...wp.pos);
  const cut = typeof wp.cutaway === 'number' ? wp.cutaway : (wp.cutaway ? 2 : 0);
  player.droneMode = cut > 0;
  world.setCutaway(cut);
  syncCutawayBtn(cut);
  const look = new THREE.Vector3(...wp.look);
  const dir = look.clone().sub(player.pos).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.92, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
}

function lookAtActor(id = 'julia', mode = 'full') {
  const actor = castActors.get(id) || castActors.get('julia');
  if (!actor) return;
  const jp = actor.group.position;
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  const fwd = new THREE.Vector3(Math.sin(actor.group.rotation.y), 0, Math.cos(actor.group.rotation.y));
  const h = actor.height || 1.7;
  if (mode === 'face') {
    player.pos.copy(jp).addScaledVector(fwd, 0.88);
    player.pos.y = jp.y + h * 0.89;
    const target = new THREE.Vector3(jp.x, jp.y + h * 0.88, jp.z);
    const dir = target.sub(player.pos).normalize();
    player.yaw = Math.atan2(-dir.x, -dir.z);
    player.pitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
  } else {
    player.pos.copy(jp).addScaledVector(fwd, 2.55);
    player.pos.y = jp.y + h * 0.66;
    const target = new THREE.Vector3(jp.x, jp.y + h * 0.56, jp.z);
    const dir = target.sub(player.pos).normalize();
    player.yaw = Math.atan2(-dir.x, -dir.z);
    player.pitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
  }
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
}

function lookAtPoolParty() {
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  player.pos.set(-0.6, 2.25, -18.6);
  const target = new THREE.Vector3(-0.6, 1.55, -11.4);
  const dir = target.sub(player.pos).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
}

function lookAtJulia(mode = 'full') { lookAtActor('julia', mode); }

function lookAtGrizzly() {
  const gp = grizzly.group.position;
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  player.pos.set(gp.x + 1.6, 1.35, gp.z + 2.1);
  const target = new THREE.Vector3(gp.x, gp.y + 0.45, gp.z);
  const dir = target.clone().sub(player.pos).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
}

function syncCamera() {
  camera.position.copy(player.pos);
  const euler = new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}
jumpToRoom('exterior');

// --- 30-Second Spatial Pin Debugger ---
const pinDebugger = new SpatialPinDebugger({
  maxSeconds: 30,
  sampleHz: 10,
  onPinAdded(pin) {
    world.addPinMarker(pin);
    showToast(
      `Saved ${pin.id}`,
      `Dropped at (${pin.coords.x}, ${pin.coords.y}, ${pin.coords.z}) on ${pin.surfaceName}. Captured ${pin.replaySampleCount} replay frames.`,
      pin.lightingPreset,
      '30s SPATIAL PIN',
    );
    if (activeTab === 'pins') renderDrawer();
  },
});

const raycaster = new THREE.Raycaster();
async function handlePinTap(clientX, clientY, customComment = null) {
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -((clientY - rect.top) / rect.height) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(world.pickables, true);
  if (!hits.length) return null;
  const hit = hits[0];
  let surfaceName = hit.object.name || 'Knight House Surface';
  let cur = hit.object;
  while (cur && !cur.name) cur = cur.parent;
  if (cur?.name) surfaceName = cur.name;

  const comment = customComment ?? (window.prompt(`Spatial Pin on "${surfaceName}" — add note:`, 'Check lighting / prop placement') || 'Spatial inspection pin');
  renderer.render(scene, camera);
  const screenshotDataUrl = canvas.toDataURL('image/jpeg', 0.72);
  const pin = await pinDebugger.createPin({
    coords: hit.point,
    camera: {
      pos: [Number(camera.position.x.toFixed(2)), Number(camera.position.y.toFixed(2)), Number(camera.position.z.toFixed(2))],
      yaw: Number(player.yaw.toFixed(3)),
      pitch: Number(player.pitch.toFixed(3)),
    },
    lightingPreset: gameState.lightingPreset,
    surfaceName,
    comment,
    screenshotDataUrl,
    apiAvailable,
  });
  togglePinMode(false);
  return pin;
}

function togglePinMode(force) {
  const next = typeof force === 'boolean' ? force : !pinDebugger.pinMode;
  pinDebugger.setPinMode(next);
  document.getElementById('pinBanner').classList.toggle('show', next);
  document.getElementById('btnPin').classList.toggle('active', next);
}

const embeddedInShell = typeof window !== 'undefined' && window.parent && window.parent !== window;

// --- Touch Look Drag + Hover Raycast + Click Hotspots ---
const hoverTag = document.getElementById('hoverTag');
let lookTouchId = null;
let downClientX = 0;
let downClientY = 0;
let lastLookX = 0;
let lastLookY = 0;
let pointerDownAt = 0;
let lastHoverCheckAt = 0;

function resolvePickAction(hitObj) {
  let cur = hitObj;
  while (cur) {
    if (cur.userData?.khAction) return { action: cur.userData.khAction, name: cur.name || cur.userData.khAction.label };
    cur = cur.parent;
  }
  return null;
}

function setHoverTip(x, y, text) {
  if (!hoverTag) return;
  if (!text || venueBackdropActive) {
    hoverTag.hidden = true;
    canvas.style.cursor = '';
    return;
  }
  canvas.style.cursor = 'pointer';
  hoverTag.textContent = text;
  hoverTag.style.left = `${x}px`;
  hoverTag.style.top = `${y}px`;
  hoverTag.hidden = false;
}

canvas.addEventListener('pointerdown', e => {
  if (pinDebugger.pinMode) {
    handlePinTap(e.clientX, e.clientY);
    return;
  }
  lookTouchId = e.pointerId;
  downClientX = e.clientX;
  downClientY = e.clientY;
  lastLookX = e.clientX;
  lastLookY = e.clientY;
  pointerDownAt = performance.now();
  setHoverTip(0, 0, '');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', e => {
  if (e.pointerId === lookTouchId && !pinDebugger.pinMode) {
    markUserCameraControl();
    const dx = e.clientX - lastLookX;
    const dy = e.clientY - lastLookY;
    lastLookX = e.clientX;
    lastLookY = e.clientY;
    player.yaw -= dx * 0.0046;
    player.pitch = Math.max(-1.2, Math.min(1.0, player.pitch - dy * 0.0042));
    syncCamera();
    return;
  }
  if (!embeddedInShell || lookTouchId !== null || venueBackdropActive || pinDebugger.pinMode) return;
  const now = performance.now();
  if (now - lastHoverCheckAt < 110) return;
  lastHoverCheckAt = now;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  if (grizzly.loaded && grizzly.group.visible && raycaster.intersectObject(grizzly.group, true).length) {
    setHoverTip(e.clientX, e.clientY, '🐾 Grizzly · Pet & Zoomies');
    return;
  }
  for (const actor of castActors.values()) {
    if (!actor.loaded || !actor.group.visible) continue;
    if (raycaster.intersectObject(actor.group, true).length) {
      const meta = directorBridge?.getActorMeta?.(actor.id);
      const moodBit = meta?.mood ? ` (${meta.mood})` : '';
      setHoverTip(e.clientX, e.clientY, `💬 ${meta?.name || actor.directorName || actor.label.split(' (')[0]}${moodBit} · Talk`);
      return;
    }
  }
  const propHits = raycaster.intersectObjects(getAllActivePickables(), true);
  if (propHits.length) {
    const info = resolvePickAction(propHits[0].object);
    if (info?.action) {
      setHoverTip(e.clientX, e.clientY, `✨ ${info.action.label}`);
      return;
    }
  }
  setHoverTip(0, 0, '');
});

canvas.addEventListener('pointerleave', () => setHoverTip(0, 0, ''));

canvas.addEventListener('pointerup', e => {
  if (e.pointerId === lookTouchId) {
    const moved = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
    if (performance.now() - pointerDownAt < 250 && moved < 9 && !venueBackdropActive) {
      const rect = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (grizzly.loaded && grizzly.group.visible && raycaster.intersectObject(grizzly.group, true).length) {
        if (embeddedInShell) {
          grizzly.zoomieTimer = 4.5;
          setGrizzlyAnim('Run');
          directorBridge?.postToShell?.({ type: 'world_action', reactionType: 'pet_fed', targetId: 'grizzly', label: 'Pet Grizzly' });
        } else {
          sendEvent({actionType: 'pet_grizzly', targetId: 'grizzly'});
        }
      } else {
        let hitActor = null;
        for (const actor of castActors.values()) {
          if (!actor.loaded || !actor.group.visible) continue;
          if (raycaster.intersectObject(actor.group, true).length) {
            hitActor = actor;
            break;
          }
        }
        if (hitActor) {
          if (embeddedInShell) {
            const dx = player.pos.x - hitActor.group.position.x;
            const dz = player.pos.z - hitActor.group.position.z;
            hitActor.group.rotation.y = Math.atan2(dx, dz);
            const meta = directorBridge?.getActorMeta?.(hitActor.id);
            directorBridge?.postToShell?.({
              type: 'pick_character',
              dirId: meta?.dirId || hitActor.id,
              actorId: hitActor.id,
              screenX: e.clientX,
              screenY: e.clientY,
            });
          } else {
            interactWithCast(hitActor.id);
          }
        } else {
          const propHits = raycaster.intersectObjects(getAllActivePickables(), true);
          const picked = propHits.length ? resolvePickAction(propHits[0].object) : null;
          if (picked?.action) triggerHotspotAction(picked.action);
        }
      }
    }
    lookTouchId = null;
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'e' || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (activeHotspot?.action) {
    e.preventDefault();
    triggerHotspotAction(activeHotspot.action);
  }
});

// Virtual joystick
const joy = document.getElementById('joy');
const joyKnob = document.getElementById('joyKnob');
let joyId = null;
function updateJoy(cx, cy) {
  const r = joy.getBoundingClientRect();
  const dx = cx - (r.left + r.width / 2);
  const dy = cy - (r.top + r.height / 2);
  const maxR = 34;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, maxR);
  const ang = Math.atan2(dy, dx);
  const kx = Math.cos(ang) * clamped;
  const ky = Math.sin(ang) * clamped;
  joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
  player.moveX = kx / maxR;
  player.moveY = ky / maxR;
}
joy.addEventListener('pointerdown', e => {
  joyId = e.pointerId;
  joy.setPointerCapture(e.pointerId);
  updateJoy(e.clientX, e.clientY);
});
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY); });
joy.addEventListener('pointerup', e => {
  if (e.pointerId !== joyId) return;
  joyId = null;
  player.moveX = 0;
  player.moveY = 0;
  joyKnob.style.transform = 'translate(0, 0)';
});

window.addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  player.keys[e.code] = true;
  if (e.code === 'KeyP') togglePinMode();
});
window.addEventListener('keyup', e => { player.keys[e.code] = false; });

// --- Consequence Director Integration ---
let toastTimer = null;
function showToast(title, body, sub = '', tag = '') {
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastBody').textContent = body;
  document.getElementById('toastSub').textContent = sub;
  const tagEl = document.getElementById('toastTag');
  if (tag) {
    tagEl.textContent = tag;
    tagEl.style.display = 'inline-block';
  } else {
    tagEl.style.display = 'none';
  }
  const el = document.getElementById('toast');
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 7500);
}

const SCENES_DONE_KEY = 'knight_house_completed_scenes_v1';
const CHAT_KEY = 'knight_house_chat_v1';
const PONG_BEST_KEY = 'knight_house_pong_best_v1';

const completedScenesSet = new Set(
  (() => {
    try { return JSON.parse(localStorage.getItem(SCENES_DONE_KEY) || '[]'); } catch { return []; }
  })()
);

let chatMessages = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return INITIAL_MESSAGES.map(m => ({...m}));
})();

let unreadChat = 1;
let pongBest = Number(localStorage.getItem(PONG_BEST_KEY) || '0') || 0;

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

function currentNightSlot() {
  return NIGHT_SLOTS[Math.min(completedScenesSet.size, NIGHT_SLOTS.length - 1)];
}

function updateChatBadge() {
  const badge = document.getElementById('chatBadge');
  if (badge) {
    badge.textContent = unreadChat > 9 ? '9+' : String(unreadChat);
    badge.classList.toggle('show', unreadChat > 0);
  }
  const chatTab = document.querySelector('.tab[data-tab="chat"]');
  if (chatTab) chatTab.textContent = unreadChat > 0 ? `Chat (${unreadChat})` : 'Chat';
}

function pushChatMessages(msgs) {
  if (!Array.isArray(msgs) || !msgs.length) return;
  const nowTime = currentNightSlot().time;
  for (const m of msgs) {
    chatMessages.push({
      sender: m.sender || 'Knight House Chat',
      color: m.color || '#38e8ff',
      time: m.time || nowTime,
      text: m.text || '',
    });
  }
  if (chatMessages.length > 40) chatMessages = chatMessages.slice(-40);
  try { localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages)); } catch {}
  if (!(drawerOpen && activeTab === 'chat')) {
    unreadChat += msgs.length;
    audio.sfxTextPing();
  }
  updateChatBadge();
  if (drawerOpen && activeTab === 'chat') renderDrawer();
}

function updateMetersUI() {
  const m = gameState.meters;
  document.getElementById('mKelsey').textContent = m.kelseyPatience;
  document.getElementById('mHeat').textContent = m.houseHeat;
  document.getElementById('mParty').textContent = m.partyEnergy;
  const done = completedScenesSet.size;
  const total = fridayScenes.length || 7;
  const storyEl = document.getElementById('mStory');
  if (storyEl) storyEl.textContent = `${done}/${total}`;
  const storyTab = document.querySelector('.tab[data-tab="story"]');
  if (storyTab) storyTab.textContent = `Story (${done}/${total})`;
  const slot = currentNightSlot();
  const statusEl = document.getElementById('statusTag');
  if (statusEl) statusEl.textContent = `${slot.time} · ${slot.label}`;
  audio.setVibe(m.partyEnergy, gameState.lightingPreset);
  skinSystem.setPartyMood?.(m.partyEnergy, gameState.lightingPreset === '11PM_Rager_Night');
  updateChatBadge();
}

// --- Friday Night Interactive RPG Scenes & Proximity Prompts ---
const SCENE_ANCHORS = {
  scene_garage_pong: {pos: [8.6, 1.5, 2.4], cam: [6.9, 1.85, 5.1], look: [8.6, 1.25, 2.0], pill: 'Play: 3-Car Garage Beer Pong'},
  scene_dj_booth: {pos: [0.35, 1.5, -4.2], cam: [-1.4, 1.8, -1.2], look: [0.4, 1.3, -4.4], pill: 'Mix: Living Room DJ Booth'},
  scene_kitchen_invite: {pos: [2.4, 1.5, -2.5], cam: [0.2, 1.8, -1.0], look: [2.6, 1.35, -2.6], pill: 'Check Phone: Kitchen Island'},
  scene_lanai_sisters: {pos: [-0.4, 1.5, -11.7], cam: [-0.4, 1.85, -15.4], look: [-0.4, 1.35, -11.7], pill: 'Talk: Backyard Sister Alliance'},
  scene_movie_room: {pos: [-3.6, 4.8, -3.5], cam: [-2.0, 4.9, -1.8], look: [-3.8, 4.4, -4.8], pill: 'Start: 120" Movie Projector'},
  scene_2f_balcony: {pos: [-1.4, 4.8, -8.5], cam: [-4.5, 4.95, -8.8], look: [-1.2, 4.5, -8.5], pill: 'Talk: 2F Balcony Midnight Call'},
  scene_grizzly: {pos: [-1.6, 1.0, -14.8], cam: [-1.6, 1.55, -17.2], look: [-1.6, 0.7, -14.8], pill: 'Interact: Grizzly (House Dog)'},
};

const interactPill = document.getElementById('interactPill');
const sceneCard = document.getElementById('sceneCard');
let nearbySceneId = null;
let activeSceneId = null;

function closeSceneCard() {
  activeSceneId = null;
  sceneCard?.classList.remove('open');
}
document.getElementById('sceneClose')?.addEventListener('click', closeSceneCard);

// --- Playable 3-Car Garage Touch Beer Pong Mini-Game ---
const pongModal = document.getElementById('pongModal');
const pongGame = createBeerPongGame({
  canvas: document.getElementById('pongCanvas'),
  statusEl: document.getElementById('pongStatus'),
  scoreEl: document.getElementById('pongScore'),
  audio,
  async onComplete({cupsSunk, won, cleared}) {
    pongBest = Math.max(pongBest, cupsSunk);
    try { localStorage.setItem(PONG_BEST_KEY, String(pongBest)); } catch {}
    completedScenesSet.add('scene_garage_pong');
    try { localStorage.setItem(SCENES_DONE_KEY, JSON.stringify([...completedScenesSet])); } catch {}
    closePong();
    partyTimeline.addEntry({
      time: currentNightSlot().time,
      tag: 'GARAGE PONG',
      title: cleared ? 'Ran the 6-Cup Garage Table!' : `Garage Beer Pong (${cupsSunk}/6)`,
      detail: `Best run ${pongBest}/6 at 14431 Stamford Cir.`,
      color: '#38e8ff',
    });
    if (directorBridge?.isActive()) {
      await directorBridge.reportBeerPong({won, cupsLeft: Math.max(0, 6 - cupsSunk), streak: cupsSunk >= 4 ? 3 : 1});
    } else if (cupsSunk >= 2) {
      await sendEvent({actionType: 'beer_pong_challenge', targetId: 'trevor'});
    }
    showToast(
      cleared ? 'TABLE CLEARED! (6/6)' : won ? `GARAGE WIN (${cupsSunk}/6)!` : `BEER PONG WRAP (${cupsSunk}/6)`,
      cleared
        ? 'You ran the entire 3-Car Garage table—Trevor & Jason are demanding a rematch!'
        : won
          ? `Clutch shooting at 14431! Best run saved: ${pongBest}/6 cups.`
          : `Solid warm-up round (${cupsSunk}/6). Tap Pong anytime to shoot again!`,
      `3-Car Garage · Best ${pongBest}/6`,
      cleared ? 'GARAGE CHAMP' : won ? 'HOT HAND' : 'BEER PONG',
    );
    updateMetersUI();
    if (partyPass.isActive()) {
      partyPass.recordScore(cupsSunk * 80 + (won ? 60 : 0), `${cupsSunk}/6 cups`);
      return;
    }
    if (fridayScenes.length && completedScenesSet.size >= fridayScenes.length) {
      setTimeout(() => openEnding(), 1200);
    }
  },
});

function openPong() {
  closeDrawer();
  closeSceneCard();
  const a = SCENE_ANCHORS.scene_garage_pong;
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  player.pos.set(a.cam[0], a.cam[1], a.cam[2]);
  const dir = new THREE.Vector3(a.look[0] - a.cam[0], a.look[1] - a.cam[1], a.look[2] - a.cam[2]).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.9, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
  pongModal?.classList.add('open');
  pongGame.start();
}

function closePong() {
  pongGame.stop();
  pongModal?.classList.remove('open');
}
document.getElementById('pongClose')?.addEventListener('click', closePong);

// --- Playable Living Room Neon DJ Deck Mini-Game ---
const DJ_BEST_KEY = 'knight_house_dj_best_v1';
let djBestCombo = Number(localStorage.getItem(DJ_BEST_KEY) || '0') || 0;
const djModal = document.getElementById('djModal');
const djMixer = createDjMixer({
  canvas: document.getElementById('djCanvas'),
  hypeEl: document.getElementById('djHype'),
  statusEl: document.getElementById('djStatus'),
  bassSlider: document.getElementById('djBass'),
  trackBtns: document.querySelectorAll('.dj-track-btn'),
  fxBtns: document.querySelectorAll('.dj-pad'),
  audio,
  onPulse({combo}) {
    world.pulseDjLights?.(combo);
  },
  async onSetComplete({hype, bestCombo, trackName, kelseyTriggered}) {
    djBestCombo = Math.max(djBestCombo, bestCombo);
    try { localStorage.setItem(DJ_BEST_KEY, String(djBestCombo)); } catch {}
    completedScenesSet.add('scene_dj_booth');
    try { localStorage.setItem(SCENES_DONE_KEY, JSON.stringify([...completedScenesSet])); } catch {}
    closeDj();
    partyTimeline.addEntry({
      time: currentNightSlot().time,
      tag: kelseyTriggered ? 'HOA ALERT' : 'NEON DJ',
      title: `${trackName} Live DJ Set (${hype}% Hype)`,
      detail: `Best beat-drop combo ${bestCombo}x on the Living Room booth.`,
      color: kelseyTriggered ? '#ff3d7f' : '#a98bff',
    });
    if (directorBridge?.isActive()) {
      await directorBridge.reportDjSet({avgEnergy: hype, trainwrecks: kelseyTriggered ? 2 : 0});
    } else if (kelseyTriggered) {
      await sendEvent({actionType: 'crank_bass', targetId: 'kelsey'});
    } else {
      gameState.meters.partyEnergy = Math.min(100, (gameState.meters.partyEnergy || 42) + Math.round(hype * 0.25));
      try { localStorage.setItem(STATE_KEY, JSON.stringify(gameState)); } catch {}
      pushChatMessages([
        {sender: 'Roddy (Bed 4)', color: '#a98bff', text: `BRO ${trackName} had the whole living room jumping! ${bestCombo}x drop combo 🔥🎧`},
      ]);
    }
    showToast(
      kelseyTriggered ? 'BASS TOO LOUD — KELSEY ALERT!' : `DJ SET LOCKED (${hype}% HYPE!)`,
      kelseyTriggered
        ? `You peaked ${trackName} with the sub shaking the 2F Master floor!`
        : `${trackName} lit up the Living Room (Best Combo ${djBestCombo}x).`,
      `Living Room DJ Booth · Best ${djBestCombo}x`,
      kelseyTriggered ? 'HOA WARNING' : 'DJ LEGEND',
    );
    updateMetersUI();
    if (partyPass.isActive()) {
      partyPass.recordScore(hype * 3 + bestCombo * 45, `${hype}% · ${bestCombo}x`);
    }
  },
});

function openDj() {
  closeDrawer();
  closeSceneCard();
  closePong();
  const a = SCENE_ANCHORS.scene_dj_booth;
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  setLighting('11PM_Rager_Night');
  player.pos.set(a.cam[0], a.cam[1], a.cam[2]);
  const dir = new THREE.Vector3(a.look[0] - a.cam[0], a.look[1] - a.cam[1], a.look[2] - a.cam[2]).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.9, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);
  djModal?.classList.add('open');
  djMixer.start();
}

function closeDj() {
  djMixer.stop();
  djModal?.classList.remove('open');
}
document.getElementById('djClose')?.addEventListener('click', closeDj);

// --- Living Gossip Engine + Speech Bubbles + Tap-to-Talk ---
const gossipEngine = createGossipEngine(() => gameState);
const speechLayer = document.getElementById('speechLayer');
const bubbleEls = new Map();

const CAST_QUIPS = {
  crew_guy3: () => gameState.meters.partyEnergy > 65 ? 'Run it back—garage table is MINE!' : 'Who wants smoke on 3-Car Garage Pong?',
  crew_guy6: () => 'Watch the bounce shot—counts for TWO cups!',
  crew_guy5: () => gameState.lightingPreset === '11PM_Rager_Night' ? 'SUBS AT MAX—HANDS UP!! 🎧' : 'Tap the DJ Deck when you want the bass dropped!',
  crew_girl2: () => gameState.crossGroupPresent ? 'Both UCF crews finally in one house!' : 'Check the kitchen island—Melanie just texted!',
  crew_guy4: () => 'SR-528 to Cocoa Beach sunrise after midnight?',
  sister_a: () => gameState.meters.houseHeat > 50 ? 'Whoa—Kelsey is gonna pull the breaker!' : 'Sister alliance always got your back 💛',
  sister_b: () => 'Love the Edison string lights out on the lanai!',
  crew_guy1: () => 'Keep cars off Kelsey\'s St. Augustine grass!',
  crew_guy2: () => 'Backyard firepit vibes are undefeated tonight.',
  crew_girl1: () => 'Is Grizzly stealing snacks from the kitchen again?',
  crew_girl3: () => 'Obsessed with these backyard Edison lights & firepit!',
  crew_girl4: () => 'Kitchen island drinks ready—who\'s up next?',
  crew_girl5: () => '2F Balcony view over University Estates is unreal.',
  crew_girl6: () => 'Living Room bass is shaking the floor—drop that next track!',
  crew_guy7: () => 'Memory Mall to Cocoa Beach whenever y\'all say go!',
  crew_girl7: () => 'This new Pioneer DJ booth is insane—play something loud! 🎧',
  crew_guy8: () => 'Charge On! Nobody is beating me on the black-and-gold pong table!',
  crew_girl8: () => 'This backyard firepit glow + Edison lights is total Miami vibes!',
  crew_girl9: () => 'Kitchen island snacks are elite—don\'t let Grizzly steal them!',
  crew_girl10: () => 'Best breeze in East Orlando right here on the 2F Balcony!',
  crew_guy9: () => 'Who\'s riding in the E46 M3 when we hit SR-528 later?',
  julia: () => 'Best Friday night at 14431 Stamford Cir all semester!',
};

// --- Interactive 1-on-1 Live NPC Conversation Controller ---
const npcChatModal = document.getElementById('npcChatModal');
const npcChatName = document.getElementById('npcChatName');
const npcChatRole = document.getElementById('npcChatRole');
const npcChatLog = document.getElementById('npcChatLog');
const npcChatPrompts = document.getElementById('npcChatPrompts');
const npcChatInput = document.getElementById('npcChatInput');
const npcVoiceBtn = document.getElementById('npcVoiceBtn');
let activeNpcActorId = null;

const npcChat = createNpcChatEngine({
  getState: () => gameState,
  getCastSeed: () => castSeed,
  getGossipEngine: () => gossipEngine,
  getRoomHint: () => currentRoomHint(),
  getTimeSlot: () => currentNightSlot(),
  onConversationEffect({actor, profile, reply, effect}) {
    if (gameState?.meters) {
      gameState.meters.partyEnergy = Math.max(0, Math.min(100, (gameState.meters.partyEnergy || 40) + (effect.partyDelta || 0)));
      gameState.meters.houseHeat = Math.max(0, Math.min(100, (gameState.meters.houseHeat || 15) + (effect.heatDelta || 0)));
    }
    if (gameState?.relationships?.[profile.id]) {
      gameState.relationships[profile.id].affinity = Math.max(0, Math.min(100, (gameState.relationships[profile.id].affinity || 60) + (effect.affinityDelta || 0)));
    }
    updateMetersUI();
    partyTimeline.addEntry({
      time: currentNightSlot().time,
      tag: effect.tag || 'CHAT 💬',
      title: `Talked 1-on-1 with ${actor.label}`,
      detail: `"${reply.slice(0, 96)}${reply.length > 96 ? '…' : ''}"`,
      color: '#38e8ff',
    });
  },
});

function renderNpcChat(actor) {
  if (!npcChatLog) return;
  const hist = npcChat.getHistory(actor.id);
  const opener = gossipEngine.getRumorForActor(actor.id) || (CAST_QUIPS[actor.id] || (() => 'Having a blast at 14431 tonight!'))();
  const rows = hist.length ? hist : [{sender: actor.label, text: opener, isPlayer: false, time: currentNightSlot().time}];
  npcChatLog.innerHTML = rows.map(m => `
    <div class="npc-msg ${m.isPlayer ? 'me' : 'them'}">
      <small>${m.sender} · ${m.time}${m.source === 'ollama-70b' ? ' · M5 Max 70B' : ''}</small>
      ${m.text}
    </div>
  `).join('');
  npcChatLog.scrollTop = npcChatLog.scrollHeight;
}

function openNpcChat(actorId) {
  const actor = castActors.get(actorId);
  if (!actor || !npcChatModal) return null;
  closeDrawer();
  closeSceneCard();
  closeSnap();
  activeNpcActorId = actorId;
  // Turn character toward Dustin & pause in Idle
  const dx = player.pos.x - actor.group.position.x;
  const dz = player.pos.z - actor.group.position.z;
  actor.group.rotation.y = Math.atan2(dx, dz);
  actor.pauseTimer = 10.0;
  if (actor.actions.Idle) setActorAnim(actor, 'Idle');
  if (manualMode) renderer.render(scene, camera);

  const castId = gossipEngine.getCastIdForActor?.(actorId) || actorId;
  const prof = npcChat.resolveProfile(actor, castId);
  if (npcChatName) npcChatName.textContent = actor.label;
  if (npcChatRole) npcChatRole.textContent = `${actor.sub} · Affinity ${prof.affinity}`;
  if (npcChatPrompts) {
    npcChatPrompts.innerHTML = npcChat.TOPIC_PROMPTS.map(p => `<button class="npc-prompt-btn" data-prompt="${p.id}">${p.label}</button>`).join('');
    for (const btn of npcChatPrompts.querySelectorAll('[data-prompt]')) {
      btn.onclick = () => {
        const tp = npcChat.TOPIC_PROMPTS.find(x => x.id === btn.dataset.prompt);
        if (tp) sendNpcChat(tp.text);
      };
    }
  }
  renderNpcChat(actor);
  npcChatModal.classList.add('open');
  return {actorId, label: actor.label, affinity: prof.affinity};
}

function closeNpcChat() {
  activeNpcActorId = null;
  npcChatModal?.classList.remove('open');
}

async function sendNpcChat(text) {
  if (!activeNpcActorId) return null;
  const actor = castActors.get(activeNpcActorId);
  if (!actor) return null;
  const castId = gossipEngine.getCastIdForActor?.(activeNpcActorId) || activeNpcActorId;
  const res = await npcChat.sendMessage(actor, castId, text);
  if (res) {
    renderNpcChat(actor);
    if (npcChatRole) npcChatRole.textContent = `${actor.sub} · Affinity ${res.profile.affinity}`;
  }
  return res;
}

document.getElementById('npcChatClose')?.addEventListener('click', closeNpcChat);
npcVoiceBtn?.addEventListener('click', () => {
  const next = !npcChat.isVoiceEnabled();
  npcChat.setVoiceEnabled(next);
  npcVoiceBtn.textContent = next ? 'Voice: On 🔊' : 'Voice: Off';
});
document.getElementById('npcChatSend')?.addEventListener('click', () => {
  const txt = npcChatInput?.value.trim();
  if (!txt) return;
  npcChatInput.value = '';
  sendNpcChat(txt);
});
npcChatInput?.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const txt = npcChatInput.value.trim();
    if (!txt) return;
    npcChatInput.value = '';
    sendNpcChat(txt);
  }
});

function interactWithCast(actorId) {
  const actor = castActors.get(actorId);
  if (!actor) return;
  audio.sfxChoice();
  const sc = fridayScenes.find(s => (s.actorIds || []).includes(actorId) && !(gameState.completedScenes || []).includes(s.id));
  if (sc) {
    openScene(sc.id, false);
    return;
  }
  openNpcChat(actorId);
}

const _projVec = new THREE.Vector3();
function updateSpeechBubbles() {
  if (!speechLayer) return;
  const blocked = venueBackdropActive || player.droneMode || drawerOpen || activeSceneId || pongModal?.classList.contains('open') || djModal?.classList.contains('open') || driveModal?.classList.contains('open') || snapModal?.classList.contains('open') || partyModal?.classList.contains('open') || endingModal?.classList.contains('open');
  if (blocked) {
    for (const el of bubbleEls.values()) el.style.display = 'none';
    return;
  }
  const W = window.innerWidth;
  const H = window.innerHeight;
  const cleanOn = document.body.classList.contains('clean');
  const maxDist = (embeddedInShell || cleanOn) ? 14.5 : 6.2;
  const maxDy = embeddedInShell ? 3.5 : 2.2;
  const candidates = [];
  for (const actor of castActors.values()) {
    if (!actor.loaded || !actor.group.visible) continue;
    const dist = player.pos.distanceTo(actor.group.position);
    if (dist > maxDist || Math.abs(player.pos.y - (actor.group.position.y + 1.5)) > maxDy) continue;
    _projVec.set(actor.group.position.x, actor.group.position.y + (actor.height || 1.72) + 0.22, actor.group.position.z);
    _projVec.project(camera);
    if (_projVec.z >= 1 || _projVec.z < -1) continue;
    const sx = (_projVec.x * 0.5 + 0.5) * W;
    const sy = (-_projVec.y * 0.5 + 0.5) * H;
    if (sx < 44 || sx > W - 44 || sy < 84 || sy > H - 96) continue;
    const live = directorBridge?.getSpeechForActor(actor.id);
    const meta = directorBridge?.getActorMeta?.(actor.id);
    if (embeddedInShell && !live && !actor.staged && dist > 8.2) continue;
    const rumor = gossipEngine.getRumorForActor(actor.id);
    const dispName = live?.name || meta?.name || actor.directorName || actor.label.split(' (')[0];
    let text = '';
    let isLive = false;
    if (live?.text) {
      text = live.text;
      isLive = true;
    } else if (embeddedInShell && directorBridge?.isActive?.()) {
      text = meta?.mood && meta.mood !== 'chill' ? `· ${meta.mood}` : '';
    } else {
      text = rumor || (CAST_QUIPS[actor.id] || (() => 'Go Knights!'))();
      isLive = true;
    }
    const score = isLive ? dist * 0.25 : dist + (actor.staged ? 0 : 4.0);
    candidates.push({id: actor.id, name: dispName, text, sx, sy, dist: score, isDog: false, isLive});
  }
  if (grizzly.loaded) {
    const gDist = player.pos.distanceTo(grizzly.group.position);
    if (gDist <= maxDist) {
      _projVec.set(grizzly.group.position.x, grizzly.group.position.y + 0.96, grizzly.group.position.z);
      _projVec.project(camera);
      if (_projVec.z < 1 && _projVec.z >= -1) {
        const sx = (_projVec.x * 0.5 + 0.5) * W;
        const sy = (-_projVec.y * 0.5 + 0.5) * H;
        if (sx >= 44 && sx <= W - 44 && sy >= 84 && sy <= H - 96) {
          candidates.push({
            id: 'grizzly',
            name: 'Grizzly 🐾',
            text: grizzly.zoomieTimer > 0 ? 'ZOOMIES!! *woof!*' : (embeddedInShell ? '· pet' : '*happy tail wag*'),
            sx, sy,
            dist: grizzly.zoomieTimer > 0 ? gDist * 0.3 : gDist + 1.5,
            isDog: true,
            isLive: grizzly.zoomieTimer > 0,
          });
        }
      }
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  const shownIds = new Set();
  for (const c of candidates.slice(0, embeddedInShell ? 4 : 2)) {
    shownIds.add(c.id);
    let el = bubbleEls.get(c.id);
    if (!el) {
      el = document.createElement('div');
      speechLayer.appendChild(el);
      bubbleEls.set(c.id, el);
    }
    el.className = 'speech-bubble' + (c.isDog ? ' dog' : '') + (c.isLive ? ' is-live' : ' is-nameplate');
    el.onclick = (ev) => {
      ev.stopPropagation();
      if (c.isDog) {
        if (embeddedInShell) {
          grizzly.zoomieTimer = 4.5;
          setGrizzlyAnim('Run');
          directorBridge?.postToShell?.({ type: 'world_action', reactionType: 'pet_fed', targetId: 'grizzly', label: 'Pet Grizzly' });
        } else {
          sendEvent({actionType: 'pet_grizzly', targetId: 'grizzly'});
        }
        return;
      }
      if (embeddedInShell) {
        const m = directorBridge?.getActorMeta?.(c.id);
        directorBridge?.postToShell?.({
          type: 'pick_character',
          dirId: m?.dirId || c.id,
          actorId: c.id,
          screenX: ev.clientX,
          screenY: ev.clientY,
        });
      } else {
        interactWithCast(c.id);
      }
    };
    const b = document.createElement('b');
    b.textContent = c.name;
    el.replaceChildren(b, document.createTextNode(c.text ? (c.isLive ? c.text : ` ${c.text}`) : ''));
    el.style.left = `${c.sx.toFixed(0)}px`;
    el.style.top = `${c.sy.toFixed(0)}px`;
    el.style.display = 'block';
  }
  for (const [id, el] of bubbleEls.entries()) {
    if (!shownIds.has(id)) el.style.display = 'none';
  }
}

// --- Saturday 11:12 AM Morning-After Forensic Walkthrough State ---
let morningAfterActive = false;
let morningClues = [];
const cleanedEvidenceSet = loadCleanedEvidenceSet();

function syncMorningState() {
  const snapsCount = typeof photoMode !== 'undefined' ? photoMode.getSnaps().length : 0;
  morningClues = buildForensicEvidence(gameState, {pongBest, djBestCombo, snapsCount}, cleanedEvidenceSet);
  world.syncForensicEvidence?.(morningClues, morningAfterActive);
  const cleanedCount = morningClues.filter(c => c.cleaned).length;
  const mb = document.getElementById('morningBanner');
  if (mb) mb.classList.toggle('show', morningAfterActive);
  const mct = document.getElementById('morningCountText');
  if (mct) mct.textContent = `SAT 11:12 AM · Clues ${cleanedCount}/${morningClues.length}`;
  const chip = document.getElementById('chipMorning');
  if (chip) chip.classList.toggle('on', morningAfterActive);
  if (morningAfterActive) {
    const statusEl = document.getElementById('statusTag');
    if (statusEl) statusEl.textContent = `Sat 11:12 AM · Morning After`;
  } else {
    const slot = currentNightSlot();
    const statusEl = document.getElementById('statusTag');
    if (statusEl) statusEl.textContent = `${slot.time} · ${slot.label}`;
  }
}

// --- Interactive 14431 Stamford Cir Tactical Minimap ---
const minimapWrap = document.getElementById('minimapWrap');
let minimapVisible = true;
const minimap = createMinimap({
  canvas: document.getElementById('minimapCanvas'),
  onSelectRoom: roomKey => {
    audio.sfxChoice();
    jumpToRoom(roomKey);
  },
});

function refreshMinimap() {
  if (!minimapVisible) return;
  minimap.draw({
    playerPos: player.pos,
    playerYaw: player.yaw,
    castActors,
    grizzlyPos: grizzly.group.position,
    sceneAnchors: SCENE_ANCHORS,
    completedScenes: completedScenesSet,
    forensicClues: morningClues,
    morningActive: morningAfterActive,
  });
}

function toggleMinimap(force) {
  minimapVisible = typeof force === 'boolean' ? force : !minimapVisible;
  minimapWrap?.classList.toggle('hidden', !minimapVisible);
  const chip = document.getElementById('chipMap');
  if (chip) chip.classList.toggle('on', minimapVisible);
  if (minimapVisible) refreshMinimap();
  return minimapVisible;
}

// --- Playable East Orlando Open-Loop Arcade Driving Mini-Game ---
const driveModal = document.getElementById('driveModal');
const sr528Game = createSr528Game({
  canvas: document.getElementById('driveCanvas'),
  hudEl: document.getElementById('driveHud'),
  statusEl: document.getElementById('driveStatus'),
  carBtns: document.querySelectorAll('.car-btn'),
  routeBtns: document.querySelectorAll('.route-btn'),
  nitroBtn: document.getElementById('driveNitro'),
  audio,
  async onComplete({routeId, routeName, carName, stars, radarHits, timeSec}) {
    completedScenesSet.add('scene_2f_balcony');
    try { localStorage.setItem(SCENES_DONE_KEY, JSON.stringify([...completedScenesSet])); } catch {}
    closeDrive();
    partyTimeline.addEntry({
      time: currentNightSlot().time,
      tag: 'ROAD TRIP',
      title: `${routeName} in ${carName}`,
      detail: `Cleared in ${timeSec}s (${stars}★ · ${radarHits} radar pings).`,
      color: '#ff3d7f',
    });
    await sendEvent({actionType: 'spontaneous_road_trip', targetId: 'taran'});
    pushChatMessages([
      {sender: 'Taran (Bed 2)', color: '#38e8ff', text: `WE CLEARED ${routeName.toUpperCase()} IN ${timeSec}s IN THE ${carName.toUpperCase()}!! (${stars}★ · ${radarHits} radar pings) 🌅`},
    ]);
    showToast(
      `${routeName.toUpperCase()} COMPLETE!`,
      `Arrived in ${timeSec}s (${carName} · ${stars}★ · route ${routeId}).`,
      radarHits ? `Orange County radar pings: ${radarHits}` : 'Clean run — zero tickets!',
      'OPEN-LOOP LEGEND',
    );
    updateMetersUI();
    if (partyPass.isActive()) {
      partyPass.recordScore(stars * 75 + 220 - radarHits * 35, `${stars}★ (${routeId})`);
    }
  },
});

function openDrive() {
  closeDrawer();
  closeSceneCard();
  closePong();
  closeDj();
  closeSnap();
  driveModal?.classList.add('open');
  sr528Game.start();
}

function closeDrive() {
  sr528Game.stop();
  driveModal?.classList.remove('open');
}
document.getElementById('driveClose')?.addEventListener('click', closeDrive);

// --- Pass-the-Phone Party Mode Controller ---
const partyModal = document.getElementById('partyModal');
const partyPass = createPartyPassController({
  modalEl: partyModal,
  titleEl: document.getElementById('partyTitle'),
  bodyEl: document.getElementById('partyBody'),
  onLaunchMiniGame(kind) {
    if (kind === 'pong') openPong();
    else if (kind === 'dj') openDj();
    else openDrive();
  },
  onFinishParty({champion, ranked}) {
    audio.sfxEndingFanfare();
    gameState.meters.partyEnergy = Math.min(100, (gameState.meters.partyEnergy || 42) + 18);
    try { localStorage.setItem(STATE_KEY, JSON.stringify(gameState)); } catch {}
    pushChatMessages([
      {sender: 'Knight House Gauntlet 🏆', color: '#f0c24b', text: `MVP CROWNED: ${champion.name} won Pass-the-Phone with ${champion.score} pts! (${ranked.map(r => `${r.name}:${r.score}`).join(' · ')})`},
    ]);
    updateMetersUI();
  },
});
document.getElementById('partyClose')?.addEventListener('click', () => partyPass.close());

// --- Live UCF Polaroid / Snap Story Camera Mode ---
const snapModal = document.getElementById('snapModal');
let latestSnap = null;
function currentRoomHint() {
  if (player.pos.y > 3.4) {
    if (player.pos.z < -6.4) return '2F Balcony';
    if (player.pos.x > -4.6 && player.pos.x < -0.5) return '2F Movie Room';
    return 'Floor 2';
  }
  if (player.pos.x > 6.0) return '3-Car Garage';
  if (player.pos.z < -7.2) return 'Lanai & Backyard';
  if (player.pos.x > 1.3) return 'Kitchen Island';
  if (player.pos.z < -0.5) return 'Main Living DJ';
  return '14431 Front Entry';
}

const photoMode = createPhotoMode({
  glCanvas: canvas,
  renderNow: () => renderer.render(scene, camera),
  getContextInfo: () => ({
    timeLabel: currentNightSlot().time,
    roomHint: currentRoomHint(),
    lightingPreset: gameState.lightingPreset,
    partyEnergy: gameState.meters.partyEnergy,
    kelseyPatience: gameState.meters.kelseyPatience,
  }),
});

function callCrewForSnap() {
  let posed = 0;
  for (const actor of castActors.values()) {
    if (!actor.loaded) continue;
    const dx = player.pos.x - actor.group.position.x;
    const dz = player.pos.z - actor.group.position.z;
    const dy = Math.abs(player.pos.y - (actor.group.position.y + 1.5));
    if (Math.hypot(dx, dz) <= 8.0 && dy < 2.2) {
      actor.group.rotation.y = Math.atan2(dx, dz);
      actor.pauseTimer = 6.0;
      if (actor.actions.Idle) setActorAnim(actor, 'Idle');
      posed++;
    }
  }
  if (manualMode) renderer.render(scene, camera);
  return posed;
}

function takeSnap() {
  closeDrawer();
  closeSceneCard();
  closePong();
  closeDj();
  closeDrive();
  audio.sfxChoice();
  const snap = photoMode.captureSnap();
  latestSnap = snap;
  const img = document.getElementById('snapPreviewImg');
  if (img) img.src = snap.dataUrl;
  const cmt = document.getElementById('snapComment');
  if (cmt) cmt.textContent = `${snap.comment.author}: "${snap.comment.text}"`;
  pushChatMessages([{sender: snap.comment.author, color: '#f0c24b', text: `📸 [Replied to Dustin's ${snap.room} Snap] ${snap.comment.text}`}]);
  partyTimeline.addEntry({
    time: snap.time,
    tag: 'SNAP 📸',
    title: `UCF Snap in ${snap.room}`,
    detail: `${snap.comment.author}: "${snap.comment.text}"`,
    color: '#f0c24b',
  });
  snapModal?.classList.add('open');
  return snap;
}

function closeSnap() {
  snapModal?.classList.remove('open');
}
document.getElementById('snapClose')?.addEventListener('click', closeSnap);
document.getElementById('snapKeep')?.addEventListener('click', closeSnap);
document.getElementById('snapCrewPose')?.addEventListener('click', () => {
  const n = callCrewForSnap();
  takeSnap();
  showToast('Crew Posing! 📸', `${n} cast nearby turned toward the lens & saved an updated Polaroid!`, currentRoomHint(), 'CREW POSE');
});
document.getElementById('snapDownload')?.addEventListener('click', () => {
  if (!latestSnap) return;
  const a = document.createElement('a');
  a.href = latestSnap.dataUrl;
  a.download = `KnightHouse_${latestSnap.id}.jpg`;
  a.click();
});

// --- Friday Night Ending Recap Modal ---
const endingModal = document.getElementById('endingModal');

function openEnding() {
  closeDrawer();
  closeSceneCard();
  closePong();
  closeDj();
  closeDrive();
  closeSnap();
  const res = evaluateNightEnding(gameState, completedScenesSet.size, pongBest);
  const badge = document.getElementById('endingBadge');
  badge.textContent = res.badge;
  badge.style.background = res.color;
  document.getElementById('endingTitle').textContent = res.title;
  document.getElementById('endingBody').textContent = res.summary;
  const m = gameState.meters;
  document.getElementById('endingStats').innerHTML = `
    <div class="ending-stat"><b>${m.partyEnergy}</b><span>Party Energy</span></div>
    <div class="ending-stat"><b>${m.kelseyPatience}</b><span>Kelsey Trust</span></div>
    <div class="ending-stat"><b>${pongBest}/6 · ${djBestCombo}x</b><span>Pong · DJ</span></div>
  `;
  audio.sfxEndingFanfare();
  endingModal?.classList.add('open');
}

function closeEnding() {
  endingModal?.classList.remove('open');
}

document.getElementById('endingKeep')?.addEventListener('click', closeEnding);
document.getElementById('endingReset')?.addEventListener('click', () => {
  try {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(SCENES_DONE_KEY);
    localStorage.removeItem(CHAT_KEY);
    localStorage.removeItem(PONG_BEST_KEY);
    localStorage.removeItem(DJ_BEST_KEY);
  } catch {}
  gameState = createInitialState(castSeed);
  completedScenesSet.clear();
  chatMessages = INITIAL_MESSAGES.map(m => ({...m}));
  unreadChat = 1;
  pongBest = 0;
  djBestCombo = 0;
  world.syncClutter([]);
  setLighting('Golden_Hour_PreGame');
  updateMetersUI();
  closeEnding();
  jumpToRoom('exterior');
  showToast('New Friday Night', '7:30 PM at 14431 Stamford Cir — fresh choices, fresh meters!', 'Golden Hour Pre-Game', 'FRESH RUN');
});

function openScene(sceneId, teleport = false) {
  const sc = fridayScenes.find(s => s.id === sceneId);
  if (!sc) return false;
  closeDrawer();
  if (teleport && SCENE_ANCHORS[sceneId]) {
    const a = SCENE_ANCHORS[sceneId];
    player.droneMode = false;
    world.setCutaway(0);
    syncCutawayBtn(0);
    player.pos.set(a.cam[0], a.cam[1], a.cam[2]);
    const dir = new THREE.Vector3(a.look[0] - a.cam[0], a.look[1] - a.cam[1], a.look[2] - a.cam[2]).normalize();
    player.yaw = Math.atan2(-dir.x, -dir.z);
    player.pitch = Math.asin(Math.max(-0.9, Math.min(0.85, dir.y)));
    syncCamera();
    if (manualMode) renderer.render(scene, camera);
  }
  activeSceneId = sc.id;
  document.getElementById('sceneKicker').textContent = sc.speaker;
  document.getElementById('sceneTitle').textContent = sc.title;
  document.getElementById('scenePrompt').textContent = sc.prompt;
  const choicesEl = document.getElementById('sceneChoices');
  const miniGameBtnHtml = sc.id === 'scene_garage_pong'
    ? `<button class="choice-btn" id="launchLivePongBtn" style="background:rgba(240,194,75,0.22);border-color:var(--gold);">
        🏓 Play Live Touch Beer Pong (Swipe Mini-Game!)
        <small style="color:var(--cyan);">6-Cup Red Solo Pyramid · Bounce Shot = 2 Cups!</small>
      </button>`
    : sc.id === 'scene_dj_booth'
      ? `<button class="choice-btn" id="launchLiveDjBtn" style="background:rgba(56,232,255,0.2);border-color:var(--cyan);">
          🎧 Launch Live Neon DJ Deck (Touch Turntable!)
          <small style="color:var(--gold);">4 UCF Tracks · Beat-Drop Ring · Bass HOA Risk!</small>
        </button>`
      : sc.id === 'scene_2f_balcony'
        ? `<button class="choice-btn" id="launchLiveDriveBtn" style="background:rgba(255,61,127,0.22);border-color:var(--pink);">
            🚗 Drive SR-528 to Cocoa Beach Pier! (Arcade Run!)
            <small style="color:var(--gold);">Pick FJ Cruiser / BMW M3 / VW Golf / '90s Sedan · 45 mi Sunrise Sprint!</small>
          </button>`
        : '';
  choicesEl.innerHTML = miniGameBtnHtml + sc.choices.map((ch, idx) => `
    <button class="choice-btn" data-cidx="${idx}">
      ${ch.label}
      <small>${ch.tag}</small>
    </button>
  `).join('');
  choicesEl.querySelector('#launchLivePongBtn')?.addEventListener('click', () => openPong());
  choicesEl.querySelector('#launchLiveDjBtn')?.addEventListener('click', () => openDj());
  choicesEl.querySelector('#launchLiveDriveBtn')?.addEventListener('click', () => openDrive());
  for (const btn of choicesEl.querySelectorAll('.choice-btn[data-cidx]')) {
    btn.onclick = async () => {
      audio.sfxChoice();
      const ch = sc.choices[Number(btn.dataset.cidx)];
      closeSceneCard();
      completedScenesSet.add(sc.id);
      try { localStorage.setItem(SCENES_DONE_KEY, JSON.stringify([...completedScenesSet])); } catch {}
      if (ch.setLighting) setLighting(ch.setLighting);
      const ev = await sendEvent({actionType: ch.actionType || 'custom_say', targetId: ch.targetId, text: ch.label});
      showToast(sc.title, ch.response, `${ch.tag} · ${ev?.bystanderReaction || ''}`, ev?.rippleEvent || '');
      updateMetersUI();
      if (fridayScenes.length && completedScenesSet.size >= fridayScenes.length) {
        setTimeout(() => openEnding(), 1600);
      }
    };
  }
  sceneCard.classList.add('open');
  return true;
}

let nearbyEvidenceId = null;

function inspectEvidence(evId) {
  syncMorningState();
  const ev = morningClues.find(c => c.id === evId);
  if (!ev) return false;
  closeDrawer();
  player.droneMode = false;
  world.setCutaway(0);
  syncCutawayBtn(0);
  player.pos.set(ev.cam[0], ev.cam[1], ev.cam[2]);
  const dir = new THREE.Vector3(ev.look[0] - ev.cam[0], ev.look[1] - ev.cam[1], ev.look[2] - ev.cam[2]).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.9, Math.min(0.85, dir.y)));
  syncCamera();
  if (manualMode) renderer.render(scene, camera);

  activeSceneId = ev.id;
  document.getElementById('sceneKicker').textContent = `SATURDAY 11:12 AM · ${ev.room.toUpperCase()}`;
  document.getElementById('sceneTitle').textContent = ev.title;
  document.getElementById('scenePrompt').textContent = ev.clueText;
  const choicesEl = document.getElementById('sceneChoices');
  choicesEl.innerHTML = ev.cleaned
    ? `<button class="choice-btn" id="btnCloseClue">✓ Already Cleaned Up<small>Keep inspecting 14431 Stamford Cir</small></button>`
    : `<button class="choice-btn" id="btnCleanClue" style="background:rgba(56,229,156,0.20);border-color:var(--green);">
        🧹 ${escHtml(ev.cleanLabel)}
        <small style="color:var(--gold);">Kelsey Patience +${ev.kelseyReward} · Clears Morning-After Forensics</small>
      </button>`;
  choicesEl.querySelector('#btnCloseClue')?.addEventListener('click', () => closeSceneCard());
  choicesEl.querySelector('#btnCleanClue')?.addEventListener('click', () => cleanEvidence(ev.id));
  sceneCard.classList.add('open');
  return true;
}

function cleanEvidence(evId) {
  cleanedEvidenceSet.add(evId);
  saveCleanedEvidenceSet(cleanedEvidenceSet);
  const ev = morningClues.find(c => c.id === evId);
  closeSceneCard();
  if (ev) {
    gameState.meters.kelseyPatience = Math.min(100, (gameState.meters.kelseyPatience || 82) + ev.kelseyReward);
    gameState.meters.houseHeat = Math.max(0, (gameState.meters.houseHeat || 18) - 6);
    try { localStorage.setItem(STATE_KEY, JSON.stringify(gameState)); } catch {}
    partyTimeline.addEntry({
      time: 'Sat 11:12 AM',
      tag: 'FORENSICS',
      title: `Cleaned: ${ev.title}`,
      detail: `+${ev.kelseyReward} Kelsey Trust in ${ev.room}.`,
      color: '#38e59c',
    });
    showToast(`Cleaned: ${ev.title}`, `Kelsey appreciates the Saturday reset! (+${ev.kelseyReward} Trust)`, `${ev.room} Spotless`, 'FORENSICS');
  }
  audio.sfxChoice();
  syncMorningState();
  updateMetersUI();
  refreshMinimap();
  if (manualMode) renderer.render(scene, camera);
}

function enterMorningAfter(roomCam = null) {
  closeDrawer();
  closeSceneCard();
  closePong();
  closeDj();
  closeDrive();
  closeSnap();
  closeEnding();
  morningAfterActive = true;
  setLighting('Sunday_Noon_Recovery');
  if (roomCam) {
    player.droneMode = false;
    world.setCutaway(0);
    syncCutawayBtn(0);
    player.pos.set(...roomCam.cam);
    const dir = new THREE.Vector3(roomCam.look[0] - roomCam.cam[0], roomCam.look[1] - roomCam.cam[1], roomCam.look[2] - roomCam.cam[2]).normalize();
    player.yaw = Math.atan2(-dir.x, -dir.z);
    player.pitch = Math.asin(Math.max(-0.9, Math.min(0.85, dir.y)));
    syncCamera();
  } else {
    jumpToRoom('dustin');
  }
  syncMorningState();
  refreshMinimap();
  if (manualMode) renderer.render(scene, camera);
  showToast('Sat 11:12 AM · Morning-After Walkthrough', 'Walk 14431 Stamford Cir in bright Florida noon sun to inspect & clean up last night\'s 5 forensic clues!', 'Evidence diamonds shown on minimap', 'MORNING AFTER');
}

function exitMorningAfter() {
  morningAfterActive = false;
  syncMorningState();
  setLighting('Golden_Hour_PreGame');
  refreshMinimap();
  if (manualMode) renderer.render(scene, camera);
}

document.getElementById('endingMorning')?.addEventListener('click', () => enterMorningAfter());
document.getElementById('morningExitBtn')?.addEventListener('click', () => exitMorningAfter());
document.getElementById('morningSnapsBtn')?.addEventListener('click', () => openDrawer('snaps'));

interactPill?.addEventListener('click', () => {
  if (morningAfterActive && nearbyEvidenceId) inspectEvidence(nearbyEvidenceId);
  else if (nearbySceneId) openScene(nearbySceneId, false);
});

function updateProximityInteract() {
  if (!interactPill || player.droneMode || pinDebugger.pinMode || drawerOpen || activeSceneId) {
    interactPill?.classList.remove('show');
    return;
  }
  if (morningAfterActive) {
    let bestEv = null;
    let bestD = 4.8;
    for (const ev of morningClues) {
      if (ev.cleaned) continue;
      const d = Math.hypot(player.pos.x - ev.pos[0], (player.pos.y - (ev.pos[1] + 1.1)) * 1.3, player.pos.z - ev.pos[2]);
      if (d < bestD) { bestD = d; bestEv = ev; }
    }
    nearbyEvidenceId = bestEv?.id || null;
    if (bestEv) {
      interactPill.textContent = `Inspect · ${bestEv.room.replace('Main ', '').replace(' & Driveway', '').replace(' & Firepit', '')}`;
      interactPill.classList.add('show');
    } else {
      interactPill.classList.remove('show');
    }
    return;
  }
  if (!fridayScenes.length) {
    interactPill.classList.remove('show');
    return;
  }
  let bestId = null;
  let bestD = 4.4;
  for (const sc of fridayScenes) {
    const anc = SCENE_ANCHORS[sc.id];
    if (!anc) continue;
    const tx = sc.id === 'scene_grizzly' ? grizzly.group.position.x : anc.pos[0];
    const ty = sc.id === 'scene_grizzly' ? grizzly.group.position.y + 0.8 : anc.pos[1];
    const tz = sc.id === 'scene_grizzly' ? grizzly.group.position.z : anc.pos[2];
    const d = Math.hypot(player.pos.x - tx, (player.pos.y - ty) * 1.4, player.pos.z - tz);
    if (d < bestD) { bestD = d; bestId = sc.id; }
  }
  nearbySceneId = bestId;
  if (bestId) {
    const done = completedScenesSet.has(bestId) ? ' ✓' : '';
    interactPill.textContent = SCENE_ANCHORS[bestId].pill + done;
    interactPill.classList.add('show');
  } else {
    interactPill.classList.remove('show');
  }
}

async function sendEvent(packet) {
  let ev;
  if (directorBridge?.isActive()) {
    const ans = await directorBridge.sendReaction(packet.actionType, packet.targetId);
    if (ans?.reaction) {
      if (packet.actionType === 'pet_grizzly' || packet.actionType === 'toss_treat') audio.sfxBark();
      if (packet.actionType === 'toss_treat') {
        grizzly.zoomieTimer = 6.5;
        setGrizzlyAnim('Run');
      }
      showToast(
        ans.reaction.speakerId || packet.targetId || 'Knight House',
        ans.reaction.dialogue || 'Reaction logged in the house.',
        'Live Consequence Director',
        packet.actionType.toUpperCase(),
      );
      if (drawerOpen) renderDrawer();
      return ans.reaction;
    }
  }
  if (apiAvailable) {
    try {
      const r = await fetch('/api/event', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(packet),
      });
      const data = await r.json();
      ev = data.event;
      gameState = data.state;
    } catch {
      ev = evaluateConsequence(gameState, packet);
    }
  } else {
    ev = evaluateConsequence(gameState, packet);
    try { localStorage.setItem(STATE_KEY, JSON.stringify(gameState)); } catch {}
  }

  world.syncClutter(gameState.clutter || []);
  gossipEngine.seedFromAction(packet.actionType, ev);
  const hop = gossipEngine.propagateHop();
  if (hop?.leakMsg) pushChatMessages([hop.leakMsg]);
  updateMetersUI();
  if (packet.actionType === 'pet_grizzly' || packet.actionType === 'toss_treat') {
    audio.sfxBark();
  }
  if (ev.rippleEvent === 'Event.GrizzlyChaos' || packet.actionType === 'toss_treat') {
    grizzly.zoomieTimer = 6.5;
    setGrizzlyAnim('Run');
  }

  pushChatMessages(reactionMessagesForAction(packet.actionType, ev));

  const subParts = [ev.bystanderReaction];
  if (ev.sisterLinkEffect) subParts.push(`Sister Link: ${ev.sisterLinkEffect.note}`);
  if (ev.persistentMess) subParts.push(`World Mess Added: ${ev.persistentMess.label}`);
  showToast(
    `${ev.targetName} (${ev.newMood})`,
    ev.dialogue,
    subParts.filter(Boolean).join(' · '),
    ev.rippleEvent || '',
  );
  if (drawerOpen) renderDrawer();
  return ev;
}

// --- Top Lighting, Audio, Mic Sync, DJ, Drive, Snap, Morning-After & Room Strips ---
const lightStrip = document.getElementById('lightStrip');

function toggleAudio() {
  const on = audio.toggle();
  audio.setVibe(gameState.meters.partyEnergy, gameState.lightingPreset);
  const chip = document.getElementById('chipAudio');
  if (chip) {
    chip.classList.toggle('on', on);
    chip.textContent = on ? 'Beat: ON' : 'Sound: Off';
  }
  return on;
}

async function toggleMicSync() {
  const chip = document.getElementById('chipMic');
  if (audio.isMicSyncEnabled()) {
    audio.disableMicSync();
    if (chip) {
      chip.classList.remove('on');
      chip.textContent = 'Mic Sync 🎤';
    }
    return false;
  }
  const res = await audio.enableMicSync();
  if (chip) {
    chip.classList.add('on');
    chip.textContent = res.source === 'mic' ? 'Mic LIVE 🎤' : 'Sync LIVE ✨';
  }
  showToast('Audio Synesthesia Active', res.source === 'mic' ? 'Living Room DJ lights & laser cones are now reacting to live room audio!' : 'Living Room DJ lights & laser cones synced to live beat harmonics!', 'Synesthesia Mode', 'AUDIO SYNC');
  return true;
}

const audioChip = document.createElement('button');
audioChip.id = 'chipAudio';
audioChip.className = 'chip';
audioChip.textContent = 'Sound: Off';
audioChip.onclick = () => toggleAudio();
lightStrip.appendChild(audioChip);

const micChip = document.createElement('button');
micChip.id = 'chipMic';
micChip.className = 'chip cyan';
micChip.textContent = 'Mic Sync 🎤';
micChip.onclick = () => toggleMicSync();
lightStrip.appendChild(micChip);

const djChip = document.createElement('button');
djChip.id = 'chipDj';
djChip.className = 'chip cyan';
djChip.textContent = 'DJ Deck';
djChip.onclick = () => openDj();
lightStrip.appendChild(djChip);

const driveChip = document.createElement('button');
driveChip.id = 'chipDrive';
driveChip.className = 'chip pin-on';
driveChip.textContent = 'Orlando Run';
driveChip.onclick = () => openDrive();
lightStrip.appendChild(driveChip);

const partyChip = document.createElement('button');
partyChip.id = 'chipParty';
partyChip.className = 'chip';
partyChip.textContent = 'Pass-Play 🏆';
partyChip.onclick = () => partyPass.open();
lightStrip.appendChild(partyChip);

const morningChip = document.createElement('button');
morningChip.id = 'chipMorning';
morningChip.className = 'chip';
morningChip.textContent = 'Sat 11AM ☀️';
morningChip.onclick = () => (morningAfterActive ? exitMorningAfter() : enterMorningAfter());
lightStrip.appendChild(morningChip);

const snapChip = document.createElement('button');
snapChip.id = 'chipSnap';
snapChip.className = 'chip';
snapChip.textContent = 'Snap 📸';
snapChip.onclick = () => takeSnap();
lightStrip.appendChild(snapChip);

const tourChip = document.createElement('button');
tourChip.id = 'chipTour';
tourChip.className = 'chip';
tourChip.textContent = 'Tour 🎬';
tourChip.onclick = () => toggleCinematicTour();
lightStrip.appendChild(tourChip);

const mapChip = document.createElement('button');
mapChip.id = 'chipMap';
mapChip.className = 'chip on';
mapChip.textContent = 'Map';
mapChip.onclick = () => toggleMinimap();
lightStrip.appendChild(mapChip);

const cutChip = document.createElement('button');
cutChip.id = 'chipCutaway';
cutChip.className = 'chip';
cutChip.textContent = 'Roof: Full';
cutChip.onclick = () => {
  const next = (world.getCutaway() + 1) % 3;
  if (next === 1) jumpToRoom('floor2');
  else if (next === 2) jumpToRoom('drone');
  else jumpToRoom('exterior');
};
lightStrip.appendChild(cutChip);
syncCutawayBtn(world.getCutaway());

for (const [key, meta] of Object.entries(LIGHTING_PRESETS)) {
  const btn = document.createElement('button');
  btn.className = 'chip' + (key === gameState.lightingPreset ? ' on' : '');
  btn.textContent = meta.short;
  btn.dataset.light = key;
  btn.onclick = () => setLighting(key);
  lightStrip.appendChild(btn);
}

function setLighting(key) {
  const applied = world.applyLighting(key);
  gameState.lightingPreset = applied;
  for (const b of lightStrip.querySelectorAll('.chip[data-light]')) {
    b.classList.toggle('on', b.dataset.light === applied);
  }
  audio.setVibe(gameState.meters.partyEnergy, applied);
  skinSystem.setPartyMood?.(gameState.meters.partyEnergy, applied === '11PM_Rager_Night');
  if (apiAvailable) {
    fetch('/api/lighting', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({preset: applied})}).catch(() => {});
  }
  if (manualMode) renderer.render(scene, camera);
}
setLighting(gameState.lightingPreset || 'Golden_Hour_PreGame');

const roomStrip = document.getElementById('roomStrip');
for (const [key, wp] of Object.entries(ROOM_WAYPOINTS)) {
  const btn = document.createElement('button');
  btn.className = 'chip cyan';
  btn.textContent = wp.label;
  btn.onclick = () => jumpToRoom(key);
  roomStrip.appendChild(btn);
}

// --- Phone / Director Drawer ---
const drawer = document.getElementById('drawer');
const drawerBody = document.getElementById('drawerBody');
let drawerOpen = false;
let activeTab = 'story';
let castFilter = 'residents';

function openDrawer(tab) {
  if (tab) activeTab = tab;
  closeSceneCard();
  drawerOpen = true;
  drawer.classList.add('open');
  if (activeTab === 'chat') {
    unreadChat = 0;
    updateChatBadge();
  }
  for (const t of drawer.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.tab === activeTab);
  renderDrawer();
}
function closeDrawer() {
  drawerOpen = false;
  drawer.classList.remove('open');
}
for (const t of drawer.querySelectorAll('.tab')) {
  t.onclick = () => { activeTab = t.dataset.tab; openDrawer(activeTab); };
}
document.getElementById('drawerClose').onclick = closeDrawer;

function renderDrawer() {
  if (activeTab === 'story') {
    const doneSet = completedScenesSet;
    const recapBtn = doneSet.size >= 3
      ? `<button class="act-btn" id="btnViewRecap" style="width:100%;margin-bottom:8px;background:rgba(240,194,75,0.2);border-color:var(--gold);color:var(--gold);">
          ✨ View Friday Night Ending Recap (${doneSet.size}/${fridayScenes.length} played)
          <small style="color:var(--text);">See which 14431 Stamford Cir ending you unlocked tonight</small>
        </button>`
      : '';
    drawerBody.innerHTML = `
      <div class="cast-stats" style="margin-bottom:8px">
        Tap any Friday-Night moment below to jump straight to that room & play its branching choices (${doneSet.size}/${fridayScenes.length} played · Pong Best ${pongBest}/6):
      </div>
      ${recapBtn}
      ${fridayScenes.map(sc => {
        const done = doneSet.has(sc.id);
        return `<button class="act-btn" data-scene="${sc.id}" style="width:100%;margin-bottom:7px;${done ? 'border-color:rgba(56,229,156,0.45);' : ''}">
          ${done ? '✓ ' : '★ '}${sc.title}
          <small>${sc.speaker} · 3 branching choices</small>
        </button>`;
      }).join('')}
    `;
    drawerBody.querySelector('#btnViewRecap')?.addEventListener('click', () => openEnding());
    for (const b of drawerBody.querySelectorAll('[data-scene]')) {
      b.onclick = () => openScene(b.dataset.scene, true);
    }
    return;
  }

  if (activeTab === 'timeline') {
    const items = partyTimeline.getEntries();
    drawerBody.innerHTML = `
      <div class="cast-stats" style="margin-bottom:8px;">
        <b>14431 Stamford Cir · Party Story Timeline (${items.length})</b> — live Friday 7:30 PM → Saturday 11:12 AM highlight feed:
      </div>
      ${items.map(it => `
        <div class="cast-card" style="border-left:3px solid ${escHtml(it.color || '#f0c24b')};">
          <div class="cast-top">
            <span class="cast-name">${escHtml(it.title)}</span>
            <span class="badge" style="color:${escHtml(it.color || '#38e8ff')};">${escHtml(it.time)} · ${escHtml(it.tag)}</span>
          </div>
          ${it.detail ? `<div class="cast-stats">${escHtml(it.detail)}</div>` : ''}
        </div>
      `).join('')}
    `;
    return;
  }

  if (activeTab === 'chat') {
    drawerBody.innerHTML = `
      <div class="cast-stats" style="margin-bottom:8px">
        <b>14431 Stamford Cir · UCF Group Chat</b> (live reactions to every move + multi-hop Gossip Engine)
      </div>
      <div id="chatFeed">
        ${chatMessages.map(m => `
          <div class="chat-msg">
            <div class="chat-meta">
              <span style="color:${m.color || '#38e8ff'}">${escHtml(m.sender)}</span>
              <span class="chat-time">${escHtml(m.time || '')}</span>
            </div>
            <div class="chat-text">${escHtml(m.text)}</div>
          </div>
        `).join('')}
      </div>
      <div class="say-box" style="margin-top:8px;">
        <input id="chatInput" placeholder="Text the UCF house group chat..." />
        <button id="chatSend">Send</button>
      </div>
      <div class="say-box" style="margin-top:6px;">
        <input id="rumorInput" placeholder="Plant secret rumor (spreads via gossip hops)..." />
        <button id="rumorPlant" style="background:var(--pink);color:#fff;">Spread 🗣️</button>
      </div>
    `;
    drawerBody.scrollTop = drawerBody.scrollHeight;
    const sendChat = () => {
      const inp = drawerBody.querySelector('#chatInput');
      const text = inp?.value.trim();
      if (!text) return;
      inp.value = '';
      pushChatMessages([{sender: 'Dustin (You)', color: '#f0c24b', text}]);
      sendEvent({actionType: 'custom_say', targetId: 'kelsey', text});
    };
    drawerBody.querySelector('#chatSend')?.addEventListener('click', sendChat);
    drawerBody.querySelector('#chatInput')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') sendChat();
    });
    drawerBody.querySelector('#rumorPlant')?.addEventListener('click', () => {
      const inp = drawerBody.querySelector('#rumorInput');
      const text = inp?.value.trim();
      if (!text) return;
      inp.value = '';
      gossipEngine.plantRumor({text, sourceId: 'dustin', topic: 'secret', severity: 2});
      const h1 = gossipEngine.propagateHop();
      if (h1?.leakMsg) pushChatMessages([h1.leakMsg]);
      partyTimeline.addEntry({
        time: currentNightSlot().time,
        tag: 'RUMOR 🗣️',
        title: 'Started House Rumor',
        detail: `"${text}"`,
        color: '#ff3d7f',
      });
      showToast('Rumor Planted 🗣️', `Seeded: "${text}" — watch it spread across the 36-Cast Social Web!`, 'Living Gossip Engine', 'GOSSIP HOP');
      renderDrawer();
    });
    return;
  }

  if (activeTab === 'actions') {
    const actions = [
      ['pet_grizzly', 'Pet Grizzly', 'Boosts dog loyalty · calms chaos'],
      ['toss_treat', 'Toss Treat', 'Triggers Grizzly patio zoomies'],
      ['crank_bass', 'Crank Bass (11PM)', 'Spikes party energy · Kelsey warning'],
      ['invite_dustin_group', 'Invite Dustin\'s Crew', 'Melanie, Lianna, Izzy, Rachel, Timmy, Gabe'],
      ['beer_pong_challenge', 'Beer Pong vs Trevor', '3-Car Garage · spawns cup clutter'],
      ['park_on_lawn', 'Park \'90s Sedan on Lawn', 'Spawns tire ruts · infuriates Kelsey'],
      ['cross_group_clash', 'Cross-Group Clash', 'Tests Melanie & Lianna sister backing'],
      ['spontaneous_road_trip', 'Cocoa Beach Run', 'SR-528 sunrise bonfire impulse trip'],
      ['cleanup_mess', 'Clean Up House', 'Clears clutter · rebuilds Kelsey trust'],
    ];
    const options = Object.values(gameState.relationships)
      .filter(c => !c.isPlayer)
      .map(c => `<option value="${c.id}">${c.displayTag}</option>`)
      .join('');
    drawerBody.innerHTML = `
      <div class="action-grid">
        ${actions.map(([k, l, s]) => `<button class="act-btn" data-act="${k}">${l}<small>${s}</small></button>`).join('')}
      </div>
      <div class="say-box">
        <select id="sayTarget">${options}</select>
        <input id="sayInput" placeholder="Say or text anything..." />
        <button id="sayGo">Send</button>
      </div>
    `;
    for (const b of drawerBody.querySelectorAll('[data-act]')) {
      b.onclick = () => sendEvent({actionType: b.dataset.act});
    }
    drawerBody.querySelector('#sayGo').onclick = () => {
      const targetId = drawerBody.querySelector('#sayTarget').value;
      const text = drawerBody.querySelector('#sayInput').value.trim();
      if (!text) return;
      drawerBody.querySelector('#sayInput').value = '';
      sendEvent({actionType: 'custom_say', targetId, text});
    };
    return;
  }

  if (activeTab === 'snaps') {
    const snaps = photoMode.getSnaps();
    drawerBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
        <div class="cast-stats">Friday Night Photo Roll (${snaps.length} saved · tap any snap to view)</div>
        <button class="chip on" id="btnSnapNow">Snap Now 📸</button>
      </div>
      ${snaps.length ? `<div class="snap-grid">
        ${snaps.map((s, idx) => `
          <div class="snap-thumb" data-sidx="${idx}">
            <img src="${s.dataUrl}" alt="${escHtml(s.room)}" />
            <div><b>${escHtml(s.room)}</b> · ${escHtml(s.time)}</div>
          </div>
        `).join('')}
      </div>` : '<div class="cast-stats">No snaps yet! Tap <b>Snap 📸</b> in the top bar anywhere around 14431 Stamford Cir to save a UCF geo-filtered Polaroid.</div>'}
    `;
    drawerBody.querySelector('#btnSnapNow')?.addEventListener('click', () => takeSnap());
    for (const el of drawerBody.querySelectorAll('.snap-thumb')) {
      el.onclick = () => {
        const s = snaps[Number(el.dataset.sidx)];
        if (!s) return;
        latestSnap = s;
        document.getElementById('snapPreviewImg').src = s.dataUrl;
        document.getElementById('snapComment').textContent = `${s.comment.author}: "${s.comment.text}"`;
        closeDrawer();
        snapModal?.classList.add('open');
      };
    }
    return;
  }

  if (activeTab === 'cast') {
    const all = Object.values(gameState.relationships);
    const list = all.filter(c => {
      if (castFilter === 'residents') return c.isResident;
      if (castFilter === 'dustin') return c.group === 'dustin_other_group' || c.id === 'dustin';
      if (castFilter === 'main') return c.group === 'main_house_crew';
      return true;
    });
    const selChar = gameState.relationships[window.__khSelectedWebId || 'melanie'] || gameState.relationships.kelsey;
    const latestRumor = gossipEngine.getActiveRumors().slice(-1)[0];
    drawerBody.innerHTML = `
      <div class="cast-filter">
        <button class="chip ${castFilter === 'web' ? 'on' : ''}" data-cf="web">🕸️ Social Web</button>
        <button class="chip ${castFilter === 'residents' ? 'on' : ''}" data-cf="residents">House + Dog (7)</button>
        <button class="chip ${castFilter === 'dustin' ? 'on' : ''}" data-cf="dustin">Dustin's Group (6)</button>
        <button class="chip ${castFilter === 'main' ? 'on' : ''}" data-cf="main">Main Crew (30)</button>
        <button class="chip ${castFilter === 'all' ? 'on' : ''}" data-cf="all">All (36)</button>
      </div>
      ${castFilter === 'web' ? `
        <canvas id="socialWebCanvas" width="360" height="330"></canvas>
        ${latestRumor ? `<div class="cast-card" style="border-color:rgba(240,194,75,0.6);background:rgba(240,194,75,0.08);">
          <div class="cast-top"><span class="cast-name">🗣️ Active Rumor (${latestRumor.carriers.length}/36 heard)</span><span class="badge gold">${latestRumor.hops.length} hops</span></div>
          <div class="cast-stats" style="color:var(--text);">"${escHtml(latestRumor.mutatedText)}"</div>
        </div>` : ''}
        ${selChar ? `<div class="cast-card" style="border-color:rgba(255,61,127,0.45);">
          <div class="cast-top"><span class="cast-name">${escHtml(selChar.displayTag)}</span><span class="badge pink">${escHtml(selChar.mood)}</span></div>
          <div class="cast-stats">Trust <b>${selChar.trust}</b> · Loyalty <b>${selChar.loyalty}</b> · Drama <b>${selChar.drama}</b> ${selChar.familyLinks?.some(l => l.relation === 'sister') ? '· <b>Sister Alliance Active 💛</b>' : ''}</div>
        </div>` : ''}
      ` : list.map(c => {
        const badges = [];
        if (c.isOwner) badges.push('<span class="badge gold">Homeowner · Bed 1</span>');
        else if (c.isPlayer) badges.push('<span class="badge gold">You · Bed 3</span>');
        else if (c.species === 'dog') badges.push('<span class="badge gold">House Dog · 3D Live</span>');
        else if (c.bedroomNumber) badges.push(`<span class="badge">Bed ${c.bedroomNumber}</span>`);
        if (c.group === 'dustin_other_group') badges.push('<span class="badge pink">Dustin\'s Crew</span>');
        if (c.familyLinks?.some(l => l.relation === 'sister')) badges.push('<span class="badge pink">Sister Alliance</span>');
        return `<div class="cast-card">
          <div class="cast-top"><span class="cast-name">${c.displayTag}</span><div>${badges.join(' ')}</div></div>
          <div class="cast-stats">Mood: <b>${c.mood}</b> · Trust ${c.trust} · Loyalty ${c.loyalty} · Drama ${c.drama} · ID: <code>${c.id}</code></div>
        </div>`;
      }).join('')}
    `;
    if (castFilter === 'web') {
      const webCanvas = drawerBody.querySelector('#socialWebCanvas');
      if (webCanvas) {
        renderSocialWeb(webCanvas, gameState, window.__khSelectedWebId || 'melanie', id => {
          window.__khSelectedWebId = id;
          renderDrawer();
        }, gossipEngine.getEdges());
      }
    }
    for (const b of drawerBody.querySelectorAll('[data-cf]')) {
      b.onclick = () => { castFilter = b.dataset.cf; renderDrawer(); };
    }
    return;
  }

  if (activeTab === 'pins') {
    const pins = pinDebugger.pins;
    drawerBody.innerHTML = `
      <div class="cast-stats" style="margin-bottom:8px">
        30s Replay Ring Buffer: <b>${pinDebugger.ring.length}/${pinDebugger.maxSamples} frames</b> · Tap <b>Pin</b> on bottom bar to freeze and click any 3D surface.
      </div>
      ${pins.length ? pins.map(p => `
        <div class="pin-card">
          <div><b>${p.id}</b> · ${p.surfaceName} · ${p.lightingPreset}</div>
          <div style="color:var(--muted);margin-top:2px">XYZ (${p.coords.x}, ${p.coords.y}, ${p.coords.z}) · ${p.replaySampleCount || 0} replay frames</div>
          <div style="margin-top:3px">${p.comment}</div>
          <div class="pin-actions">
            <button data-copy="${p.id}">Copy ID</button>
            <button data-dl="${p.id}">Export JSON</button>
          </div>
        </div>
      `).join('') : '<div class="cast-stats">No pins dropped yet. Tap <b>Pin</b> below and touch any wall, pool, or room to save KH-PIN-101.</div>'}
    `;
    for (const b of drawerBody.querySelectorAll('[data-copy]')) {
      b.onclick = () => {
        navigator.clipboard?.writeText(b.dataset.copy).catch(() => {});
        showToast('Copied Session ID', `Handoff ID ${b.dataset.copy} ready to paste into chat.`);
      };
    }
    for (const b of drawerBody.querySelectorAll('[data-dl]')) {
      b.onclick = () => {
        const json = pinDebugger.exportPinJson(b.dataset.dl);
        if (!json) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], {type: 'application/json'}));
        a.download = `${b.dataset.dl}.json`;
        a.click();
      };
    }
  }
}

// Bottom dock buttons
document.getElementById('btnPhone').onclick = () => (drawerOpen ? closeDrawer() : openDrawer('story'));
document.getElementById('btnPong').onclick = () => openPong();
const castCycleIds = [...CAST_SPECS.map(c => c.id), 'grizzly'];
let castCycleIdx = 0;
document.getElementById('btnCast').onclick = () => {
  const id = castCycleIds[castCycleIdx % castCycleIds.length];
  castCycleIdx++;
  if (id === 'grizzly') {
    lookAtGrizzly();
    openScene('scene_grizzly', false);
  } else {
    const actor = castActors.get(id);
    lookAtActor(id, 'full');
    const sc = fridayScenes.find(s => (s.actorIds || []).includes(id));
    if (sc) showToast(actor.label, `${actor.sub} · Tap the gold button to interact!`);
    else showToast(actor.label, `${actor.sub} · Tap Studio for 4K Close-Up`);
  }
};
document.getElementById('btnPin').onclick = () => togglePinMode();

updateMetersUI();
refreshMinimap();

// --- Main Loop & Cinematic 14431 Drone Tour ---
let prevTime = performance.now();
let elapsed = 0;
let gossipTickAcc = 0;
let tourActive = false;
let tourT = 0;

const TOUR_POS_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(14.5, 4.2, 16.0),   // Front Driveway Fleet (FJ, M3, Golf, '90s Sedan)
  new THREE.Vector3(15.2, 3.6, 2.4),    // East Side 3-Car Garage & Driveway
  new THREE.Vector3(6.5, 3.8, -17.5),   // Backyard East overlooking Lanai & Crew
  new THREE.Vector3(-4.2, 2.4, -18.5),  // Backyard Stone Firepit & Crew Girl #3
  new THREE.Vector3(-11.5, 5.2, -11.0), // West Yard -> 2F Balcony Panorama
], true);

const TOUR_LOOK_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(6.0, 1.5, 5.0),
  new THREE.Vector3(8.5, 1.3, 2.4),
  new THREE.Vector3(-0.5, 1.4, -11.5),
  new THREE.Vector3(-3.8, 0.9, -14.0),
  new THREE.Vector3(-0.5, 2.8, -9.5),
], true);

function applyTourAt(tNorm) {
  const t = ((tNorm % 1) + 1) % 1;
  const pos = TOUR_POS_CURVE.getPointAt(t);
  const look = TOUR_LOOK_CURVE.getPointAt(t);
  player.droneMode = true;
  player.pos.copy(pos);
  const dir = look.clone().sub(pos).normalize();
  player.yaw = Math.atan2(-dir.x, -dir.z);
  player.pitch = Math.asin(Math.max(-0.92, Math.min(0.85, dir.y)));
  syncCamera();
}

function toggleCinematicTour(force) {
  tourActive = typeof force === 'boolean' ? force : !tourActive;
  tourChip?.classList.toggle('on', tourActive);
  if (tourChip) tourChip.textContent = tourActive ? 'Stop Tour ⏹' : 'Tour 🎬';
  if (tourActive) {
    closeDrawer();
    closeSceneCard();
    closeNpcChat();
    world.setCutaway(0);
    syncCutawayBtn(0);
    applyTourAt(tourT);
    showToast('Cinematic Drone Tour 🎬', 'Flying through 14431 Stamford Cir — move joystick or tap Stop anytime.', 'Knight House Cinema', 'LIVE TOUR');
  } else {
    player.droneMode = false;
  }
  if (manualMode) renderer.render(scene, camera);
  return tourActive;
}

function stepFrame(dt) {
  elapsed += dt;
  gossipTickAcc += dt;
  if (gossipTickAcc >= 12.0) {
    gossipTickAcc = 0;
    const hop = gossipEngine.propagateHop();
    if (hop?.leakMsg) pushChatMessages([hop.leakMsg]);
  }
  const reactive = audio.getReactiveLevels();
  world.updateEnvironment(dt, elapsed, gameState.meters.partyEnergy, reactive);
  if (tourActive) {
    tourT = (tourT + dt * 0.032) % 1;
    applyTourAt(tourT);
  }
  updateProximityInteract();
  updateSpeechBubbles();
  refreshMinimap();

  // Smooth Cinematic Camera Glide + Handheld Breathing when in clean backdrop mode
  if (cameraGoal) {
    cameraGoal.t += dt;
    const rawT = Math.min(1, cameraGoal.t / Math.max(0.05, cameraGoal.duration));
    const ease = 1 - Math.pow(1 - rawT, 3);
    player.pos.lerpVectors(cameraGoal.fromPos, cameraGoal.toPos, ease);
    let dyaw = cameraGoal.toYaw - cameraGoal.fromYaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    player.yaw = cameraGoal.fromYaw + dyaw * ease;
    player.pitch = cameraGoal.fromPitch + (cameraGoal.toPitch - cameraGoal.fromPitch) * ease;
    syncCamera();
    if (rawT >= 1) cameraGoal = null;
  } else if (qs.get('clean') === '1' && performance.now() - lastUserCamAt > 1800) {
    syncCamera();
    camera.position.x += Math.sin(elapsed * 0.52) * 0.045;
    camera.position.y += Math.cos(elapsed * 0.41) * 0.024;
  }

  // Player locomotion
  let mx = player.moveX;
  let my = player.moveY;
  if (player.keys.KeyW || player.keys.ArrowUp) my -= 1;
  if (player.keys.KeyS || player.keys.ArrowDown) my += 1;
  if (player.keys.KeyA || player.keys.ArrowLeft) mx -= 1;
  if (player.keys.KeyD || player.keys.ArrowRight) mx += 1;
  if (Math.abs(mx) > 0.05 || Math.abs(my) > 0.05) {
    markUserCameraControl();
    const spd = (player.droneMode ? 8.0 : 4.2) * dt;
    const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    player.pos.addScaledVector(fwd, -my * spd);
    player.pos.addScaledVector(right, mx * spd);
    player.pos.x = Math.max(-24, Math.min(24, player.pos.x));
    player.pos.z = Math.max(-24, Math.min(28, player.pos.z));
    // Walkable 1F <-> Center Staircase <-> 2F Elevation (stairs climb RIGHT x=+1.1 -> LEFT x=-3.5 at z=0.4..1.7)
    if (!player.droneMode) {
      const px = player.pos.x, pz = player.pos.z;
      if (pz >= 0.38 && pz <= 1.72 && px >= -3.65 && px <= 1.25) {
        const t = Math.max(0, Math.min(1, (1.10 - px) / 4.55));
        player.pos.y = 1.75 + t * 3.30; // Smoothly walks up from 1.75m (1F) to 5.05m (2F)!
      } else if (player.pos.y > 3.4) {
        // Stay at Floor 2 height while inside 2F footprint or 2F balcony
        if (px < -8.8 || px > 6.6 || pz < -10.6 || pz > 7.2) player.pos.y = 1.75;
        else player.pos.y = 5.05;
      } else {
        player.pos.y = 1.75;
      }
    }
    syncCamera();
  }

  // Live 3D Cast stroll, Living Idle breathing & beat-reactive party groove (zero stiff A-poses!)
  const partyGrooveOn = gameState.lightingPreset === '11PM_Rager_Night' || reactive.bass > 0.30;
  for (const actor of castActors.values()) {
    if (!actor.loaded || !actor.mixer) continue;
    const applyRelaxedStand = () => {
      if (actor.actions.Idle) {
        if (actor.activeAnim !== 'Idle') setActorAnim(actor, 'Idle', actor.phase);
        actor.mixer.update(dt);
      } else if (actor.actions.Walk) {
        const clip = actor.actions.Walk.getClip();
        const midTime = (clip?.duration || 1.0) * 0.25;
        setActorAnim(actor, 'Walk', midTime);
      }
      if (actor.model && actor.baseScale && !actor.actions.Idle) {
        actor.model.scale.y = actor.baseScale * (1 + Math.sin(elapsed * 2.1 + actor.phase * 6) * 0.008);
      }
      const head = actor.rigBones?.head || actor.rigBones?.neck;
      const headRest = actor.rigRest?.head || actor.rigRest?.neck;
      if (head && headRest) {
        head.rotation.y = headRest.y + Math.sin(elapsed * 1.15 + actor.phase * 8) * 0.11;
        head.rotation.x = headRest.x + Math.cos(elapsed * 1.7 + actor.phase * 5) * 0.04;
      }
    };

    if (actor.staged) {
      applyRelaxedStand();
    } else if (actor.strolling && (actor.activeAnim === 'Walk' || actor.activeAnim === 'Idle')) {
      const tw = actor.waypointsVec[actor.wpIndex];
      const to = tw.clone().sub(actor.group.position);
      to.y = 0;
      const d = to.length();
      if (actor.pauseTimer > 0) {
        actor.pauseTimer -= dt;
        applyRelaxedStand();
      } else if (d < 0.35) {
        actor.wpIndex = (actor.wpIndex + 1) % actor.waypointsVec.length;
        actor.pauseTimer = 3.2;
        applyRelaxedStand();
      } else {
        if (actor.activeAnim !== 'Walk' && actor.actions.Walk) setActorAnim(actor, 'Walk');
        if (actor.model && actor.baseScale) actor.model.scale.y = actor.baseScale;
        to.normalize();
        actor.group.position.addScaledVector(to, (actor.walkSpeed || 0.98) * dt);
        const gy = Math.atan2(to.x, to.z);
        let diff = gy - actor.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        actor.group.rotation.y += diff * Math.min(1, dt * 5);
        actor.mixer.update(dt);
      }
    } else if (actor.activeAnim !== 'Rest') {
      actor.mixer.update(dt);
    }
    if (actor.model) {
      const inPartyZone = actor.group.position.z < 2 && actor.group.position.z > -15 && actor.group.position.y < 3;
      if (partyGrooveOn && inPartyZone) {
        actor.model.position.y = actor.baseY + Math.abs(Math.sin(elapsed * 6.8 + actor.phase * 7)) * (0.018 + reactive.bass * 0.032);
      } else {
        actor.model.position.y = actor.baseY;
      }
    }
  }

  // Grizzly roaming AI
  if (grizzly.zoomieTimer > 0) {
    grizzly.zoomieTimer -= dt;
    if (grizzly.zoomieTimer <= 0) setGrizzlyAnim('Walk');
  }
  const targetWp = grizzly.waypoints[grizzly.wpIndex];
  const toWp = targetWp.clone().sub(grizzly.group.position);
  toWp.y = 0;
  const dist = toWp.length();
  if (grizzly.pauseTimer > 0 && grizzly.zoomieTimer <= 0) {
    grizzly.pauseTimer -= dt;
  } else if (dist < 0.35) {
    grizzly.wpIndex = (grizzly.wpIndex + 1) % grizzly.waypoints.length;
    grizzly.pauseTimer = grizzly.zoomieTimer > 0 ? 0 : 1.6;
  } else {
    const spd = grizzly.zoomieTimer > 0 ? 3.2 : grizzly.speed;
    toWp.normalize();
    grizzly.group.position.addScaledVector(toWp, spd * dt);
    const goalYaw = Math.atan2(toWp.x, toWp.z);
    let diff = goalYaw - grizzly.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    grizzly.group.rotation.y += diff * Math.min(1, dt * 6);
  }
  if (grizzly.mixer) {
    grizzly.mixer.update(dt * (grizzly.zoomieTimer > 0 ? 1.5 : 1.0));
  }
  if (grizzly.loaded && grizzly.bones) {
    const wagRate = grizzly.zoomieTimer > 0 ? 15.0 : 7.5;
    const wagAmp = grizzly.zoomieTimer > 0 ? 0.34 : 0.2;
    for (const [bn, mult] of [['joint_12', 0.6], ['joint_11', 0.9], ['joint_10', 1.1], ['joint_09', 1.2]]) {
      const b = grizzly.bones[bn], r0 = grizzly.restRot[bn];
      if (b && r0) b.rotation.y = r0.y + Math.sin(elapsed * wagRate - mult) * wagAmp * mult;
    }
    const neck = grizzly.bones.joint_32, nr0 = grizzly.restRot.joint_32;
    if (neck && nr0) {
      neck.rotation.y = nr0.y + Math.sin(elapsed * 1.4) * 0.14;
      neck.rotation.x = nr0.x + Math.sin(elapsed * 2.4) * 0.05;
    }
    const moving = grizzly.pauseTimer <= 0 || grizzly.zoomieTimer > 0;
    if (grizzly.model) {
      const stride = moving ? Math.abs(Math.sin(elapsed * (grizzly.zoomieTimer > 0 ? 13 : 8))) * 0.045 : Math.sin(elapsed * 2.2) * 0.008;
      grizzly.model.position.y = grizzly.baseY + stride;
    }
  }

  venues3d.update(elapsed);
  updateHotspotProximity();

  pinDebugger.recordSample(performance.now(), {
    playerPos: [Number(player.pos.x.toFixed(2)), Number(player.pos.y.toFixed(2)), Number(player.pos.z.toFixed(2))],
    yaw: Number(player.yaw.toFixed(2)),
    lighting: gameState.lightingPreset,
    heat: gameState.meters.houseHeat,
    party: gameState.meters.partyEnergy,
  });
}

function animate(now) {
  if (isSoftwareGl) setTimeout(() => requestAnimationFrame(animate), 320);
  else requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  if (venueBackdropActive) return;
  if (!pinDebugger.paused) stepFrame(dt);
  renderer.render(scene, camera);
}

if (!manualMode) {
  requestAnimationFrame(animate);
} else {
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (!venueBackdropActive) renderer.render(scene, camera);
});

function setExploreMode(on) {
  const active = Boolean(on);
  document.body.classList.toggle('explore-on', active);
  if (active) {
    twoShotActive = false;
    cameraGoal = null;
    player.droneMode = false;
    if (tourActive) toggleCinematicTour(false);
    markUserCameraControl();
  }
  updateHotspotProximity();
}

function captureSnapData() {
  if (cameraGoal) {
    player.pos.copy(cameraGoal.toPos);
    player.yaw = cameraGoal.toYaw;
    player.pitch = cameraGoal.toPitch;
    cameraGoal = null;
    syncCamera();
  }
  if (!venueBackdropActive) renderer.render(scene, camera);
  let photo = null;
  try {
    const srcW = canvas.width || 1280;
    const srcH = canvas.height || 720;
    const scale = Math.min(1, 720 / Math.max(1, srcW));
    const outCanvas = document.createElement('canvas');
    outCanvas.width = Math.max(320, Math.round(srcW * scale));
    outCanvas.height = Math.max(180, Math.round(srcH * scale));
    const ctx = outCanvas.getContext('2d');
    if (ctx) {
      if (venueBackdropActive) {
        const img = document.getElementById('venueBackdropImg');
        if (img?.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, outCanvas.width, outCanvas.height);
        else ctx.drawImage(canvas, 0, 0, outCanvas.width, outCanvas.height);
      } else {
        ctx.drawImage(canvas, 0, 0, outCanvas.width, outCanvas.height);
      }
      for (const q of [0.78, 0.65, 0.52]) {
        const url = outCanvas.toDataURL('image/jpeg', q);
        photo = url;
        if (url.length < 130000) break;
      }
    }
  } catch {
    photo = null;
  }
  const withIds = [];
  if (!venueBackdropActive) {
    const W = window.innerWidth || 1280;
    const H = window.innerHeight || 720;
    for (const actor of castActors.values()) {
      if (!actor.loaded || !actor.group.visible) continue;
      if (player.pos.distanceTo(actor.group.position) > 15) continue;
      _projVec.set(actor.group.position.x, actor.group.position.y + 1.2, actor.group.position.z).project(camera);
      if (_projVec.z >= 1 || _projVec.z < -1) continue;
      const sx = (_projVec.x * 0.5 + 0.5) * W;
      const sy = (-_projVec.y * 0.5 + 0.5) * H;
      if (sx >= 20 && sx <= W - 20 && sy >= 40 && sy <= H - 40) {
        const meta = directorBridge?.getActorMeta?.(actor.id);
        if (meta?.dirId && !withIds.includes(meta.dirId)) withIds.push(meta.dirId);
      }
    }
  }
  return { photo, with: withIds, room: activeRoomHint || null };
}

directorBridge = createDirector3DBridge({
  castActors,
  grizzly,
  setGrizzlyAnim,
  world,
  setLighting,
  updateMetersUI,
  pushChatMessages,
  showToast,
  getGameState: () => gameState,
  glideToRoom,
  stageCastForRoom,
  setVenueBackdrop,
  setVenueStage,
  focusChoiceTwoShot,
  clearChoiceTwoShot,
  setExploreMode,
  captureSnap: captureSnapData,
  canAutoCamera: () => !document.body.classList.contains('explore-on') && performance.now() - lastUserCamAt > 10000,
});
directorBridge.connect();

// Deterministic verification hooks for headless renders
window.__kh = {
  directorBridge,
  setLighting,
  jumpToRoom,
  glideToRoom,
  stageCastForRoom,
  setVenueBackdrop,
  setVenueStage,
  getActiveVenue3d: () => activeVenue3d,
  focusChoiceTwoShot,
  clearChoiceTwoShot,
  setExploreMode,
  setForensicsMode(on) { directorBridge?.setForensicsMode?.(Boolean(on)); renderer.render(scene, camera); },
  getActiveHotspot: () => activeHotspot?.action || null,
  triggerActiveHotspot: () => { if (activeHotspot?.action) triggerHotspotAction(activeHotspot.action); },
  isSheriffCruiserVisible: () => Boolean(world.isSheriffCruiserVisible?.()),
  captureSnapData,
  setHeatLevel(s) { world.setHeatLevel?.(s); },
  setPose(x, y, z, lx, ly, lz) {
    player.droneMode = false;
    world.setCutaway(0);
    syncCutawayBtn(0);
    player.pos.set(x, y, z);
    const dir = new THREE.Vector3(lx - x, ly - y, lz - z).normalize();
    player.yaw = Math.atan2(-dir.x, -dir.z);
    player.pitch = Math.asin(Math.max(-0.92, Math.min(0.85, dir.y)));
    syncCamera();
    camera.updateMatrixWorld(true);
    updateHotspotProximity();
    updateSpeechBubbles();
    refreshMinimap();
    renderer.render(scene, camera);
  },
  lookAtGrizzly,
  lookAtJulia,
  lookAtActor,
  lookAtPoolParty,
  setActorAnim(id, name, stepSec = 0) {
    const a = castActors.get(id);
    if (!a) return;
    a.strolling = false;
    setActorAnim(a, name, stepSec);
    renderer.render(scene, camera);
  },
  setJuliaAnim(name, stepSec = 0) {
    const a = castActors.get('julia');
    if (!a) return;
    a.strolling = false;
    setActorAnim(a, name, stepSec);
    renderer.render(scene, camera);
  },
  setSkinEnabled(on) { skinSystem.setEnabled(on); renderer.render(scene, camera); },
  setCutaway(on) { world.setCutaway(on); renderer.render(scene, camera); },
  step(sec = 0.5) { stepFrame(sec); renderer.render(scene, camera); },
  triggerEvent: sendEvent,
  openDrawer,
  closeDrawer,
  openScene,
  closeSceneCard,
  openPong,
  closePong,
  autoSinkPong: () => pongGame.autoSinkDemoShot(),
  stepPongForQa: sec => pongGame.stepForQa(sec),
  openDj,
  closeDj,
  demoDjDrop: () => djMixer.demoPerfectDropForQa(),
  finishDjSet: () => djMixer.finishSet(),
  openDrive,
  closeDrive,
  setDriveRoute: r => sr528Game.setRoute(r),
  demoDriveSunset: routeId => sr528Game.demoSunsetCruiseForQa(routeId),
  takeSnap,
  closeSnap,
  callCrewForSnap,
  openNpcChat,
  closeNpcChat,
  sendNpcChat,
  toggleCinematicTour,
  setTourProgress(t) { tourT = t; applyTourAt(t); renderer.render(scene, camera); },
  timelineCount: () => partyTimeline.getEntries().length,
  openSocialWeb(focusId = 'melanie') {
    window.__khSelectedWebId = focusId;
    castFilter = 'web';
    openDrawer('cast');
  },
  enterMorningAfter,
  exitMorningAfter,
  inspectEvidence,
  cleanEvidence,
  plantRumor: (text, sourceId = 'dustin') => {
    const r = gossipEngine.plantRumor({text, sourceId, severity: 2});
    partyTimeline.addEntry({
      time: currentNightSlot().time,
      tag: 'RUMOR 🗣️',
      title: 'Started House Rumor',
      detail: `"${text}"`,
      color: '#ff3d7f',
    });
    return r;
  },
  tickGossip: (steps = 3) => {
    const hops = [];
    for (let i = 0; i < steps; i++) {
      const h = gossipEngine.propagateHop();
      if (h) hops.push(h);
    }
    if (drawerOpen) renderDrawer();
    return hops.length;
  },
  gossipSummary: () => ({count: gossipEngine.getActiveRumors().length, edges: gossipEngine.getEdges().length}),
  toggleMicSync,
  reactiveLevels: () => audio.getReactiveLevels(),
  openPartyPass: () => partyPass.open(),
  demoPartyPass: () => partyPass.demoLeaderboardForQa(),
  closePartyPass: () => partyPass.close(),
  toggleMinimap,
  openEnding,
  closeEnding,
  toggleAudio,
  chatCount: () => chatMessages.length,
  unreadChat: () => unreadChat,
  async dropCenterPin(comment) {
    togglePinMode(true);
    return handlePinTap(window.innerWidth / 2, window.innerHeight / 2, comment);
  },
  grizzlyLoaded: () => grizzly.loaded,
  grizzlyStats: () => grizzly.modelStats,
  juliaLoaded: () => Boolean(castActors.get('julia')?.loaded),
  juliaStats: () => castActors.get('julia')?.modelStats || null,
  houseLoaded: () => Boolean(world.isReady?.()),
  heroPropsLoaded: () => [...(world.heroPropsLoaded || [])],
  pickableNames: () => [...new Set(world.pickables.map((p) => p?.name).filter(Boolean))],
  castLoadedCount: () => loadedCastCount,
  castExpectedCount: () => CAST_SPECS.length,
  castStats: () => Object.fromEntries([...castActors.entries()].map(([k, v]) => [k, v.modelStats])),
  state: () => gameState,
  pins: () => pinDebugger.pins,
  captureDataUrl: () => { renderer.render(scene, camera); return canvas.toDataURL('image/png'); },
};
world.readyPromise?.then(() => renderer.render(scene, camera));
