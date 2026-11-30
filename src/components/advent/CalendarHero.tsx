import { useRef, type ReactNode } from 'react';
import { EASE, gsap, useGSAP } from '../../motion/gsap';
import { graphic } from '../../data/adventImages';
import { Snowfall } from '../motion';

interface Props {
  eyebrow: string;
  title: string;
  sub: string;
  /** Datumväljaren i betan eller "Låtsasdatum"-etiketten. */
  children?: ReactNode;
}

/** Rubriken i VERSALER där sista ordet (årtalet) bär mässing, som systemets Headline. */
function HeroTitle({ title }: { title: string }) {
  const cut = title.lastIndexOf(' ');
  if (cut < 0) return <div className="advent-hero__title">{title}</div>;
  return (
    <div className="advent-hero__title">
      {title.slice(0, cut)} <span className="glint">{title.slice(cut + 1)}</span>
    </div>
  );
}

/** Kalenderns rubrik: snöig fotbollsplan i kvällsljus med tomten, och lätt snöfall. */
export function CalendarHero({ eyebrow, title, sub, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const art = graphic('hero');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: EASE.out } })
          .from('.advent-hero__art', { scale: 1.1, autoAlpha: 0, duration: 0.9, transformOrigin: '70% 100%' }, 0)
          .from('.advent-hero__content > *', { y: 16, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, 0.1);
      }, root);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="advent-hero" ref={root}>
      {art && <img className="advent-hero__art" src={art} alt="" aria-hidden width={1376} height={466} />}
      <div className="advent-hero__scrim" aria-hidden />
      <Snowfall />
      <div className="advent-hero__content">
        <div className="advent-hero__eyebrow">{eyebrow}</div>
        <HeroTitle title={title} />
        <p className="advent-hero__sub">{sub}</p>
        {children}
      </div>
    </div>
  );
}
