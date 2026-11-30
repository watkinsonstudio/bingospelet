import { useRef } from 'react';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../../motion/gsap';
import { graphic } from '../../data/adventImages';
import { CountUp } from '../motion';

interface Props {
  doors: number;
  total: number;
  points: number;
  onTime: number;
}

/** Luckor, poäng och "i tid" överst i kalendern. Ett värde som ökar studsar till. */
export function CalendarStats({ doors, total, points, onTime }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const prev = useRef({ doors, points, onTime });
  const star = graphic('star-bonus');

  useGSAP(
    () => {
      const before = prev.current;
      prev.current = { doors, points, onTime };
      if (prefersReducedMotion()) return;
      const grew = (['doors', 'points', 'onTime'] as const).filter((k) => prev.current[k] > before[k]);
      if (!grew.length) return;
      gsap.fromTo(
        grew.map((k) => `.stat--${k} .stat__value`),
        { scale: 1 },
        {
          keyframes: { scale: [1, 1.28, 1] },
          duration: 0.55,
          ease: EASE.out,
          stagger: 0.08,
          overwrite: true,
        },
      );
    },
    { scope: root, dependencies: [doors, points, onTime] },
  );

  return (
    <div className="stat-row advent-stats" ref={root}>
      <div className="stat stat--doors">
        <div className="stat__value">
          <CountUp value={doors} />
          <span className="stat__of">/{total}</span>
        </div>
        <div className="stat__label">Luckor</div>
      </div>
      <div className="stat stat--points">
        <div className="stat__value">
          <CountUp value={points} />
        </div>
        <div className="stat__label">Poäng</div>
      </div>
      <div className="stat stat--onTime">
        <div className="stat__value">
          {star ? <img className="stat__star" src={star} alt="" aria-hidden width={222} height={222} /> : '⭐ '}
          <CountUp value={onTime} />
        </div>
        <div className="stat__label">I tid</div>
      </div>
    </div>
  );
}
