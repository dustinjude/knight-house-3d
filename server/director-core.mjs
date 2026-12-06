// Shared Consequence & Story Director core (runs identically in Node+SQLite server and standalone browser/phone preview).
// Implements the 36-character social graph, Dustin's cross-group bridge, Melanie/Lianna sister alliance,
// Kelsey's homeowner patience loop, Grizzly's chaos reactions, persistent world mess, and Gameplay Tag ripple events.

export const RIPPLE_TAGS = [
  'Event.KelseyHouseWarning',
  'Event.CrowdSurge',
  'Event.CrossGroupClash',
  'Event.SpontaneousRoadTrip',
  'Event.GrizzlyChaos',
];

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const boundDelta = v => clamp(Math.round(Number(v) || 0), -25, 25);

export function createInitialState(castSeed) {
  const rels = {};
  for (const c of castSeed.characters) {
    rels[c.id] = {
      id: c.id,
      name: c.name,
      displayTag: c.displayTag || c.name,
      group: c.group,
      species: c.species || 'human',
      isResident: Boolean(c.isResident),
      isOwner: Boolean(c.isOwner),
      isPlayer: Boolean(c.isPlayer),
      bedroomNumber: c.bedroomNumber ?? null,
      familyLinks: c.familyLinks || [],
      archetype: c.archetype,
      recklessLevel: c.recklessLevel ?? 60,
      trust: c.loyaltyBaseline ?? 75,
      loyalty: c.loyaltyBaseline ?? 75,
      drama: c.group === 'dustin_other_group' ? 22 : 12,
      mood: c.species === 'dog' ? 'happy' : 'chill',
      memories: [],
    };
  }
  return {
    day: 1,
    nightLabel: 'Friday · Fall Semester',
    lightingPreset: 'Golden_Hour_PreGame',
    meters: {
      kelseyPatience: 82,
      houseHeat: 18,
      partyEnergy: 42,
      campusRep: 55,
      grizzlyChaos: 15,
      guestCount: 12,
    },
    crossGroupPresent: false,
    clutter: [],
    activeRipples: [],
    history: [],
    relationships: rels,
  };
}

function findSisters(state, charId) {
  const c = state.relationships[charId];
  if (!c) return [];
  return (c.familyLinks || [])
    .filter(l => l.relation === 'sister' && state.relationships[l.targetId])
    .map(l => state.relationships[l.targetId]);
}

function pickBystander(state, targetId, actionType) {
  const target = state.relationships[targetId];
  const ids = Object.keys(state.relationships).filter(id => id !== 'dustin' && id !== targetId);
  if (actionType === 'invite_dustin_group') return state.relationships.kelsey;
  if (actionType === 'crank_bass') return state.relationships.kelsey;
  if (actionType === 'park_on_lawn') return state.relationships.kelsey;
  if (actionType === 'pet_grizzly' || actionType === 'toss_treat') return state.relationships.kelsey;
  if (target?.group === 'dustin_other_group') {
    const sis = findSisters(state, targetId)[0];
    if (sis) return sis;
    return state.relationships.taran;
  }
  if (state.crossGroupPresent && targetId === 'rachel_main') return state.relationships.rachel_dustin;
  if (actionType === 'beer_pong_challenge') return state.relationships.taran;
  if (actionType === 'spontaneous_road_trip') return state.relationships.jason;
  const idx = (state.history.length * 7 + targetId.length) % ids.length;
  return state.relationships[ids[idx]];
}

