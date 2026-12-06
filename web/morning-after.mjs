// Saturday 11:12 AM "Morning-After Forensic Walkthrough" evidence builder for 14431 Stamford Cir.
// Translates last night's Beer Pong score, DJ Bass HOA level, Front Lawn parking, Snaps & Grizzly chaos
// into 5 inspectable / cleanable 3D forensic evidence stations around the house.

const MORNING_CLEANED_KEY = 'knight_house_morning_cleaned_v1';

export function loadCleanedEvidenceSet() {
  try {
    const arr = JSON.parse(localStorage.getItem(MORNING_CLEANED_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveCleanedEvidenceSet(set) {
  try { localStorage.setItem(MORNING_CLEANED_KEY, JSON.stringify([...set])); } catch {}
}

export function buildForensicEvidence(gameState, {pongBest = 0, djBestCombo = 0, snapsCount = 0} = {}, cleanedSet = new Set()) {
  const m = gameState?.meters || {houseHeat: 18, partyEnergy: 42, kelseyPatience: 82};
  const hasTireClutter = (gameState?.clutter || []).some(c => c.kind === 'tire_tracks') || m.houseHeat >= 40;

  const list = [
    {
      id: 'ev_pizza_grizzly',
      title: "Grizzly's Stolen Pizza Box & Sectional Crash Site",
      room: 'Main Living Room',
      kind: 'pizza',
      pos: [-1.2, 0.25, -2.75],
      cam: [0.95, 1.78, -0.75],
      look: [-1.2, 0.85, -2.75],
      clueText: `Two throw pillows are on the oak planks and Grizzly proudly dragged an empty Pepperoni box onto the charcoal tufted sectional. Party Energy peaked around ${m.partyEnergy}.`,
      cleanLabel: 'Toss Pizza Box & Straighten Sectional (+Kelsey Trust)',
      kelseyReward: 6,
    },
    {
      id: 'ev_garage_cups',
      title: '3-Car Garage Pong Table Forensics',
      room: '3-Car Garage',
      kind: 'cups',
      pos: [8.6, 0.96, 2.4],
      cam: [6.85, 1.85, 5.1],
      look: [8.6, 1.0, 2.4],
      clueText: pongBest > 0
        ? `Red Solo pyramids and sticky ring marks from last night's ${pongBest}/6 garage tournament. Trevor scribbled "REMATCH?" on the ping-pong ball.`
        : 'Red Solo cups still stacked in formation beside the blue party cooler under the open garage bays.',
      cleanLabel: 'Bag Solo Cups & Wipe Pong Table (+Kelsey Trust)',
      kelseyReward: 7,
    },
    {
      id: 'ev_dj_breaker',
      title: 'Subwoofer Sticky Note from Kelsey',
      room: 'Living Room DJ Booth',
      kind: 'note',
      pos: [0.35, 1.15, -4.1],
      cam: [-1.5, 1.75, -1.1],
      look: [0.35, 1.1, -4.2],
      clueText: djBestCombo > 0
        ? `Your ${djBestCombo}x beat-drop combo rattled the glassware—Kelsey taped a neon sticky note to Roddy's sub: "Great set, NEVER past 1:30 AM again."`
        : 'USB cable coiled neatly next to dual PA speaker towers; living room floorboards survived last night.',
      cleanLabel: 'Unplug Sub & Coil Aux Cables (+Kelsey Trust)',
      kelseyReward: 6,
    },
    {
      id: 'ev_front_lawn',
      title: hasTireClutter ? 'St. Augustine Grass Tire Ruts & HOA Envelope' : 'Front Driveway Arrival Note',
      room: 'Front Lawn & Driveway',
      kind: 'hoa',
      pos: [-4.6, 0.22, 12.2],
      cam: [-2.1, 1.85, 16.4],
      look: [-5.1, 0.4, 12.0],
      clueText: hasTireClutter
        ? `Fresh '90s sedan tread marks cut across Kelsey's front St. Augustine grass (House Heat ${m.houseHeat}) plus an unsealed University Estates HOA courtesy notice.`
        : 'All four cars (FJ Cruiser, M3, VW Golf, \'90s Sedan) stayed cleanly on the concrete paver driveway—zero grass damage!',
      cleanLabel: 'Rake Lawn Divots & Grab HOA Mail (+Kelsey Trust)',
      kelseyReward: 9,
    },
    {
      id: 'ev_lanai_memories',
      title: 'Screened Lanai Lights & Polaroid Aftermath',
      room: 'Lanai & Firepit',
      kind: 'lanai',
      pos: [-1.0, 0.35, -12.0],
      cam: [-1.0, 1.85, -16.0],
      look: [-1.0, 0.9, -12.0],
      clueText: `Ash from last night's stone firepit, two towels by the turquoise pool, and ${snapsCount} saved UCF Snap${snapsCount === 1 ? '' : 's'}—Melanie texted: "Did I leave my denim jacket on the lanai chair?"`,
      cleanLabel: 'Fold Towels & Rescue Melanie\'s Jacket (+Kelsey Trust)',
      kelseyReward: 6,
    },
  ];

  return list.map(ev => ({...ev, cleaned: cleanedSet.has(ev.id)}));
}
