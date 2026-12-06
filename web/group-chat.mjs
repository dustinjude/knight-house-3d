// Live UCF Group Chat feed & Dynamic Friday-Night Clock / Ending Evaluator for Knight House.

export const NIGHT_SLOTS = [
  {time: '7:30 PM', label: 'Pre-Game', lighting: 'Golden_Hour_PreGame'},
  {time: '8:45 PM', label: 'Arrivals', lighting: 'Golden_Hour_PreGame'},
  {time: '10:00 PM', label: 'Garage Pong', lighting: '11PM_Rager_Night'},
  {time: '11:15 PM', label: 'Peak Rager', lighting: '11PM_Rager_Night'},
  {time: '12:30 AM', label: 'Late Night', lighting: '11PM_Rager_Night'},
  {time: '1:45 AM', label: 'SR-528 Run', lighting: '230AM_Aftermath'},
  {time: '2:30 AM', label: 'Night Wrap', lighting: '230AM_Aftermath'},
];

export const INITIAL_MESSAGES = [
  {sender: 'Kelsey (Homeowner)', color: '#f0c24b', time: '7:18 PM', text: 'House looks spotless—have fun tonight, just keep cars off my St. Augustine grass and no glass by the lanai.'},
  {sender: 'Taran (Bed 2)', color: '#38e8ff', time: '7:22 PM', text: '3-Car Garage beer pong table is SET. Who wants smoke first? 🏆'},
  {sender: 'Roddy (Bed 4)', color: '#a98bff', time: '7:25 PM', text: 'Subwoofer is hooked up in the living room. Waiting on Dustin for the green light.'},
  {sender: 'Melanie (Other Crew)', color: '#ff7eb6', time: '7:28 PM', text: 'Passing Alafaya & University Blvd rn with Lianna, Izzy, Rachel, Timmy & Gabe—send the pin when ready!'},
];

export function reactionMessagesForAction(actionType, ev) {
  switch (actionType) {
    case 'beer_pong_challenge':
      return [
        {sender: 'Trevor (Bed 5)', color: '#38e8ff', text: 'NAH that bounce shot was actually filthy 😭 run it back!'},
        {sender: 'Jason (Bed 6)', color: '#38e59c', text: 'Garage sounds like Bounce House in the 4th quarter rn'},
      ];
    case 'crank_bass':
      return [
        {sender: 'Kelsey (Homeowner)', color: '#ff3d7f', text: 'Dustin. The upstairs floor is literally vibrating. One more notch and I pull the breaker.'},
        {sender: 'Roddy (Bed 4)', color: '#a98bff', text: 'Worth it. Living room is GOING UP 🔥'},
      ];
    case 'invite_dustin_group':
      return [
        {sender: 'Melanie (Other Crew)', color: '#ff7eb6', text: 'Just pulled onto Stamford Cir! Parked cleanly behind the VW Golf.'},
        {sender: 'Lianna (Sister)', color: '#ff7eb6', text: 'We brought ice & snacks—see y\'all on the patio!'},
      ];
    case 'cross_group_clash':
      return [
        {sender: 'Lianna (Sister)', color: '#ff3d7f', text: 'Seriously Dustin? Melanie and I always have each other\'s back—don\'t leave us hanging.'},
        {sender: 'Melanie (Other Crew)', color: '#ff3d7f', text: 'Yeah not cool at all. Fix the vibe before we bounce.'},
      ];
    case 'spontaneous_road_trip':
      return [
        {sender: 'Taran (Bed 2)', color: '#38e8ff', text: 'SR-528 TO COCOA BEACH PIER! FJ Cruiser & M3 rolling out in 10 min!! 🌊'},
        {sender: 'Jason (Bed 6)', color: '#38e59c', text: 'Grabbing extra hoodies from Bed 6—let\'s go!'},
      ];
    case 'cleanup_mess':
      return [
        {sender: 'Kelsey (Homeowner)', color: '#38e59c', text: 'OMG thank you guys for resetting the patio & kitchen. Hosting again next Friday for sure 💛'},
      ];
    case 'pet_grizzly':
    case 'toss_treat':
      return [
        {sender: 'Kelsey (Homeowner)', color: '#f0c24b', text: 'Grizzly just did 3 full laps around the island, he\'s obsessed with you lol 🐾'},
      ];
    default:
      if (ev?.dialogue) {
        return [{sender: ev.targetName || 'Knight House Chat', color: '#38e8ff', text: ev.dialogue.slice(0, 140)}];
      }
      return [];
  }
}

export function evaluateNightEnding(gameState, completedCount, pongBest) {
  const m = gameState.meters;
  if (m.houseHeat >= 72 || m.kelseyPatience <= 30) {
    return {
      badge: 'HOA BREAKER PULLED',
      title: 'Kelsey Shut Down the Subwoofers',
      color: '#ff3d7f',
      summary: `Party Energy hit ${m.partyEnergy} and University Estates definitely heard it—Kelsey pulled the breaker at 1:30 AM, but East Orlando will talk about tonight all semester.`,
    };
  }
  if ((gameState.activeRipples || []).includes('Event.SpontaneousRoadTrip')) {
    return {
      badge: 'SUNRISE LEGENDS',
      title: 'SR-528 Cocoa Beach Sunrise Run',
      color: '#38e8ff',
      summary: `Both friend circles piled into the FJ Cruiser and BMW M3 for a 45-minute Beachline sprint to Cocoa Beach Pier. Peak UCF core memory unlocked (Party ${m.partyEnergy} · Kelsey ${m.kelseyPatience}).`,
    };
  }
  if (m.partyEnergy >= 75 && m.kelseyPatience >= 60) {
    return {
      badge: 'LEGENDARY UCF HOST',
      title: '14431 Stamford Cir Hall of Fame Night',
      color: '#f0c24b',
      summary: `You bridged both friend groups, kept Kelsey happy (${m.kelseyPatience}), and turned 14431 Stamford Cir into the best house party off Alafaya (Party ${m.partyEnergy} · Pong ${pongBest}/6).`,
    };
  }
  return {
    badge: 'CHILL KNIGHT CREW',
    title: 'Certified Good-Vibes Friday at Knight House',
    color: '#38e59c',
    summary: `Solid night across all ${completedCount} house moments—zero HOA fines, Grizzly got plenty of treats, and Kelsey already greenlit next weekend.`,
  };
}
