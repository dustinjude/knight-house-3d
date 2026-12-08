#!/usr/bin/env node
// Generates Unreal Engine 5 DataTable JSON files & AssetManifest.json from Knight House's finalized
// 2012-13 Consequence Director cast seed, 33 venues, 42 scenario packs, and 14431 Stamford Cir layout.
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const REPO = '/home/antigravity/knight-house';
const HANDOFF_DATA = '/home/antigravity/knight-house-handoff/repo/knight-house/data';
const DATA_SRC = existsSync(join(HANDOFF_DATA, 'cast_seed.json')) ? HANDOFF_DATA : join(REPO, 'data');
const DATA_OUT = join(REPO, 'ue5-handoff', 'data');
mkdirSync(DATA_OUT, {recursive: true});

const castSeed = JSON.parse(readFileSync(join(DATA_SRC, 'cast_seed.json'), 'utf8'));

// 1. UE5 DataTable: DT_Cast36.json (canonical 36 characters + lore, tags, traits, friendLinks)
const dtCast = castSeed.characters.map(c => ({
  Name: c.id,
  DisplayName: c.name,
  Species: c.species || 'human',
  Group: c.group,
  SecondaryGroups: (c.secondaryGroups || []).join(','),
  IsPlayer: Boolean(c.isPlayer),
  IsOwner: Boolean(c.isOwner),
  IsResident: Boolean(c.isResident),
  BedroomNumber: c.bedroomNumber ?? 0,
  FamilyLinks: (c.familyLinks || []).map(l => `${l.id}:${l.relation}`).join(','),
  Archetype: c.archetype || 'unassigned',
  RecklessLevel: c.recklessLevel ?? 50,
  LoyaltyBaseline: c.loyaltyBaseline ?? 50,
  HousePatienceBaseline: c.housePatienceBaseline ?? 75,
  MetaHumanPreset: c.metaHumanPreset || '',
  Notes: c.notes || '',
  Lore: c.lore || '',
  Tags: (c.tags || []).join(','),
  TextStyle: c.textStyle || '',
  FriendLinks: (c.friendLinks || []).map(l => (l.over ? `${l.id} (${l.over})` : l.id)).join(','),
}));
writeFileSync(join(DATA_OUT, 'DT_Cast36.json'), JSON.stringify(dtCast, null, 2));

// 2. UE5 DataTable: DT_Rooms_14431.json (exact 14431 Stamford Cir layout + Section 6 bedroom owners)
// Three.js (x, y, z) meters -> UE5 (X = x*100, Y = z*100, Z = y*100)
const toUe = (x, y, z) => ({X: Math.round(x * 100), Y: Math.round(z * 100), Z: Math.round(y * 100)});

