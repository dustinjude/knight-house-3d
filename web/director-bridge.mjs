// Live SSE & REST Bridge between the 3D WebGL Knight House Scene and the Consequence Director Server (/api/stream).
// Falls back silently to standalone mode (e.g. static Netlify preview) when /api/state is not serving a Director view.

export const DIRECTOR_TO_ACTOR = {
  julia: 'julia',
  melanie: 'sister_a',
  lianna: 'sister_b',
  kelsey: 'crew_girl2',
  taran: 'crew_guy2',
  jason: 'crew_guy4',
  chance: 'crew_guy3',
  somaya: 'crew_girl6',
  sara: 'crew_girl4',
  trevor: 'crew_guy8',
  roddy: 'crew_guy5',
  johannes: 'crew_guy7',
  dustin: 'crew_guy9',
  leah: 'crew_girl3',
  alysia: 'crew_girl1',
  caroline: 'crew_girl5',
  jacqueline: 'crew_girl7',
  lisa: 'crew_girl8',
  michelle: 'crew_girl9',
  rachel_main: 'crew_girl10',
  mikey: 'crew_guy6',
  gabe: 'crew_guy1',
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
}) {
  let active = false;
  let latestView = null;
  let es = null;
  const liveSpeech = new Map(); // actorId -> { name, text, until }

  function applyView(view) {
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

    // Sync persistent 3D house clutter from world.mess
    world.syncClutter(clutterForMess(view.world?.mess ?? 0));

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
      grizzly.group.visible = presentSet ? presentSet.has('grizzly') || view.scenario?.hosted !== false : true;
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
        const tag = latestView?.scenario?.phase?.label || (latestView?.scenario?.title ?? 'HOUSE');
        showToast(latestView?.scenario?.title || 'Knight House', out.text, latestView?.date?.time || '', tag);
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
          liveSpeech.set(actId, { name: sender, text: r.dialogue, until: now + 12000 });
        }
      } else if (out.type === 'ripple') {
        handleRipple(out);
      }
    }
    if (chatRows.length) pushChatMessages(chatRows);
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

  if (typeof window !== 'undefined') {
    window.addEventListener('message', (ev) => {
      if (ev.origin !== location.origin) return;
      const msg = ev.data;
      if (!msg || msg.khDirector !== 'sync') return;
      active = true;
      if (msg.view) applyView(msg.view);
      if (Array.isArray(msg.outputs) && msg.outputs.length) handleOutputs(msg.outputs);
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