const PRESET_ACTIONS = {
  pet_grizzly: {
    targetId: 'grizzly',
    dialogue: 'Grizzly leans all 70 pounds into your legs, tail thumping hard against the pool deck chairs.',
    internalThought: 'Best resident in the house, zero rent, 100% vibes.',
    newMood: 'ecstatic',
    mutations: {trustDelta: 8, loyaltyDelta: 6, dramaDelta: -4, houseHeatDelta: -2, partyEnergyDelta: 4, campusRepDelta: 1},
    bystanderReaction: 'Kelsey laughs from the kitchen island: "Careful, he steals pizza right off the plate when he gets hyped."',
    rippleEvent: null,
  },
  toss_treat: {
    targetId: 'grizzly',
    dialogue: 'Grizzly launches off all four paws, snaps the treat mid-air, and bolts a victory lap past the beer-pong table!',
    internalThought: 'Hold onto the Solo cups—Grizzly just hit zoomie mode.',
    newMood: 'zoomies',
    mutations: {trustDelta: 10, loyaltyDelta: 8, dramaDelta: 2, houseHeatDelta: 3, partyEnergyDelta: 9, campusRepDelta: 2},
    bystanderReaction: 'Trevor catches a sliding stack of Solo cups as Grizzly drifts around the island.',
    rippleEvent: 'Event.GrizzlyChaos',
  },
  crank_bass: {
    targetId: 'roddy',
    dialogue: 'Roddy grins and slams the subwoofer gain all the way up—glass rattles on the patio sliders and Edison lights sway.',
    internalThought: 'The cul-de-sac HOA is definitely awake now, and Kelsey is staring straight at the speakers.',
    newMood: 'hyped',
    mutations: {trustDelta: 6, loyaltyDelta: 4, dramaDelta: 9, houseHeatDelta: 18, partyEnergyDelta: 20, campusRepDelta: 7},
    bystanderReaction: 'Kelsey steps onto the living room rug arms crossed: "Dustin, one more notch on that sub and I\'m pulling the breaker."',
    rippleEvent: 'Event.KelseyHouseWarning',
    mess: {kind: 'spilled_cups', label: 'Knocked Solo cups by DJ corner', x: -3.2, y: 0.05, z: -2.1},
  },
  invite_dustin_group: {
    targetId: 'melanie',
    dialogue: 'Melanie texts back in 4 seconds: "On Alafaya right now—Lianna, Izzy, Rachel, Timmy & Gabe are piling in. Tell Kelsey we brought ice."',
    internalThought: 'Both circles are about to collide under one roof—hope nobody mixes up Rachel from the house crew and Rachel from my crew.',
    newMood: 'amped',
    mutations: {trustDelta: 9, loyaltyDelta: 8, dramaDelta: 14, houseHeatDelta: 12, partyEnergyDelta: 18, campusRepDelta: 8},
    bystanderReaction: 'Taran whistles as six extra people walk through the front door: "Alright, driveway\'s officially maxed out—this just turned into a rager."',
    rippleEvent: 'Event.CrowdSurge',
    setsCrossGroup: true,
    guestDelta: 24,
  },
  park_on_lawn: {
    targetId: 'kelsey',
    dialogue: 'Kelsey looks out the front window at a buddy\'s lowered \'90s sedan straddling her St. Augustine grass: "Are you kidding me? Tell whoever parked on my lawn to move it NOW."',
    internalThought: 'HOA fine incoming by Monday morning if we leave tire ruts out there.',
    newMood: 'furious',
    mutations: {trustDelta: -14, loyaltyDelta: -8, dramaDelta: 16, houseHeatDelta: 22, partyEnergyDelta: 6, campusRepDelta: 5},
    bystanderReaction: 'Jason grabs his keys sighing: "I\'ll go spot them off the sprinklers before Kelsey locks the front door."',
    rippleEvent: 'Event.KelseyHouseWarning',
    mess: {kind: 'tire_tracks', label: 'Front-lawn sedan tire tracks', x: -5.8, y: 0.02, z: 12.2},
  },
  beer_pong_challenge: {
    targetId: 'trevor',
    dialogue: 'Trevor slaps the table: "Winner stays on the island—Timmy and Izzy want next if you and Taran can clear these last two cups."',
    internalThought: 'Cross-group bragging rights on the line in Kelsey\'s kitchen.',
    newMood: 'competitive',
    mutations: {trustDelta: 7, loyaltyDelta: 5, dramaDelta: 7, houseHeatDelta: 8, partyEnergyDelta: 14, campusRepDelta: 6},
    bystanderReaction: 'Kevin starts keeping score on a napkin while Grizzly sniffs for stray ping-pong balls.',
    rippleEvent: null,
    mess: {kind: 'pong_spill', label: 'Kitchen island pong spill & stray cups', x: 3.1, y: 0.05, z: -1.6},
  },
  cross_group_clash: {
    targetId: 'lianna',
    dialogue: 'Lianna steps right between Chance and Izzy by the pool deck: "Nobody talks to my crew like that in this backyard—Dustin, back us up."',
    internalThought: 'Melanie is already walking over to back up her sister—one wrong word splits both friend groups.',
    newMood: 'heated',
    mutations: {trustDelta: -8, loyaltyDelta: -6, dramaDelta: 22, houseHeatDelta: 15, partyEnergyDelta: 10, campusRepDelta: -4},
    bystanderReaction: 'Melanie locks eyes with you instantly: "Say something, Dustin—you invited us over here."',
    rippleEvent: 'Event.CrossGroupClash',
    mess: {kind: 'moved_chair', label: 'Knocked patio lounge chair', x: 4.5, y: 0.05, z: -10.8},
  },
  spontaneous_road_trip: {
    targetId: 'taran',
    dialogue: 'Taran tosses a cooler into the driveway: "Forget waiting till tomorrow—SR-528 to Cocoa Beach Pier for sunrise bonfire. Who\'s riding?"',
    internalThought: 'Peak UCF impulse decision: 45 minutes down the Beachline with half the house still in party clothes.',
    newMood: 'electric',
    mutations: {trustDelta: 11, loyaltyDelta: 10, dramaDelta: 4, houseHeatDelta: -6, partyEnergyDelta: 16, campusRepDelta: 11},
    bystanderReaction: 'Leah and Timmy both call shotgun before Jason even starts the engine.',
    rippleEvent: 'Event.SpontaneousRoadTrip',
  },
  cleanup_mess: {
    targetId: 'kelsey',
    dialogue: 'Kelsey lowers her shoulders seeing trash bags by the patio sliders: "Thank you. Seriously—if we keep the yard from looking like a crime scene, we can host again Friday."',
    internalThought: 'Buying back homeowner goodwill before next weekend\'s Memory Mall tailgate.',
    newMood: 'relieved',
    mutations: {trustDelta: 14, loyaltyDelta: 12, dramaDelta: -10, houseHeatDelta: -18, partyEnergyDelta: -8, campusRepDelta: 3},
    bystanderReaction: 'Grizzly supervises from the rug, disappointed the floor snacks are disappearing.',
    rippleEvent: null,
    clearsMess: true,
  },
};