const dtRooms = [
  {Name: 'F1_FrontEntry', Floor: 1, Label: 'Front Double Mahogany Entry & Foyer', OwnerId: '', CenterCm: toUe(-3.4, 0.2, 5.2), InteractiveStation: 'PlayerStart'},
  {Name: 'F1_FrontLiving', Floor: 1, Label: 'Front-Left Living Area', OwnerId: '', CenterCm: toUe(-7.0, 0.2, 3.6), InteractiveStation: ''},
  {Name: 'F1_Bath', Floor: 1, Label: 'Floor 1 Hall Bathroom', OwnerId: '', CenterCm: toUe(-7.0, 0.2, 0.0), InteractiveStation: ''},
  {Name: 'F1_MasterDown_Somaya', Floor: 1, Label: 'Bedroom 2 · Downstairs Master (Somaya)', OwnerId: 'somaya', CenterCm: toUe(-7.0, 0.2, -3.5), InteractiveStation: ''},
  {Name: 'F1_Dining', Floor: 1, Label: 'Front-Center Dining Room', OwnerId: '', CenterCm: toUe(-0.2, 0.2, 4.0), InteractiveStation: ''},
  {Name: 'F1_Stairs', Floor: 1, Label: 'Center Oak Staircase (Right-to-Left)', OwnerId: '', CenterCm: toUe(-1.2, 1.8, 1.05), InteractiveStation: ''},
  {Name: 'F1_MainLiving', Floor: 1, Label: 'Main Living Room (Sectional, Fireplace & DJ Booth)', OwnerId: '', CenterCm: toUe(-1.6, 0.2, -3.2), InteractiveStation: 'DJ_Booth'},
  {Name: 'F1_Laundry', Floor: 1, Label: 'Laundry Mudroom (House <-> Garage)', OwnerId: '', CenterCm: toUe(3.8, 0.2, 4.1), InteractiveStation: ''},
  {Name: 'F1_Kitchen', Floor: 1, Label: 'Kitchen (Granite Island & Breakfast Bar)', OwnerId: '', CenterCm: toUe(3.8, 0.2, 0.3), InteractiveStation: 'Kitchen_Bar'},
  {Name: 'F1_BreakfastNook', Floor: 1, Label: 'Rear Round Breakfast Nook', OwnerId: '', CenterCm: toUe(3.95, 0.2, -4.25), InteractiveStation: ''},
  {Name: 'F1_Garage3Car', Floor: 1, Label: 'Side-Entry 3-Car Garage (Beer Pong)', OwnerId: '', CenterCm: toUe(8.6, 0.2, 2.4), InteractiveStation: 'Beer_Pong'},
  {Name: 'F1_ScreenedLanai', Floor: 1, Label: 'Screened Lanai & Backyard Firepit Patio', OwnerId: '', CenterCm: toUe(-0.8, 0.1, -11.5), InteractiveStation: 'Backyard_Party'},
  {Name: 'F2_Master_KelseyTaran', Floor: 2, Label: 'Bedroom 1 · Upstairs Master (Kelsey & Taran)', OwnerId: 'kelsey,taran', CenterCm: toUe(-6.8, 3.35, -3.2), InteractiveStation: 'Balcony_Door'},
  {Name: 'F2_MovieRoom', Floor: 2, Label: 'Movie Room (120" Projector Theater)', OwnerId: '', CenterCm: toUe(-3.6, 3.35, -3.5), InteractiveStation: 'Projector_Theater'},
  {Name: 'F2_Bed3_Chance', Floor: 2, Label: 'Bedroom 3 (Chance)', OwnerId: 'chance', CenterCm: toUe(4.0, 3.35, -3.5), InteractiveStation: ''},
  {Name: 'F2_Bed4_Julia', Floor: 2, Label: 'Bedroom 4 (Julia)', OwnerId: 'julia', CenterCm: toUe(0.0, 3.35, -3.5), InteractiveStation: 'Balcony_Door'},
  {Name: 'F2_HallBath', Floor: 2, Label: 'Upstairs Hall Bathroom', OwnerId: '', CenterCm: toUe(4.2, 3.35, -0.3), InteractiveStation: ''},
  {Name: 'F2_Bed5_Jason', Floor: 2, Label: 'Bedroom 5 (Jason)', OwnerId: 'jason', CenterCm: toUe(4.2, 3.35, 2.4), InteractiveStation: ''},
  {Name: 'F2_Bed6_Sara', Floor: 2, Label: 'Bedroom 6 (Sara)', OwnerId: 'sara', CenterCm: toUe(4.2, 3.35, 4.9), InteractiveStation: ''},
  {Name: 'F2_OpenAtrium', Floor: 2, Label: '2-Story Open Atrium & Catwalk', OwnerId: '', CenterCm: toUe(-2.4, 3.35, 3.6), InteractiveStation: ''},
  {Name: 'F2_HugeBalcony', Floor: 2, Label: 'Huge 2F Balcony Overlooking Live Oaks', OwnerId: '', CenterCm: toUe(-1.0, 3.40, -8.5), InteractiveStation: 'Balcony_Hangout'},
];
writeFileSync(join(DATA_OUT, 'DT_Rooms_14431.json'), JSON.stringify(dtRooms, null, 2));

