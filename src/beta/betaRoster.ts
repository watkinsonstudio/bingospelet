import type { RosterTeam } from '../data/roster';

// Påhittat testlag för betaversionen. Inga riktiga spelare.
export const BETA_ROSTER: RosterTeam[] = [
  {
    name: 'Testlaget F/P 14',
    slug: 'beta',
    joinCode: 'JUL-TEST',
    members: [
      { name: 'Tränaren', role: 'coach' },
      { name: 'Alva', role: 'player' },
      { name: 'Ebba', role: 'player' },
      { name: 'Elias', role: 'player' },
      { name: 'Hugo', role: 'player' },
      { name: 'Leo', role: 'player' },
      { name: 'Liam', role: 'player' },
      { name: 'Maja', role: 'player' },
      { name: 'Noah', role: 'player' },
      { name: 'Omar', role: 'player' },
      { name: 'Saga', role: 'player' },
      { name: 'Selma', role: 'player' },
      { name: 'Wilma', role: 'player' },
    ],
  },
];

/** Spelaren man testar som. Resten av laget har redan klarat några luckor. */
export const BETA_PLAYER_ID = 'p-beta-1';
export const BETA_COACH_ID = 'p-beta-0';
