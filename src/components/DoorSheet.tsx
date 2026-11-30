import { useRef, useState } from 'react';
import { LEVEL_LABELS, LEVEL_POINTS, type AdventDoor, type AdventPlace, type Level } from '../data/types';
import { ON_TIME_BONUS } from '../domain/advent';
import { Sheet, useSheetClose } from './Sheet';
import { IconCheck, IconClose, IconLock, IconUndo } from './icons';
import { BETA } from '../beta/config';
import { DoorFeedback } from '../beta/DoorFeedback';
import { getExerciseArt } from './exerciseArt';
import { doorImage, doorVideo, graphic, type AdventGraphic } from '../data/adventImages';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';

const PLACE: Record<AdventPlace, { label: string; icon: AdventGraphic; emoji: string }> = {
  inne: { label: 'Inne', icon: 'place-inne', emoji: '🏠' },
  ute: { label: 'Ute', icon: 'place-ute', emoji: '🌲' },
  hemma: { label: 'Hemma', icon: 'place-hemma', emoji: '❤️' },
  överallt: { label: 'Inne eller ute', icon: 'place-overallt', emoji: '⚽' },
};

// Neutralläget för egenskaperna som inträdesanimationerna använder.
const NEUTRAL: Record<string, number> = {
  x: 0,
  y: 0,
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
  autoAlpha: 1,
};
const TIMING = ['duration', 'ease', 'stagger'] as const;

/** Delar upp from-vars i [från, till] där "till" är neutralläget. */
const revealVars = (vars: gsap.TweenVars): [gsap.TweenVars, gsap.TweenVars] => {
  const fromVars: gsap.TweenVars = {};
  const toVars: gsap.TweenVars = {};
  for (const [k, v] of Object.entries(vars)) {
    if ((TIMING as readonly string[]).includes(k)) toVars[k] = v;
    else {
      fromVars[k] = v;
      if (k in NEUTRAL) toVars[k] = NEUTRAL[k];
    }
  }
  return [fromVars, toVars];
};

const STAMP: Record<Level, AdventGraphic> = { L: 'stamp-easy', M: 'stamp-medium', S: 'stamp-hard' };

// Hur illustrationens boll/accent rör sig: studsar, rullar eller pulserar.
const ART_MOTION: Record<string, 'bounce' | 'roll' | 'pulse'> = {
  Jonglering: 'bounce',
  Nick: 'bounce',
  'Allround-jong': 'bounce',
  Inkast: 'bounce',
  Dribbling: 'roll',
  'Svagfot pass': 'roll',
  Skott: 'roll',
  'Svaga foten': 'roll',
  Barfota: 'roll',
  'Med lagkompis': 'roll',
  'Nya fintor': 'roll',
  'VM-finta': 'roll',
  'Lär ut': 'roll',
  'Spela & lek': 'roll',
};

export const formatDoorDate = (year: number, day: number): string =>
  new Date(year, 11, day).toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });

interface DoorSheetProps {
  /** Luckan med texterna för spelarens åldersindelning redan uppslagna (doorForBand). */
  door: AdventDoor;
  /** Indelningens etikett, t.ex. "8–9 år". null = luckans standardtexter. */
  bandLabel: string | null;
  year: number;
  /** Luckan är inte öppnad än – visa bara nedräkning, inte utmaningen. */
  locked: boolean;
  daysLeft: number;
  editable: boolean;
  isToday: boolean;
  currentLevel: Level | null;
  onTime: boolean;
  /** "3 av 9 i laget har klarat den" */
  teamDone: number;
  teamSize: number;
  onComplete: (level: Level) => void;
  onClear: () => void;
  onClose: () => void;
}

export function DoorSheet(props: DoorSheetProps) {
  const { door, locked, onClose } = props;
  return (
    <Sheet onClose={onClose} label={locked ? `Lucka ${door.day}` : door.title}>
      <DoorSheetBody {...props} />
    </Sheet>
  );
}