// 3. UE5 DataTable: DT_Venues33.json
const VENUE_ART_MAP = {
  chillers_rooftop: 'venues/chillers_rooftop.jpg',
  aero_rooftop: 'venues/aero_rooftop.jpg',
  world_of_beer: 'venues/sports_bar.jpg',
  hooters_ucf: 'venues/sports_bar.jpg',
  sports_bar: 'venues/sports_bar.jpg',
  knights_pub: 'venues/sports_bar.jpg',
  campus_dive: 'venues/sports_bar.jpg',
  campus_cantina: 'venues/sports_bar.jpg',
  bounce_house: 'venues/bounce_house.jpg',
  tampa_away_stadium: 'venues/bounce_house.jpg',
  memory_mall_tailgate: 'venues/memory_mall.jpg',
  ucf_campus: 'venues/memory_mall.jpg',
  wekiwa_springs: 'venues/memory_mall.jpg',
  tinker_field: 'venues/edc_orlando.jpg',
  festival_grounds: 'venues/edc_orlando.jpg',
  warehouse_rave: 'venues/edc_orlando.jpg',
  concert_venue: 'venues/edc_orlando.jpg',
  downtown_club: 'venues/aero_rooftop.jpg',
  cocoa_beach_pier: 'venues/cocoa_beach.jpg',
  cocoa_beach_house: 'venues/cocoa_beach.jpg',
  cocoa_beach_strip: 'venues/cocoa_beach.jpg',
  pool_bar: 'venues/cocoa_beach.jpg',
  sr_528: 'venues/cocoa_beach.jpg',
  i4_west: 'venues/cocoa_beach.jpg',
};
let dtVenues = [];
const venuesPath = join(DATA_SRC, 'scenarios', 'venues.json');
if (existsSync(venuesPath)) {
  const venues = JSON.parse(readFileSync(venuesPath, 'utf8'));
  dtVenues = venues.map(v => ({
    Name: v.id,
    DisplayName: v.name,
    Kind: v.kind || '',
    Area: v.area || '',
    UeLevel: v.ueLevel || '',
    Spots: (v.spots || []).join(', '),
    PalettePrimary: (v.palette || [])[0] || '#2de2e6',
    PaletteSecondary: (v.palette || [])[1] || '#ff3d9a',
    BackdropImage: v.id === 'knight_house' ? '' : (VENUE_ART_MAP[v.id] || 'venues/downtown_orlando.jpg'),
  }));
  writeFileSync(join(DATA_OUT, 'DT_Venues33.json'), JSON.stringify(dtVenues, null, 2));
}

// 4. UE5 DataTable: DT_Scenarios42.json
const packsDir = join(DATA_SRC, 'scenarios', 'packs');
let dtScenarios = [];
if (existsSync(packsDir)) {
  const venueById = Object.fromEntries(dtVenues.map(v => [v.Name, v]));
  const files = readdirSync(packsDir).filter(f => f.endsWith('.json')).sort();
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(packsDir, file), 'utf8'));
    const list = Array.isArray(raw) ? raw : Array.isArray(raw.packs) ? raw.packs : [raw];
    for (const p of list) {
      if (!p?.id) continue;
      dtScenarios.push({
        Name: p.id,
        Title: p.title || p.id,
        Kind: p.kind || 'hangout',
        VenueId: p.venue || 'knight_house',
        UeLevel: venueById[p.venue]?.UeLevel || 'L_KnightHouse',
        bHosted: Boolean(p.hosted),
        BeatCount: Array.isArray(p.beats) ? p.beats.length : 0,
        ChoiceCount: (p.beats || []).reduce((n, b) => n + (Array.isArray(b.choices) ? b.choices.length : 0), 0),
      });
    }
  }
  writeFileSync(join(DATA_OUT, 'DT_Scenarios42.json'), JSON.stringify(dtScenarios, null, 2));
}

