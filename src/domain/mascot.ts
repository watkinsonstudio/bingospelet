// Julkalenderns tomte (Bollnissen) följer lagets ålder: ett yngre lag får en
// tomte som är barn, ett tonårslag en tonårstomte och seniorlag den klassiska
// gamla tomten med vitt skägg. Bilderna slås upp i src/data/adventImages.ts.

import type { Player } from '../data/types';
import { AGE_BANDS, type AgeBandId } from './ageBands';

export type MascotAge = 'barn' | 'tonaring' | 'gammal';

/** Den klassiska tomten. Används när lagets ålder inte går att avgöra. */
export const DEFAULT_MASCOT_AGE: MascotAge = 'gammal';

const AGE_FOR_BAND: Readonly<Record<AgeBandId, MascotAge>> = {
  a7: 'barn',
  a8_9: 'barn',
  a10_11: 'tonaring',
  a12_13: 'tonaring',
  a14_15: 'tonaring',
  a16: 'gammal',
};

export const mascotAgeForBand = (band: AgeBandId): MascotAge => AGE_FOR_BAND[band];

/**
 * Tomtens ålder för ett lag, utifrån spelarnas åldersindelningar (ledarna räknas
 * inte). Mittenvärdet används, så några enstaka äldre eller yngre spelare flyttar
 * inte tomten. Utan spelare med indelning blir det den klassiska tomten.
 */
export function mascotAgeForTeam(members: readonly Player[]): MascotAge {
  const order = AGE_BANDS.map((b) => b.id);
  const ranks = members
    .filter((p) => p.role === 'player' && p.ageBand)
    .map((p) => order.indexOf(p.ageBand!))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b);
  if (ranks.length === 0) return DEFAULT_MASCOT_AGE;
  return mascotAgeForBand(order[ranks[Math.floor((ranks.length - 1) / 2)]]);
}
