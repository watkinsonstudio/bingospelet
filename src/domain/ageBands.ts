// Åldersindelningar för julkalenderns utmaningar.
//
// Poängen är densamma för alla (Lätt 1p, Medel 2p, Svår 3p) – det är bara
// TEXTEN på utmaningen som anpassas efter ålder. På så vis är topplistan och
// lagets julgran rättvisa även i lag med blandade åldrar: en sjuåring som
// klarar sin "Svår" får lika mycket som en femtonåring som klarar sin.

import type { AdventDoor } from '../data/types';
import { BAND_CONTENT } from '../data/adventBands';

export type AgeBandId = 'a7' | 'a8_9' | 'a10_11' | 'a12_13' | 'a14_15' | 'a16';

export interface AgeBand {
  id: AgeBandId;
  /** Visas i UI:t, t.ex. "8–9 år". */
  label: string;
  minAge: number;
  /** null = ingen övre gräns. */
  maxAge: number | null;
}

/** Yngst först. Ordningen används för den glidande skalan. */
export const AGE_BANDS: readonly AgeBand[] = [
  { id: 'a7', label: '7 år och yngre', minAge: 0, maxAge: 7 },
  { id: 'a8_9', label: '8–9 år', minAge: 8, maxAge: 9 },
  { id: 'a10_11', label: '10–11 år', minAge: 10, maxAge: 11 },
  { id: 'a12_13', label: '12–13 år', minAge: 12, maxAge: 13 },
  { id: 'a14_15', label: '14–15 år', minAge: 14, maxAge: 15 },
  { id: 'a16', label: '16 år och äldre', minAge: 16, maxAge: null },
];

/** Nivåtexter för en lucka: [Lätt, Medel, Svår]. */
export type BandLevels = readonly [easy: string, medium: string, hard: string];

/** Alla 24 luckors nivåtexter för en åldersindelning. Nyckel = dag 1–24. */
export type BandDoorTexts = Readonly<Record<number, BandLevels>>;

/** Luckornas ingresser skrivna med språk som passar åldern. Nyckel = dag 1–24. */
export type BandIntros = Readonly<Record<number, string>>;

/** Indelning för en given ålder (år fyllda under kalenderåret). */
export function ageBandForAge(age: number): AgeBandId {
  const band = AGE_BANDS.find((b) => age >= b.minAge && (b.maxAge === null || age <= b.maxAge));
  return (band ?? AGE_BANDS[AGE_BANDS.length - 1]).id;
}

/** Indelning utifrån födelseår. Alla födda samma år hamnar i samma indelning. */
export function ageBandForBirthYear(birthYear: number, calendarYear: number): AgeBandId {
  return ageBandForAge(calendarYear - birthYear);
}

export const getAgeBand = (id: AgeBandId): AgeBand => AGE_BANDS.find((b) => b.id === id)!;

/** Etikett för UI:t, t.ex. "8–9 år". */
export const ageBandLabel = (id: AgeBandId): string => getAgeBand(id).label;

export const isAgeBandId = (value: unknown): value is AgeBandId => AGE_BANDS.some((b) => b.id === value);

/**
 * Förvald indelning för en medlem utifrån lagets födelseår:
 * - coacher och seniorlag (inga år) → 16 år och äldre
 * - lag med exakt ett födelseår → den indelningen
 * - lag med flera födelseår → null, spelaren väljer själv
 */
export function defaultAgeBand(
  role: 'player' | 'coach',
  teamBirthYears: readonly number[],
  calendarYear: number,
): AgeBandId | null {
  if (role === 'coach' || teamBirthYears.length === 0) return 'a16';
  if (teamBirthYears.length === 1) return ageBandForBirthYear(teamBirthYears[0], calendarYear);
  return null;
}

/**
 * Luckan med ingress och nivåtexter för en åldersindelning. Texterna slås upp på
 * luckans dag. Utan indelning (null) eller om en text saknas används luckans egna.
 * Poäng, titel, emoji och plats är desamma för alla.
 */
export function doorForBand(door: AdventDoor, band: AgeBandId | null): AdventDoor {
  if (!band) return door;
  const content = BAND_CONTENT[band];
  const levels = content.levels[door.day];
  const intro = content.intros[door.day];
  return {
    ...door,
    intro: intro ?? door.intro,
    levelEasyText: levels?.[0] ?? door.levelEasyText,
    levelMediumText: levels?.[1] ?? door.levelMediumText,
    levelHardText: levels?.[2] ?? door.levelHardText,
  };
}
