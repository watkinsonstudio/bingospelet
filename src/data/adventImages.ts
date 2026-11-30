// Julkalenderns grafik. Källbilderna (framtagna i Gemini) ligger i
// src/assets/advent/grafik/ och förbereds för appen av
// scripts/prep-advent-grafik.py, som friläggar motiven och sparar dem i
// src/assets/advent/ui/. Här slås de upp med namn.

import type { MascotAge } from '../domain/mascot';

const files = import.meta.glob('../assets/advent/ui/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const byName = new Map<string, string>();
for (const [path, url] of Object.entries(files)) {
  const name = path.match(/([^/]+)\.webp$/)?.[1];
  if (name) byName.set(name, url);
}

/** Namnen på bilderna i src/assets/advent/ui/ (utan filändelse). */
export type AdventGraphic =
  | 'hero'
  | 'pattern'
  | 'front-red'
  | 'front-green'
  | 'front-dark'
  | 'state-locked'
  | 'state-today'
  | 'state-opened'
  | 'stamp-easy'
  | 'stamp-medium'
  | 'stamp-hard'
  | 'star-bonus'
  | 'star-on'
  | 'star-off'
  | 'bulb-off'
  | 'bulb-red'
  | 'bulb-gold'
  | 'bulb-white'
  | 'tree-empty'
  | 'tree-lit'
  | 'crown'
  | 'podium'
  | 'place-inne'
  | 'place-ute'
  | 'place-hemma'
  | 'place-overallt'
  | 'mascot-front'
  | 'mascot-side'
  | 'mascot-cheer'
  | 'mascot-kick'
  | 'empty-before-december'
  | 'empty-no-completions'
  | 'empty-no-points'
  | 'empty-not-open'
  | 'door-24-wide';

/** Bildadress för en namngiven bild, eller null om filen saknas. */
export const graphic = (name: AdventGraphic): string | null => byName.get(name) ?? null;

export type MascotPose = 'front' | 'side' | 'cheer' | 'kick';

/**
 * Tomten i en viss pose och ålder. Den gamla tomten är mascot-<pose>, de yngre
 * mascot-barn-<pose> och mascot-tonaring-<pose>. Saknas en yngre bild används den
 * gamla tomten, så appen fungerar innan alla bilder är gjorda.
 */
export const mascotGraphic = (pose: MascotPose, age: MascotAge): string | null =>
  (age === 'gammal' ? null : byName.get(`mascot-${age}-${pose}`)) ?? graphic(`mascot-${pose}`);

/** Illustrationen bakom en lucka, eller null om ingen bild finns. */
export const doorImage = (day: number): string | null => byName.get(`door-${String(day).padStart(2, '0')}`) ?? null;

// Korta förklaringsfilmer (src/assets/advent/lucka-02.mp4 …), gjorda med HyperFrames.
// Källfilerna till filmerna ligger i video/ i projektets rot.
const videos = import.meta.glob('../assets/advent/lucka-*.mp4', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const videoByDay = new Map<number, string>();
for (const [path, url] of Object.entries(videos)) {
  const day = Number(path.match(/lucka-(\d+)\.mp4$/)?.[1]);
  if (day) videoByDay.set(day, url);
}

/** Förklaringsfilm för en lucka, eller null om ingen film finns. */
export const doorVideo = (day: number): string | null => videoByDay.get(day) ?? null;
