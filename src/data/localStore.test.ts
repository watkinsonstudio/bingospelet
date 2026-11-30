import { describe, expect, it } from 'vitest';
import { migrate } from './localStore';
import { SEED_VERSION, createSeedData } from './seed';
import type { AdventEntry, DataStore, Entry } from './types';

/** Sparad data som den såg ut i v4: utan ageBand och med det gamla lagnamnet. */
function v4Store(): DataStore {
  const seed = createSeedData();
  const entries: Entry[] = [
    { id: 'e1', weekId: 'week-kondition', playerId: 'p-f1113-1', cellIndex: 3, level: 'S', completedAt: '2026-07-07T10:00:00.000Z' },
    { id: 'e2', weekId: 'week-kondition', playerId: 'p-fkul1819-0', cellIndex: 0, level: 'L', completedAt: '2026-07-08T10:00:00.000Z' },
  ];
  const adventEntries: AdventEntry[] = [
    { id: 'a1', calendarId: 'advent-2026', playerId: 'p-p18-0', day: 1, level: 'M', completedAt: '2026-12-01T17:00:00.000Z' },
  ];
  return {
    ...seed,
    teams: seed.teams.map((t) =>
      t.id === 'team-fkul1819' ? { ...t, name: 'Fotbollskul 18/19', joinCode: 'FKUL1819' } : t,
    ),
    players: seed.players.map(({ ageBand: _drop, ...p }) => p),
    entries,
    adventEntries,
    version: 4,
  };
}

const band = (db: DataStore, playerId: string) => db.players.find((p) => p.id === playerId)?.ageBand;

describe('migrering av sparad data', () => {
  it('v4 → v5: sätter åldersindelning, byter lagnamn och behåller alla resultat', () => {
    const before = v4Store();
    const after = migrate(JSON.parse(JSON.stringify(before)))!;

    expect(after.version).toBe(SEED_VERSION);
    expect(after.version).toBe(5);
    expect(after.entries).toEqual(before.entries);
    expect(after.adventEntries).toEqual(before.adventEntries);
    expect(after.players.map((p) => p.id)).toEqual(before.players.map((p) => p.id));

    expect(band(after, 'p-fkul1819-0')).toBe('a7');
    expect(band(after, 'p-p18-0')).toBe('a8_9');
    expect(band(after, 'p-f1113-1')).toBeNull();
    expect(band(after, 'p-f1113-0')).toBe('a16'); // coach
    expect(band(after, 'p-herr-0')).toBe('a16');

    expect(after.teams.find((t) => t.id === 'team-fkul1819')).toMatchObject({ name: 'P19', joinCode: 'P19' });
  });

  it('v3 → v4 → v5 i ett svep', () => {
    const { adventCalendars: _c, adventDoors: _d, adventEntries: _e, ...rest } = v4Store();
    const v3 = { ...rest, version: 3 };
    const after = migrate(JSON.parse(JSON.stringify(v3)))!;

    expect(after.version).toBe(5);
    expect(after.entries).toEqual(v3.entries);
    expect(after.adventDoors).toHaveLength(24);
    expect(after.adventEntries).toEqual([]);
    expect(band(after, 'p-fkul1819-0')).toBe('a7');
    expect(after.teams.find((t) => t.id === 'team-fkul1819')?.joinCode).toBe('P19');
  });

  it('rör inte data som redan är aktuell', () => {
    const current = createSeedData();
    expect(migrate(current)).toBe(current);
  });

  it('kastar okänd eller trasig data (då seedas ny)', () => {
    expect(migrate(null)).toBeNull();
    expect(migrate('trasig')).toBeNull();
    expect(migrate({ ...createSeedData(), version: 2 })).toBeNull();
  });
});
