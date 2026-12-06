// Milestone 0 automated verification tests for Knight House (cast_seed, SQLite Consequence Director, Spatial Pins, Lanes daemon).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {KnightHouseStore} from '../server/director.mjs';
import {canScheduleJob, LANES} from '../tools/lanes/daemon.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;

function test(name, fn) {
  fn();
  passed++;
  console.log(`ok - ${name}`);
}

test('cast_seed.json defines exactly 36 characters with confirmed house setup & separated Rachels', () => {
  const seed = JSON.parse(readFileSync(join(ROOT, 'data', 'cast_seed.json'), 'utf8'));
  assert.equal(seed.characters.length, 36);

  const byId = new Map(seed.characters.map(c => [c.id, c]));
  assert.equal(byId.size, 36, 'all 36 character IDs must be unique');

  // Confirmed player & 6 bedroom residents + Grizzly
  assert.equal(byId.get('dustin')?.isPlayer, true);
  assert.equal(byId.get('kelsey')?.isOwner, true);
  assert.equal(byId.get('kelsey')?.bedroomNumber, 1);
  const bedroomOwners = seed.characters.filter(c => c.bedroomNumber != null).map(c => c.id).sort();
  assert.deepEqual(bedroomOwners, ['dustin', 'jason', 'kelsey', 'roddy', 'taran', 'trevor']);
  assert.equal(byId.get('grizzly')?.species, 'dog');
  assert.equal(byId.get('grizzly')?.breed, 'Golden Retriever / Lab mix');

  // Group counts: 30 main crew (29 humans + 1 dog) + 6 Dustin other group
  assert.equal(seed.characters.filter(c => c.group === 'main_house_crew').length, 30);
  assert.equal(seed.characters.filter(c => c.group === 'dustin_other_group').length, 6);

  // Two distinct Rachels + Melanie/Lianna sister links
  assert.ok(byId.has('rachel_main'));
  assert.ok(byId.has('rachel_dustin'));
  assert.notEqual(byId.get('rachel_main').group, byId.get('rachel_dustin').group);
  assert.ok(byId.get('melanie').familyLinks.some(l => l.targetId === 'lianna' && l.relation === 'sister'));
  assert.ok(byId.get('lianna').familyLinks.some(l => l.targetId === 'melanie' && l.relation === 'sister'));
});

test('SQLite Consequence Director tracks cross-group collision, Melanie/Lianna sister alliance, Kelsey heat, and persistent clutter', () => {
  const store = new KnightHouseStore(':memory:');
  try {
    const rachelMainBefore = store.state.relationships.rachel_main.trust;
    const melanieBefore = store.state.relationships.melanie.trust;
    const liannaBefore = store.state.relationships.lianna.trust;

    // Inviting Dustin's group raises guest count, sets crossGroupPresent, and triggers sister loyalty propagation
    const inv = store.applyEvent({actionType: 'invite_dustin_group'});
    assert.equal(inv.rippleEvent, 'Event.CrowdSurge');
    assert.equal(store.state.crossGroupPresent, true);
    assert.ok(store.state.relationships.melanie.trust > melanieBefore);
    assert.ok(store.state.relationships.lianna.trust > liannaBefore, 'Lianna backs sister Melanie');
    assert.ok(inv.sisterLinkEffect?.sisterId === 'lianna');

    // Targeting rachel_dustin must NOT mutate rachel_main
    store.applyEvent({actionType: 'custom_say', targetId: 'rachel_dustin', text: 'Hell no, shut up!'});
    assert.equal(store.state.relationships.rachel_main.trust, rachelMainBefore, 'rachel_main must stay isolated from rachel_dustin');

    // Parking on lawn adds persistent tire tracks & lowers Kelsey patience
    const kelseyBefore = store.state.meters.kelseyPatience;
    const lawn = store.applyEvent({actionType: 'park_on_lawn'});
    assert.equal(lawn.rippleEvent, 'Event.KelseyHouseWarning');
    assert.ok(store.state.meters.kelseyPatience < kelseyBefore);
    assert.equal(store.state.clutter.length, 1);

    // Cleanup removes persistent mess & restores Kelsey patience
    store.applyEvent({actionType: 'cleanup_mess'});
    assert.equal(store.state.clutter.length, 0);

    // Toss treat triggers Event.GrizzlyChaos
    const dog = store.applyEvent({actionType: 'toss_treat'});
    assert.equal(dog.rippleEvent, 'Event.GrizzlyChaos');
  } finally {
    store.close();
  }
});

