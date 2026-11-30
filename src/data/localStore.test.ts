import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadStore, migrate, migrateStore, readAuth, syncRosterWithSeed } from './localStore';
import { SEED_VERSION, createSeedData } from './seed';
import type { AdventEntry, DataStore, Entry, Player } from './types';

const seed = createSeedData();
const seedPlayer = (teamId: string, index = 0, role: Player['role'] = 'player') =>
  seed.players.filter((p) => p.teamId === teamId && p.role === role)[index];

// Personer som har resultat i den gamla datan (hämtas ur aktuell trupplista).
const alva = seedPlayer('team-f1113', 0);
const p19kid = seedPlayer('team-fkul1819', 0);
const p18kid = seedPlayer('team-p18', 0);
const coach = seedPlayer('team-f1113', 0, 'coach');
// Finns i den nya listan men inte i den gamla (nytillkommen).
const p18members = seed.players.filter((p) => p.teamId === 'team-p18');
const newcomer = p18members[p18members.length - 1];

/** Spelare som försvunnit ur listan, med och utan resultat, och en som lagt till sig själv. */
const goneWithResults: Player = {
  id: 'p-f1113-99',
  teamId: 'team-f1113',
  firstName: 'Gammal G',
  color: '#e11d48',
  role: 'player',
  ageBand: 'a14_15',
};
const goneWithout: Player = { ...goneWithResults, id: 'p-f1113-98', firstName: 'Borta B' };
const selfAdded: Player = { ...goneWithResults, id: 'p-f1113-ny-abc123', firstName: 'Nyfiken N' };

/**
 * Sparad data som den såg ut i v5: indexbaserade id:n (`p-<lag>-<plats>`) i en
 * annan ordning än i dag, indelning bara där lagets år avgjorde, gamla lagnamnet.
 */
function v5Store(): { db: DataStore; oldId: (p: Player) => string } {
  const oldIds = new Map<string, string>();
  const players: Player[] = [];
  for (const team of seed.teams) {
    const slug = team.id.slice('team-'.length);
    const members = seed.players.filter((p) => p.teamId === team.id && p.id !== newcomer.id).reverse();
    members.forEach((p, i) => {
      const id = `p-${slug}-${i}`;
      oldIds.set(p.id, id);
      players.push({ ...p, id, color: '#000000', ageBand: p.role === 'coach' ? 'a16' : null });
    });
  }
  players.push(goneWithResults, goneWithout, selfAdded);
  const oldId = (p: Player) => oldIds.get(p.id)!;

  const entries: Entry[] = [
    { id: 'e1', weekId: 'week-kondition', playerId: oldId(alva), cellIndex: 3, level: 'S', completedAt: '2026-07-07T10:00:00.000Z' },
    { id: 'e2', weekId: 'week-kondition', playerId: oldId(p19kid), cellIndex: 0, level: 'L', completedAt: '2026-07-08T10:00:00.000Z' },
    { id: 'e3', weekId: 'week-kondition', playerId: goneWithResults.id, cellIndex: 1, level: 'M', completedAt: '2026-07-09T10:00:00.000Z' },
  ];
  const adventEntries: AdventEntry[] = [
    { id: 'a1', calendarId: 'advent-2026', playerId: oldId(p18kid), day: 1, level: 'M', completedAt: '2026-12-01T17:00:00.000Z' },
    { id: 'a2', calendarId: 'advent-2026', playerId: oldId(coach), day: 1, level: 'S', completedAt: '2026-12-01T18:00:00.000Z' },
  ];
  const db: DataStore = {
    ...seed,
    teams: seed.teams.map((t) =>
      t.id === 'team-fkul1819' ? { ...t, name: 'Fotbollskul 18/19', joinCode: 'FKUL1819' } : t,
    ),
    players,
    entries,
    adventEntries,
    version: 5,
  };
  return { db: JSON.parse(JSON.stringify(db)) as DataStore, oldId };
}

/** Samma data i v4: utan ageBand. */
function v4Store() {
  const { db, oldId } = v5Store();
  return { db: { ...db, players: db.players.map(({ ageBand: _drop, ...p }) => p), version: 4 }, oldId };
}

const byId = (db: DataStore, id: string) => db.players.find((p) => p.id === id);

