// Illustrationerna till julkalenderns luckor (src/assets/advent/lucka-01.webp …).
// Framtagna med Canva utifrån promptarna i docs/julkalender-illustrationer.md.
// Saknas en bild visas luckans streckfigur eller emoji i stället.

const files = import.meta.glob('../assets/advent/lucka-*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const byDay = new Map<number, string>();
for (const [path, url] of Object.entries(files)) {
  const day = Number(path.match(/lucka-(\d+)\.webp$/)?.[1]);
  if (day) byDay.set(day, url);
}

/** Bildadress för en lucka, eller null om ingen bild finns. */
export const doorImage = (day: number): string | null => byDay.get(day) ?? null;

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
