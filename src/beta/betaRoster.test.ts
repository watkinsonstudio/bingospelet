import { describe, expect, it } from 'vitest';
import { BETA_COACH_ID, BETA_PLAYER_ID, BETA_ROSTER } from './betaRoster';
import { rosterPlayerId } from '../data/seed';

// Snabbstarten i betaversionen loggar in med fasta id:n. De måste finnas i testlaget.
describe('betaversionens testlag', () => {
  const team = BETA_ROSTER[0];
  const ids = team.members.map((m) => rosterPlayerId(team.slug, m.name));

  it('har spelaren och tränaren som snabbstarten loggar in som', () => {
    expect(ids).toContain(BETA_PLAYER_ID);
    expect(ids).toContain(BETA_COACH_ID);
  });
});
