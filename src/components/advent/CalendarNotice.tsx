import { useRef } from 'react';
import { EASE, gsap, useGSAP } from '../../motion/gsap';
import { graphic } from '../../data/adventImages';
import { useMascot } from '../../state/useMascot';

type Props =
  | { kind: 'before'; daysLeft: number }
  | { kind: 'over'; doors: number; total: number };

/** Vänligt kort ovanför luckorna: nedräkning före 1 december, eller tack när kalendern stängt. */
export function CalendarNotice(props: Props) {
  const root = useRef<HTMLDivElement>(null);
  const before = props.kind === 'before';
  const tomte = useMascot('front');
  const art = before ? graphic('empty-before-december') : tomte;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: EASE.out } });
        tl.from('.cal-notice__art', { autoAlpha: 0, y: 18, scale: 0.85, duration: 0.5, ease: EASE.pop }, 0).from(
          '.cal-notice__text > *',
          { autoAlpha: 0, x: 12, duration: 0.4, stagger: 0.07 },
          0.08,
        );
        if (before) {
          tl.from('.cal-notice__count', { scale: 0.4, duration: 0.6, ease: EASE.spring }, 0.25);
          // Tomten vippar lite på paketen medan han väntar.
          gsap.to('.cal-notice__art', {
            rotation: 3,
            y: -3,
            duration: 1.6,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            delay: 0.7,
            transformOrigin: '50% 100%',
          });
        }
      }, root);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className={`card cal-notice cal-notice--${props.kind}`} ref={root}>
      {art && (
        <span className="cal-notice__stage" aria-hidden>
          <img
            className="cal-notice__art"
            src={art}
            alt=""
            width={before ? 632 : 237}
            height={before ? 720 : 420}
          />
        </span>
      )}
      <div className="cal-notice__text">
        {before ? (
          <>
            <div className="cal-notice__eyebrow">Snart dags!</div>
            <div className="cal-notice__count">
              {props.daysLeft === 1 ? 'I morgon' : `${props.daysLeft} dagar kvar`}
            </div>
            <p className="cal-notice__body">
              {props.daysLeft === 1
                ? 'Första luckan öppnas i morgon, 1 december. Tomten har redan räknat paketen!'
                : 'till första luckan den 1 december. Tomten räknar paketen under tiden.'}
            </p>
          </>
        ) : (
          <>
            <div className="cal-notice__eyebrow">Kalendern är stängd</div>
            <div className="cal-notice__count cal-notice__count--calm">
              {props.doors} av {props.total} luckor klarade
            </div>
            <p className="cal-notice__body">Tack för en fin december! Vi ses på träningen.</p>
          </>
        )}
      </div>
    </div>
  );
}
