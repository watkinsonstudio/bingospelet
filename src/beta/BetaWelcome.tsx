import { useRef } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { getTeamMembers } from '../domain/selectors';
import { BETA_COACH_ID, BETA_PLAYER_ID } from './betaRoster';
import { LoginMascot, useLoginEntrance, xmasLoginStyle } from '../screens/LoginScreen';
import { EASE, gsap, prefersReducedMotion } from '../motion/gsap';

/** Startsida i betaversionen: välj att testa som spelare eller tränare. */
export function BetaWelcome() {
  const { db, login } = useBingo();
  // Testlagets spelare och tränare. Id:n byggs av lag och namn (p-beta-alva),
  // så de fasta id:na i betaRoster.ts används bara om de finns.
  const team = db.teams.find((t) => t.clubId === CLUB_ID);
  const members = team ? getTeamMembers(db, team.id) : [];
  const pick = (id: string, role: 'player' | 'coach') =>
    (members.find((p) => p.id === id) ?? members.find((p) => p.role === role))?.id ?? id;
  const playerId = pick(BETA_PLAYER_ID, 'player');
  const coachId = pick(BETA_COACH_ID, 'coach');
  const root = useRef<HTMLDivElement>(null);
  const choosing = useRef(false);

  const { contextSafe } = useLoginEntrance(root);

  // Knappen trycks in och studsar tillbaka innan kalendern öppnas.
  const choose = contextSafe((id: string, button: HTMLElement) => {
    if (choosing.current) return;
    choosing.current = true;
    const enter = () => {
      choosing.current = false;
      login(id);
    };
    if (prefersReducedMotion()) {
      enter();
      return;
    }
    gsap
      .timeline({ onComplete: enter })
      .to(button, { scale: 0.95, duration: 0.09, ease: 'power2.out' })
      .to(button, { scale: 1, duration: 0.3, ease: EASE.pop });
  });

  return (
    <div className="login login--xmas" ref={root} style={xmasLoginStyle()}>
      <div className="login__backdrop" aria-hidden />
      <div className="login__brand">
        <LoginMascot />
        <div className="login__title">Julkalendern</div>
        <div className="login__tag">En fotbollsutmaning om dagen, 1–24 december</div>
        <span className="beta-pill">Testversion</span>
      </div>

      <div className="login__card">
        <div className="stack login__step">
          <p className="section-sub">
            Tack för att du testar! Bakom varje lucka finns en utmaning i tre nivåer som spelarna gör hemma. Laget
            tänder en julgran tillsammans. Prova båda rollerna och tyck sedan till under fliken <strong>Tyck till</strong>.
          </p>
          <button className="btn btn--primary btn--block" onClick={(e) => choose(playerId, e.currentTarget)}>
            Testa som spelare
          </button>
          <button className="btn btn--ghost btn--block" onClick={(e) => choose(coachId, e.currentTarget)}>
            Testa som tränare
          </button>
          <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
            Laget och spelarna är påhittade. Det du gör sparas bara på din egen enhet.
          </p>
        </div>
      </div>
    </div>
  );
}
