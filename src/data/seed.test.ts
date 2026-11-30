import { describe, expect, it } from 'vitest';
import { createSeedData, isSelfAddedPlayerId, playerKey, rosterPlayerId } from './seed';
import { ROSTER } from './roster';
import { TEAM_BIRTH_YEARS } from './teamAges';
import { AGE_BANDS } from '../domain/ageBands';

const db = createSeedData();
const playersIn = (teamId: string, role: 'player' | 'coach' = 'player') =>
  db.players.filter((p) => p.teamId === teamId && p.role === role);

describe('seed: spelar-id', () => {
  it('bygger nyckeln av namnet (gemener, å/ä → a, ö → o, övrigt → -)', () => {
    expect(playerKey('Stella Lö')).toBe('stella-lo');
    expect(playerKey('Åsa Ä')).toBe('asa-a');
    expect(playerKey('Ali-Reza K')).toBe('ali-reza-k');
    expect(rosterPlayerId('f1718', 'Stella Lö')).toBe('p-f1718-stella-lo');
  });

  it('ger alla spelare unika id:n', () => {
    const ids = db.players.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('har unika namn inom varje lag', () => {
    for (const team of ROSTER) {
      const names = team.members.map((m) => m.name);
      expect(new Set(names).size, team.slug).toBe(names.length);
    }
  });

  it('ger id:n som beror på namnet, inte på placeringen i listan', () => {
    const team = ROSTER[0];
    const member = team.members[team.members.length - 1];
    expect(db.players.find((p) => p.id === rosterPlayerId(team.slug, member.name))?.firstName).toBe(member.name);
    expect(db.players.some((p) => isSelfAddedPlayerId(p.id))).toBe(false);
  });
});

describe('seed: åldersindelning', () => {
  it('har födelseår (för nya spelare) för varje lag i truppen', () => {
    for (const team of ROSTER) expect(TEAM_BIRTH_YEARS[team.slug], team.slug).toBeDefined();
  });

  it('heter P19 med koden P19 men behåller id:t', () => {
    const p19 = db.teams.find((t) => t.id === 'team-fkul1819');
    expect(p19).toMatchObject({ name: 'P19', joinCode: 'P19' });
  });

  it('ger alla en indelning direkt från trupplistan', () => {
    const valid = new Set(AGE_BANDS.map((b) => b.id));
    expect(db.players.every((p) => p.ageBand && valid.has(p.ageBand))).toBe(true);
    for (const team of ROSTER) {
      for (const m of team.members) {
        const p = db.players.find((x) => x.id === rosterPlayerId(team.slug, m.name));
        expect(p?.ageBand, m.name).toBe(m.ageBand);
      }
    }
  });

  it('ger de flesta i P19 (födda 2019–2020) 7 år och yngre', () => {
    const p19 = playersIn('team-fkul1819');
    expect(p19.length).toBeGreaterThan(0);
    const a7 = p19.filter((p) => p.ageBand === 'a7').length;
    expect(a7).toBeGreaterThan(p19.length / 2);
    expect(p19.every((p) => p.ageBand === 'a7' || p.ageBand === 'a8_9')).toBe(true);
  });

  it('ger seniorer 16 år och äldre', () => {
    const herr = playersIn('team-herr');
    expect(herr.length).toBeGreaterThan(0);
    expect(herr.every((p) => p.ageBand === 'a16')).toBe(true);
  });

  it('ger alla coacher 16 år och äldre', () => {
    const coaches = db.players.filter((p) => p.role === 'coach');
    expect(coaches.length).toBeGreaterThan(0);
    expect(coaches.every((p) => p.ageBand === 'a16')).toBe(true);
  });
});
