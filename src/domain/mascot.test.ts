import { describe, expect, it } from 'vitest';
import type { Player } from '../data/types';
import type { AgeBandId } from './ageBands';
import { mascotAgeForTeam } from './mascot';
import { ROSTER } from '../data/roster';

const player = (ageBand: AgeBandId | null, role: Player['role'] = 'player'): Player => ({
  id: `p-${Math.random()}`,
  teamId: 'team-x',
  firstName: 'X',
  color: '#000',
  role,
  ageBand,
});

describe('tomtens ålder', () => {
  it('följer lagets mittenålder', () => {
    expect(mascotAgeForTeam([player('a7'), player('a7'), player('a8_9')])).toBe('barn');
    expect(mascotAgeForTeam([player('a10_11'), player('a12_13')])).toBe('tonaring');
    expect(mascotAgeForTeam([player('a14_15'), player('a14_15'), player('a16')])).toBe('tonaring');
    expect(mascotAgeForTeam([player('a16'), player('a16')])).toBe('gammal');
  });

  it('räknar inte ledarna', () => {
    expect(mascotAgeForTeam([player('a7'), player('a16', 'coach'), player('a16', 'coach')])).toBe('barn');
  });

  it('blir den klassiska tomten när åldern inte går att avgöra', () => {
    expect(mascotAgeForTeam([])).toBe('gammal');
    expect(mascotAgeForTeam([player(null), player('a16', 'coach')])).toBe('gammal');
  });

  it('ger föreningens lag en rimlig tomte', () => {
    const ageOf = (name: string) => {
      const team = ROSTER.find((t) => t.name === name)!;
      return mascotAgeForTeam(team.members.map((m) => player(m.ageBand, m.role)));
    };
    expect(ageOf('P19')).toBe('barn');
    expect(ageOf('F17-18')).toBe('barn');
    expect(ageOf('P14-15')).toBe('tonaring');
    expect(ageOf('F11-13')).toBe('tonaring');
    expect(ageOf('Herrlag')).toBe('gammal');
    expect(ageOf('Hockey Oldboys')).toBe('gammal');
  });
});