test('Spatial Pin Debugger persists KH-PIN-101+ with XYZ coordinates and 30s replay frames in SQLite', () => {
  const store = new KnightHouseStore(':memory:');
  try {
    const pin1 = store.savePin({
      coords: {x: 1.25, y: 0.4, z: -11.8},
      lightingPreset: '11PM_Rager_Night',
      surfaceName: 'Backyard Turquoise Pool',
      comment: 'Tune caustic shimmer brightness',
      replayBuffer: [{t: 100, heat: 20}, {t: 200, heat: 38}],
    });
    assert.equal(pin1.id, 'KH-PIN-101');
    assert.equal(pin1.replaySampleCount, 2);

    const pin2 = store.savePin({
      coords: {x: -4.6, y: 1.1, z: -3.4},
      lightingPreset: '230AM_Aftermath',
      surfaceName: 'Aux / DJ Corner',
      comment: 'Add sub glow',
    });
    assert.equal(pin2.id, 'KH-PIN-102');

    const fetched = store.getPin('KH-PIN-101');
    assert.equal(fetched.coords.z, -11.8);
    assert.equal(store.listPins().length, 2);
  } finally {
    store.close();
  }
});

test('Lanes memory-queue scheduler enforces per-lane exclusivity and RAM ceiling', () => {
  assert.equal(LANES.length, 4);
  const snap = {totalMb: 8000, freeMb: 4000, usedMb: 4000, budgetMb: 5000, headroomMb: 3500};
  const active = [{id: 'J1', lane: 'lane-house-lookdev', estMb: 2000}];

  // Same lane blocked
  assert.equal(canScheduleJob({lane: 'lane-house-lookdev', estMb: 500}, active, snap).ok, false);
  // Over total budget blocked
  assert.equal(canScheduleJob({lane: 'lane-ucf-districts', estMb: 3500}, active, snap).ok, false);
  // Distinct lane within budget allowed
  assert.equal(canScheduleJob({lane: 'lane-consequence-ai', estMb: 512}, active, snap).ok, true);
});

test('Friday Night branching scenes & UE5 handoff DataTables validate cleanly', () => {
  const scenes = JSON.parse(readFileSync(join(ROOT, 'data', 'friday_night_scenes.json'), 'utf8'));
  assert.equal(scenes.scenes.length, 7);
  for (const sc of scenes.scenes) {
    assert.equal(sc.choices.length, 3, `${sc.id} must have 3 branching choices`);
  }
  const dtCast = JSON.parse(readFileSync(join(ROOT, 'ue5-handoff/data/DT_Cast36.json'), 'utf8'));
  const dtRooms = JSON.parse(readFileSync(join(ROOT, 'ue5-handoff/data/DT_Rooms_14431.json'), 'utf8'));
  const dtDialogue = JSON.parse(readFileSync(join(ROOT, 'ue5-handoff/data/DT_Dialogue_FridayNight.json'), 'utf8'));
  assert.equal(dtCast.length, 36);
  assert.equal(dtRooms.length, 21);
  assert.equal(dtDialogue.length, 21);
});

