// Knight House Living Gossip Engine — Emergent multi-hop rumor propagation across the 36-character UCF social graph.
// Prioritizes Melanie <-> Lianna Sister Alliance express hops & 14431 Stamford Cir residents, mutates rumors over hops,
// and feeds both 3D floating cast speech bubbles + live Social Web arcs.

const GOSSIP_KEY = 'knight_house_gossip_v1';

const ACTOR_TO_CAST = {
  crew_guy3: 'trevor',
  crew_guy6: 'jason',
  crew_guy5: 'roddy',
  crew_guy4: 'taran',
  crew_girl2: 'kelsey',
  sister_a: 'melanie',
  sister_b: 'lianna',
  crew_guy1: 'kevin',
  crew_guy2: 'chance',
  crew_girl1: 'izzy',
  crew_girl3: 'brittany',
  crew_girl4: 'somaya',
  crew_girl5: 'caroline',
  crew_girl6: 'celeste',
  crew_guy7: 'sean',
  crew_girl7: 'michelle',
  crew_guy8: 'mikey',
  crew_girl8: 'camille',
  crew_girl9: 'amanda',
  crew_girl10: 'sara',
  crew_guy9: 'jose',
  julia: 'leah',
};

const PRIORITY_RING = ['taran', 'kelsey', 'roddy', 'trevor', 'jason', 'melanie', 'lianna', 'brittany', 'somaya', 'caroline', 'celeste', 'sean', 'michelle', 'mikey', 'camille', 'amanda', 'sara', 'jose', 'izzy', 'leah', 'kevin', 'chance'];

