#!/usr/bin/env node
// Generates Unreal Engine 5 DataTable JSON files & AssetManifest.json from Knight House's
// canonical 36-character cast seed, Consequence Director rules, and 14431 Stamford Cir layout.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const REPO = '/home/antigravity/knight-house';
const DATA_OUT = join(REPO, 'ue5-handoff', 'data');
mkdirSync(DATA_OUT, {recursive: true});

const castSeed = JSON.parse(readFileSync(join(REPO, 'data/cast_seed.json'), 'utf8'));

// 1. UE5 DataTable: DT_Cast36.json (standard UE5 JSON DataTable array with "Name" row key)
const dtCast = castSeed.characters.map(c => ({
  Name: c.id,
  DisplayName: c.name,
  Species: c.species,
  Group: c.group,
  SecondaryGroups: (c.secondaryGroups || []).join(','),
  IsPlayer: Boolean(c.isPlayer),
  IsOwner: Boolean(c.isOwner),
  IsResident: Boolean(c.isResident),
  BedroomNumber: c.bedroomNumber ?? 0,
  FamilyLinks: (c.familyLinks || []).join(','),
  Archetype: c.archetype || '',
  RecklessLevel: c.recklessLevel ?? 50,
  LoyaltyBaseline: c.loyaltyBaseline ?? 70,
  HousePatienceBaseline: c.housePatienceBaseline ?? 75,
  MetaHumanPreset: c.metaHumanPreset || '',
  Notes: c.notes || '',
}));
writeFileSync(join(DATA_OUT, 'DT_Cast36.json'), JSON.stringify(dtCast, null, 2));

// 2. UE5 DataTable: DT_Rooms_14431.json (exact 14431 Stamford Cir layout in UE5 cm, Z-up)
// Note: Three.js (x, y, z) meters -> UE5 (X = x*100, Y = z*100, Z = y*100)
const toUe = (x, y, z) => ({X: Math.round(x * 100), Y: Math.round(z * 100), Z: Math.round(y * 100)});

const dtRooms = [
  {Name: 'F1_FrontEntry', Floor: 1, Label: 'Front Double Mahogany Entry & Foyer', OwnerId: '', CenterCm: toUe(-3.4, 0.2, 5.2), InteractiveStation: 'PlayerStart'},
  {Name: 'F1_FrontLiving', Floor: 1, Label: 'Front-Left Living Area', OwnerId: '', CenterCm: toUe(-7.0, 0.2, 3.6), InteractiveStation: ''},
  {Name: 'F1_Bath', Floor: 1, Label: 'Floor 1 Hall Bathroom', OwnerId: '', CenterCm: toUe(-7.0, 0.2, 0.0), InteractiveStation: ''},
  {Name: 'F1_Bed6_Jason', Floor: 1, Label: 'Bedroom 6 (Jason)', OwnerId: 'jason', CenterCm: toUe(-7.0, 0.2, -3.5), InteractiveStation: ''},
  {Name: 'F1_Dining', Floor: 1, Label: 'Front-Center Dining Room', OwnerId: '', CenterCm: toUe(-0.2, 0.2, 4.0), InteractiveStation: ''},
  {Name: 'F1_Stairs', Floor: 1, Label: 'Center Oak Staircase (Right-to-Left)', OwnerId: '', CenterCm: toUe(-1.2, 1.8, 1.05), InteractiveStation: ''},
  {Name: 'F1_MainLiving', Floor: 1, Label: 'Main Living Room (Sectional, Fireplace & DJ Booth)', OwnerId: '', CenterCm: toUe(-1.6, 0.2, -3.2), InteractiveStation: 'DJ_Booth'},
  {Name: 'F1_Laundry', Floor: 1, Label: 'Laundry Mudroom (House <-> Garage)', OwnerId: '', CenterCm: toUe(3.8, 0.2, 4.1), InteractiveStation: ''},
  {Name: 'F1_Kitchen', Floor: 1, Label: 'Kitchen (Granite Island & Breakfast Bar)', OwnerId: '', CenterCm: toUe(3.8, 0.2, 0.3), InteractiveStation: 'Kitchen_Bar'},
  {Name: 'F1_BreakfastNook', Floor: 1, Label: 'Rear Round Breakfast Nook', OwnerId: '', CenterCm: toUe(3.95, 0.2, -4.25), InteractiveStation: ''},
  {Name: 'F1_Garage3Car', Floor: 1, Label: 'Side-Entry 3-Car Garage (Beer Pong)', OwnerId: '', CenterCm: toUe(8.6, 0.2, 2.4), InteractiveStation: 'Beer_Pong'},
  {Name: 'F1_ScreenedLanai', Floor: 1, Label: 'Screened Lanai & Backyard Patio', OwnerId: '', CenterCm: toUe(-0.8, 0.1, -11.5), InteractiveStation: 'Backyard_Party'},
  {Name: 'F2_Master_Kelsey', Floor: 2, Label: 'Master Bedroom & Bath (Kelsey)', OwnerId: 'kelsey', CenterCm: toUe(-6.8, 3.35, -3.2), InteractiveStation: 'Balcony_Door'},
  {Name: 'F2_MovieRoom', Floor: 2, Label: 'Movie Room (120" Projector Theater)', OwnerId: '', CenterCm: toUe(-3.6, 3.35, -3.5), InteractiveStation: 'Projector_Theater'},
  {Name: 'F2_Bed4_Roddy', Floor: 2, Label: 'Rear Bedroom 4 (Roddy)', OwnerId: 'roddy', CenterCm: toUe(0.0, 3.35, -3.5), InteractiveStation: 'Balcony_Door'},
  {Name: 'F2_Bed3_Dustin', Floor: 2, Label: 'Rear-Right Corner Bedroom 3 (Dustin)', OwnerId: 'dustin', CenterCm: toUe(4.0, 3.35, -3.5), InteractiveStation: 'Player_Room'},
  {Name: 'F2_HallBath', Floor: 2, Label: 'Upstairs Hall Bathroom', OwnerId: '', CenterCm: toUe(4.2, 3.35, -0.3), InteractiveStation: ''},
  {Name: 'F2_Bed5_Trevor', Floor: 2, Label: 'Mid-East Bedroom 5 (Trevor)', OwnerId: 'trevor', CenterCm: toUe(4.2, 3.35, 2.4), InteractiveStation: ''},
  {Name: 'F2_Bed2_Taran', Floor: 2, Label: 'Front-Right Corner Bedroom 2 (Taran)', OwnerId: 'taran', CenterCm: toUe(4.2, 3.35, 4.9), InteractiveStation: ''},
  {Name: 'F2_OpenAtrium', Floor: 2, Label: '2-Story Open Atrium & Catwalk', OwnerId: '', CenterCm: toUe(-2.4, 3.35, 3.6), InteractiveStation: ''},
  {Name: 'F2_HugeBalcony', Floor: 2, Label: 'Huge 2F Balcony Overlooking Live Oaks', OwnerId: '', CenterCm: toUe(-1.0, 3.40, -8.5), InteractiveStation: 'Balcony_Hangout'},
];
writeFileSync(join(DATA_OUT, 'DT_Rooms_14431.json'), JSON.stringify(dtRooms, null, 2));

