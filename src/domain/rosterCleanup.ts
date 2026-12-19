// Rensning av laglistorna i julkalendern. Spelare som gjort färre än två luckor
// tas bort ur laglistan, så att lagets julgran räknar med dem som faktiskt är
// med. Inget raderas: spelaren får en tidsstämpel (Player.removedAt), resultaten
// ligger kvar och coachen kan ta tillbaka spelaren. Spelaren själv kommer
// tillbaka genom att lägga till sig igen vid inloggningen.
//
// Julgranen räknas alltid ut på nytt från alla sparade luckor (litDoors), så när
// laget blir mindre tänds även gamla luckor som nu når den lägre tröskeln.

import type { AdventEntry, Player } from '../data/types';
import { sameName } from './players';

/** Minsta antal gjorda luckor för att stå kvar i laglistan. */
export const MIN_DOORS_TO_STAY = 2;
/** Samma gräns i text ("färre än två luckor"); små tal skrivs med bokstäver. */
export const MIN_DOORS_TO_STAY_TEXT = 'två';

/** Antal olika luckor per spelare. */
export function doorsByPlayer(entries: readonly AdventEntry[]): Map<string, number> {
  const days = new Map<string, Set<number>>();
  for (const e of entries) {
    const set = days.get(e.playerId) ?? new Set<number>();
    set.add(e.day);
    days.set(e.playerId, set);
  }
  return new Map([...days].map(([id, set]) => [id, set.size]));
}

export interface CleanupCandidate {
  player: Player;
  /** Antal luckor spelaren gjort (0 eller 1). */
  doors: number;
}

/**
 * Spelare (inte coacher) i laglistan som gjort färre än MIN_DOORS_TO_STAY
 * luckor. Coacher står alltid kvar: de räknas inte i julgranen och behöver
 * komma åt tränarvyn.
 */
export function cleanupCandidates(members: readonly Player[], entries: readonly AdventEntry[]): CleanupCandidate[] {
  const doors = doorsByPlayer(entries);
  return members
    .filter((p) => p.role === 'player' && !p.removedAt)
    .map((player) => ({ player, doors: doors.get(player.id) ?? 0 }))
    .filter((c) => c.doors < MIN_DOORS_TO_STAY)
    .sort((a, b) => a.player.firstName.localeCompare(b.player.firstName, 'sv-SE'));
}

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('sv-SE');

/**
 * Borttagen spelare som någon som lägger till sig själv ("Anna E") troligen är.
 * Exakt samma namn går först; annars räcker det att listans namn börjar likadant
 * ("Stella L" → "Stella Lö", där listan har två bokstäver vid namnkrock). Matchar
 * flera blir det ingen träff, och spelaren läggs till som ny.
 */
export function findRemovedMatch(removed: readonly Player[], name: string): Player | null {
  const exact = removed.filter((p) => sameName(p.firstName, name));
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) return null;
  const wanted = norm(name);
  const prefix = removed.filter((p) => norm(p.firstName).startsWith(wanted));
  return prefix.length === 1 ? prefix[0] : null;
}
