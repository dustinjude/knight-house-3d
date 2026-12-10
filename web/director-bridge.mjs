// Live SSE & REST Bridge between the 3D WebGL Knight House Scene and the Consequence Director Server (/api/stream).
// Falls back silently to standalone mode (e.g. static Netlify preview) when /api/state is not serving a Director view.
import { PLAYABLE_3D_VENUES, normalize3dVenueId, VENUE_STAGE_SLOTS } from './venues-3d.mjs';

export const DIRECTOR_TO_ACTOR = {
  julia: 'julia',
  melanie: 'sister_a',
  lianna: 'hero_lianna',
  kelsey: 'hero_kelsey',
  taran: 'hero_taran',
  jason: 'crew_guy4',
  chance: 'crew_guy3',
  somaya: 'crew_girl6',
  sara: 'hero_sara',
  amanda: 'crew_girl4',
  trevor: 'crew_guy8',
  roddy: 'crew_guy5',
  johannes: 'crew_guy7',
  dustin: 'crew_guy9',
  leah: 'crew_girl3',
  izzy: 'hero_izzy',
  caroline: 'crew_girl5',
  adriana: 'crew_girl7',
  lisa: 'crew_girl8',
  camille: 'crew_girl9',
  celeste: 'crew_girl10',
  mikey: 'hero_mikey',
  ryan: 'crew_guy1',
  alysia: 'crew_girl2',
  joey: 'crew_guy2',
  brittany: 'crew_girl1',
  sean: 'crew_guy6',
  rachel_main: 'sister_b',
};

export const ACTOR_TO_DIRECTOR = Object.fromEntries(
  Object.entries(DIRECTOR_TO_ACTOR).map(([dirId, actId]) => [actId, dirId]),
);

const CLUTTER_SPOTS = [
  { kind: 'cups', x: 8.6, z: 2.4 },
  { kind: 'cups', x: 2.6, z: -2.4 },
  { kind: 'cups', x: -0.8, z: -3.5 },
  { kind: 'moved_chair', x: -2.2, z: -12.8 },
  { kind: 'cups', x: 1.4, z: -12.2 },
  { kind: 'moved_chair', x: -4.2, z: -13.6 },
  { kind: 'cups', x: -1.8, z: 3.4 },
  { kind: 'tire_tracks', x: 3.8, z: 11.5 },
];

export function lightingForView(view) {
  const mins = Number(view?.date?.minutes ?? 1170);
  const energy = Number(view?.world?.partyEnergy ?? 42);
  if (view?.scenario) {
    if (mins >= 1470 || (mins >= 60 && mins < 390)) return '230AM_Aftermath';
    if (mins >= 1260 || energy >= 62) return '11PM_Rager_Night';
    if (mins >= 600 && mins < 1020) return 'Sunday_Noon_Recovery';
    return 'Golden_Hour_PreGame';
  }
  const slot = view?.date?.slot;
  if (slot === 'morning' || slot === 'afternoon') return 'Sunday_Noon_Recovery';
  if (slot === 'night') return '11PM_Rager_Night';
  return 'Golden_Hour_PreGame';
}

export function clutterForMess(mess = 0) {
  const count = Math.max(0, Math.min(CLUTTER_SPOTS.length, Math.floor(Number(mess || 0) / 12)));
  return CLUTTER_SPOTS.slice(0, count);
}

const ACTION_TO_REACTION = {
  pet_grizzly: 'pet_fed',
  toss_treat: 'pet_fed',
  cleanup_mess: 'cleaned_up',
  crank_bass: 'noise_complaint',
  park_on_lawn: 'broke_item',
  beer_pong_challenge: 'beer_pong_win',
  invite_dustin_group: 'invited_crashers',
  spontaneous_road_trip: 'drove_home',
};