// 5. UE5 DataTable: DT_HouseEvents.json (Consequence Director core drama hooks)
const dtEvents = [
  {Name: 'CrossGroupCollision', Trigger: 'main_crew + dustin_crew in same room', KelseyHeatDelta: 8, PartyEnergyDelta: 15, SisterAllianceCheck: true, Description: 'Dustin bridges both friend circles — triggers gossip, rivalry, or legendary crossover energy.'},
  {Name: 'MelanieLiannaBacking', Trigger: 'Conflict involving Melanie or Lianna', KelseyHeatDelta: 5, PartyEnergyDelta: 10, SisterAllianceCheck: true, Description: 'Melanie and Lianna always back each other up as sisters — siding against one drops trust with both.'},
  {Name: 'GarageBeerPongRun', Trigger: 'Player wins 3 cups in F1_Garage3Car', KelseyHeatDelta: 6, PartyEnergyDelta: 18, SisterAllianceCheck: false, Description: 'Solo cup clutter spawns on garage table; house hype climbs.'},
  {Name: 'DJBoothBassDrop', Trigger: 'DJ Booth volume pushed past 80% after 11PM', KelseyHeatDelta: 22, PartyEnergyDelta: 28, SisterAllianceCheck: false, Description: 'University Estates HOA noise risk spikes; Kelsey patience drops rapidly.'},
  {Name: 'GrizzlyZoomies', Trigger: 'Front door left open or snacks spilled on patio', KelseyHeatDelta: -10, PartyEnergyDelta: 12, SisterAllianceCheck: false, Description: 'Grizzly boosts everyone\'s mood and cools Kelsey down.'},
  {Name: 'MovieRoomLateNight', Trigger: 'Start projector in F2_MovieRoom', KelseyHeatDelta: -6, PartyEnergyDelta: 6, SisterAllianceCheck: false, Description: 'Chill late-night hangout spot for 1-on-1 trust building.'},
];
writeFileSync(join(DATA_OUT, 'DT_HouseEvents.json'), JSON.stringify(dtEvents, null, 2));

