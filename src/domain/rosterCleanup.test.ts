import { describe, expect, it } from 'vitest';
import { LocalRepository } from '../data/repository';
import { createSeedData } from '../data/seed';
import { syncRosterWithSeed } from '../data/localStore';
import type { AdventEntry, DataStore, Player } from '../data/types';
import { litDoors } from './advent';
import { cleanupCandidates, doorsByPlayer, findRemovedMatch, MIN_DOORS_TO_STAY } from './rosterCleanup';
import { getRemovedPlayers, getTeamAdventEntries, getTeamMembers } from './selectors';
import { teamThreshold } from './scoring';

const player = (name: string, extra: Partial<Player> = {}): Player => ({
  id: `p-x-${name.toLowerCase().replace(/\W+/g, '-')}`,
  teamId: 'team-x',
  firstName: name,
  color: '#000',
  role: 'player',
  ageBand: 'a12_13',
  ...extra,
});

let n = 0;
const entry = (p: Player, day: number): AdventEntry => ({
  id: `e-${n++}`,
  calendarId: 'advent-2026',
  playerId: p.id,
  day,
  level: 'L',
  completedAt: new Date(2026, 11, day, 18).toISOString(),
});

describe('rensa laglistan', () => {
  it('gränsen är två luckor', () => {
    expect(MIN_DOORS_TO_STAY).toBe(2);
  });

  it('räknar olika luckor per spelare', () => {
    const a = player('Anna A');
    const counts = doorsByPlayer([entry(a, 1), entry(a, 1), entry(a, 3)]);
    expect(counts.get(a.id)).toBe(2);
  });

  it('föreslår spelare med 0 eller 1 lucka, men aldrig coacher eller redan borttagna', () => {
    const zero = player('Noll N');
    const one = player('Ett E');
    const two = player('Två T');
    const coach = player('Coach C', { role: 'coach' });
    const gone = player('Borta B', { removedAt: '2026-12-18T10:00:00.000Z' });
    const entries = [entry(one, 4), entry(two, 1), entry(two, 2)];
    const result = cleanupCandidates([zero, one, two, coach, gone], entries);
    expect(result.map((c) => [c.player.firstName, c.doors])).toEqual([
      ['Ett E', 1],
      ['Noll N', 0],
    ]);
  });
});

describe('julgranen räknas om när laget blir mindre', () => {
  // Tio spelare. Fyra är med varje dag, sex har gjort högst en lucka.
  const active = ['Ada A', 'Bo B', 'Cia C', 'Dan D'].map((name) => player(name));
  const idle = ['Eva E', 'Fia F', 'Gus G', 'Hal H', 'Ida I', 'Jon J'].map((name) => player(name));
  const entries = [
    ...active.flatMap((p) => [1, 2, 3].map((day) => entry(p, day))),
    entry(idle[0], 1),
  ];
  const db = (players: Player[]): DataStore => ({
    ...createSeedData(),
    teams: [{ id: 'team-x', clubId: 'club-skultuna', name: 'X', joinCode: 'X' }],
    players,
    adventEntries: entries,
  });

  it('före: 5 av 10 behövs, och fyra räcker inte', () => {
    const before = db([...active, ...idle]);
    const members = getTeamMembers(before, 'team-x');
    expect(teamThreshold(members)).toBe(5);
    expect(litDoors(getTeamAdventEntries(before, 'advent-2026', 'team-x'), members).size).toBe(1);
  });

  it('efter: borttagna räknas inte, och luckor som redan varit tänds', () => {
    const stamp = '2026-12-18T10:00:00.000Z';
    const after = db([...active, ...idle.map((p) => ({ ...p, removedAt: stamp }))]);
    const members = getTeamMembers(after, 'team-x');
    expect(members).toHaveLength(4);
    expect(getRemovedPlayers(after, 'team-x')).toHaveLength(6);
    expect(teamThreshold(members)).toBe(2);
    const lit = litDoors(getTeamAdventEntries(after, 'advent-2026', 'team-x'), members);
    expect([...lit].sort()).toEqual([1, 2, 3]);
  });
});

describe('den som tagits bort lägger till sig igen', () => {
  const removed = [player('Stella Lö'), player('Stella Li'), player('Anna E'), player('Bo K')];

  it('hittar samma namn, oavsett versaler', () => {
    expect(findRemovedMatch(removed, 'anna e')?.firstName).toBe('Anna E');
  });

  it('hittar namn med två bokstäver när bara en passar', () => {
    expect(findRemovedMatch([player('Stella Lö'), player('Bo K')], 'Stella L')?.firstName).toBe('Stella Lö');
  });

  it('gissar inte när flera passar eller ingen gör det', () => {
    expect(findRemovedMatch(removed, 'Stella L')).toBeNull();
    expect(findRemovedMatch(removed, 'Zlatan Z')).toBeNull();
  });
});

describe('datalagret', () => {
  it('tar bort och tar tillbaka utan att något resultat försvinner', async () => {
    const repo = new LocalRepository();
    const start = await repo.getSnapshot();
    const target = start.players.find((p) => p.role === 'player')!;
    const calendarId = start.adventCalendars[0].id;
    await repo.completeDoor(calendarId, target.id, 1, 'M');

    const removed = await repo.setPlayersRemoved([target.id], true);
    const gone = removed.players.find((p) => p.id === target.id)!;
    expect(gone.removedAt).toBeTruthy();
    expect(getTeamMembers(removed, target.teamId).some((p) => p.id === target.id)).toBe(false);
    expect(removed.adventEntries.filter((e) => e.playerId === target.id)).toHaveLength(1);

    const back = await repo.setPlayersRemoved([target.id], false);
    expect(back.players.find((p) => p.id === target.id)!.removedAt).toBeNull();
    expect(getTeamMembers(back, target.teamId).some((p) => p.id === target.id)).toBe(true);
  });

  it('den borttagna förblir borttagen när trupplistan byggs om', () => {
    const seed = createSeedData();
    const target = seed.players.find((p) => p.role === 'player')!;
    const stamp = '2026-12-18T10:00:00.000Z';
    const db: DataStore = {
      ...seed,
      players: seed.players.map((p) => (p.id === target.id ? { ...p, removedAt: stamp } : p)),
    };
    const synced = syncRosterWithSeed(db, seed.version).db;
    expect(synced.players.find((p) => p.id === target.id)!.removedAt).toBe(stamp);
    expect(synced.players.filter((p) => p.removedAt)).toHaveLength(1);
  });
});
