import { useRef, useState } from 'react';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';
import { graphic } from '../data/adventImages';
import { useMascot } from '../state/useMascot';

// Små rörelser som gör julkalendern levande, byggda med GSAP. Den som valt
// "minska rörelse" i sitt operativsystem får samma innehåll, men utan rörelse.

/** Räknar upp ett tal mjukt när värdet ändras. */
export function useCountUp(value: number, duration = 650): number {
  const [shown, setShown] = useState(value);
  // Talet som visas just nu, så att en ny uppräkning fortsätter där den förra var.
  const current = useRef(value);

  useGSAP(
    () => {
      if (current.current === value) return;
      if (prefersReducedMotion()) {
        current.current = value;
        setShown(value);
        return;
      }
      const proxy = { v: current.current };
      gsap.to(proxy, {
        v: value,
        duration: duration / 1000,
        ease: 'power3.out',
        onUpdate: () => {
          current.current = proxy.v;
          setShown(Math.round(proxy.v));
        },
        onComplete: () => {
          current.current = value;
          setShown(value);
        },
      });
    },
    { dependencies: [value, duration], revertOnUpdate: true },
  );

  return shown;
}

/** Ett tal som räknas upp. */
export function CountUp({ value }: { value: number }) {
  return <>{useCountUp(value)}</>;
}

const FLAKE_COUNT = 14;
// Fast storlek per flinga, så att snöfallet ser likadant ut vid varje rendering.
const FLAKE_SIZES = Array.from({ length: FLAKE_COUNT }, (_, i) => 2 + ((i * 7) % 4));

/**
 * Stilla snöfall (till exempel bakom kalenderns rubrik). Ett fåtal flingor som
 * bara flyttas med transforms. Snöfallet pausas när sidan är dold eller när
 * föräldern inte syns på skärmen, och visas inte alls vid "minska rörelse".
 */
export function Snowfall() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const flakes = gsap.utils.toArray<HTMLElement>('.snowfall__flake', el);
        const h = el.offsetHeight || 240;
        const w = el.offsetWidth || 360;
        const rnd = gsap.utils.random;
        const tl = gsap.timeline({ paused: true });
        flakes.forEach((flake) => {
          gsap.set(flake, { x: rnd(0, w), autoAlpha: rnd(0.45, 0.95) });
          tl.fromTo(flake, { y: -12 }, { y: h + 12, duration: rnd(7, 13), ease: 'none', repeat: -1 }, 0);
          tl.to(
            flake,
            { x: `+=${rnd(-22, 22)}`, duration: rnd(1.6, 3.2), ease: 'sine.inOut', yoyo: true, repeat: -1 },
            0,
          );
        });
        // Spola fram så att flingorna redan är utspridda när rubriken visas.
        tl.time(40);

        let onScreen = true;
        const sync = () => {
          if (onScreen && !document.hidden) tl.play();
          else tl.pause();
        };
        const io =
          typeof IntersectionObserver !== 'undefined'
            ? new IntersectionObserver((entries) => {
                onScreen = entries.some((e) => e.isIntersecting);
                sync();
              })
            : null;
        io?.observe(el);
        document.addEventListener('visibilitychange', sync);
        sync();
        return () => {
          io?.disconnect();
          document.removeEventListener('visibilitychange', sync);
        };
      }, root);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="snowfall" ref={root} aria-hidden>
      {FLAKE_SIZES.map((size, i) => (
        <span key={i} className="snowfall__flake" style={{ width: size, height: size }} />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ['var(--tree-red)', 'var(--tree-gold)', 'var(--tree-green)', '#ffffff', 'var(--level-medium)'];

// Konfettibitarna återanvänds: samma 30 element vid varje firande, bara transforms.
const PIECES = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.21;
  const dist = 120 + ((i * 53) % 100);
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.8 - 70,
    fall: 160 + ((i * 37) % 120),
    rot: ((i * 47) % 360) + 360,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    shape: i % 4 === 0 ? 'round' : i % 5 === 0 ? 'long' : '',
  };
});

export interface CelebrationInfo {
  /** Unik nyckel per firande, så att animationen startar om. */
  id: number;
  points: number;
  star: boolean;
  title: string;
}