// 6. Asset Manifest for automated UE5 Python Importer & Live Server Link
const metaIds = [
  'julia', 'sister_a', 'sister_b',
  'crew_guy1', 'crew_guy2', 'crew_guy3', 'crew_guy4', 'crew_guy5', 'crew_guy6', 'crew_guy7', 'crew_guy8', 'crew_guy9',
  'crew_girl1', 'crew_girl2', 'crew_girl3', 'crew_girl4', 'crew_girl5', 'crew_girl6', 'crew_girl7', 'crew_girl8', 'crew_girl9', 'crew_girl10',
];
const manifest = {
  project: 'KnightHouse',
  address: '14431 Stamford Cir, Orlando, FL 32826',
  schoolYear: '2012-2013',
  targetUEVersion: '5.7 / 5.8+',
  targetHardware: 'Mac M5 Max 128GB + iPhone 18 Pro Max (Native iOS Metal)',
  liveDirectorServerUrl: 'http://127.0.0.1:8787',
  houseMeshes: [
    'assets/house/SM_14431_Floor1.fbx',
    'assets/house/SM_14431_Floor2.fbx',
    'assets/house/SM_14431_Roof.fbx',
  ],
  drivewayFleet: [
    {id: 'Car_FJ_Cruiser', file: 'assets/props/prop_fj.glb', label: 'Voodoo Blue Toyota FJ Cruiser', posCm: toUe(15.2, 0.0, 2.8), rotZ: 90},
    {id: 'Car_BMW_M3', file: 'assets/props/prop_m3.glb', label: 'Silver E46 BMW M3 Coupe', posCm: toUe(15.2, 0.0, 6.2), rotZ: 90},
    {id: 'Car_VW_Golf', file: 'assets/props/prop_golf.glb', label: 'Black Mk5 VW Golf GTI', posCm: toUe(11.6, 0.0, 10.6), rotZ: 18},
    {id: 'Car_90s_Sedan', file: 'assets/props/prop_90s.glb', label: 'Champagne 90s Toyota Camry', posCm: toUe(-6.8, 0.0, 13.8), rotZ: -8},
  ],
  heroProps: [
    {id: 'Prop_LiveOak_BackWest', file: 'assets/props/prop_live_oak.glb', posCm: toUe(-11.5, 0.0, -15.5), scale: 1.0},
    {id: 'Prop_LiveOak_BackEast', file: 'assets/props/prop_live_oak.glb', posCm: toUe(10.5, 0.0, -16.5), scale: 1.15},
    {id: 'Prop_Sectional', file: 'assets/props/prop_sectional.glb', posCm: toUe(-1.4, 0.2, -3.1), scale: 1.0},
    {id: 'Prop_DJ_Booth', file: 'assets/props/prop_dj_booth.glb', posCm: toUe(-1.8, 0.2, -4.1), scale: 1.0},
    {id: 'Prop_Firepit', file: 'assets/props/prop_firepit.glb', posCm: toUe(-4.2, 0.1, -14.2), scale: 1.0},
    {id: 'Prop_Pong_Table', file: 'assets/props/prop_pong_table.glb', posCm: toUe(8.6, 0.2, 2.4), scale: 1.0},
    {id: 'SK_Grizzly', file: 'assets/props/SK_Grizzly.glb', posCm: toUe(-1.6, 0.1, -14.8), scale: 1.0},
  ],
  venueBackdrops: readdirSync(join(REPO, 'web', 'venues')).filter(f => f.endsWith('.jpg')).sort().map(f => `web/venues/${f}`),
  metaHumanCandidates: metaIds.map(id => ({
    id,
    headBustObj: `metahumans/${id}/${id}_head_bust.obj`,
    fullBodyWorldGlb: `../web/models/world/${id}.glb`,
    lightstageViews: [
      `metahumans/${id}/view1_front.jpg`,
      `metahumans/${id}/view2_3q_left.jpg`,
      `metahumans/${id}/view3_3q_right.jpg`,
      `metahumans/${id}/view4_back.jpg`,
    ],
  })),
};
writeFileSync(join(DATA_OUT, 'AssetManifest.json'), JSON.stringify(manifest, null, 2));

// 7. UE5 DataTable: DT_Dialogue_FridayNight.json (flattened branching showcase scenes)
const scenesPack = JSON.parse(readFileSync(join(REPO, 'data/friday_night_scenes.json'), 'utf8'));
const dtDialogue = [];
for (const sc of scenesPack.scenes) {
  for (const ch of sc.choices) {
    dtDialogue.push({
      Name: `${sc.id}_${ch.id}`,
      SceneId: sc.id,
      SceneTitle: sc.title,
      RoomId: sc.room,
      StationId: sc.station,
      Speaker: sc.speaker,
      Prompt: sc.prompt,
      ChoiceLabel: ch.label,
      TargetCharacterId: ch.targetId,
      Response: ch.response,
      PartyEnergyDelta: ch.deltas.partyEnergy ?? 0,
      HouseHeatDelta: ch.deltas.houseHeat ?? 0,
      CampusRepDelta: ch.deltas.campusRep ?? 0,
      TrustDelta: ch.deltas.trust ?? 0,
      DramaDelta: ch.deltas.drama ?? 0,
    });
  }
}
writeFileSync(join(DATA_OUT, 'DT_Dialogue_FridayNight.json'), JSON.stringify(dtDialogue, null, 2));

console.log(`Wrote UE5 DataTables (${dtCast.length} cast, ${dtRooms.length} rooms, ${dtVenues.length} venues, ${dtScenarios.length} scenarios, ${dtEvents.length} events, ${dtDialogue.length} dialogue rows) + AssetManifest.json`);
