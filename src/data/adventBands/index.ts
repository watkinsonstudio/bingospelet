import type { AgeBandId, BandDoorTexts, BandIntros } from '../../domain/ageBands';
import { BAND_A7, BAND_A7_INTROS } from './a7';
import { BAND_A8_9, BAND_A8_9_INTROS } from './a8_9';
import { BAND_A10_11, BAND_A10_11_INTROS } from './a10_11';
import { BAND_A12_13, BAND_A12_13_INTROS } from './a12_13';
import { BAND_A14_15, BAND_A14_15_INTROS } from './a14_15';
import { BAND_A16, BAND_A16_INTROS } from './a16';

/** Nivåtexter och ingresser för en åldersindelning. */
export interface BandContent {
  levels: BandDoorTexts;
  intros: BandIntros;
}

// Julkalenderns texter per åldersindelning. Texterna ligger i koden och slås upp
// på luckans dag. De lagras aldrig i localStorage, bara spelarens indelning gör det.
export const BAND_CONTENT: Readonly<Record<AgeBandId, BandContent>> = {
  a7: { levels: BAND_A7, intros: BAND_A7_INTROS },
  a8_9: { levels: BAND_A8_9, intros: BAND_A8_9_INTROS },
  a10_11: { levels: BAND_A10_11, intros: BAND_A10_11_INTROS },
  a12_13: { levels: BAND_A12_13, intros: BAND_A12_13_INTROS },
  a14_15: { levels: BAND_A14_15, intros: BAND_A14_15_INTROS },
  a16: { levels: BAND_A16, intros: BAND_A16_INTROS },
};