export function evaluateConsequence(state, packet) {
  const actionType = packet.actionType || 'custom_say';
  const preset = PRESET_ACTIONS[actionType] || null;
  const targetId = packet.targetId || preset?.targetId || 'kelsey';
  const target = state.relationships[targetId] || state.relationships.kelsey;
  const text = String(packet.text || '').trim();

  let dialogue = preset?.dialogue || '';
  let internalThought = preset?.internalThought || '';
  let newMood = preset?.newMood || 'engaged';
  let mutations = preset ? {...preset.mutations} : {
    trustDelta: 4, loyaltyDelta: 3, dramaDelta: 2, houseHeatDelta: 1, partyEnergyDelta: 3, campusRepDelta: 2,
  };
  let rippleEvent = preset?.rippleEvent || null;
  let bystander = pickBystander(state, target.id, actionType);
  let bystanderReaction = preset?.bystanderReaction || `${bystander.displayTag} overhears from across the room and remembers it.`;

  if (!preset) {
    const low = text.toLowerCase();
    if (/sorry|clean|help|chill|quiet|respect|my bad/.test(low)) {
      dialogue = `${target.displayTag} nods slowly: "Appreciate you saying that, Dustin. Let's keep tonight from blowing up."`;
      internalThought = 'De-escalated before the rumor mill took it to both group chats.';
      newMood = 'warm';
      mutations = {trustDelta: 10, loyaltyDelta: 8, dramaDelta: -9, houseHeatDelta: -8, partyEnergyDelta: -2, campusRepDelta: 2};
    } else if (/party|rager|pub|wall st|shots|loud|cocoa|beach|send it|invit/.test(low)) {
      dialogue = `${target.displayTag} smirks: "${text || 'Say less'}—Knight House is about to go crazy tonight."`;
      internalThought = 'Energy just spiked; Kelsey\'s patience clock is ticking.';
      newMood = 'hyped';
      mutations = {trustDelta: 6, loyaltyDelta: 5, dramaDelta: 8, houseHeatDelta: 12, partyEnergyDelta: 15, campusRepDelta: 7};
      rippleEvent = /beach|cocoa|springs|road/.test(low) ? 'Event.SpontaneousRoadTrip' : 'Event.CrowdSurge';
    } else if (/fight|shut up|leave|kick|drama|fake|hell no/.test(low)) {
      dialogue = `${target.displayTag} steps back, jaw tight: "Really? You're gonna talk like that in front of everyone?"`;
      internalThought = 'That line is going straight into three different side chats before midnight.';
      newMood = 'heated';
      mutations = {trustDelta: -12, loyaltyDelta: -10, dramaDelta: 18, houseHeatDelta: 10, partyEnergyDelta: -4, campusRepDelta: -5};
      rippleEvent = target.group === 'dustin_other_group' ? 'Event.CrossGroupClash' : 'Event.KelseyHouseWarning';
    } else {
      dialogue = `${target.displayTag} laughs over the patio music: "${text ? `Yeah, '${text.slice(0, 60)}' — ` : ''}classic UCF Friday night."`;
      internalThought = 'Building chemistry between crews without tripping Kelsey\'s radar.';
      newMood = 'chill';
    }
    bystanderReaction = `${bystander.displayTag} catches your remark and texts the side chat.`;
  }

  // Clamp every stat delta to strict bounds [-25, +25]
  for (const k of Object.keys(mutations)) mutations[k] = boundDelta(mutations[k]);

  // Apply to target
  target.trust = clamp(target.trust + mutations.trustDelta, 0, 100);
  target.loyalty = clamp(target.loyalty + mutations.loyaltyDelta, 0, 100);
  target.drama = clamp(target.drama + mutations.dramaDelta, 0, 100);
  target.mood = newMood;
  target.memories.unshift({
    ts: new Date().toISOString(),
    actionType,
    summary: text || actionType.replace(/_/g, ' '),
    trustDelta: mutations.trustDelta,
  });
  if (target.memories.length > 12) target.memories.pop();

  // Sibling loyalty propagation (Melanie <-> Lianna always back each other up)
  let sisterLinkEffect = null;
  const sisters = findSisters(state, target.id);
  if (sisters.length) {
    for (const sis of sisters) {
      const sisTrust = boundDelta(Math.round(mutations.trustDelta * 0.75));
      const sisLoyalty = boundDelta(Math.round(mutations.loyaltyDelta * 0.8));
      const sisDrama = boundDelta(Math.round(mutations.dramaDelta * 0.7));
      sis.trust = clamp(sis.trust + sisTrust, 0, 100);
      sis.loyalty = clamp(sis.loyalty + sisLoyalty, 0, 100);
      sis.drama = clamp(sis.drama + sisDrama, 0, 100);
      if (mutations.trustDelta < 0) sis.mood = 'protective';
      sisterLinkEffect = {
        sisterId: sis.id,
        sisterName: sis.name,
        trustDelta: sisTrust,
        loyaltyDelta: sisLoyalty,
        note: `${sis.name} backs her sister ${target.name} (${sisTrust >= 0 ? '+' : ''}${sisTrust} trust).`,
      };
    }
  }

  // Update global meters & Kelsey's homeowner patience
  const m = state.meters;
  m.houseHeat = clamp(m.houseHeat + mutations.houseHeatDelta, 0, 100);
  m.partyEnergy = clamp(m.partyEnergy + mutations.partyEnergyDelta, 0, 100);
  m.campusRep = clamp(m.campusRep + mutations.campusRepDelta, 0, 100);
  m.kelseyPatience = clamp(m.kelseyPatience - Math.round(mutations.houseHeatDelta * 0.75) + (actionType === 'cleanup_mess' ? 16 : 0), 0, 100);
  if (preset?.setsCrossGroup) {
    state.crossGroupPresent = true;
    m.guestCount = clamp(m.guestCount + (preset.guestDelta || 12), 6, 150);
  } else if (mutations.partyEnergyDelta > 10) {
    m.guestCount = clamp(m.guestCount + 6, 6, 150);
  }
  if (rippleEvent === 'Event.GrizzlyChaos' || m.houseHeat > 65) {
    m.grizzlyChaos = clamp(m.grizzlyChaos + (rippleEvent === 'Event.GrizzlyChaos' ? 22 : 8), 0, 100);
  } else if (actionType === 'pet_grizzly' || actionType === 'cleanup_mess') {
    m.grizzlyChaos = clamp(m.grizzlyChaos - 12, 0, 100);
  }

  // Auto-escalate Kelsey house warning if heat crosses 70 or patience drops below 35
  if (!rippleEvent && (m.houseHeat >= 70 || m.kelseyPatience <= 35)) {
    rippleEvent = 'Event.KelseyHouseWarning';
  }

  // Persistent world clutter
  let persistentMess = null;
  if (preset?.clearsMess) {
    state.clutter = [];
  } else if (preset?.mess) {
    const seq = (state.history.length + state.clutter.length + 1).toString(36).toUpperCase();
    const item = {id: `MESS-${Date.now().toString(36).toUpperCase()}-${seq}`, ...preset.mess, createdAt: new Date().toISOString()};
    state.clutter.push(item);
    persistentMess = item;
  }

  if (rippleEvent && !state.activeRipples.includes(rippleEvent)) {
    state.activeRipples.unshift(rippleEvent);
    if (state.activeRipples.length > 5) state.activeRipples.pop();
  }

  const evtSeq = (state.history.length + 1).toString(36).toUpperCase();
  const response = {
    id: `EVT-${Date.now().toString(36).toUpperCase()}-${evtSeq}-${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
    ts: new Date().toISOString(),
    actionType,
    targetId: target.id,
    targetName: target.displayTag,
    targetGroup: target.group,
    dialogue,
    internalThought,
    newMood,
    mutations,
    bystanderId: bystander.id,
    bystanderName: bystander.displayTag,
    bystanderReaction,
    sisterLinkEffect,
    rippleEvent,
    persistentMess,
    meters: {...m},
    crossGroupPresent: state.crossGroupPresent,
    clutterCount: state.clutter.length,
  };

  state.history.unshift(response);
  if (state.history.length > 40) state.history.pop();
  return response;
}
