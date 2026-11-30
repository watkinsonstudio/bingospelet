import { useRef, type CSSProperties } from 'react';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../../motion/gsap';
import { doorImage, graphic, type AdventGraphic } from '../../data/adventImages';
import type { Level } from '../../data/types';
import { IconLock } from '../icons';

// Kalenderns luckor: inslagna paket som öppnas på sina gångjärn.
// All rörelse här görs med GSAP. Vid "minska rörelse" öppnas luckbladet direkt.

export interface DoorTileInfo {
  day: number;
  title: string;
  emoji: string;
  /** locked = datumet har inte kommit, open = kan öppnas, done = klarad. */
  state: 'locked' | 'open' | 'done';
  today: boolean;
  wide: boolean;
  level?: Level;
  onTime?: boolean;
  label: string;
}

interface Props {
  tiles: DoorTileInfo[];
  /** Luckan vars blad är öppet just nu (luckan står öppen så länge). */
  activeDay: number | null;
  /** Nyss klarad lucka: dess flik får stå kvar öppen tills luckan visas som klarad. */
  justDone: number | null;
  /** Lucka som ska få sin stämpel "smälld" på plats (efter firandet). */
  slamDay: number | null;
  onOpen: (day: number) => void;
  onSlamDone: () => void;
  /** Kalendern är stängd: lugnare luckor utan glitter. */
  calm?: boolean;
}

const STAMP: Record<Level, AdventGraphic> = { L: 'stamp-easy', M: 'stamp-medium', S: 'stamp-hard' };
const BURST = 10;
const TWINKLES = 3;