describe('migrering av sparad data till aktuell version', () => {
  it('skriver om spelar-id i entries och adventEntries till de stabila id:na', () => {
    const { db: before, oldId } = v5Store();
    const { db: after, playerIdMap } = migrateStore(before)!;

    expect(after.version).toBe(SEED_VERSION);
    // v7: luckorna har fått "Så gör du".
    expect(after.adventDoors.every((d) => d.howTo.length > 0)).toBe(true);
    expect(after.entries.map((e) => e.playerId)).toEqual([alva.id, p19kid.id, goneWithResults.id]);
    expect(after.adventEntries.map((e) => e.playerId)).toEqual([p18kid.id, coach.id]);
    // Allt utom playerId är orört.
    expect(after.entries.map(({ playerId: _p, ...e }) => e)).toEqual(before.entries.map(({ playerId: _p, ...e }) => e));
    expect(playerIdMap[oldId(alva)]).toBe(alva.id);
    expect(playerIdMap[goneWithResults.id]).toBeUndefined();

    // Varje resultat hör fortfarande till samma person (lag + namn).
    for (const [b, a] of [
      ...before.entries.map((e, i) => [e, after.entries[i]] as const),
      ...before.adventEntries.map((e, i) => [e, after.adventEntries[i]] as const),
    ]) {
      const was = byId(before, b.playerId)!;
      const is = byId(after, a.playerId)!;
      expect([is.teamId, is.firstName]).toEqual([was.teamId, was.firstName]);
    }
  });

  it('bygger spelarlistan från seed och tar indelningen därifrån', () => {
    const after = migrate(v5Store().db)!;
    for (const p of seed.players) expect(byId(after, p.id), p.id).toEqual(p);
    expect(byId(after, newcomer.id)).toEqual(newcomer);
    expect(byId(after, alva.id)?.ageBand).toBe(alva.ageBand);
    expect(after.players.some((p) => /^p-[a-z0-9]+-\d+$/.test(p.id) && p.id !== goneWithResults.id)).toBe(false);
  });

  it('behåller en borttagen spelare som har resultat, oförändrad', () => {
    const after = migrate(v5Store().db)!;
    expect(byId(after, goneWithResults.id)).toEqual(goneWithResults);
  });

  it('tar bort en borttagen spelare utan resultat', () => {
    const after = migrate(v5Store().db)!;
    expect(byId(after, goneWithout.id)).toBeUndefined();
    expect(after.players.some((p) => p.firstName === goneWithout.firstName)).toBe(false);
  });

  it('behåller alltid spelare som lagt till sig själva', () => {
    const after = migrate(v5Store().db)!;
    expect(byId(after, selfAdded.id)).toEqual(selfAdded);
  });

  it('uppdaterar lagnamn och lagkod', () => {
    const after = migrate(v5Store().db)!;
    expect(after.teams.find((t) => t.id === 'team-fkul1819')).toMatchObject({ name: 'P19', joinCode: 'P19' });
  });

  it('ger unika spelar-id:n och ändrar inget när listan stäms av igen', () => {
    const after = migrate(v5Store().db)!;
    const ids = after.players.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const again = syncRosterWithSeed(after, 6);
    expect(again.playerIdMap).toEqual({});
    expect(again.db.players).toEqual(after.players);
    expect(again.db.entries).toEqual(after.entries);
  });

  it('v4 → v6 i ett svep', () => {
    const { db: v4 } = v4Store();
    const after = migrate(v4)!;
    expect(after.version).toBe(SEED_VERSION);
    expect(after.entries.map((e) => e.playerId)).toEqual([alva.id, p19kid.id, goneWithResults.id]);
    expect(after.adventEntries.map((e) => e.playerId)).toEqual([p18kid.id, coach.id]);
    expect(byId(after, p19kid.id)?.ageBand).toBe(p19kid.ageBand);
    expect(byId(after, goneWithResults.id)).toMatchObject({ firstName: 'Gammal G' });
    expect(after.teams.find((t) => t.id === 'team-fkul1819')?.joinCode).toBe('P19');
  });

  it('v3 → v6 i ett svep', () => {
    const { adventCalendars: _c, adventDoors: _d, adventEntries: _e, ...rest } = v4Store().db;
    const after = migrate({ ...rest, version: 3 })!;
    expect(after.version).toBe(SEED_VERSION);
    expect(after.entries.map((e) => e.playerId)).toEqual([alva.id, p19kid.id, goneWithResults.id]);
    expect(after.adventDoors).toHaveLength(24);
    expect(after.adventEntries).toEqual([]);
  });

  it('v7 → v8: rättad trupplista och Styrelsen, inget resultat försvinner', () => {
    const v7 = createSeedData();
    const charlie = byId(v7, 'p-p1213-charlie-m')!;
    const janina: Player = { ...charlie, id: 'p-p1415-janina-w', teamId: 'team-p1415', firstName: 'Janina W', role: 'coach' };
    const noela: Player = { ...janina, id: 'p-p1415-noela-b', firstName: 'Noela B' };
    const old: DataStore = {
      ...v7,
      version: 7,
      teams: v7.teams.filter((t) => t.id !== 'team-styrelsen'),
      players: [
        ...v7.players.filter((p) => p.teamId !== 'team-styrelsen').map((p) => (p.id === charlie.id ? { ...p, role: 'coach' as const } : p)),
        janina,
        noela,
      ],
      adventEntries: [
        { id: 'ae-j', calendarId: v7.adventCalendars[0].id, playerId: janina.id, day: 1, level: 'L', completedAt: '2026-12-01T10:00:00Z' },
        { id: 'ae-d', calendarId: v7.adventCalendars[0].id, playerId: 'p-p1415-daniel-w', day: 3, level: 'M', completedAt: '2026-12-03T10:00:00Z' },
      ],
    };
    const after = migrate(old)!;
    expect(after.version).toBe(SEED_VERSION);
    expect(byId(after, charlie.id)?.role).toBe('player');
    expect(byId(after, noela.id)).toBeUndefined();
    // Har resultat: behålls så att inget försvinner.
    expect(byId(after, janina.id)).toBeDefined();
    expect(after.adventEntries.filter((e) => e.day === 1).map((e) => e.playerId)).toEqual([janina.id]);
    // Ledaren i flera lag får luckan i alla sina lag.
    expect(after.adventEntries.filter((e) => e.day === 3).map((e) => e.playerId).sort()).toEqual([
      'p-f1718-daniel-w',
      'p-p1415-daniel-w',
      'p-styrelsen-daniel-w',
    ]);
    expect(after.teams.find((t) => t.id === 'team-styrelsen')?.joinCode).toBe('STYRELSEN');
    expect(after.players.filter((p) => p.teamId === 'team-styrelsen').map((p) => p.firstName)).toEqual([
      'Daniel G',
      'Daniel W',
      'Emil N',
      'Frida L',
    ]);
  });

  it('v8 → v9: lägger till Hockey Oldboys och behåller allt annat', () => {
    const v9 = createSeedData();
    const old: DataStore = {
      ...v9,
      version: 8,
      teams: v9.teams.filter((t) => t.id !== 'team-hockey'),
      players: v9.players.filter((p) => p.teamId !== 'team-hockey'),
    };
    const after = migrate(old)!;
    expect(after.version).toBe(SEED_VERSION);
    expect(after.teams.find((t) => t.id === 'team-hockey')).toMatchObject({ name: 'Hockey Oldboys', joinCode: 'HOCKEY' });
    const hockey = after.players.filter((p) => p.teamId === 'team-hockey');
    expect(hockey).toHaveLength(40);
    expect(hockey.filter((p) => p.role === 'coach').map((p) => p.firstName)).toEqual(['Jukka K']);
    expect(hockey.every((p) => p.ageBand === 'a16')).toBe(true);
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

describe('inläsning från localStorage', () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubStorage(values: Record<string, string>) {
    const data = new Map(Object.entries(values));
    vi.stubGlobal('localStorage', {
      get length() {
        return data.size;
      },
      clear: () => data.clear(),
      key: (i: number) => [...data.keys()][i] ?? null,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, String(v)),
      removeItem: (k: string) => void data.delete(k),
    } satisfies Storage);
    return data;
  }

  it('flyttar den sparade inloggningen till spelarens nya id', () => {
    const { db, oldId } = v5Store();
    const data = stubStorage({ 'sommarbingo:db': JSON.stringify(db), 'sommarbingo:auth': oldId(alva) });

    const loaded = loadStore();
    expect(loaded.version).toBe(SEED_VERSION);
    expect(readAuth()).toBe(alva.id);
    expect(byId(loaded, readAuth()!)?.firstName).toBe(alva.firstName);
    expect(JSON.parse(data.get('sommarbingo:db')!).version).toBe(SEED_VERSION);

    // Andra inläsningen ändrar ingenting.
    loadStore();
    expect(readAuth()).toBe(alva.id);
  });

  it('låter inloggningen vara kvar för en borttagen spelare som behålls', () => {
    const { db } = v5Store();
    stubStorage({ 'sommarbingo:db': JSON.stringify(db), 'sommarbingo:auth': goneWithResults.id });
    const loaded = loadStore();
    expect(readAuth()).toBe(goneWithResults.id);
    expect(byId(loaded, goneWithResults.id)).toBeDefined();
  });
});