const {NIGHT_SLOTS, INITIAL_MESSAGES, reactionMessagesForAction, evaluateNightEnding} = await import('../web/group-chat.mjs');
const {DJ_TRACKS} = await import('../web/audio-engine.mjs');
const {DRIVEWAY_CARS, ORLANDO_ROUTES} = await import('../web/sr528-run.mjs');
const {createGossipEngine} = await import('../web/gossip-engine.mjs');
const {buildForensicEvidence} = await import('../web/morning-after.mjs');
const {createPartyTimeline} = await import('../web/party-timeline.mjs');

test('UCF Group Chat, DJ Tracks, SR-528 Fleet, Orlando Routes, Gossip Engine, Morning Forensics, and all 17 UE5 C++ + LiDAR scripts validate', () => {
  assert.equal(NIGHT_SLOTS.length, 7);
  assert.ok(INITIAL_MESSAGES.length >= 4);
  assert.equal(Object.keys(DJ_TRACKS).length, 4);
  assert.equal(Object.keys(DRIVEWAY_CARS).length, 4);
  for (const car of Object.values(DRIVEWAY_CARS)) {
    assert.ok(!/truck|pickup/i.test(car.name), `Driveway car ${car.name} must never be a truck`);
  }
  assert.deepEqual(Object.keys(ORLANDO_ROUTES), ['wawa', 'ucf', 'cocoa']);
  assert.ok(reactionMessagesForAction('beer_pong_challenge', {}).length >= 1);
  assert.equal(evaluateNightEnding({meters: {houseHeat: 80, kelseyPatience: 25, partyEnergy: 90}}, 7, 5).badge, 'HOA BREAKER PULLED');
  assert.equal(evaluateNightEnding({meters: {houseHeat: 35, kelseyPatience: 75, partyEnergy: 70}, activeRipples: ['Event.SpontaneousRoadTrip']}, 7, 4).badge, 'SUNRISE LEGENDS');
  assert.equal(evaluateNightEnding({meters: {houseHeat: 35, kelseyPatience: 75, partyEnergy: 82}, activeRipples: []}, 7, 6).badge, 'LEGENDARY UCF HOST');
  assert.equal(evaluateNightEnding({meters: {houseHeat: 20, kelseyPatience: 80, partyEnergy: 55}, activeRipples: []}, 7, 3).badge, 'CHILL KNIGHT CREW');

  const store = new KnightHouseStore(':memory:');
  try {
    const gossip = createGossipEngine(() => store.state);
    gossip.clear();
    gossip.plantRumor({
      text: 'Both UCF crews meeting at the screened lanai',
      sourceId: 'dustin',
      seedCarriers: ['melanie'],
      severity: 2,
    });
    const hop = gossip.propagateHop();
    assert.equal(hop?.fromId, 'melanie');
    assert.equal(hop?.toId, 'lianna', 'Sister Alliance express hop must reach Lianna immediately from Melanie');
    assert.ok(gossip.getEdges().length >= 2);

    const evidence = buildForensicEvidence(store.state, {pongBest: 6, djBestCombo: 8, snapsCount: 2});
    assert.equal(evidence.length, 5);
    assert.equal(evidence[0].id, 'ev_pizza_grizzly');
    assert.equal(evidence[4].id, 'ev_lanai_memories');
  } finally {
    store.close();
  }

  for (const f of [
    'KnightHouseTypes.h',
    'KnightHouseDirectorSubsystem.h',
    'KnightHouseDirectorSubsystem.cpp',
    'KnightHouseInteractable.h',
    'KnightHouseInteractable.cpp',
    'KnightHouseCharacterBase.h',
    'KnightHouseCharacterBase.cpp',
    'KnightHouseSaveGame.h',
    'KnightHouseSaveGame.cpp',
    'KnightHouseHUDWidgetBase.h',
    'KnightHouseHUDWidgetBase.cpp',
    'KnightHouseLocalLLMClient.h',
    'KnightHouseLocalLLMClient.cpp',
    'KnightHouseGossipSubsystem.h',
    'KnightHouseGossipSubsystem.cpp',
    'KnightHouseAudioReactiveComponent.h',
    'KnightHouseAudioReactiveComponent.cpp',
  ]) {
    const src = readFileSync(join(ROOT, 'ue5-handoff/cpp', f), 'utf8');
    assert.ok(src.length > 200, `${f} must contain valid C++ implementation`);
  }
  const macSh = readFileSync(join(ROOT, 'ue5-handoff/scripts/setup_mac_m5_max.sh'), 'utf8');
  assert.ok(macSh.includes('KnightHouseUE'));
  const lidarPy = readFileSync(join(ROOT, 'ue5-handoff/scripts/import_lidar_room_props.py'), 'utf8');
  assert.ok(lidarPy.includes('F2_Bed3_Dustin'), 'import_lidar_room_props.py must target F2_Bed3_Dustin');
});

