import type { RosterTeam } from '../data/roster';

// Påhittat testlag för betaversionen. Inga riktiga spelare.
// Spelarna är 14 år (åldersindelning 14–15), tränaren 16+.
export const BETA_ROSTER: RosterTeam[] = [
  {
    name: 'Testlaget F/P 14',
    slug: 'beta',
    joinCode: 'JUL-TEST',
    members: [
      { name: 'Tränaren', role: 'coach', ageBand: 'a16' },
      { name: 'Alva', role: 'player', ageBand: 'a14_15' },
      { name: 'Ebba', role: 'player', ageBand: 'a14_15' },
      { name: 'Elias', role: 'player', ageBand: 'a14_15' },
      { name: 'Hugo', role: 'player', ageBand: 'a14_15' },
      { name: 'Leo', role: 'player', ageBand: 'a14_15' },
      { name: 'Liam', role: 'player', ageBand: 'a14_15' },
      { name: 'Maja', role: 'player', ageBand: 'a14_15' },
      { name: 'Noah', role: 'player', ageBand: 'a14_15' },
      { name: 'Omar', role: 'player', ageBand: 'a14_15' },
      { name: 'Saga', role: 'player', ageBand: 'a14_15' },
      { name: 'Selma', role: 'player', ageBand: 'a14_15' },
      { name: 'Wilma', role: 'player', ageBand: 'a14_15' },
    ],
  },
];

/** Spelaren man testar som. Resten av laget har redan klarat några luckor. */
export const BETA_PLAYER_ID = 'p-beta-alva';
export const BETA_COACH_ID = 'p-beta-tranaren';
