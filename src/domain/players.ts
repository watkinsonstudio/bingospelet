// Spelare i namnlistan och spelare som lägger till sig själva vid inloggningen
// (när de saknas i föreningens trupplista). Bara förnamn och efternamnets första
// bokstav sparas, plus åldersindelningen. Inget födelseår lagras.

import type { Player } from '../data/types';
import { PLAYER_COLORS, selfAddedPlayerId } from '../data/seed';
import { ageBandForBirthYear } from './ageBands';

/** Max längd på förnamnet när en spelare lägger till sig själv. */
export const FIRST_NAME_MAX_LENGTH = 20;

/** Skiftlägesokänslig jämförelse av namn (svenska regler för å, ä och ö). */
export const sameName = (a: string, b: string): boolean =>
  a.trim().toLocaleLowerCase('sv-SE') === b.trim().toLocaleLowerCase('sv-SE');

/** Om namnet redan finns bland lagets medlemmar. */
export const nameTaken = (members: readonly Player[], name: string): boolean =>
  members.some((m) => sameName(m.firstName, name));

/** Spelare först i bokstavsordning, sedan coacher (också i bokstavsordning). */
export function sortForLogin(members: readonly Player[]): Player[] {
  const byName = (a: Player, b: Player) => a.firstName.localeCompare(b.firstName, 'sv-SE');
  return [
    ...members.filter((m) => m.role !== 'coach').sort(byName),
    ...members.filter((m) => m.role === 'coach').sort(byName),
  ];
}

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase('sv-SE') + s.slice(1);

/**
 * "anna", "e" → "Anna E". Returnerar null om förnamnet saknas, är för långt eller
 * innehåller annat än bokstäver, mellanslag och bindestreck, eller om initialen
 * inte är exakt en bokstav.
 */
export function formatSelfAddedName(firstName: string, lastInitial: string): string | null {
  const first = firstName.trim().replace(/\s+/g, ' ');
  const initial = lastInitial.trim();
  if (!first || first.length > FIRST_NAME_MAX_LENGTH) return null;
  if (!/^\p{L}[\p{L} '-]*$/u.test(first)) return null;
  if (!/^\p{L}$/u.test(initial)) return null;
  return `${capitalize(first)} ${initial.toLocaleUpperCase('sv-SE')}`;
}

export interface SelfAddedPlayerInput {
  teamId: string;
  /** Färdigt namn från formatSelfAddedName, t.ex. "Anna E". */
  name: string;
  /** Födelseår bland lagets år, eller null för lag utan år (blir 16 år och äldre). */
  birthYear: number | null;
  /** Lagets nuvarande medlemmar (för färgen). */
  members: readonly Player[];
  /** Kalenderåret som åldern räknas mot (ADVENT_YEAR). */
  calendarYear: number;
  /** Unik del av id:t, t.ex. uid(). */
  unique: string;
}

/** Bygger spelarposten för någon som lägger till sig själv. */
export function buildSelfAddedPlayer(input: SelfAddedPlayerInput): Player {
  const players = input.members.filter((m) => m.role !== 'coach').length;
  return {
    id: selfAddedPlayerId(input.teamId, input.unique),
    teamId: input.teamId,
    firstName: input.name,
    color: PLAYER_COLORS[players % PLAYER_COLORS.length],
    role: 'player',
    ageBand: input.birthYear === null ? 'a16' : ageBandForBirthYear(input.birthYear, input.calendarYear),
  };
}
