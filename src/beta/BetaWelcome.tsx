import { useRef } from 'react';
import { useBingo } from '../state/BingoProvider';
import { BETA_COACH_ID, BETA_PLAYER_ID } from './betaRoster';
import { BETA_ALL_OPEN } from './config';
import { LoginMascot, useLoginEntrance, xmasLoginStyle } from '../screens/LoginScreen';
import { EASE, gsap, prefersReducedMotion } from '../motion/gsap';

/** Startsida i betaversionen: välj att testa som spelare eller tränare. */
export function BetaWelcome() {
  const { login } = useBingo();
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
        <span className="beta-pill">{BETA_ALL_OPEN ? 'Testversion · allt öppet' : 'Testversion'}</span>
      </div>

      <div className="login__card">
        <div className="stack login__step">
          {BETA_ALL_OPEN ? (
            <p className="section-sub">
              Tack för att du tittar! I den här versionen är <strong>alla 24 luckor öppna</strong>, så att du kan gå
              igenom varje utmaning direkt. Bakom varje lucka finns en utmaning i tre nivåer som spelarna gör hemma, och
              texten följer spelarens ålder (byt ålder ovanför luckorna). Prova båda rollerna och tyck sedan till under
              fliken <strong>Tyck till</strong>.
            </p>
          ) : (
            <p className="section-sub">
              Tack för att du testar! Bakom varje lucka finns en utmaning i tre nivåer som spelarna gör hemma. Laget
              tänder en julgran tillsammans. Prova båda rollerna och tyck sedan till under fliken <strong>Tyck till</strong>.
            </p>
          )}
          <button className="btn btn--primary btn--block" onClick={(e) => choose(BETA_PLAYER_ID, e.currentTarget)}>
            Testa som spelare
          </button>
          <button className="btn btn--ghost btn--block" onClick={(e) => choose(BETA_COACH_ID, e.currentTarget)}>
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
