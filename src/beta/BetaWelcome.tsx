import { useBingo } from '../state/BingoProvider';
import { BETA_COACH_ID, BETA_PLAYER_ID } from './betaRoster';

/** Startsida i betaversionen: välj att testa som spelare eller tränare. */
export function BetaWelcome() {
  const { login } = useBingo();

  return (
    <div className="login">
      <div className="login__brand">
        <div className="login__crest" aria-hidden>
          🎄
        </div>
        <div className="login__title">Julkalendern</div>
        <div className="login__tag">En fotbollsutmaning om dagen, 1–24 december</div>
        <span className="beta-pill">Testversion</span>
      </div>

      <div className="login__card">
        <p className="section-sub">
          Tack för att du testar! Bakom varje lucka finns en utmaning i tre nivåer som spelarna gör hemma. Laget tänder
          en julgran tillsammans. Prova båda rollerna och tyck sedan till under fliken <strong>Tyck till</strong>.
        </p>
        <button className="btn btn--primary btn--block" onClick={() => login(BETA_PLAYER_ID)}>
          Testa som spelare
        </button>
        <button className="btn btn--ghost btn--block" onClick={() => login(BETA_COACH_ID)}>
          Testa som tränare
        </button>
        <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
          Laget och spelarna är påhittade. Det du gör sparas bara på din egen enhet.
        </p>
      </div>
    </div>
  );
}