/** Konfetti, tomte och poäng som flyger upp när en lucka klaras. Försvinner av sig själv. */
export function Celebration({ info, onDone }: { info: CelebrationInfo; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const mascot = useMascot('cheer');
  const star = graphic('star-on');

  useGSAP(
    () => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        doneRef.current();
      };
      // Skyddsnät: firandet försvinner även om animationen av någon anledning inte blir klar.
      const safety = window.setTimeout(finish, 4200);

      if (prefersReducedMotion()) {
        const t = window.setTimeout(finish, 1800);
        return () => {
          window.clearTimeout(t);
          window.clearTimeout(safety);
        };
      }

      const q = gsap.utils.selector(root);
      const num = q('.celebrate__num')[0] as HTMLElement | undefined;
      const proxy = { v: 0 };
      if (num) num.textContent = '0';

      const tl = gsap.timeline({ defaults: { ease: EASE.out }, onComplete: finish });
      tl.addLabel('in', 0)
        .fromTo('.celebrate__backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 'in')
        .fromTo(
          '.celebrate__card',
          { autoAlpha: 0, scale: 0.4, y: 40 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: EASE.pop },
          'in',
        )
        .fromTo(
          '.celebrate__piece',
          { x: 0, y: 0, scale: 0.3, rotation: 0, autoAlpha: 1 },
          {
            x: (i) => PIECES[i].x,
            y: (i) => PIECES[i].y,
            scale: 1,
            rotation: (i) => PIECES[i].rot / 2,
            duration: 0.6,
            ease: 'power3.out',
            stagger: { each: 0.006, from: 'random' },
          },
          'in+=0.06',
        )
        .to(
          '.celebrate__piece',
          {
            y: (i) => PIECES[i].y + PIECES[i].fall,
            rotation: (i) => PIECES[i].rot,
            autoAlpha: 0,
            duration: 1.05,
            ease: 'power1.in',
            stagger: { each: 0.006, from: 'random' },
          },
          'in+=0.86',
        )
        .fromTo(
          '.celebrate__mascot',
          { autoAlpha: 0, yPercent: 55, scale: 0.5, rotation: -14 },
          { autoAlpha: 1, yPercent: 0, scale: 1, rotation: 0, duration: 0.8, ease: EASE.spring },
          'in+=0.14',
        )
        .to(
          '.celebrate__mascot',
          { rotation: 7, duration: 0.14, ease: 'sine.inOut', yoyo: true, repeat: 3 },
          'in+=0.95',
        )
        .to(
          proxy,
          {
            v: info.points,
            duration: 0.55,
            ease: 'power1.out',
            onUpdate: () => {
              if (num) num.textContent = String(Math.round(proxy.v));
            },
          },
          'in+=0.2',
        )
        .fromTo('.celebrate__points', { scale: 1.45 }, { scale: 1, duration: 0.5, ease: EASE.pop }, 'in+=0.75');
      if (info.star) {
        tl.fromTo(
          '.celebrate__star-img',
          { autoAlpha: 0, scale: 0, rotation: -140 },
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.8, ease: EASE.spring },
          'in+=0.8',
        ).fromTo('.celebrate__star-text', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 'in+=0.95');
      }
      tl.addLabel('out', 'in+=2')
        .to(
          ['.celebrate__card'],
          { autoAlpha: 0, y: -36, scale: 0.92, duration: 0.32, ease: 'power2.in' },
          'out',
        )
        .to('.celebrate__backdrop', { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, 'out');

      return () => window.clearTimeout(safety);
    },
    { scope: root, dependencies: [info.id] },
  );

  return (
    <div className="celebrate" role="status" aria-live="polite" ref={root}>
      <div className="celebrate__backdrop" aria-hidden />
      <div className="celebrate__burst" aria-hidden>
        {PIECES.map((p, i) => (
          <span
            key={i}
            className={`celebrate__piece${p.shape ? ` celebrate__piece--${p.shape}` : ''}`}
            style={{ background: p.color }}
          />
        ))}
      </div>
      <div className="celebrate__card">
        {mascot && (
          <img className="celebrate__mascot" src={mascot} alt="" aria-hidden width={262} height={320} />
        )}
        <span className="cal-sr">
          +{info.points} poäng. {info.title} klarad!
          {info.star ? ' Julstjärna för att du var i tid.' : ''}
        </span>
        <div className="celebrate__points" aria-hidden>
          +<span className="celebrate__num">{info.points}</span>
        </div>
        <div className="celebrate__label" aria-hidden>
          poäng
        </div>
        <div className="celebrate__title" aria-hidden>
          {info.title} klarad!
        </div>
        {info.star && (
          <div className="celebrate__star" aria-hidden>
            {star ? (
              <img className="celebrate__star-img" src={star} alt="" width={40} height={40} />
            ) : (
              <span className="celebrate__star-img">⭐</span>
            )}
            <span className="celebrate__star-text">Julstjärna för att du var i tid</span>
          </div>
        )}
      </div>
    </div>
  );
}
