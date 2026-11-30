import { describe, expect, it } from 'vitest';
import { createSeedData } from './seed';
import { ROSTER } from './roster';
import { TEAM_BIRTH_YEARS } from './teamAges';

const db = createSeedData();
const playersIn = (teamId: string, role: 'player' | 'coach' = 'player') =>
  db.players.filter((p) => p.teamId === teamId && p.role === role);

describe('seed: åldersindelning', () => {
  it('har födelseår för varje lag i truppen', () => {
    for (const team of ROSTER) expect(TEAM_BIRTH_YEARS[team.slug], team.slug).toBeDefined();
  });

  it('heter P19 med koden P19 men behåller id:t', () => {
    const p19 = db.teams.find((t) => t.id === 'team-fkul1819');
    expect(p19).toMatchObject({ name: 'P19', joinCode: 'P19' });
  });

  it('ger spelarna i lag med ett födelseår rätt indelning', () => {
    const p19 = playersIn('team-fkul1819');
    const p18 = playersIn('team-p18');
    expect(p19.length).toBeGreaterThan(0);
    expect(p18.length).toBeGreaterThan(0);
    expect(p19.every((p) => p.ageBand === 'a7')).toBe(true);
    expect(p18.every((p) => p.ageBand === 'a8_9')).toBe(true);
  });

  it('ger seniorer 16 år och äldre', () => {
    const herr = playersIn('team-herr');
    expect(herr.length).toBeGreaterThan(0);
    expect(herr.every((p) => p.ageBand === 'a16')).toBe(true);
  });

  it('låter spelare i lag med flera födelseår välja själva', () => {
    const f1113 = playersIn('team-f1113');
    expect(f1113.length).toBeGreaterThan(0);
    expect(f1113.every((p) => p.ageBand === null)).toBe(true);
  });

  it('ger alla coacher 16 år och äldre', () => {
    const coaches = db.players.filter((p) => p.role === 'coach');
    expect(coaches.length).toBeGreaterThan(0);
    expect(coaches.every((p) => p.ageBand === 'a16')).toBe(true);
  });
});
