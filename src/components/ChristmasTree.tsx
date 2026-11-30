import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { ADVENT_DAYS } from '../domain/advent';
import { graphic } from '../data/adventImages';
import { useMascot } from '../state/useMascot';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';

// Lagets julgran: en illustrerad gran med en julgranskula per lucka. Kulan tänds
// när minst hälften av laget klarat luckan (samma tröskel som lagbrickan).
// Stjärnan i toppen tänds när alla 24 lyser.
//
// Rörelser (GSAP): när granen visas tänds kulorna en i taget nerifrån och upp.
// Tända kulor glimmar sedan lugnt. En kula som tänds medan granen visas får ett
// eget litet ögonblick, och när den sista tänds kommer finalen: stjärnan tänds,
// gnistor sprutar och tomten jublar.

// Granens bild (tree-empty) är 567 × 853 px. Scenen har luft ovanför för stjärnan.
const ART_W = 567;
const ART_H = 853;
const HEADROOM = 80;
const STAGE_H = ART_H + HEADROOM;

const pctX = (x: number) => `${(x / ART_W) * 100}%`;
const pctY = (y: number) => `${((y + HEADROOM) / STAGE_H) * 100}%`;

/**
 * Kulornas mittpunkter i bildens pixlar, lucka 1 först. Placerade för hand på
 * grenarna mellan girlangerna, nerifrån och upp så att granen fylls mot stjärnan.
 */
const BAUBLES: ReadonlyArray<readonly [number, number]> = [
  // Nedersta våningen
  [90, 622],
  [150, 628],
  [215, 638],
  [280, 648],
  [345, 600],
  [432, 575],
  [150, 522],
  [220, 530],
  [295, 525],
  [365, 518],
  // Mellersta våningen
  [110, 440],
  [162, 425],
  [232, 432],
  [330, 393],
  [400, 372],
  [432, 440],
  [210, 338],
  [288, 322],
  // Översta våningen
  [200, 240],
  [265, 245],
  [368, 200],
  [236, 160],
  [328, 140],
  [283, 118],
];

/** Kulans bredd som andel av granens bredd (kulbilden har luft runt kulan). */
const BAUBLE_SIZE = `${((43 * 256) / 192 / ART_W) * 100}%`;

/** Stjärnans mitt och storlek i bildens pixlar. */
const STAR = { x: 283, y: 18, size: 150 };

const COLORS = ['red', 'gold', 'white'] as const;
const colorOf = (day: number) => COLORS[(day - 1) % COLORS.length];

/** Gnistorna i finalen: vinkel och räckvidd (andel av granens bredd). */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  angle: (i / 16) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12),
  reach: 0.32 + ((i * 7) % 5) * 0.06,
  kind: i % 3 === 0 ? 'white' : 'gold',
}));

const IMG = {
  tree: graphic('tree-empty'),
  off: graphic('bulb-off'),
  red: graphic('bulb-red'),
  gold: graphic('bulb-gold'),
  white: graphic('bulb-white'),
  starOff: graphic('star-off'),
  starOn: graphic('star-on'),
};

const daySel = (days: readonly number[], part: string) => days.map((d) => `[data-day="${d}"] ${part}`).join(',');