// 3. UE5 DataTable: DT_HouseEvents.json (Consequence Director core drama hooks)
const dtEvents = [
  {Name: 'CrossGroupCollision', Trigger: 'main_house_crew + dustin_other_group in same room', KelseyHeatDelta: 8, PartyEnergyDelta: 15, SisterAllianceCheck: true, Description: 'Dustin bridges both friend circles — triggers gossip, rivalry, or legendary crossover energy.'},
  {Name: 'MelanieLiannaBacking', Trigger: 'Conflict involving Melanie or Lianna', KelseyHeatDelta: 5, PartyEnergyDelta: 10, SisterAllianceCheck: true, Description: 'Melanie and Lianna always back each other up as sisters — siding against one drops trust with both.'},
  {Name: 'GarageBeerPongRun', Trigger: 'Player wins 3 cups in F1_Garage3Car', KelseyHeatDelta: 6, PartyEnergyDelta: 18, SisterAllianceCheck: false, Description: 'Solo cup clutter spawns on garage table; house hype climbs.'},
  {Name: 'DJBoothBassDrop', Trigger: 'DJ Booth volume pushed past 80% after 11PM', KelseyHeatDelta: 22, PartyEnergyDelta: 28, SisterAllianceCheck: false, Description: 'University Estates HOA noise risk spikes; Kelsey patience drops rapidly.'},
  {Name: 'GrizzlyZoomies', Trigger: 'Front door left open or snacks spilled on patio', KelseyHeatDelta: -10, PartyEnergyDelta: 12, SisterAllianceCheck: false, Description: 'Grizzly boosts everyone\'s mood and cools Kelsey down.'},
  {Name: 'MovieRoomLateNight', Trigger: 'Start projector in F2_MovieRoom', KelseyHeatDelta: -6, PartyEnergyDelta: 6, SisterAllianceCheck: false, Description: 'Chill late-night hangout spot for 1-on-1 trust building.'},
];
writeFileSync(join(DATA_OUT, 'DT_HouseEvents.json'), JSON.stringify(dtEvents, null, 2));

// 4. Asset Manifest for automated UE5 Python Importer
const manifest = {
  project: 'KnightHouse',
  address: '14431 Stamford Cir, Orlando, FL 32826',
  targetUEVersion: '5.7 / 5.8+',
  targetHardware: 'Mac M5 Max 128GB + iPhone 18 Pro Max (Native iOS Metal)',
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
    {id: 'SK_Grizzly', file: 'assets/props/SK_Grizzly.glb', posCm: toUe(-1.6, 0.1, -14.8), scale: 1.0},
  ],
  metaHumanCandidates: [
    'crew_guy1', 'crew_guy2', 'crew_guy3', 'crew_guy4', 'crew_guy5', 'crew_guy6',
    'crew_girl1', 'crew_girl2', 'sister_a', 'sister_b',
  ].map(id => ({
    id,
    headBustObj: `metahumans/${id}/${id}_head_bust.obj`,
    fullBody80kGlb: `../web/models/${id}.glb`,
    lightstageViews: [
      `metahumans/${id}/view1_front.jpg`,
      `metahumans/${id}/view2_3q_left.jpg`,
      `metahumans/${id}/view3_3q_right.jpg`,
      `metahumans/${id}/view4_back.jpg`,
    ],
  })),
};
writeFileSync(join(DATA_OUT, 'AssetManifest.json'), JSON.stringify(manifest, null, 2));

// 5. UE5 DataTable: DT_Dialogue_FridayNight.json (flattened branching scenes)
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

console.log(`Wrote UE5 DataTables (${dtCast.length} cast, ${dtRooms.length} rooms, ${dtEvents.length} events, ${dtDialogue.length} dialogue rows) + AssetManifest.json`);
