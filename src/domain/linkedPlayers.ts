// Samma person i flera lag (oftast en ledare som tränar två lag, eller sitter i
// styrelsen). Personen har ett spelar-id per lag, men allt som klaras i ett lag
// räknas i alla: när en lucka eller ruta klaras sparas den på alla id:n.
// Grupperna kommer från trupplistan (src/data/seed.ts, PERSON_GROUPS).

import type { AdventEntry, DataStore, Entry, Level, Player } from '../data/types';

export type PersonGroups = readonly (readonly string[])[];

/** Alla spelar-id:n för samma person, med det givna först. Ensam person = bara id:t. */
export function linkedIds(groups: PersonGroups, playerId: string): readonly string[] {
  const group = groups.find((g) => g.includes(playerId));
  return group ? [playerId, ...group.filter((id) => id !== playerId)] : [playerId];
}

const RANK: Record<Level, number> = { L: 0, M: 1, S: 2 };

interface Mergeable {
  id: string;
  playerId: string;
  level: Level;
  completedAt: string;
}

/**
 * Ger varje id i gruppen samma resultat: per lucka/ruta den högsta nivån och den
 * tidigaste tidpunkten (så att "klarad i tid" inte går förlorad).
 */
function mirror<T extends Mergeable>(items: readonly T[], groups: PersonGroups, slot: (e: T) => string): T[] {
  const groupOf = new Map<string, readonly string[]>();
  for (const g of groups) for (const id of g) groupOf.set(id, g);

  const untouched = items.filter((e) => !groupOf.has(e.playerId));
  const out: T[] = [...untouched];
  for (const group of groups) {
    const mine = items.filter((e) => group.includes(e.playerId));
    const bySlot = new Map<string, T[]>();
    for (const e of mine) bySlot.set(slot(e), [...(bySlot.get(slot(e)) ?? []), e]);
    for (const list of bySlot.values()) {
      const level = list.reduce((best, e) => (RANK[e.level] > RANK[best] ? e.level : best), list[0].level);
      const completedAt = list.reduce((first, e) => (e.completedAt < first ? e.completedAt : first), list[0].completedAt);
      for (const playerId of group) {
        const own = list.find((e) => e.playerId === playerId);
        out.push({ ...(own ?? list[0]), id: own?.id ?? `${list[0].id}~${playerId}`, playerId, level, completedAt });
      }
    }
  }
  return out;
}

/** Stämmer av sparade resultat så att samma person har samma resultat i alla sina lag. */
export function mirrorLinkedEntries(db: DataStore, groups: PersonGroups): DataStore {
  const present = new Set(db.players.map((p) => p.id));
  const live = groups.map((g) => g.filter((id) => present.has(id))).filter((g) => g.length > 1);
  if (live.length === 0) return db;
  return {
    ...db,
    entries: mirror<Entry>(db.entries, live, (e) => `${e.weekId}\u0000${e.cellIndex}`),
    adventEntries: mirror<AdventEntry>(db.adventEntries, live, (e) => `${e.calendarId}\u0000${e.day}`),
  };
}

/**
 * En rad per person i en lista (t.ex. Ledartoppen). Den inloggade personens eget id
 * visas, annars det första. teamIds = alla lag personen finns i, bland de givna.
 */
export function onePerPerson(
  players: readonly Player[],
  groups: PersonGroups,
  meId: string | null,
): Array<{ player: Player; teamIds: string[] }> {
  const seen = new Set<string>();
  const rows: Array<{ player: Player; teamIds: string[] }> = [];
  for (const p of players) {
    if (seen.has(p.id)) continue;
    const same = players.filter((q) => linkedIds(groups, p.id).includes(q.id));
    for (const q of same) seen.add(q.id);
    rows.push({ player: same.find((q) => q.id === meId) ?? p, teamIds: same.map((q) => q.teamId) });
  }
  return rows;
}
