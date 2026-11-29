import { NavLink } from 'react-router-dom';
import { useBingo } from '../state/BingoProvider';
import { BETA } from '../beta/config';
import { IconCard, IconFinal, IconInfo, IconStar, IconTeam, IconTrophy, IconWhistle } from './icons';

const items = [
  { to: '/', label: 'Min bricka', icon: IconCard, end: true },
  { to: '/advent', label: 'Jul', icon: IconStar, end: false },
  { to: '/lag', label: 'Laget', icon: IconTeam, end: false },
  { to: '/topplista', label: 'Topplista', icon: IconTrophy, end: false },
  { to: '/final', label: 'Final', icon: IconFinal, end: false },
];

const betaItems = [
  { to: '/advent', label: 'Kalendern', icon: IconStar, end: false },
  { to: '/tyck-till', label: 'Tyck till', icon: IconInfo, end: false },
];

export function BottomNav() {
  const { isCoach } = useBingo();
  const base = BETA ? betaItems : items;
  const navItems = isCoach ? [...base, { to: '/coach', label: BETA ? 'Tränare' : 'Coach', icon: IconWhistle, end: false }] : base;

  return (
    <nav className="bottomnav" aria-label="Huvudnavigering">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottomnav__item">
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