export const VENUE_BACKDROPS = {
  chillers_rooftop: './venues/chillers_rooftop.jpg',
  aero_rooftop: './venues/aero_rooftop.jpg',
  world_of_beer: './venues/sports_bar.jpg',
  hooters_ucf: './venues/sports_bar.jpg',
  sports_bar: './venues/sports_bar.jpg',
  knights_pub: './venues/sports_bar.jpg',
  lazy_moon: './venues/downtown_orlando.jpg',
  campus_dive: './venues/sports_bar.jpg',
  campus_cantina: './venues/sports_bar.jpg',
  bounce_house: './venues/bounce_house.jpg',
  tampa_away_stadium: './venues/bounce_house.jpg',
  memory_mall_tailgate: './venues/memory_mall.jpg',
  ucf_campus: './venues/memory_mall.jpg',
  wekiwa_springs: './venues/memory_mall.jpg',
  tinker_field: './venues/edc_orlando.jpg',
  festival_grounds: './venues/edc_orlando.jpg',
  warehouse_rave: './venues/edc_orlando.jpg',
  concert_venue: './venues/edc_orlando.jpg',
  downtown_club: './venues/aero_rooftop.jpg',
  wall_st_plaza: './venues/downtown_orlando.jpg',
  orange_ave: './venues/downtown_orlando.jpg',
  lake_eola: './venues/downtown_orlando.jpg',
  brunch_spot: './venues/downtown_orlando.jpg',
  late_night_tacos: './venues/downtown_orlando.jpg',
  parade_route: './venues/downtown_orlando.jpg',
  cocoa_beach_pier: './venues/cocoa_beach.jpg',
  cocoa_beach_house: './venues/cocoa_beach.jpg',
  cocoa_beach_strip: './venues/cocoa_beach.jpg',
  pool_bar: './venues/cocoa_beach.jpg',
  sr_528: './venues/cocoa_beach.jpg',
  i4_west: './venues/cocoa_beach.jpg',
  car_ride: './venues/downtown_orlando.jpg',
};

const ROOM_STAGE_SLOTS = {
  pool: {
    lookAt: [-0.8, 0.2, -13.0],
    slots: [
      [3.2, 0.10, -13.6],
      [-3.4, 0.10, -12.6],
      [4.4, 0.10, -12.3],
      [-4.7, 0.10, -11.5],
      [-2.2, 3.40, -8.65],
      [1.4, 3.40, -8.65],
    ],
  },
  lanai: {
    lookAt: [-0.8, 0.2, -12.6],
    slots: [
      [3.1, 0.10, -13.2],
      [-3.5, 0.10, -12.4],
      [4.3, 0.10, -12.0],
      [-4.8, 0.10, -11.6],
      [-2.0, 3.40, -8.65],
      [1.6, 3.40, -8.65],
    ],
  },
  firepit: {
    lookAt: [-4.2, 0.3, -14.2],
    slots: [
      [-5.6, 0.10, -13.4],
      [-3.1, 0.10, -13.0],
      [-5.2, 0.10, -15.4],
      [-2.6, 0.10, -14.8],
      [-4.1, 0.10, -12.3],
      [-1.7, 0.10, -13.9],
    ],
  },
  dj: {
    lookAt: [-1.4, 0.2, -3.4],
    slots: [
      [-0.4, 0.20, -3.6],
      [-1.8, 0.20, -3.5],
      [0.9, 0.20, -3.8],
      [-2.3, 0.20, -2.3],
      [1.4, 0.20, -2.5],
      [-0.6, 0.20, -2.2],
    ],
  },
  kitchen: {
    lookAt: [3.8, 0.2, -1.6],
    slots: [
      [3.4, 0.20, -1.9],
      [4.5, 0.20, -2.5],
      [2.5, 0.20, -2.6],
      [3.7, 0.20, -3.8],
      [2.3, 0.20, -1.1],
      [4.7, 0.20, -1.1],
    ],
  },
  pong: {
    lookAt: [8.6, 0.2, 2.4],
    slots: [
      [8.6, 0.20, 0.6],
      [8.6, 0.20, 4.2],
      [7.3, 0.20, 1.8],
      [9.9, 0.20, 2.9],
      [7.4, 0.20, 3.3],
      [9.8, 0.20, 1.4],
    ],
  },
  balcony: {
    lookAt: [-1.2, 3.4, -8.5],
    slots: [
      [-2.6, 3.40, -8.6],
      [-1.0, 3.40, -8.5],
      [0.8, 3.40, -8.6],
      [-4.2, 3.40, -8.5],
      [2.4, 3.40, -8.5],
    ],
  },
  movie: {
    lookAt: [-2.3, 3.4, -4.6],
    slots: [
      [-3.1, 3.40, -2.6],
      [-1.6, 3.40, -2.6],
      [-3.5, 3.40, -3.8],
      [-1.3, 3.40, -3.8],
    ],
  },
  exterior: {
    lookAt: [0.0, 0.2, 12.2],
    slots: [
      [-1.6, 0.08, 12.4],
      [0.2, 0.08, 13.0],
      [1.8, 0.08, 12.2],
      [-2.9, 0.08, 11.8],
      [3.2, 0.08, 13.4],
    ],
  },
};