/** Innehållet. Ligger inuti Sheet så att det kan be bladet stänga sig animerat. */
function DoorSheetBody({
  door,
  bandLabel,
  year,
  locked,
  daysLeft,
  editable,
  isToday,
  currentLevel,
  onTime,
  teamDone,
  teamSize,
  onComplete,
  onClear,
}: DoorSheetProps) {
  const close = useSheetClose();
  const scope = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const pulseRef = useRef<gsap.core.Timeline | null>(null);
  const prevSelected = useRef<Level | null | undefined>(undefined);

  const [selected, setSelected] = useState<Level | null>(currentLevel);
  const done = currentLevel !== null;
  const date = formatDoorDate(year, door.day);
  const video = doorVideo(door.day);
  const image = doorImage(door.day);
  const pattern = graphic('pattern');
  const place = PLACE[door.place];
  const placeIcon = graphic(place.icon);

  const levels: Array<[Level, string]> = [
    ['L', door.levelEasyText],
    ['M', door.levelMediumText],
    ['S', door.levelHardText],
  ];

  // Stämpeln på scenen: tagen nivå, eller förhandsvisning av vald nivå.
  const stampLevel = selected ?? currentLevel;
  const stampEarned = done && stampLevel === currentLevel;
  const stampSrc = stampLevel ? graphic(STAMP[stampLevel]) : null;
  const ctaEnabled = selected !== null && !(done && selected === currentLevel);

  // ---- Bladet öppnas: innehållet kommer in i tur och ordning, sedan tomgång ----
  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(scope);
      const tl = gsap.timeline({ defaults: { ease: EASE.out, duration: 0.38 } });
      // Kommer in från `vars` till neutralläget. Slutläget anges uttryckligen
      // (fromTo) i stället för att läsas av elementet, så att StrictModes extra
      // körning eller CSS-övergångar aldrig kan "frysa" ett startläge som mål.
      // Hoppar över det som inte finns i just den här luckan.
      const from = (sel: string, vars: gsap.TweenVars, at: number) => {
        const els = q(sel);
        if (els.length) tl.fromTo(els, ...revealVars(vars), at);
      };
      const loop = (sel: string, vars: gsap.TweenVars, at: number) => {
        const els = q(sel);
        if (els.length) tl.to(els, { ease: 'sine.inOut', yoyo: true, repeat: -1, ...vars }, at);
      };

      from('.sheet__head', { y: 8, autoAlpha: 0, duration: 0.3 }, 0.04);

      if (locked) {
        from('.door-stage', { scale: 0.92, autoAlpha: 0, duration: 0.4, ease: EASE.pop }, 0.04);
        from('.door-locked__art', { scale: 0.6, rotation: -8, autoAlpha: 0, duration: 0.55, ease: EASE.pop }, 0.08);
        from('.door-locked__count', { scale: 0.7, autoAlpha: 0, duration: 0.4, ease: EASE.pop }, 0.22);
        from('.door-locked .section-sub', { y: 8, autoAlpha: 0 }, 0.28);
        from('.door-locked-ok', { y: 14, autoAlpha: 0 }, 0.34);
        // Nissen gungar lite och hyschar då och då.
        loop('.door-locked__art', { y: -4, duration: 1.4 }, 0.65);
        const shh = q('.door-locked__days');
        if (shh.length) {
          tl.to(
            shh,
            { keyframes: { scale: [1, 1.18, 1], rotation: [0, -6, 0] }, duration: 0.6, repeat: -1, repeatDelay: 1.8 },
            0.9,
          );
        }
        return;
      }

      from('.door-stage', { scale: 0.92, autoAlpha: 0, duration: 0.4, ease: EASE.pop }, 0.06);
      from('.door-stage__art', { scale: 0.5, rotation: -10, y: 18, duration: 0.55, ease: EASE.pop }, 0.12);
      from('.door-stage__shadow', { scaleX: 0.3, autoAlpha: 0, duration: 0.4 }, 0.16);
      from('.door-stage__day', { scale: 0, rotation: -45, duration: 0.35, ease: EASE.pop }, 0.28);
      from('.door-intro', { y: 10, autoAlpha: 0 }, 0.16);
      from('.door-chips > *', { scale: 0.7, autoAlpha: 0, stagger: 0.05, duration: 0.32, ease: EASE.pop }, 0.22);
      from('.howto', { y: 12, autoAlpha: 0 }, 0.26);
      from('.howto__list li, .howto__tip', { x: -12, autoAlpha: 0, stagger: 0.045, duration: 0.3 }, 0.3);
      from('.door-banner', { y: 10, autoAlpha: 0 }, 0.34);
      from('.door-levels-head, .level-option', { y: 14, autoAlpha: 0, stagger: 0.045 }, 0.36);
      from('.sheet__actions, .banner--archived', { y: 16, autoAlpha: 0 }, 0.44);
      from('.door-fb', { y: 16, autoAlpha: 0 }, 0.5);
      // Klarad lucka: stämpeln slås i scenen.
      from('.door-stage__stamp img', { scale: 2.4, rotation: -25, autoAlpha: 0, duration: 0.42, ease: 'back.out(2.2)' }, 0.42);
      from('.door-stage__stamp-label', { autoAlpha: 0, y: 6, duration: 0.25 }, 0.62);
      from('.banner__icon--star', { scale: 0, rotation: -140, duration: 0.55, ease: EASE.pop }, 0.42);

      // Tomgång: motivet svävar, skuggan andas, stjärnan glittrar.
      loop('.door-stage__art', { y: -7, rotation: 1.5, duration: 1.7 }, 0.75);
      loop('.door-stage__shadow', { scaleX: 0.8, autoAlpha: 0.6, duration: 1.7 }, 0.75);
      loop('.banner__icon--star', { rotation: 12, scale: 1.12, duration: 0.9 }, 1);
    },
    { scope },
  );

  // ---- Nivåval: bocken/stämpeln poppar in, knappen ber om ett tryck ----
  useGSAP(
    () => {
      if (prevSelected.current === undefined || prevSelected.current === selected) {
        // Första körningen (och StrictModes extra körning): inget att reagera på.
        prevSelected.current = selected;
        return;
      }
      prevSelected.current = selected;
      if (prefersReducedMotion() || selected === null) return;
      const q = gsap.utils.selector(scope);

      gsap.fromTo(q(`.level-option.lvl-${selected}`), { scale: 0.95 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', overwrite: 'auto' });
      gsap.from(q(`.lvl-${selected} .level-option__check`), {
        scale: 0,
        rotation: -70,
        autoAlpha: 0,
        duration: 0.45,
        ease: EASE.pop,
      });
      const stamp = q('.door-stage__stamp img');
      if (stamp.length) {
        gsap.from(stamp, { scale: 1.8, rotation: 20, autoAlpha: 0, duration: 0.4, ease: 'back.out(2)' });
      }

      pulseRef.current?.kill();
      const cta = ctaRef.current;
      if (!cta) return;
      gsap.set(cta, { scale: 1 });
      if (!ctaEnabled) return;
      const shine = cta.querySelector('.door-cta__shine');
      const pulse = gsap.timeline();
      pulse
        .to(cta, { scale: 1.06, duration: 0.16, ease: 'power2.out' }, 0.05)
        .to(cta, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' })
        .to(cta, { scale: 1.035, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: 3, repeatDelay: 0.15 }, '+=0.7');
      if (shine) {
        pulse.fromTo(
          shine,
          { xPercent: -150, skewX: -18, autoAlpha: 1 },
          { xPercent: 360, duration: 0.7, ease: 'power2.inOut', immediateRender: false },
          0.1,
        );
        pulse.set(shine, { autoAlpha: 0 }, 0.8);
      }
      pulseRef.current = pulse;
    },
    { scope, dependencies: [selected] },
  );

  // Taktil tryckkänsla på nivåknapparna.
  const press = contextSafe((el: HTMLElement, down: boolean) => {
    if (!editable || prefersReducedMotion()) return;
    gsap.to(
      el,
      down
        ? { scale: 0.96, duration: 0.1, ease: 'power2.out', overwrite: 'auto' }
        : { scale: 1, duration: 0.45, ease: 'back.out(3)', overwrite: 'auto' },
    );
  });

  const complete = () => {
    if (!selected || !ctaEnabled) return;
    const level = selected;
    pulseRef.current?.kill();
    // Bladet glider ut först (≈0,2 s), sedan sparas luckan och firandet startar.
    close(() => onComplete(level));
  };

  return (
    <div className="door-sheet" ref={scope}>
      <div className="sheet__head">
        <div className="grow">
          <div className="sheet__eyebrow">
            Lucka {door.day} · {date}
          </div>
          <div className="sheet__title">
            {locked ? `Lucka ${door.day}` : image || video ? door.title : `${door.emoji} ${door.title}`}
          </div>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={() => close()} aria-label="Stäng">
          <IconClose width={18} height={18} />
        </button>
      </div>

      {locked ? (
        <div className="stack">
          <div className="door-locked">
            <div
              className="door-stage door-stage--locked"
              style={pattern ? { backgroundImage: `url(${pattern})` } : undefined}
            >
              {graphic('empty-not-open') ? (
                <img
                  className="door-locked__art"
                  src={graphic('empty-not-open')!}
                  alt=""
                  width={232}
                  height={196}
                />
              ) : (
                <span className="door-locked__art" aria-hidden style={{ fontSize: '2.6rem' }}>
                  🎁
                </span>
              )}
            </div>
            <div className="door-locked__count">
              {daysLeft === 1 ? (
                'Öppnas i morgon!'
              ) : (
                <>
                  Öppnas om <span className="door-locked__days">{daysLeft}</span> dagar
                </>
              )}
            </div>
            <p className="section-sub">Ingen tjuvkikning! Utmaningen syns när luckan öppnas {date}.</p>
          </div>
          {/* Omslaget animeras, inte knappen: .btn har CSS-övergångar på opacitet
              och transform som annars skulle läsas in som slutläge. */}
          <div className="door-locked-ok">
            <button className="btn btn--primary btn--block" onClick={() => close()}>
              Okej, jag väntar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`door-stage${video ? ' door-stage--video' : ''}`}
            style={!video && pattern ? { backgroundImage: `url(${pattern})` } : undefined}
          >
            {video ? (
              <div className="door-video">
                <video
                  src={video}
                  poster={image ?? undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={`Film som visar hur man gör ${door.title}`}
                />
              </div>
            ) : image ? (
              <>
                <span className="door-stage__shadow" aria-hidden />
                <img className="door-stage__art" src={image} alt="" width={176} height={176} />
              </>
            ) : (
              <div
                className={`door-art door-art--${door.art ? ART_MOTION[door.art] ?? 'pulse' : 'emoji'}`}
                aria-hidden
              >
                {(door.art && getExerciseArt(door.art)) || <span className="door-art__emoji">{door.emoji}</span>}
              </div>
            )}
            {!video && (
              <span className="door-stage__day" aria-hidden>
                {door.day}
              </span>
            )}
            {stampLevel && stampSrc && (
              <div
                key={`${stampLevel}-${stampEarned}`}
                className={`door-stage__stamp lvl-${stampLevel}${stampEarned ? '' : ' door-stage__stamp--preview'}`}
              >
                <img
                  src={stampSrc}
                  width={84}
                  height={84}
                  alt={stampEarned ? `Klarad på nivå ${LEVEL_LABELS[stampLevel]}` : ''}
                />
                {stampEarned && (
                  <span className="door-stage__stamp-label" aria-hidden>
                    Klarad
                  </span>
                )}
              </div>
            )}
          </div>
          <p className="door-intro">{door.intro}</p>

          <div className="door-chips">
            <span className="chip chip--place">
              {placeIcon ? (
                <img className="chip__icon" src={placeIcon} alt="" width={24} height={24} />
              ) : (
                <span aria-hidden>{place.emoji}</span>
              )}
              {place.label}
            </span>
            {teamSize > 0 && (
              <span className="chip">
                {teamDone} av {teamSize} i laget klara
              </span>
            )}
          </div>

          <div className="howto">
            <div className="howto__title">Så gör du</div>
            <ul className="howto__list">
              {door.howTo.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
            {door.tip && (
              <p className="howto__tip">
                <span aria-hidden>💡</span> {door.tip}
              </p>
            )}
          </div>

          {isToday && !done && editable && (
            <div className="banner banner--star door-banner">
              <StarIcon name="star-bonus" />
              <span>Dagens lucka! Klarar du den idag får du en julstjärna (+{ON_TIME_BONUS} poäng).</span>
            </div>
          )}
          {done && onTime && (
            <div className="banner banner--star door-banner">
              <StarIcon name="star-on" />
              <span>Klarad samma dag som luckan öppnades. Julstjärnan är din!</span>
            </div>
          )}

          <div
            className="row row--between door-levels-head"
            style={{ marginBottom: 'var(--space-2)', gap: 'var(--space-2)' }}
          >
            <span className="sheet__eyebrow">Välj nivå</span>
            {bandLabel && <span className="door-band">Anpassad för {bandLabel}</span>}
          </div>
          <div className="levels">
            {levels.map(([level, text]) => {
              const active = selected === level;
              const stamp = graphic(STAMP[level]);
              return (
                <button
                  key={level}
                  className={`level-option lvl-${level}`}
                  aria-pressed={active}
                  disabled={!editable}
                  onClick={() => editable && setSelected(level)}
                  onPointerDown={(e) => press(e.currentTarget, true)}
                  onPointerUp={(e) => press(e.currentTarget, false)}
                  onPointerLeave={(e) => press(e.currentTarget, false)}
                  onPointerCancel={(e) => press(e.currentTarget, false)}
                >
                  <span className="level-option__tag">{LEVEL_LABELS[level]}</span>
                  <span className="grow">
                    <span className="level-option__text">{text}</span>
                    <div className="level-option__pts">{LEVEL_POINTS[level]} poäng</div>
                  </span>
                  <span className="level-option__check-slot" aria-hidden>
                    {active &&
                      (stamp ? (
                        <img className="level-option__check" src={stamp} alt="" width={38} height={38} />
                      ) : (
                        <IconCheck className="level-option__check" width={20} height={20} />
                      ))}
                  </span>
                </button>
              );
            })}
          </div>

          {!editable ? (
            <div className="banner banner--archived">
              <IconLock className="banner__icon" width={18} height={18} />
              <span>
                Julkalendern är stängd.
                {done ? ` Du klarade luckan på nivå ${LEVEL_LABELS[currentLevel!]}.` : ''}
              </span>
            </div>
          ) : (
            <div className="sheet__actions">
              {done && (
                <button className="btn btn--ghost" onClick={() => close(onClear)} aria-label="Ångra">
                  <IconUndo width={18} height={18} />
                  Ångra
                </button>
              )}
              <button
                ref={ctaRef}
                className="btn btn--primary btn--block door-cta"
                disabled={!ctaEnabled}
                onClick={complete}
              >
                <span className="door-cta__shine" aria-hidden />
                <IconCheck width={18} height={18} />
                {done ? (selected === currentLevel ? 'Klarad' : 'Byt nivå') : 'Klarat!'}
              </button>
            </div>
          )}
          {BETA && <DoorFeedback day={door.day} />}
        </>
      )}
    </div>
  );
}

function StarIcon({ name }: { name: 'star-on' | 'star-bonus' }) {
  const src = graphic(name);
  return src ? (
    <img className="banner__icon banner__icon--star" src={src} alt="" width={34} height={34} />
  ) : (
    <span className="banner__icon" aria-hidden>
      ⭐
    </span>
  );
}
