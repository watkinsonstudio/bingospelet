import { useState } from 'react';
import { LEVEL_LABELS, LEVEL_POINTS, type AdventDoor, type AdventPlace, type Level } from '../data/types';
import { ON_TIME_BONUS } from '../domain/advent';
import { Sheet } from './Sheet';
import { IconCheck, IconClose, IconLock, IconUndo } from './icons';
import { BETA } from '../beta/config';
import { DoorFeedback } from '../beta/DoorFeedback';
import { getExerciseArt } from './exerciseArt';
import { doorImage, doorVideo } from '../data/adventImages';

const PLACE_LABEL: Record<AdventPlace, string> = {
  inne: '🏠 Inne',
  ute: '🌲 Ute',
  hemma: '❤️ Hemma',
  överallt: '⚽ Inne eller ute',
};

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

export function DoorSheet({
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
  onClose,
}: DoorSheetProps) {
  const [selected, setSelected] = useState<Level | null>(currentLevel);
  const done = currentLevel !== null;
  const date = formatDoorDate(year, door.day);

  const levels: Array<[Level, string]> = [
    ['L', door.levelEasyText],
    ['M', door.levelMediumText],
    ['S', door.levelHardText],
  ];

  return (
    <Sheet onClose={onClose} label={locked ? `Lucka ${door.day}` : door.title}>
      <div className="sheet__head">
        <div className="grow">
          <div className="sheet__eyebrow">
            Lucka {door.day} · {date}
          </div>
          <div className="sheet__title">{locked ? `Lucka ${door.day}` : `${door.emoji} ${door.title}`}</div>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Stäng">
          <IconClose width={18} height={18} />
        </button>
      </div>

      {locked ? (
        <div className="stack">
          <div className="door-locked">
            <span className="door-locked__icon" aria-hidden>
              🎁
            </span>
            <div className="door-locked__count">
              {daysLeft === 1 ? 'Öppnas i morgon!' : `Öppnas om ${daysLeft} dagar`}
            </div>
            <p className="section-sub">Ingen tjuvkikning! Utmaningen syns när luckan öppnas {date}.</p>
          </div>
          <button className="btn btn--primary btn--block" onClick={onClose}>
            Okej, jag väntar
          </button>
        </div>
      ) : (
        <>
          {doorVideo(door.day) && (
            <div className="door-video">
              <video
                src={doorVideo(door.day)!}
                poster={doorImage(door.day) ?? undefined}
                autoPlay
                muted
                loop
                playsInline
                aria-label={`Film som visar hur man gör ${door.title}`}
              />
            </div>
          )}
          <div className={`door-top${doorVideo(door.day) ? ' door-top--text-only' : ''}`}>
            {doorVideo(door.day) ? null : doorImage(door.day) ? (
              <div className="door-art door-art--photo" aria-hidden>
                <img src={doorImage(door.day)!} alt="" width={200} height={200} />
              </div>
            ) : (
              <div
                className={`door-art door-art--${door.art ? ART_MOTION[door.art] ?? 'pulse' : 'emoji'}`}
                aria-hidden
              >
                {(door.art && getExerciseArt(door.art)) || <span className="door-art__emoji">{door.emoji}</span>}
              </div>
            )}
            <p className="door-intro">{door.intro}</p>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            <span className="chip">{PLACE_LABEL[door.place]}</span>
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
                <li key={i} style={{ animationDelay: `${120 + i * 70}ms` }}>
                  {step}
                </li>
              ))}
            </ul>
            {door.tip && (
              <p className="howto__tip">
                <span aria-hidden>💡</span> {door.tip}
              </p>
            )}
          </div>

          {isToday && !done && editable && (
            <div className="banner banner--star" style={{ marginBottom: 'var(--space-3)' }}>
              <span className="banner__icon" aria-hidden>
                ⭐
              </span>
              <span>Dagens lucka! Klarar du den idag får du en julstjärna (+{ON_TIME_BONUS} poäng).</span>
            </div>
          )}
          {done && onTime && (
            <div className="banner banner--star" style={{ marginBottom: 'var(--space-3)' }}>
              <span className="banner__icon" aria-hidden>
                ⭐
              </span>
              <span>Klarad samma dag som luckan öppnades. Julstjärnan är din!</span>
            </div>
          )}

          <div className="row row--between" style={{ marginBottom: 'var(--space-2)', gap: 'var(--space-2)' }}>
            <span className="sheet__eyebrow">Välj nivå</span>
            {bandLabel && <span className="door-band">Anpassad för {bandLabel}</span>}
          </div>
          <div className="levels">
            {levels.map(([level, text]) => {
              const active = selected === level;
              return (
                <button
                  key={level}
                  className={`level-option lvl-${level}`}
                  aria-pressed={active}
                  disabled={!editable}
                  onClick={() => editable && setSelected(level)}
                >
                  <span className="level-option__tag">{LEVEL_LABELS[level]}</span>
                  <span className="grow">
                    <span className="level-option__text">{text}</span>
                    <div className="level-option__pts">{LEVEL_POINTS[level]} poäng</div>
                  </span>
                  {active && <IconCheck className="level-option__check" width={20} height={20} />}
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
                <button className="btn btn--ghost" onClick={onClear} aria-label="Ångra">
                  <IconUndo width={18} height={18} />
                  Ångra
                </button>
              )}
              <button
                className="btn btn--primary btn--block"
                disabled={selected === null || (done && selected === currentLevel)}
                onClick={() => selected && onComplete(selected)}
              >
                <IconCheck width={18} height={18} />
                {done ? (selected === currentLevel ? 'Klarad' : 'Byt nivå') : 'Klarat!'}
              </button>
            </div>
          )}
          {BETA && <DoorFeedback day={door.day} />}
        </>
      )}
    </Sheet>
  );
}
