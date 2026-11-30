import { useEffect, useRef, useState } from 'react';

// Små rörelser som gör julkalendern levande. Allt är ren CSS + React utan
// bibliotek, och index.css stänger av rörelserna för den som valt
// "minska rörelse" i sitt operativsystem.

const reducedMotion = (): boolean => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Räknar upp ett tal mjukt när värdet ändras. */
export function useCountUp(value: number, duration = 650): number {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value || reducedMotion()) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (value - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, duration]);
  return shown;
}

/** Ett tal som räknas upp. */
export function CountUp({ value }: { value: number }) {
  return <>{useCountUp(value)}</>;
}

// Fast "slump" så att snöfallet ser likadant ut vid varje rendering.
const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 3 + ((i * 7) % 4),
  delay: -((i * 1.7) % 9),
  duration: 7 + ((i * 3) % 6),
  drift: ((i % 5) - 2) * 9,
}));

/** Stilla snöfall bakom kalenderns rubrik. */
export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowfall__flake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.duration}s`,
              '--drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ['var(--tree-red)', 'var(--tree-gold)', 'var(--tree-green)', '#ffffff', 'var(--level-medium)'];

export interface CelebrationInfo {
  /** Unik nyckel per firande, så att animationen startar om. */
  id: number;
  points: number;
  star: boolean;
  title: string;
}

/** Konfetti och poäng som flyger upp när en lucka klaras. Försvinner av sig själv. */
export function Celebration({ info, onDone }: { info: CelebrationInfo; onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, reducedMotion() ? 1400 : 2200);
    return () => window.clearTimeout(t);
  }, [info.id, onDone]);

  const pieces = Array.from({ length: 34 }, (_, i) => {
    const angle = (i / 34) * Math.PI * 2 + (i % 3) * 0.2;
    const dist = 110 + ((i * 53) % 90);
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 60,
      rot: (i * 47) % 360,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: (i % 6) * 18,
      round: i % 4 === 0,
    };
  });

  return (
    <div className="celebrate" role="status" aria-live="polite">
      <div className="celebrate__burst" aria-hidden>
        {pieces.map((p, i) => (
          <span
            key={i}
            className={`celebrate__piece${p.round ? ' celebrate__piece--round' : ''}`}
            style={
              {
                background: p.color,
                animationDelay: `${p.delay}ms`,
                '--x': `${p.x}px`,
                '--y': `${p.y}px`,
                '--r': `${p.rot + 540}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="celebrate__card">
        <div className="celebrate__points">+{info.points}</div>
        <div className="celebrate__label">poäng</div>
        <div className="celebrate__title">{info.title} klarad!</div>
        {info.star && <div className="celebrate__star">⭐ Julstjärna för att du var i tid</div>}
      </div>
    </div>
  );
}
