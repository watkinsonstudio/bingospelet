import { describe, expect, it } from 'vitest';
import type { AdventEntry, Player } from '../data/types';
import { PERSON_GROUPS, createSeedData } from '../data/seed';
import { linkedIds, mirrorLinkedEntries, onePerPerson } from './linkedPlayers';

const groups = [['p-a-daniel', 'p-b-daniel', 'p-c-daniel']];

const coach = (id: string, teamId: string): Player => ({
  id,
  teamId,
  firstName: 'Daniel W',
  color: '#000',
  role: 'coach',
});

const door = (id: string, playerId: string, day: number, level: AdventEntry['level'], completedAt: string): AdventEntry => ({
  id,
  calendarId: 'cal',
  playerId,
  day,
  level,
  completedAt,
});

describe('samma person i flera lag', () => {
  it('hittar personens alla id:n, med det egna först', () => {
    expect(linkedIds(groups, 'p-b-daniel')).toEqual(['p-b-daniel', 'p-a-daniel', 'p-c-daniel']);
    expect(linkedIds(groups, 'p-a-annan')).toEqual(['p-a-annan']);
  });

  it('ger alla id:n samma resultat: högsta nivån och tidigaste tiden', () => {
    const db = {
      ...createSeedData(),
      players: [coach('p-a-daniel', 'a'), coach('p-b-daniel', 'b'), coach('p-c-daniel', 'c')],
      entries: [],
      adventEntries: [
        door('e1', 'p-a-daniel', 1, 'L', '2026-12-01T10:00:00Z'),
        door('e2', 'p-b-daniel', 1, 'M', '2026-12-02T10:00:00Z'),
        door('e3', 'p-c-daniel', 2, 'S', '2026-12-02T11:00:00Z'),
      ],
    };
    const after = mirrorLinkedEntries(db, groups).adventEntries;
    expect(after).toHaveLength(6);
    for (const id of groups[0]) {
      expect(after.find((e) => e.playerId === id && e.day === 1)).toMatchObject({ level: 'M', completedAt: '2026-12-01T10:00:00Z' });
      expect(after.find((e) => e.playerId === id && e.day === 2)).toMatchObject({ level: 'S' });
    }
    // Befintliga rader behåller sina id:n.
    expect(after.find((e) => e.playerId === 'p-b-daniel' && e.day === 1)?.id).toBe('e2');
    expect(new Set(after.map((e) => e.id)).size).toBe(6);
  });

  it('visar en rad per person i Ledartoppen, med alla lagen', () => {
    const leaders = [coach('p-a-daniel', 'a'), coach('p-b-daniel', 'b'), { ...coach('p-a-emil', 'a'), firstName: 'Emil N' }];
    const rows = onePerPerson(leaders, groups, 'p-b-daniel');
    expect(rows.map((r) => r.player.id)).toEqual(['p-b-daniel', 'p-a-emil']);
    expect(rows[0].teamIds).toEqual(['a', 'b']);
  });

  it('kopplar ihop ledarna i trupplistan som finns i flera lag', () => {
    const byFirst = (id: string) => PERSON_GROUPS.find((g) => g.includes(id));
    expect(byFirst('p-f1718-daniel-w')).toEqual(['p-f1718-daniel-w', 'p-p1415-daniel-w', 'p-styrelsen-daniel-w']);
    // Joacim S tränar i fotbollen och spelar i hockeylaget.
    expect(byFirst('p-f1113-joacim-s')).toEqual(['p-f1113-joacim-s', 'p-f1718-joacim-s', 'p-hockey-joacim-s']);
    expect(byFirst('p-p1213-emil-n')).toEqual(['p-p1213-emil-n', 'p-styrelsen-emil-n']);
    // Daniel W i hockeylaget är en annan person med samma namn.
    expect(PERSON_GROUPS.flat()).not.toContain('p-hockey-daniel-w');
    const ids = new Set(createSeedData().players.map((p) => p.id));
    expect(PERSON_GROUPS.flat().every((id) => ids.has(id))).toBe(true);
  });
});