export function createGossipEngine(getGameState) {
  let rumors = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GOSSIP_KEY) || 'null');
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [];
  })();

  function save() {
    try { localStorage.setItem(GOSSIP_KEY, JSON.stringify(rumors.slice(-12))); } catch {}
  }

  function nameOf(id) {
    const rel = getGameState?.()?.relationships?.[id];
    return rel ? rel.displayTag.split(' (')[0] : id;
  }

  function plantRumor({text, sourceId = 'dustin', topic = 'house', severity = 1, seedCarriers = null}) {
    const clean = String(text || '').trim();
    if (!clean) return null;
    const starter = Array.isArray(seedCarriers) && seedCarriers.length
      ? seedCarriers
      : [sourceId === 'taran' ? 'roddy' : 'taran'];
    const r = {
      id: `R-${Date.now().toString().slice(-5)}-${rumors.length + 1}`,
      originText: clean,
      mutatedText: clean,
      topic,
      severity,
      sourceId,
      carriers: [sourceId, ...starter],
      hops: starter.map(c => ({from: sourceId, to: c, ts: Date.now()})),
      tickCount: 0,
    };
    rumors.push(r);
    if (rumors.length > 10) rumors = rumors.slice(-10);
    save();
    return r;
  }

  function seedFromAction(actionType, ev) {
    if (actionType === 'crank_bass') {
      return plantRumor({
        text: 'Kelsey is 30 seconds from flipping the main breaker if bass keeps bumping',
        sourceId: 'roddy',
        topic: 'hoa',
        severity: 2,
        seedCarriers: ['taran'],
      });
    }
    if (actionType === 'park_on_lawn') {
      return plantRumor({
        text: "Somebody parked a '90s sedan right on Kelsey's St. Augustine grass!",
        sourceId: 'kelsey',
        topic: 'lawn',
        severity: 3,
        seedCarriers: ['jason'],
      });
    }
    if (actionType === 'invite_dustin_group') {
      return plantRumor({
        text: 'Both UCF friend crews just collided at 14431 Stamford Cir',
        sourceId: 'melanie',
        topic: 'crew',
        severity: 2,
        seedCarriers: ['lianna'],
      });
    }
    if (actionType === 'cross_group_clash') {
      return plantRumor({
        text: 'Melanie & Lianna just backed each other up hard out on the screened lanai',
        sourceId: 'lianna',
        topic: 'drama',
        severity: 3,
        seedCarriers: ['melanie'],
      });
    }
    if (actionType === 'spontaneous_road_trip') {
      return plantRumor({
        text: 'Word is the FJ Cruiser & M3 are rolling down SR-528 to Cocoa Beach!',
        sourceId: 'taran',
        topic: 'roadtrip',
        severity: 2,
        seedCarriers: ['jason'],
      });
    }
    if (actionType === 'custom_say' && ev?.dialogue) {
      return plantRumor({
        text: ev.dialogue.replace(/^[^:]+:\s*"?|"?$/g, '').slice(0, 92),
        sourceId: 'dustin',
        topic: 'chat',
        severity: 1,
        seedCarriers: [ev.targetId || 'taran'],
      });
    }
    return null;
  }

  function propagateHop() {
    const state = getGameState?.();
    if (!state?.relationships || !rumors.length) return null;
    const allIds = Object.keys(state.relationships).filter(id => id !== 'dustin' && id !== 'grizzly');
    // Pick most recent rumor that still has unreached people
    const rumor = [...rumors].reverse().find(r => r.carriers.length < Math.min(allIds.length, 16));
    if (!rumor) return null;

    rumor.tickCount++;
    const carriedSet = new Set(rumor.carriers);
    const fromId = rumor.carriers[rumor.carriers.length - 1] || 'taran';

    // Sister Alliance express hop: if Melanie knows it, Lianna hears immediately (and vice versa!)
    let toId = null;
    const fromLinks = state.relationships[fromId]?.familyLinks || [];
    for (const l of fromLinks) {
      if (l.relation === 'sister' && !carriedSet.has(l.targetId)) {
        toId = l.targetId;
        break;
      }
    }
    if (!toId) {
      toId = PRIORITY_RING.find(id => !carriedSet.has(id) && state.relationships[id]);
    }
    if (!toId) {
      toId = allIds.find(id => !carriedSet.has(id));
    }
    if (!toId) return null;

    rumor.carriers.push(toId);
    rumor.hops.push({from: fromId, to: toId, ts: Date.now()});

    // Slight telephone-game escalation after 3+ hops
    if (rumor.hops.length === 4 && !rumor.mutatedText.startsWith('Wait—')) {
      rumor.mutatedText = `Wait—${nameOf(fromId)} just swore that "${rumor.originText}"`;
    } else if (rumor.hops.length >= 6 && rumor.severity >= 2 && !rumor.mutatedText.includes('🚨')) {
      rumor.mutatedText = `🚨 ${rumor.originText} (half the house knows)`;
    }

    save();
    const shouldLeak = rumor.hops.length === 3 || rumor.hops.length === 6;
    const leakMsg = shouldLeak
      ? {
          sender: `${nameOf(toId)} (Side Chat Leak)`,
          color: '#ff7eb6',
          text: `Heard from ${nameOf(fromId)}: "${rumor.originText}" 👀`,
        }
      : null;

    return {rumor, fromId, toId, leakMsg};
  }

  function getRumorForActor(actorId) {
    const castId = ACTOR_TO_CAST[actorId] || actorId;
    const match = [...rumors].reverse().find(r => r.carriers.includes(castId));
    return match ? `Word is: ${match.mutatedText.slice(0, 72)}` : null;
  }

  function getEdges() {
    const edges = [];
    for (const r of rumors.slice(-3)) {
      for (const h of r.hops.slice(-8)) {
        edges.push({from: h.from, to: h.to, severity: r.severity});
      }
    }
    return edges;
  }

  return {
    plantRumor,
    seedFromAction,
    propagateHop,
    getRumorForActor,
    getEdges,
    getActiveRumors: () => [...rumors],
    clear() {
      rumors = [];
      try { localStorage.removeItem(GOSSIP_KEY); } catch {}
    },
  };
}