test('Wave 3 Tripo H3.5 cast, Tripo CLI tool, and Party Timeline work', () => {
  const tl = createPartyTimeline();
  tl.clear();
  const initialCount = tl.getEntries().length;
  assert.equal(initialCount, 1);
  tl.addEntry({ time: '8:30 PM', tag: 'TEST', title: 'Timeline Check' });
  assert.equal(tl.getEntries().length, 2);
  assert.equal(tl.getEntries()[0].title, 'Timeline Check');

  const tripoSrc = readFileSync(join(ROOT, 'tools/tripo.mjs'), 'utf8');
  assert.ok(tripoSrc.includes('v3.5-20261108'), 'tools/tripo.mjs must target Tripo v3.5-20261108');

  const appSrc = readFileSync(join(ROOT, 'web/app.mjs'), 'utf8');
  for (const id of ['crew_girl3', 'crew_girl4', 'crew_girl5', 'crew_girl6', 'crew_guy7', 'crew_girl7', 'crew_guy8', 'crew_girl8', 'crew_girl9', 'crew_girl10', 'crew_guy9']) {
    assert.ok(appSrc.includes(id), `web/app.mjs must wire Wave 3/4/5 hero ${id}`);
  }
  assert.ok(appSrc.includes('toggleCinematicTour'), 'web/app.mjs must wire Cinematic Drone Tour');
  const hbSrc = readFileSync(join(ROOT, 'web/house-builder.mjs'), 'utf8');
  for (const prop of ['prop_dj_booth.glb', 'prop_firepit.glb', 'prop_pong_table.glb']) {
    assert.ok(hbSrc.includes(prop), `web/house-builder.mjs must load Wave 4 hero prop ${prop}`);
  }
});

const {createNpcChatEngine} = await import('../web/npc-chat.mjs');
const {createInitialState: createDirectorState} = await import('../server/director-core.mjs');
{
  const seed = JSON.parse(readFileSync(join(ROOT, 'data/cast_seed.json'), 'utf8'));
  const st = createDirectorState(seed);
  let lastEffect = null;
  const chat = createNpcChatEngine({
    getState: () => st,
    getCastSeed: () => seed,
    getGossipEngine: () => ({getActiveRumors: () => [{text: 'Melanie spotted by the firepit', hops: 2}]}),
    getRoomHint: () => 'Living Room DJ Floor',
    getTimeSlot: () => ({time: '11:00 PM'}),
    onConversationEffect: ev => { lastEffect = ev; },
  });
  const res = await chat.sendMessage({id: 'crew_girl7', label: 'Girl #7 (Wolf Cut Curvy)', sub: 'Living Room'}, 'michelle', 'Any drama tonight?');
  test('Wave 4 Interactive 1-on-1 NPC Chat Engine produces personality-aware replies and effects', () => {
    assert.ok(res && res.reply.includes('Melanie spotted'), 'NPC chat must weave active gossip into reply');
    assert.ok(lastEffect && lastEffect.effect.affinityDelta > 0, 'NPC chat must fire affinity effect');
  });
}

console.log(`All ${passed} Knight House Milestone 0 tests passed.`);