export function DoorGrid({ tiles, activeDay, justDone, slamDay, onOpen, onSlamDone, calm = false }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const onSlamDoneRef = useRef(onSlamDone);
  onSlamDoneRef.current = onSlamDone;

  /** Pågående öppna-/skakanimation. Bara en åt gången. */
  const busy = useRef<{ day: number; tl: gsap.core.Timeline; finish: () => void; cancel: () => void } | null>(null);
  /** Lucka vars flik står uppslagen medan bladet är öppet. */
  const flapOpen = useRef<number | null>(null);
  /** Dagens luckas loop (glöd, glitter, vickning), pausas när luckan öppnas. */
  const todayLoop = useRef<gsap.core.Timeline | null>(null);

  const tileEl = (day: number) => root.current?.querySelector<HTMLElement>(`.door[data-day="${day}"]`) ?? null;

  // Luckorna dyker upp i en snabb våg när kalendern visas.
  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.door', {
          autoAlpha: 0,
          y: 14,
          scale: 0.82,
          duration: 0.36,
          ease: EASE.pop,
          stagger: { each: 0.013, grid: 'auto', from: 'start' },
        });
      }, root);
      return () => {
        mm.revert();
        // Avbryt en pågående öppning om kalendern försvinner (t.ex. vid flikbyte).
        busy.current?.cancel();
        busy.current = null;
      };
    },
    { scope: root },
  );

  // Dagens lucka: mjuk glöd, glitter och en liten vickning då och då.
  const todayTile = tiles.find((t) => t.today && t.state !== 'done');
  const todayDay = todayTile?.day ?? null;
  useGSAP(
    () => {
      todayLoop.current = null;
      if (todayDay === null || prefersReducedMotion()) return;
      const btn = tileEl(todayDay);
      if (!btn) return;
      const glow = btn.querySelector('.door__glow');
      const twinkles = btn.querySelectorAll('.door__twinkle');
      if (glow) {
        gsap.fromTo(
          glow,
          { autoAlpha: 0.35, scale: 0.97 },
          { autoAlpha: 1, scale: 1.05, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 },
        );
      }
      twinkles.forEach((tw, i) => {
        gsap
          .timeline({ repeat: -1, repeatDelay: 1.5, delay: 0.5 + i * 0.7 })
          .fromTo(tw, { scale: 0, rotation: -60, autoAlpha: 1 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'sine.out' })
          .to(tw, { scale: 0, rotation: 60, duration: 0.45, ease: 'sine.in' });
      });
      const loop = gsap.timeline({ repeat: -1, repeatDelay: 3.2, delay: 1.4 });
      loop.to(btn, {
        keyframes: { rotation: [0, -6, 5, -3, 2, 0], scale: [1, 1.06, 1.06, 1.04, 1.02, 1] },
        duration: 0.7,
        ease: 'none',
      });
      todayLoop.current = loop;
    },
    { scope: root, dependencies: [todayDay], revertOnUpdate: true },
  );

  // Stäng fliken igen när bladet stängs utan att luckan klarades.
  useGSAP(
    () => {
      const day = flapOpen.current;
      if (day === null || day === activeDay || day === justDone) return;
      flapOpen.current = null;
      const btn = tileEl(day);
      if (!btn) return;
      const flap = btn.querySelector('.door__flap');
      const shade = btn.querySelector('.door__shade');
      const num = btn.querySelector('.door__num');
      if (!flap || prefersReducedMotion()) {
        gsap.set(btn, { zIndex: 'auto' });
        if (flap) gsap.set(flap, { rotationY: 0 });
        if (shade) gsap.set(shade, { autoAlpha: 0 });
        if (num) gsap.set(num, { autoAlpha: 1 });
        todayLoop.current?.play();
        return;
      }
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(btn, { zIndex: 'auto' });
            todayLoop.current?.play();
          },
        })
        .to(flap, { rotationY: 0, duration: 0.42, ease: 'back.out(1.4)', overwrite: true }, 0)
        .to(shade, { autoAlpha: 0, duration: 0.3, overwrite: true }, 0)
        .to(num, { autoAlpha: 1, duration: 0.1, overwrite: true }, 0.12);
    },
    { scope: root, dependencies: [activeDay, justDone] },
  );

  // Stämpeln smälls på den nyss klarade luckan.
  useGSAP(
    () => {
      if (slamDay === null) return;
      const day = slamDay;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        window.clearTimeout(safety);
        onSlamDoneRef.current();
      };
      const safety = window.setTimeout(finish, 1500);
      const btn = tileEl(day);
      if (btn) gsap.set(btn, { zIndex: 'auto' });
      const stamp = btn?.querySelector('.door__stamp');
      if (!btn || !stamp || prefersReducedMotion()) {
        finish();
        return () => window.clearTimeout(safety);
      }
      const star = btn.querySelector('.door__star');
      const img = btn.querySelector('.door__img, .door__emoji');
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(btn, { zIndex: 3 })
        .fromTo(img, { scale: 0.7, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: EASE.pop }, 0)
        .fromTo(
          stamp,
          { autoAlpha: 0, scale: 3.2, rotation: -42 },
          { autoAlpha: 1, scale: 1, rotation: -12, duration: 0.24, ease: 'power4.in' },
          0.12,
        )
        .to(
          btn,
          {
            keyframes: { x: [0, -3, 3, -2, 1, 0], y: [0, 2, -1, 1, 0, 0], scale: [1, 0.94, 1.03, 1, 1, 1] },
            duration: 0.32,
            ease: 'none',
          },
          0.36,
        );
      if (star) {
        tl.fromTo(
          star,
          { autoAlpha: 0, scale: 0, rotation: -90 },
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: EASE.spring },
          0.5,
        );
      }
      tl.set(btn, { zIndex: 'auto' });
      return () => window.clearTimeout(safety);
    },
    { scope: root, dependencies: [slamDay] },
  );

  /** Ställ tillbaka en lucka direkt (när en animation avbryts). */
  const resetTile = (day: number) => {
    const btn = tileEl(day);
    if (!btn) return;
    const parts = btn.querySelectorAll('.door__flap, .door__shade, .door__inside, .door__lock, .door__num');
    gsap.killTweensOf([btn, ...parts]);
    gsap.to(btn, { x: 0, rotation: 0, scale: 1, duration: 0.2, overwrite: true, onComplete: () => gsap.set(btn, { zIndex: 'auto' }) });
    gsap.to(parts, { rotationY: 0, rotation: 0, scale: 1, duration: 0.2, overwrite: true });
    gsap.set(btn.querySelectorAll('.door__shade'), { autoAlpha: 0 });
    gsap.set(btn.querySelectorAll('.door__num'), { autoAlpha: 1 });
    if (day === todayDay) todayLoop.current?.play();
  };

  /** Ett litet glittermoln från luckans mitt (gemensamma element för alla luckor). */
  const burst = (btn: HTMLElement) => {
    const cx = btn.offsetLeft + btn.offsetWidth / 2;
    const cy = btn.offsetTop + btn.offsetHeight / 2;
    const sparks = root.current?.querySelectorAll('.advent-grid__spark');
    const tl = gsap.timeline();
    if (!sparks?.length) return tl;
    tl.fromTo(
      sparks,
      { x: cx, y: cy, scale: 0.2, rotation: 0, autoAlpha: 1 },
      {
        x: (i) => cx + Math.cos((i / BURST) * Math.PI * 2) * (34 + (i % 3) * 10),
        y: (i) => cy + Math.sin((i / BURST) * Math.PI * 2) * (30 + (i % 3) * 9),
        scale: (i) => 0.7 + (i % 3) * 0.2,
        rotation: 120,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: true,
      },
    ).to(sparks, { autoAlpha: 0, scale: 0, duration: 0.2, ease: 'power1.in' }, 0.26);
    return tl;
  };

  const handleClick = contextSafe((tile: DoorTileInfo) => {
    const running = busy.current;
    if (running) {
      if (running.day === tile.day) {
        // Samma lucka igen: hoppa direkt till bladet.
        running.finish();
        return;
      }
      running.cancel();
      running.tl.kill();
      busy.current = null;
      resetTile(running.day);
    }
    const btn = tileEl(tile.day);
    if (tile.state === 'done' || !btn || prefersReducedMotion()) {
      if (tile.state === 'open') flapOpen.current = null;
      onOpenRef.current(tile.day);
      return;
    }

    const day = tile.day;
    let finished = false;
    let safety = 0;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(safety);
      if (busy.current?.day === day) {
        busy.current.tl.progress(1, true);
        busy.current = null;
      }
      if (tile.state === 'open') flapOpen.current = day;
      onOpenRef.current(day);
    };
    // Skyddsnät om animationen inte hinner klart (t.ex. om fliken göms mitt i).
    safety = window.setTimeout(finish, 1400);

    if (day === todayDay && todayLoop.current) {
      todayLoop.current.pause();
    }

    const tl = gsap.timeline({ onComplete: finish });
    if (tile.state === 'locked') {
      // "Nej, inte än!": luckan och hänglåset skakar på huvudet.
      const lock = btn.querySelector('.door__lock');
      tl.to(
        btn,
        {
          keyframes: { x: [0, -7, 6, -5, 4, -2, 0], rotation: [0, -3, 3, -2, 2, -1, 0] },
          duration: 0.42,
          ease: 'none',
          overwrite: 'auto',
        },
        0,
      );
      if (lock) {
        tl.to(
          lock,
          {
            keyframes: { rotation: [0, -24, 20, -14, 8, 0], scale: [1, 1.4, 1.3, 1.2, 1.08, 1] },
            duration: 0.46,
            ease: 'none',
            overwrite: 'auto',
          },
          0,
        );
      }
    } else {
      // Paketpappret svänger upp på sitt gångjärn och bilden kikar fram.
      const flap = btn.querySelector('.door__flap');
      const shade = btn.querySelector('.door__shade');
      const inside = btn.querySelector('.door__inside');
      const num = btn.querySelector('.door__num');
      tl.set(btn, { zIndex: 3 })
        .to(btn, { scale: 1.08, rotation: 0, duration: 0.14, ease: 'power2.out', overwrite: 'auto' }, 0)
        .to(flap, { rotationY: 16, duration: 0.12, ease: 'power2.out', overwrite: 'auto' }, 0.02)
        .to(flap, { rotationY: -118, duration: 0.42, ease: 'power3.inOut' }, 0.14)
        // Siffran syns inte spegelvänd på baksidan när fliken passerat kanten.
        // (Dessutom döljs lappens baksida i CSS med backface-visibility.)
        .to(num, { autoAlpha: 0, duration: 0.08, ease: 'none', overwrite: 'auto' }, 0.24)
        .fromTo(shade, { autoAlpha: 0 }, { autoAlpha: 0.55, duration: 0.3, ease: 'power1.in' }, 0.16)
        .fromTo(inside, { scale: 0.8 }, { scale: 1, duration: 0.4, ease: EASE.pop }, 0.24)
        .add(calm ? gsap.timeline() : burst(btn), 0.3)
        .to(btn, { scale: 1, duration: 0.24, ease: 'power2.inOut' }, 0.44);
    }
    busy.current = { day, tl, finish, cancel: () => window.clearTimeout(safety) };
  });

  const fronts = {
    '--front-0': cssUrl(graphic('front-red')),
    '--front-1': cssUrl(graphic('front-green')),
    '--front-2': cssUrl(graphic('front-dark')),
  } as CSSProperties;
  const starImg = graphic('star-bonus');
  const wideImg = graphic('door-24-wide');

  return (
    <div className={`advent-grid${calm ? ' advent-grid--calm' : ''}`} role="group" aria-label="Adventskalender" ref={root} style={fronts}>
      {tiles.map((tile) => {
        const { day, state } = tile;
        const done = state === 'done';
        const isToday = tile.today && !done;
        const img = done && tile.wide && wideImg ? wideImg : doorImage(day);
        const classes = [
          'door',
          `door--v${day % 3}`,
          tile.wide ? 'door--wide' : '',
          state === 'locked' ? 'door--locked' : '',
          done ? `door--done door--${tile.level}` : '',
          tile.today ? 'door--today' : '',
          justDone === day ? 'door--just-done' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button
            key={day}
            type="button"
            className={classes}
            data-day={day}
            onClick={() => handleClick(tile)}
            aria-label={tile.label}
          >
            {isToday && <span key="glow" className="door__glow" aria-hidden />}
            <span className="door__body" aria-hidden>
              {state !== 'locked' && (
                <span key="inside" className="door__inside">
                  {img ? (
                    <img
                      className="door__img"
                      src={img}
                      alt=""
                      width={done && tile.wide ? 900 : 300}
                      height={done && tile.wide ? 688 : 300}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="door__emoji">{tile.emoji}</span>
                  )}
                </span>
              )}
              {done ? (
                <span key="done" className="door__done">
                  <span className="door__day">{day}</span>
                  {tile.level && graphic(STAMP[tile.level]) && (
                    <img className="door__stamp" src={graphic(STAMP[tile.level])!} alt="" width={256} height={256} />
                  )}
                  {tile.onTime &&
                    (starImg ? (
                      <img className="door__star" src={starImg} alt="" width={222} height={222} />
                    ) : (
                      <span className="door__star">⭐</span>
                    ))}
                </span>
              ) : (
                <span key="flap" className="door__flap">
                  <span className="door__num">{day}</span>
                  <span className="door__shade" />
                </span>
              )}
            </span>
            {state === 'locked' && (
              <span key="lock" className="door__lock" aria-hidden>
                <IconLock width={9} height={9} strokeWidth={2.6} />
              </span>
            )}
            {isToday && (
              <span key="today" className="door__today" aria-hidden>
                <span className="door__ribbon">Idag</span>
                {Array.from({ length: TWINKLES }, (_, i) => (
                  <span key={i} className={`door__twinkle door__twinkle--${i}`} />
                ))}
              </span>
            )}
          </button>
        );
      })}
      <span className="advent-grid__burst" aria-hidden>
        {Array.from({ length: BURST }, (_, i) => (
          <span key={i} className={`advent-grid__spark advent-grid__spark--${i % 3}`} />
        ))}
      </span>
    </div>
  );
}

const cssUrl = (url: string | null) => (url ? `url("${url}")` : 'none');