export function detectRoomFromView(view, textHint = '') {
  const s = `${textHint || ''} ${view?.scenario?.phase?.label || ''} ${view?.scenario?.title || ''}`.toLowerCase();
  if (/pong|garage|keg|cups|red cup/.test(s)) return 'pong';
  if (/firepit|fire pit|bonfire|embers|chairs/.test(s)) return 'firepit';
  if (/kitchen|island|shots|fridge|counter|breakfast|snack|pizza/.test(s)) return 'kitchen';
  if (/dj|aux|speaker|living room|sectional|bass|dance|turntable/.test(s)) return 'dj';
  if (/balcony|upstairs deck|railing/.test(s)) return 'balcony';
  if (/movie room|projector|theater/.test(s)) return 'movie';
  if (/driveway|front lawn|curb|street|arrival|boxes|mattress|stairs/.test(s)) return 'exterior';
  if (/pool|Float|swim|patio|lanai/.test(s)) return 'pool';
  if (view?.scenario) return 'lanai';
  return 'pool';
}

export function createDirector3DBridge({
  castActors,
  grizzly,
  setGrizzlyAnim,
  world,
  setLighting,
  updateMetersUI,
  pushChatMessages,
  showToast,
  getGameState,
  glideToRoom,
  stageCastForRoom,
  setVenueBackdrop,
  setVenueStage,
  focusChoiceTwoShot,
  clearChoiceTwoShot,
  canAutoCamera,
  setExploreMode,
  captureSnap,
}) {
  let active = false;
  let latestView = null;
  let es = null;
  let lastAutoRoom = null;
  let manualRoomOverride = null; // null = 'auto'
  let manualVenueOverride = null; // null | 'knight_house' | 'chillers_rooftop' | 'wall_st_plaza'
  let manualForensics = false;
  let forensicsDayKey = null;
  const cleanedClueIds = new Set();
  let lastChoiceKey = null;
  let lastNarrationHint = '';
  const liveSpeech = new Map(); // actorId -> { name, text, until }

  function buildForensicClues(view) {
    const mess = Number(view?.world?.mess ?? 25);
    const lastTitle = view?.lastNight?.title || 'last night';
    const base = [
      { id: 'f_pizza', kind: 'pizza', pos: [3.4, 0.20, -0.4], title: 'Cold 2 AM Pizza Box', detail: `Left open on the kitchen island after ${lastTitle}.` },
      { id: 'f_cups', kind: 'cups', pos: [8.4, 0.20, 2.9], title: 'Garage Pong Cup Graveyard', detail: 'Red Solo cups stacked three high beside the garage cooler.' },
      { id: 'f_note', kind: 'note', pos: [-1.1, 0.20, -2.5], title: 'Mystery Burner Receipt', detail: 'A screenshot note left near the living room aux table.' },
      { id: 'f_jacket', kind: 'jacket', pos: [-3.4, 0.20, -13.2], title: 'Forgotten Denim Jacket', detail: 'Draped over an Adirondack chair by the backyard firepit.' },
      { id: 'f_hoa', kind: 'hoa', pos: [3.6, 0.08, 11.4], title: 'Front Lawn Tire Tracks', detail: 'Fresh ruts across the curb grass—clean before Kelsey sees.' },
    ];
    const count = manualForensics ? base.length : Math.max(2, Math.min(base.length, Math.ceil(mess / 18)));
    return base.slice(0, count).map((c) => ({ ...c, cleaned: cleanedClueIds.has(c.id) }));
  }

  function syncForensics(view) {
    const dayKey = view?.date?.iso || 'day0';
    if (dayKey !== forensicsDayKey) {
      forensicsDayKey = dayKey;
      cleanedClueIds.clear();
    }
    const mess = Number(view?.world?.mess ?? 0);
    const isDaytime = !view?.scenario && (view?.date?.slot === 'morning' || view?.date?.slot === 'afternoon');
    const activeForensics = Boolean(manualForensics || (isDaytime && (mess >= 20 || view?.lastNight)));
    world?.syncForensicEvidence?.(activeForensics ? buildForensicClues(view) : [], activeForensics);
  }

  function pickStagedCast(view, roomKey, hintText) {
    const cfg = VENUE_STAGE_SLOTS[roomKey] || ROOM_STAGE_SLOTS[roomKey] || ROOM_STAGE_SLOTS.pool;
    const present = view?.scenario?.present;
    const candidates = (view?.cast || []).filter((c) => {
      if (c.isPet || !DIRECTOR_TO_ACTOR[c.id]) return false;
      if (present) return present.includes(c.id);
      return c.isResident || (c.rel?.trust ?? 0) >= 62 || c.id === 'julia';
    });
    const lowerHint = String(hintText || '').toLowerCase();
    candidates.sort((a, b) => {
      const aLoaded = castActors.get(DIRECTOR_TO_ACTOR[a.id])?.loaded ? 1 : 0;
      const bLoaded = castActors.get(DIRECTOR_TO_ACTOR[b.id])?.loaded ? 1 : 0;
      if (aLoaded !== bLoaded) return bLoaded - aLoaded;
      const aHit = lowerHint.includes(a.name?.toLowerCase() || a.id) ? 1 : 0;
      const bHit = lowerHint.includes(b.name?.toLowerCase() || b.id) ? 1 : 0;
      if (aHit !== bHit) return bHit - aHit;
      return (b.isResident ? 1 : 0) - (a.isResident ? 1 : 0);
    });
    const chosen = candidates.slice(0, cfg.slots.length);
    return chosen.map((c, idx) => {
      const pos = cfg.slots[idx];
      let lookAt = cfg.lookAt;
      if (pos[1] > 2.5) lookAt = [pos[0], 3.4, -16.0];
      else if (idx === 0 && cfg.slots[2]) lookAt = cfg.slots[2];
      else if (idx === 2) lookAt = cfg.slots[0];
      else if (idx === 1 && cfg.slots[3]) lookAt = cfg.slots[3];
      else if (idx === 3) lookAt = cfg.slots[1];
      return {
        actorId: DIRECTOR_TO_ACTOR[c.id],
        pos,
        lookAt,
      };
    });
  }

  function pickChoiceActors(view, choice, hintText) {
    const text = `${choice?.prompt || ''} ${hintText || ''}`.toLowerCase();
    const present = view?.scenario?.present;
    const pool = (view?.cast || []).filter((c) => {
      const actId = DIRECTOR_TO_ACTOR[c.id];
      if (!actId || c.isPet) return false;
      const actor = castActors.get(actId);
      if (!actor?.loaded || !actor.group.visible) return false;
      return !present || present.includes(c.id);
    });
    const matched = pool.filter((c) => {
      const nm = String(c.name || c.displayName || '').toLowerCase();
      return nm && text.includes(nm);
    });
    const ordered = [...matched, ...pool.filter((c) => !matched.includes(c))];
    return ordered.slice(0, 2).map((c) => DIRECTOR_TO_ACTOR[c.id]);
  }

  function syncEnvironmentAndStage(view, hintText = '') {
    const rawVenueId = manualVenueOverride || view?.scenario?.venue?.id || 'knight_house';
    if (PLAYABLE_3D_VENUES.has(rawVenueId)) {
      const norm = normalize3dVenueId(rawVenueId);
      setVenueBackdrop?.({ active: false });
      setVenueStage?.(norm);
      stageCastForRoom?.(pickStagedCast(view, norm, hintText || lastNarrationHint));
      return;
    }
    setVenueStage?.('knight_house');

    const backdropSrc = rawVenueId !== 'knight_house' ? (VENUE_BACKDROPS[rawVenueId] || './venues/downtown_orlando.jpg') : '';
    if (backdropSrc) {
      setVenueBackdrop?.({ active: true, src: backdropSrc, tint: view?.scenario?.venue?.palette });
      return;
    }
    setVenueBackdrop?.({ active: false });

    const autoRoom = detectRoomFromView(view, hintText || lastNarrationHint);
    const targetRoom = manualRoomOverride || autoRoom;
    if (!manualRoomOverride && autoRoom !== lastAutoRoom) {
      lastAutoRoom = autoRoom;
      if (!canAutoCamera || canAutoCamera()) {
        glideToRoom?.(autoRoom, 1.15);
      }
    }
    stageCastForRoom?.(pickStagedCast(view, targetRoom, hintText || lastNarrationHint));
  }

  function applyView(view, hintText = '') {
    if (!view) return;
    active = true;
    latestView = view;
    const gs = getGameState();
    if (gs?.meters && view.world) {
      gs.meters.houseHeat = Number(view.world.houseHeat ?? gs.meters.houseHeat);
      gs.meters.partyEnergy = Number(view.world.partyEnergy ?? gs.meters.partyEnergy);
      gs.meters.campusRep = Number(view.world.campusRep ?? gs.meters.campusRep);
      const kelsey = (view.cast || []).find((c) => c.id === 'kelsey');
      if (kelsey?.rel?.trust != null) gs.meters.kelseyPatience = kelsey.rel.trust;
    }

    // Sync lighting preset from live clock + party energy
    const preset = lightingForView(view);
    if (gs && gs.lightingPreset !== preset) {
      setLighting(preset);
    }

    // Sync persistent 3D house clutter, Morning-After 3D Forensics & Wanted Heat / Sheriff Cruiser
    world.syncClutter(clutterForMess(view.world?.mess ?? 0));
    syncForensics(view);
    const wh = Number(view.world?.houseHeat ?? 0);
    const wd = Number(view.world?.drama ?? 0);
    let stars = wh >= 80 ? 5 : wh >= 62 ? 4 : wh >= 44 ? 3 : wh >= 24 ? 2 : wh >= 10 ? 1 : 0;
    if (wd >= 75 && stars < 4) stars = Math.min(4, stars + 1);
    world?.setHeatLevel?.({ stars, houseHeat: wh, drama: wd });

    // Sync 3D cast visibility & labels from live cast / scenario.present
    const castById = new Map((view.cast || []).map((c) => [c.id, c]));
    const presentSet = view.scenario?.present ? new Set(view.scenario.present) : null;
    for (const [dirId, actId] of Object.entries(DIRECTOR_TO_ACTOR)) {
      const actor = castActors.get(actId);
      if (!actor) continue;
      const person = castById.get(dirId);
      if (person?.displayName) actor.directorName = person.displayName;
      if (presentSet) {
        actor.group.visible = presentSet.has(dirId);
      } else {
        // Daytime at the house: show residents + closest friends so the house feels alive
        actor.group.visible = Boolean(person?.isResident || (person?.rel?.trust ?? 0) >= 62 || actId === 'julia');
      }
    }
    if (grizzly?.group) {
      const isHouseStage = !PLAYABLE_3D_VENUES.has(manualVenueOverride || view?.scenario?.venue?.id || 'knight_house');
      grizzly.group.visible = isHouseStage && (presentSet ? presentSet.has('grizzly') || view.scenario?.hosted !== false : true);
    }

    syncEnvironmentAndStage(view, hintText);

    // Close-up two-shot 3D camera framing during active choice beats
    const choice = view.scenario?.choice || null;
    if (choice && choice.prompt) {
      const cKey = `${view.scenario.id}|${choice.prompt}`;
      if (cKey !== lastChoiceKey) {
        lastChoiceKey = cKey;
        const focusIds = pickChoiceActors(view, choice, hintText || lastNarrationHint);
        if (focusIds.length && (!canAutoCamera || canAutoCamera()) && !manualRoomOverride) {
          focusChoiceTwoShot?.(focusIds, { duration: 0.82 });
          const lead = focusIds[0];
          const leadMeta = getActorMeta(lead);
          if (leadMeta) {
            const snippet = choice.prompt.length > 76 ? `${choice.prompt.slice(0, 73)}…` : choice.prompt;
            liveSpeech.set(lead, { name: leadMeta.name, text: snippet, until: performance.now() + 7500 });
          }
        }
      }
    } else if (lastChoiceKey !== null) {
      lastChoiceKey = null;
      clearChoiceTwoShot?.();
    }

    // Update top status tag with real 2012-13 calendar date + scenario
    updateMetersUI();
    const statusEl = document.getElementById('statusTag');
    if (statusEl && view.date) {
      const where = view.scenario ? ` · ${view.scenario.title}` : '';
      statusEl.textContent = `${view.date.label} · ${view.date.time}${where}`;
    }
  }

  function handleOutputs(outputs = []) {
    if (!Array.isArray(outputs) || !outputs.length) return;
    const now = performance.now();
    const chatRows = [];
    for (const out of outputs) {
      if (out.type === 'narration' && out.text) {
        lastNarrationHint = out.text;
        const tag = latestView?.scenario?.phase?.label || (latestView?.scenario?.title ?? 'HOUSE');
        showToast(latestView?.scenario?.title || 'Knight House', out.text, latestView?.date?.time || '', tag);
        const lower = out.text.toLowerCase();
        const present = latestView?.scenario?.present || [];
        for (const c of latestView?.cast || []) {
          const actId = DIRECTOR_TO_ACTOR[c.id];
          if (!actId || (present.length && !present.includes(c.id))) continue;
          const first = String(c.name || c.displayName || '').toLowerCase();
          if (first && lower.includes(first) && !liveSpeech.has(actId)) {
            const snippet = out.text.length > 72 ? `${out.text.slice(0, 69)}…` : out.text;
            liveSpeech.set(actId, { name: c.displayName || c.name, text: snippet, until: now + 4500 });
            break;
          }
        }
      } else if (out.type === 'chat' && out.message?.text) {
        const fromId = out.message.from;
        const person = (latestView?.cast || []).find((c) => c.id === fromId);
        const sender = person?.displayName || fromId;
        chatRows.push({ sender, color: '#38e8ff', text: out.message.text });
        const actId = DIRECTOR_TO_ACTOR[fromId];
        if (actId) {
          liveSpeech.set(actId, { name: sender, text: out.message.text, until: now + 14000 });
        }
      } else if (out.type === 'reaction' && out.reaction) {
        const r = out.reaction;
        const fromId = r.speakerId || r.targetId;
        const actId = DIRECTOR_TO_ACTOR[fromId];
        const person = (latestView?.cast || []).find((c) => c.id === fromId);
        const sender = person?.displayName || fromId || 'House';
        if (actId && r.dialogue) {
          liveSpeech.set(actId, { name: sender, text: r.dialogue, until: now + 6500 });
        }
        const byId = r.bystanderId;
        const byAct = DIRECTOR_TO_ACTOR[byId];
        const byLine = r.bystanderReaction || r.bystanderLine;
        if (byAct && byLine) {
          const byPerson = (latestView?.cast || []).find((c) => c.id === byId);
          liveSpeech.set(byAct, { name: byPerson?.displayName || byId, text: byLine, until: now + 6500 });
        }
      } else if (out.type === 'ripple') {
        handleRipple(out);
      }
    }
    if (chatRows.length) pushChatMessages(chatRows);
    if (latestView && lastNarrationHint) syncEnvironmentAndStage(latestView, lastNarrationHint);
  }

  function handleRipple(ripple) {
    const tag = ripple?.tag || ripple?.event;
    if (!tag) return;
    if (tag === 'Event.GrizzlyChaos' && grizzly) {
      grizzly.zoomieTimer = 7.5;
      setGrizzlyAnim?.('Run');
      showToast('Grizzly Chaos 🐾', 'Grizzly just bolted through the house at full Lab speed!', 'Live Ripple Event', tag);
    } else if (tag === 'Event.CrowdSurge') {
      setLighting('11PM_Rager_Night');
      showToast('Crowd Surge 🔥', 'The whole room surges toward the living room & lanai!', 'Live Ripple Event', tag);
    } else if (tag === 'Event.KelseyHouseWarning') {
      showToast('House Heat Warning ⚠️', 'Keep an eye on the noise & driveway before neighbors call it in.', 'Live Ripple Event', tag);
    }
  }

  async function postJson(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
    if (!res.ok) return null;
    return res.json();
  }

  const embeddedInShell = typeof window !== 'undefined' && window.parent && window.parent !== window;

  function postToShell(payload) {
    if (!embeddedInShell) return false;
    try {
      window.parent.postMessage({ khDirector: 'event', ...(payload ?? {}) }, location.origin);
      return true;
    } catch {
      return false;
    }
  }

  function getActorMeta(actorId) {
    const dirId = ACTOR_TO_DIRECTOR[actorId];
    if (!dirId) return null;
    const c = (latestView?.cast || []).find((x) => x.id === dirId);
    if (!c) return { dirId, name: dirId };
    return {
      dirId: c.id,
      name: c.displayName || c.name,
      mood: c.mood || '',
      status: c.rel?.status || 'none',
      trust: c.rel?.trust ?? 50,
      isResident: Boolean(c.isResident),
    };
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('message', (ev) => {
      if (ev.origin !== location.origin) return;
      const msg = ev.data;
      if (!msg) return;
      if (msg.khDirector === 'sync') {
        active = true;
        let hint = '';
        if (Array.isArray(msg.outputs)) {
          for (const o of msg.outputs) if (o?.type === 'narration' && o.text) hint = o.text;
        }
        if (hint) lastNarrationHint = hint;
        if (msg.view) applyView(msg.view, hint);
        if (Array.isArray(msg.outputs) && msg.outputs.length) handleOutputs(msg.outputs);
      } else if (msg.khDirector === 'camera') {
        if (msg.room === 'auto' || !msg.room) {
          manualRoomOverride = null;
          lastAutoRoom = null;
          if (latestView) syncEnvironmentAndStage(latestView, lastNarrationHint);
        } else {
          manualRoomOverride = msg.room;
          glideToRoom?.(msg.room, 0.9, { userTriggered: true });
          if (latestView) stageCastForRoom?.(pickStagedCast(latestView, msg.room, lastNarrationHint));
        }
      } else if (msg.khDirector === 'explore') {
        setExploreMode?.(Boolean(msg.on));
      } else if (msg.khDirector === 'capture_snap') {
        const snap = captureSnap?.() ?? null;
        if (embeddedInShell) {
          try {
            window.parent.postMessage({ khDirector: 'snap_captured', requestId: msg.requestId ?? null, ...(snap ?? { photo: null, with: [], room: null }) }, location.origin);
          } catch {}
        }
      } else if (msg.khDirector === 'grizzly_zoomies') {
        if (grizzly) {
          grizzly.zoomieTimer = 5.0;
          setGrizzlyAnim?.('Run');
        }
      } else if (msg.khDirector === 'heat_level') {
        world?.setHeatLevel?.(msg);
      } else if (msg.khDirector === 'heat_check_result') {
        if (msg.outcome === 'win') world?.pulseDjLights?.();
        const label = msg.mode === 'bluff' ? 'Porch Bluff' : msg.mode === 'leak' ? 'Receipt Intercept' : 'Stunt Dare';
        showToast(
          msg.outcome === 'win' ? `${label} Clutched ⚡` : `${label} Backfired 🚨`,
          msg.outcome === 'win' ? 'House crew kept cool under pressure.' : 'Heat spiked on the block—watch the curb.',
          'Heat Check',
          msg.tier === 'crit' ? 'GOLD CRIT' : msg.outcome === 'win' ? 'PASS' : 'BUST',
        );
      } else if (msg.khDirector === 'venue_stage') {
        manualVenueOverride = msg.venue && msg.venue !== 'auto' ? msg.venue : null;
        if (latestView) syncEnvironmentAndStage(latestView, lastNarrationHint);
        else setVenueStage?.(manualVenueOverride || 'knight_house');
      } else if (msg.khDirector === 'forensics') {
        manualForensics = Boolean(msg.on);
        if (manualForensics) {
          manualVenueOverride = 'knight_house';
          setVenueStage?.('knight_house');
          setLighting('Sunday_Noon_Recovery');
        }
        syncForensics(latestView || { date: { iso: 'manual', slot: 'morning' }, world: { mess: 65 } });
      }
    });
  }

  async function connect() {
    if (embeddedInShell) {
      try {
        window.parent.postMessage({ khDirector: 'ready' }, location.origin);
      } catch {}
    }
    try {
      const r = await fetch('/api/state', { cache: 'no-store' });
      if (!r.ok) return false;
      const data = await r.json();
      if (!('started' in data) || !('rev' in data)) return false; // Not the Consequence Director server
      active = true;
      if (data.view) applyView(data.view);
      if (!embeddedInShell && !es) {
        es = new EventSource('/api/stream');
        es.addEventListener('view', (ev) => {
          try { applyView(JSON.parse(ev.data)); } catch {}
        });
        es.addEventListener('outputs', (ev) => {
          try { handleOutputs(JSON.parse(ev.data)); } catch {}
        });
        es.addEventListener('ripple', (ev) => {
          try { handleRipple(JSON.parse(ev.data)); } catch {}
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  return {
    connect,
    isActive: () => active,
    getView: () => latestView,
    postToShell,
    getActorMeta,
    setForensicsMode(on) {
      manualForensics = Boolean(on);
      if (manualForensics) {
        manualVenueOverride = 'knight_house';
        setVenueStage?.('knight_house');
        setLighting('Sunday_Noon_Recovery');
      }
      syncForensics(latestView || { date: { iso: 'manual', slot: 'morning' }, world: { mess: 65 } });
    },
    markForensicClueCleaned(clueId) {
      if (!clueId) return;
      cleanedClueIds.add(clueId);
      syncForensics(latestView || { date: { iso: 'manual', slot: 'morning' }, world: { mess: 65 } });
    },
    getSpeechForActor(actorId) {
      const hit = liveSpeech.get(actorId);
      if (!hit) return null;
      if (performance.now() > hit.until) {
        liveSpeech.delete(actorId);
        return null;
      }
      return hit;
    },
    getActorDisplayName(actorId) {
      const dirId = ACTOR_TO_DIRECTOR[actorId];
      if (!dirId || !latestView?.cast) return null;
      return latestView.cast.find((c) => c.id === dirId)?.displayName ?? null;
    },
    async sendReaction(actionType, targetActorId) {
      if (!active || !latestView?.player?.id) return null;
      const type = ACTION_TO_REACTION[actionType] || 'compliment';
      const targetId = targetActorId === 'grizzly'
        ? 'grizzly'
        : (ACTOR_TO_DIRECTOR[targetActorId] || (targetActorId && latestView.cast?.some((c) => c.id === targetActorId) ? targetActorId : 'kelsey'));
      const ans = await postJson('/api/react', {
        event: { type, actorId: latestView.player.id, targetId },
      });
      if (ans?.view) applyView(ans.view);
      if (ans?.outputs) handleOutputs(ans.outputs);
      return ans;
    },
    async reportBeerPong({ won, cupsLeft = 0, streak = 0 }) {
      if (!active || !latestView) return null;
      const presentHumans = (latestView.scenario?.present || []).filter((id) => id !== latestView.player.id && id !== 'grizzly');
      const partnerId = presentHumans[0] || 'taran';
      const opponentIds = presentHumans.slice(1, 3).length ? presentHumans.slice(1, 3) : ['jason', 'chance'];
      const ans = await postJson('/api/minigame', {
        event: { game: 'beer_pong', type: 'result', won: Boolean(won), cupsLeft, partnerId, opponentIds, highlights: { streak } },
      });
      if (ans?.view) applyView(ans.view);
      if (ans?.outputs) handleOutputs(ans.outputs);
      return ans;
    },
    async reportDjSet({ avgEnergy = 72, trainwrecks = 0 }) {
      if (!active || !latestView?.scenario) return null;
      const ans = await postJson('/api/minigame', {
        event: { game: 'dj_booth', type: 'set_end', avgEnergy, trainwrecks },
      });
      if (ans?.view) applyView(ans.view);
      if (ans?.outputs) handleOutputs(ans.outputs);
      return ans;
    },
  };
}
