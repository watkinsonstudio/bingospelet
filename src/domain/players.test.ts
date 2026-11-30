import { describe, expect, it } from 'vitest';
import { LocalRepository } from '../data/repository';
import { migrate } from '../data/localStore';
import { PLAYER_COLORS, isSelfAddedPlayerId } from '../data/seed';
import type { Player } from '../data/types';
import { buildSelfAddedPlayer, formatSelfAddedName, nameTaken, sortForLogin } from './players';

const member = (firstName: string, role: Player['role'] = 'player'): Player => ({
  id: `p-x-${firstName}`,
  teamId: 'team-x',
  firstName,
  color: '#000',
  role,
  ageBand: 'a16',
});

describe('spelare som lägger till sig själva', () => {
  it('formaterar namnet som "Förnamn E"', () => {
    expect(formatSelfAddedName(' anna ', 'e')).toBe('Anna E');
    expect(formatSelfAddedName('åsa', 'ö')).toBe('Åsa Ö');
    expect(formatSelfAddedName('Ali-Reza', 'K')).toBe('Ali-Reza K');
  });

  it('kräver förnamn (högst 20 tecken) och exakt en bokstav', () => {
    expect(formatSelfAddedName('', 'E')).toBeNull();
    expect(formatSelfAddedName('Anna', '')).toBeNull();
    expect(formatSelfAddedName('Anna', 'Ek')).toBeNull();
    expect(formatSelfAddedName('Anna', '1')).toBeNull();
    expect(formatSelfAddedName('Anna3', 'E')).toBeNull();
    expect(formatSelfAddedName('a'.repeat(21), 'E')).toBeNull();
    expect(formatSelfAddedName('a'.repeat(20), 'E')).not.toBeNull();
  });

  it('känner igen namn som redan finns, oavsett versaler', () => {
    const members = [member('Stella Lö')];
    expect(nameTaken(members, 'stella lö')).toBe(true);
    expect(nameTaken(members, 'STELLA LÖ')).toBe(true);
    expect(nameTaken(members, 'Stella L')).toBe(false);
  });

  it('bygger spelaren med id, färg och indelning från födelseåret', () => {
    const members = [member('A'), member('B'), member('C', 'coach')];
    const p = buildSelfAddedPlayer({
      teamId: 'team-fkul1819',
      name: 'Anna E',
      birthYear: 2020,
      members,
      calendarYear: 2026,
      unique: 'abc',
    });
    expect(p).toEqual({
      id: 'p-fkul1819-ny-abc',
      teamId: 'team-fkul1819',
      firstName: 'Anna E',
      color: PLAYER_COLORS[2],
      role: 'player',
      ageBand: 'a7',
    });
    expect(isSelfAddedPlayerId(p.id)).toBe(true);
  });

  it('ger 16 år och äldre i lag utan födelseår', () => {
    const p = buildSelfAddedPlayer({
      teamId: 'team-herr',
      name: 'Bo K',
      birthYear: null,
      members: [],
      calendarYear: 2026,
      unique: 'x',
    });
    expect(p.ageBand).toBe('a16');
  });

  it('sparas i datalagret, en gång, och följer med vid nästa migrering', async () => {
    const repo = new LocalRepository();
    const p = buildSelfAddedPlayer({
      teamId: 'team-p18',
      name: 'Zlatan Z',
      birthYear: 2018,
      members: [],
      calendarYear: 2026,
      unique: 'u1',
    });
    const db = await repo.addPlayer(p);
    expect(db.players.find((x) => x.id === p.id)).toEqual(p);
    const again = await repo.addPlayer({ ...p, id: 'p-p18-ny-u2', firstName: 'zlatan z' });
    expect(again.players.filter((x) => x.firstName.toLowerCase() === 'zlatan z')).toHaveLength(1);

    const migrated = migrate({ ...db, version: 5 })!;
    expect(migrated.players.find((x) => x.id === p.id)).toEqual(p);
  });
});

describe('namnlistan på inloggningen', () => {
  it('visar spelare i bokstavsordning först och sedan coacher', () => {
    const sorted = sortForLogin([member('Örjan', 'coach'), member('Östen'), member('Åke'), member('Adam', 'coach'), member('Zara'), member('Ärla')]);
    expect(sorted.map((p) => p.firstName)).toEqual(['Zara', 'Åke', 'Ärla', 'Östen', 'Adam', 'Örjan']);
  });
});