export function ChristmasTree({ lit }: { lit: ReadonlySet<number> }) {
  const root = useRef<HTMLDivElement>(null);
  const mascot = useMascot('cheer');
  const allLit = lit.size >= ADVENT_DAYS;
  const litDays = [...lit].sort((a, b) => a - b);
  const litKey = litDays.join(',');

  // Vilka kulor som redan visats tända, så att en ny kula kan få sitt eget ögonblick.
  // Nollställs när granen avmonteras (även StrictModes provavmontering).
  const shown = useRef<Set<number> | null>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);

  /** Finalen när alla 24 lyser. Anropas inifrån en useGSAP-kontext. */
  const finale = () => {
    const width = root.current?.offsetWidth ?? 280;
    const tl = gsap.timeline({ defaults: { ease: EASE.out } });
    tl.addLabel('ignite')
      .fromTo('.tree__aura', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 1.4 }, 'ignite')
      .fromTo(
        '.tree__star-off',
        { rotation: -10 },
        { rotation: 10, duration: 0.07, repeat: 5, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 60%' },
        'ignite',
      )
      .fromTo(
        '.tree__star-on',
        { autoAlpha: 0, scale: 0.1, rotation: -200 },
        { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: EASE.spring },
        'ignite+=0.4',
      )
      .fromTo('.tree__star-off', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, 'ignite+=0.5')
      .fromTo('.tree__rays', { autoAlpha: 0, scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 'ignite+=0.45')
      .fromTo(
        '.tree__spark',
        { x: 0, y: 0, scale: 0, rotation: 0, autoAlpha: 1 },
        {
          x: (i: number) => Math.cos(SPARKS[i].angle) * SPARKS[i].reach * width,
          y: (i: number) => Math.sin(SPARKS[i].angle) * SPARKS[i].reach * width * 0.85,
          scale: (i: number) => 0.7 + (i % 4) * 0.2,
          rotation: (i: number) => (i % 2 ? 180 : -180),
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.01,
        },
        'ignite+=0.45',
      )
      .to('.tree__spark', { autoAlpha: 0, duration: 0.6, stagger: 0.015, ease: 'power1.in' }, 'ignite+=1.1')
      // Hela granen jublar: en våg av kulor från toppen och ner.
      .to(
        '.tree__bauble--lit .tree__bulb--on',
        {
          keyframes: [
            { scale: 1.3, duration: 0.14, ease: 'power2.out' },
            { scale: 1, duration: 0.4, ease: EASE.pop },
          ],
          stagger: { each: 0.035, from: 'end' },
        },
        'ignite+=0.55',
      )
      .fromTo(
        '.tree__mascot',
        { autoAlpha: 0, yPercent: 60, rotation: -14 },
        { autoAlpha: 1, yPercent: 0, rotation: 0, duration: 0.7, ease: EASE.pop, transformOrigin: '50% 100%' },
        'ignite+=1',
      )
      .to('.tree__mascot', { y: -14, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 3 }, '>');
    return tl;
  };

  // När granen visas: kulorna tänds en i taget nerifrån och upp.
  useGSAP(
    (context) => {
      shown.current = new Set(litDays);
      if (prefersReducedMotion()) {
        return () => {
          shown.current = null;
        };
      }
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.from('.tree__art', { autoAlpha: 0, y: 14, scale: 0.97, transformOrigin: '50% 100%', duration: 0.6 }, 0);
      const unlit = context.selector?.('.tree__bauble:not(.tree__bauble--lit) .tree__bulb--off') ?? [];
      if (unlit.length > 0) {
        tl.from(
          unlit,
          { autoAlpha: 0, scale: 0.3, duration: 0.35, ease: EASE.pop, stagger: { each: 0.012, from: 'random' } },
          0.15,
        );
      }
      if (litDays.length > 0) {
        const each = Math.min(0.09, 1.5 / litDays.length);
        tl.addLabel('light', 0.4)
          .from(
            '.tree__bauble--lit .tree__bulb--on',
            { autoAlpha: 0, scale: 0.2, duration: 0.45, ease: EASE.pop, stagger: each },
            'light',
          )
          .fromTo(
            '.tree__bauble--lit .tree__halo',
            { autoAlpha: 0, scale: 0.3 },
            {
              keyframes: [
                { autoAlpha: 1, scale: 1.6, duration: 0.22, ease: 'power2.out' },
                { autoAlpha: 0.55, scale: 1, duration: 0.55, ease: 'sine.out' },
              ],
              stagger: each,
            },
            'light',
          )
          .fromTo(
            '.tree__bauble--lit .tree__bulb--off',
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.1, stagger: each },
            'light+=0.15',
          );
      }
      if (allLit) tl.add(finale(), '>-0.2');
      intro.current = tl;
      return () => {
        shown.current = null;
        intro.current = null;
      };
    },
    { scope: root },
  );

  // Nytända kulor och de lugna looparna. Körs om när mängden tända kulor ändras.
  useGSAP(
    () => {
      const before = shown.current;
      shown.current = new Set(litDays);
      if (prefersReducedMotion()) return;

      const running = intro.current;
      let startAt = running ? Math.max(0, running.duration() - running.time()) : 0;

      const added = before ? litDays.filter((d) => !before.has(d)) : [];
      if (added.length > 0) {
        const moment = gsap.timeline({ delay: startAt });
        moment
          .fromTo(
            daySel(added, '.tree__bulb--off'),
            { autoAlpha: 1, rotation: 0 },
            {
              keyframes: { rotation: [0, -16, 13, -8, 4, 0] },
              duration: 0.6,
              ease: 'none',
              transformOrigin: '50% 8%',
            },
          )
          .fromTo(
            daySel(added, '.tree__bulb--on'),
            { autoAlpha: 0, scale: 0 },
            { autoAlpha: 1, scale: 1, duration: 1, ease: EASE.spring },
            '>-0.05',
          )
          .set(daySel(added, '.tree__bulb--off'), { autoAlpha: 0 }, '<0.12')
          .fromTo(
            daySel(added, '.tree__halo'),
            { autoAlpha: 0, scale: 0.2 },
            {
              keyframes: [
                { autoAlpha: 1, scale: 2.4, duration: 0.35, ease: 'power2.out' },
                { autoAlpha: 0.55, scale: 1, duration: 0.9, ease: 'sine.inOut' },
              ],
            },
            '<',
          )
          .fromTo(
            daySel(added, '.tree__ring'),
            { autoAlpha: 0.95, scale: 0.4 },
            { autoAlpha: 0, scale: 2.8, duration: 0.9, ease: EASE.out },
            '<',
          );
        if (allLit) moment.add(finale(), '>-0.5');
        startAt += moment.duration();
      }

      // Lugna loopar: tända kulor andas och glimmar, stjärnan strålar.
      const loop = gsap.timeline({ delay: startAt });
      if (litDays.length > 0) {
        loop
          .to(
            '.tree__bauble--lit .tree__halo',
            {
              autoAlpha: 0.9,
              scale: 1.2,
              duration: 1.8,
              ease: 'sine.inOut',
              stagger: { each: 0.3, from: 'random', repeat: -1, yoyo: true },
            },
            0,
          )
          .to(
            // Kulorna gungar lite i sina krokar (genomskinliga kulor såg grå ut).
            '.tree__bauble--lit .tree__bulb--on',
            {
              keyframes: { rotation: [0, 5, 0, -5, 0], easeEach: 'sine.inOut' },
              duration: 4.6,
              ease: 'none',
              transformOrigin: '50% 14%',
              stagger: { each: 0.4, from: 'random', repeat: -1 },
            },
            0,
          );
      }
      if (allLit) {
        loop
          .to('.tree__rays', { rotation: 360, duration: 40, ease: 'none', repeat: -1 }, 0)
          .to('.tree__star-on', { scale: 1.06, duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
          .to('.tree__aura', { autoAlpha: 0.65, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
          .to(
            '.tree__mascot',
            { rotation: 4, duration: 1.3, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 100%' },
            0,
          );
      }

      // Ingen glimmer i onödan när sidan inte syns.
      const onVisibility = () => (document.hidden ? loop.pause() : loop.resume());
      document.addEventListener('visibilitychange', onVisibility);
      return () => document.removeEventListener('visibilitychange', onVisibility);
    },
    { scope: root, dependencies: [litKey, allLit], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      className={`tree${allLit ? ' tree--all-lit' : ''}`}
      role="img"
      aria-label={`Lagets julgran: ${lit.size} av ${ADVENT_DAYS} ljus tända`}
    >
      <div className="tree__stage">
        {allLit && <span className="tree__aura" aria-hidden />}
        {IMG.tree && (
          <img
            className="tree__art"
            src={IMG.tree}
            alt=""
            width={ART_W}
            height={ART_H}
            draggable={false}
            style={{ top: pctY(0) }}
          />
        )}

        {BAUBLES.map(([x, y], i) => {
          const day = i + 1;
          const on = lit.has(day);
          const color = colorOf(day);
          return (
            <span
              key={day}
              data-day={day}
              className={`tree__bauble tree__bauble--${color}${on ? ' tree__bauble--lit' : ''}`}
              style={{ left: pctX(x), top: pctY(y), width: BAUBLE_SIZE } as CSSProperties}
              title={`Lucka ${day}${on ? ' – tänd' : ''}`}
            >
              {on && <span className="tree__halo" />}
              {IMG.off && <img className="tree__bulb tree__bulb--off" src={IMG.off} alt="" draggable={false} />}
              {on && IMG[color] && (
                <img className="tree__bulb tree__bulb--on" src={IMG[color]!} alt="" draggable={false} />
              )}
              {on && <span className="tree__ring" />}
            </span>
          );
        })}

        <span
          className="tree__star"
          style={{
            left: pctX(STAR.x),
            top: pctY(STAR.y),
            width: `${(STAR.size / ART_W) * 100}%`,
          }}
        >
          {allLit && <span className="tree__rays" />}
          {IMG.starOff && <img className="tree__star-off" src={IMG.starOff} alt="" draggable={false} />}
          {allLit && IMG.starOn && <img className="tree__star-on" src={IMG.starOn} alt="" draggable={false} />}
          {allLit && (
            <span className="tree__sparks">
              {SPARKS.map((s, i) => (
                <span key={i} className={`tree__spark tree__spark--${s.kind}`} />
              ))}
            </span>
          )}
        </span>

        {allLit && mascot && (
          <img className="tree__mascot" src={mascot} alt="" width={262} height={320} draggable={false} />
        )}
      </div>
    </div>
  );
}
