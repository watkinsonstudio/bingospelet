import { useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useBingo } from '../state/BingoProvider';
import { BETA } from '../beta/config';
import { isChristmasSeason, SUMMER_BINGO } from '../lib/today';
import { graphic } from '../data/adventImages';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';
import { IconCard, IconFinal, IconInfo, IconStar, IconTeam, IconTrophy, IconWhistle } from './icons';

type NavItem = { to: string; label: string; icon: typeof IconStar; end: boolean };

const ADVENT: NavItem = { to: '/advent', label: 'Jul', icon: IconStar, end: false };

const items: NavItem[] = [
  { to: '/', label: 'Min bricka', icon: IconCard, end: true },
  ADVENT,
  { to: '/lag', label: 'Laget', icon: IconTeam, end: false },
  { to: '/topplista', label: 'Topplista', icon: IconTrophy, end: false },
  { to: '/final', label: 'Final', icon: IconFinal, end: false },
];

const betaItems: NavItem[] = [
  { ...ADVENT, label: 'Kalendern' },
  { to: '/tyck-till', label: 'Tyck till', icon: IconInfo, end: false },
];

const isActive = (item: NavItem, pathname: string) =>
  item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

export function BottomNav() {
  const { isCoach } = useBingo();
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);

  // I julsäsongen ser spelare bara kalendern. Coacher har sommarbingons
  // flikar kvar, efter kalendern.
  const christmas = isChristmasSeason();
  const bingo = items.filter((i) => i !== ADVENT);
  const base = BETA ? betaItems : christmas ? (isCoach && SUMMER_BINGO ? [ADVENT, ...bingo] : [ADVENT]) : items;
  const navItems: NavItem[] = isCoach
    ? [...base, { to: '/coach', label: BETA ? 'Tränare' : 'Coach', icon: IconWhistle, end: false }]
    : base;
  const activeIndex = navItems.findIndex((item) => isActive(item, pathname));
  const star = christmas ? graphic('star-bonus') : null;

  // Markeringen glider till den valda fliken, och fliken gör ett litet hopp.
  const previous = useRef<number | null>(null);
  useGSAP(
    () => {
      const nav = navRef.current;
      const marker = nav?.querySelector('.bottomnav__indicator');
      if (!nav || !marker) return;
      const visible = activeIndex >= 0;
      const moved = previous.current !== null && previous.current !== activeIndex;
      previous.current = activeIndex;
      if (!visible) {
        gsap.set(marker, { autoAlpha: 0 });
        return;
      }
      if (!moved || prefersReducedMotion()) {
        gsap.set(marker, { xPercent: activeIndex * 100, autoAlpha: 1 });
        return;
      }
      gsap.to(marker, { xPercent: activeIndex * 100, autoAlpha: 1, duration: 0.38, ease: EASE.out, overwrite: true });
      const icon = nav.querySelectorAll('.bottomnav__icon')[activeIndex];
      if (icon) {
        gsap.fromTo(icon, { y: 0, scale: 1 }, { keyframes: { y: [0, -5, 0], scale: [1, 1.12, 1] }, duration: 0.4, ease: 'power1.out' });
      }
    },
    { dependencies: [activeIndex, navItems.length], scope: navRef },
  );

  // En ensam flik behöver ingen meny, men tröjränderna ligger kvar längst ner.
  if (navItems.length < 2) return <div className="kit-band kit-band--foot" aria-hidden />;

  return (
    <nav
      className={`bottomnav${christmas ? ' bottomnav--xmas' : ''}`}
      aria-label="Huvudnavigering"
      ref={navRef}
      style={{ '--nav-count': navItems.length } as React.CSSProperties}
    >
      {/* Tröjans ränder i ett band ovanför fliklisten (bara på Arena). */}
      <span className="kit-band" aria-hidden />
      <span className="bottomnav__indicator" aria-hidden>
        <span />
      </span>
      {navItems.map(({ to, label, icon: Icon, end }) => {
        const featured = christmas && to === ADVENT.to;
        return (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={`bottomnav__item${featured ? ' bottomnav__item--featured' : ''}`}
          >
            <span className="bottomnav__icon" aria-hidden>
              {featured && star ? <img src={star} width={26} height={26} alt="" /> : <Icon />}
            </span>
            {label}
          </NavLink>
        );
      })}
    </nav>
  );
}
