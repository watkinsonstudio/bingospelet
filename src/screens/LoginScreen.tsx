import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { getAdventCalendar, getClub, getPlayer, getTeam, getTeamByCode, getTeamMembers } from '../domain/selectors';
import { MIN_DOORS_TO_STAY_TEXT } from '../domain/rosterCleanup';
import { FIRST_NAME_MAX_LENGTH, formatSelfAddedName, nameTaken, sortForLogin } from '../domain/players';
import { birthYearsForTeam } from '../data/teamAges';
import type { Player, Team } from '../data/types';
import { Avatar } from '../components/Avatar';
import { IconBall, IconLock } from '../components/icons';
import { PinStep } from './PinStep';
import { getNow, isChristmasSeason } from '../lib/today';
import { graphic } from '../data/adventImages';
import { clubLogoWhite } from '../data/brand';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';

/** Julens bakgrund till inloggningen: det svaga mönstret som CSS-variabel. */
export function xmasLoginStyle(): CSSProperties | undefined {
  const pattern = graphic('pattern');
  return pattern ? ({ '--login-pattern': `url(${pattern})` } as CSSProperties) : undefined;
}

/** Tomtenissen som sparkar boll, i stället för föreningens bollmärke i december. */
export function LoginMascot() {
  const src = graphic('mascot-kick');
  if (!src) {
    return (
      <div className="login__crest" aria-hidden>
        <IconBall width={40} height={40} />
      </div>
    );
  }
  return (
    <div className="login__mascot-wrap" aria-hidden>
      <img className="login__mascot" src={src} width={407} height={384} alt="" decoding="async" />
    </div>
  );
}

/**
 * Mål för en entré: helt synlig och utan rester av inline-stil efteråt, så att
 * stilmallen (t.ex. en avstängd knapps utseende) tar över. fromTo i stället för
 * from, eftersom knappar har CSS-övergångar som annars kan läsas av mitt i en
 * övergång (StrictMode).
 */
export const shown = (vars: gsap.TweenVars = {}): gsap.TweenVars => ({
  autoAlpha: 1,
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  clearProps: 'opacity,visibility,transform',
  ...vars,
});

/**
 * Inloggningens entré: märket landar, rubriken och kortet glider upp och sist
 * kommer fälten. I julsäsongen gungar tomten sedan stilla.
 */
export function useLoginEntrance(root: RefObject<HTMLElement>) {
  return useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: EASE.out, duration: 0.45 } });
      tl.fromTo('.login__backdrop', { autoAlpha: 0 }, shown({ duration: 1.2, ease: 'none' }), 0)
        .fromTo(
          '.login__mascot-wrap, .login__crest',
          { autoAlpha: 0, y: -28, scale: 0.7, rotation: -10 },
          shown({ duration: 0.7, ease: EASE.pop }),
          0.05,
        )
        .fromTo('.login__title', { autoAlpha: 0, y: 14 }, shown(), '-=0.4')
        .fromTo('.login__club, .login__tag, .login__brand .beta-pill', { autoAlpha: 0, y: 10 }, shown({ stagger: 0.08 }), '-=0.3')
        .fromTo('.login__card', { autoAlpha: 0, y: 36 }, shown({ duration: 0.55 }), '-=0.3')
        .fromTo('.login__step > *', { autoAlpha: 0, y: 12 }, shown({ stagger: 0.07, duration: 0.4 }), '-=0.3');

      // Tomten "sparkar" när han landat och gungar sedan lugnt.
      const mascot = root.current?.querySelector('.login__mascot');
      if (mascot) {
        tl.to(mascot, { rotation: 6, duration: 0.16, ease: EASE.inOut, transformOrigin: '50% 90%' }, 0.75)
          .to(mascot, { rotation: 0, duration: 0.5, ease: EASE.spring })
          .to(mascot, { y: -5, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true });
      }
    },
    { scope: root },
  );
}

export function LoginScreen() {
  const { db, pinOwners, refreshPins, finishPinLogin, removedNotice, clearRemovedNotice } = useBingo();
  const club = getClub(db, CLUB_ID);
  const root = useRef<HTMLDivElement>(null);

  const [code, setCode] = useState('');
  // Togs den inloggade bort ur laglistan visas laget direkt (koden visas inte).
  const [submittedCode, setSubmittedCode] = useState<string | null>(
    () => (removedNotice ? getTeam(db, removedNotice.teamId)?.joinCode ?? null : null),
  );
  const [error, setError] = useState<string | null>(null);
  const [errorTick, setErrorTick] = useState(0);
  const [adding, setAdding] = useState(false);
  const [chosenId, setChosenId] = useState<string | null>(null);
  /** Kodsteget: vem som loggar in och om hen ska välja en ny kod eller skriva sin. */
  const [pinFor, setPinFor] = useState<{ playerId: string; mode: 'choose' | 'enter' } | null>(null);
  const stepChanged = useRef(false);
  const choosing = useRef(false);

  const team = useMemo(
    () => (submittedCode ? getTeamByCode(db, submittedCode) : null),
    [db, submittedCode],
  );
  const members = useMemo(() => (team ? sortForLogin(getTeamMembers(db, team.id)) : []), [db, team]);

  const christmas = isChristmasSeason(getNow());
  const pinPlayer = pinFor ? getPlayer(db, pinFor.playerId) : null;
  const stepKey = pinPlayer ? `pin-${pinPlayer.id}` : team ? team.id : 'code';

  // Färsk bild av vilka namn som har kod när lagets lista visas (låsmärkena).
  const teamId = team?.id ?? null;
  useEffect(() => {
    if (teamId) void refreshPins();
  }, [teamId, refreshPins]);

  useLoginEntrance(root);

  // Nytt steg i kortet (kod → namn eller tillbaka): innehållet glider in och
  // namnen poppar upp ett i taget. Första visningen sköts av entrén.
  useGSAP(
    () => {
      if (!stepChanged.current || prefersReducedMotion()) return;
      const chipCount = root.current?.querySelectorAll('.name-chip').length ?? 0;
      const tl = gsap.timeline({ defaults: { ease: EASE.out, duration: 0.35 } });
      tl.fromTo('.login__step > *:not(.name-grid)', { autoAlpha: 0, y: 10 }, shown({ stagger: 0.06 }));
      if (chipCount > 0) {
        tl.fromTo(
          '.name-chip',
          { autoAlpha: 0, y: 14, scale: 0.9 },
          // Stora lag ska inte få vänta: hela listan är framme inom ungefär en sekund.
          shown({ stagger: { amount: Math.min(0.6, chipCount * 0.035) }, ease: EASE.pop }),
          0.08,
        );
      }
      // Kodsteget: rutorna landar en i taget.
      if (root.current?.querySelector('.pin-box')) {
        tl.fromTo('.pin-box', { autoAlpha: 0, y: 10, scale: 0.8 }, shown({ stagger: 0.06, ease: EASE.pop }), 0.12);
      }
    },
    { dependencies: [stepKey], scope: root },
  );

  // Fel kod: fältet skakar och felet dyker upp.
  useGSAP(
    () => {
      if (errorTick === 0 || prefersReducedMotion()) return;
      gsap
        .timeline()
        .to('#code', { keyframes: { x: [0, -10, 9, -7, 5, -2, 0], easeEach: 'power1.inOut' }, duration: 0.45 })
        .fromTo('.login__error', { autoAlpha: 0, y: -6 }, shown({ duration: 0.3 }), 0.05);
    },
    { dependencies: [errorTick], scope: root },
  );

  /** Till kodsteget: ny kod om namnet inte har någon (enligt senaste listan), annars skriv koden. */
  const openPin = (playerId: string, mode?: 'choose' | 'enter') => {
    stepChanged.current = true;
    setPinFor({ playerId, mode: mode ?? (pinOwners?.has(playerId) ? 'enter' : 'choose') });
  };

  const backToNames = () => {
    stepChanged.current = true;
    setPinFor(null);
    setChosenId(null);
  };

  // Ett tryck på ett namn ger en tydlig bekräftelse innan kodsteget visas.
  const { contextSafe } = useGSAP({ scope: root });
  const choose = contextSafe((id: string, chip: HTMLElement) => {
    if (choosing.current) return;
    choosing.current = true;
    setChosenId(id);
    const enter = () => {
      choosing.current = false;
      openPin(id);
    };
    if (prefersReducedMotion()) {
      enter();
      return;
    }
    const others = root.current ? [...root.current.querySelectorAll('.name-chip')].filter((c) => c !== chip) : [];
    gsap
      .timeline({ onComplete: enter })
      .to(chip, { scale: 0.93, duration: 0.09, ease: 'power2.out' })
      .to(chip, { scale: 1.04, duration: 0.22, ease: EASE.pop })
      .to(others, { autoAlpha: 0.35, duration: 0.25 }, '<')
      .to(chip, { scale: 1, duration: 0.12 });
  });

  function handleSubmitCode(e: React.FormEvent) {
    e.preventDefault();
    const found = getTeamByCode(db, code);
    if (!found) {
      setError('Ingen lag-kod matchar. Kontrollera med din tränare.');
      setErrorTick((n) => n + 1);
      setSubmittedCode(null);
      return;
    }
    setError(null);
    stepChanged.current = true;
    setSubmittedCode(code);
  }

  return (
    <div className={`login${christmas ? ' login--xmas' : ''}`} ref={root} style={christmas ? xmasLoginStyle() : undefined}>
      {christmas && <div className="login__backdrop" aria-hidden />}
      <div className="login__brand">
        {/* I julen tomten; resten av året räcker klubbens logga på raden under. */}
        {christmas && <LoginMascot />}
        <div className="login__club">
          <img className="login__logo" src={clubLogoWhite} width={34} height={34} alt="" aria-hidden />
          {club?.name ?? 'Föreningen'}
        </div>
        <div className="login__title">{christmas ? `Julkalendern ${getAdventCalendar(db, CLUB_ID)?.year ?? getNow().getFullYear()}` : 'Sommarbingo'}</div>
        <div className="login__tag">{christmas ? 'En lucka om dagen fram till jul.' : 'Håll igång i sommar.'}</div>
      </div>

      <div className="login__card">
        {pinPlayer ? (
          <PinStep
            key={`pin-${pinPlayer.id}`}
            player={pinPlayer}
            initialMode={pinFor?.mode ?? 'choose'}
            onBack={backToNames}
            backLabel="Byt namn"
            onSuccess={() => finishPinLogin(pinPlayer.id)}
          />
        ) : !team ? (
          <form className="stack login__step" key="code" onSubmit={handleSubmitCode} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="code">
                Lag-kod
              </label>
              <input
                id="code"
                className="input input--code"
                placeholder="DIN LAG-KOD"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'code-error' : undefined}
              />
            </div>
            {error && (
              <div className="login__error" id="code-error" role="alert" style={{ color: 'var(--color-danger)' }}>
                {error}
              </div>
            )}
            <button className="btn btn--primary btn--block" type="submit" disabled={!code.trim()}>
              Fortsätt
            </button>
          </form>
        ) : (
          <div className="stack login__step" key={team.id}>
            <div className="row row--between">
              <div>
                <div className="field__label">Välj ditt namn</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{team.name}</div>
              </div>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  stepChanged.current = true;
                  setSubmittedCode(null);
                  setCode('');
                  setAdding(false);
                  clearRemovedNotice();
                }}
              >
                Byt kod
              </button>
            </div>
            {removedNotice?.teamId === team.id && !adding && (
              <div className="login__notice" role="status">
                <strong>{removedNotice.name}</strong>, du är inte med i laglistan längre, eftersom du hade gjort färre än{' '}
                {MIN_DOORS_TO_STAY_TEXT} luckor. Vill du vara med igen? Tryck på <strong>Hittar du inte ditt namn?</strong>{' '}
                och lägg till dig. Det du redan klarat finns kvar.
              </div>
            )}
            <div className="name-grid">
              {members.map((p) => (
                <button
                  key={p.id}
                  className={`name-chip${p.role === 'coach' ? ' name-chip--coach' : ''}${chosenId === p.id ? ' name-chip--chosen' : ''}`}
                  onClick={(e) => choose(p.id, e.currentTarget)}
                >
                  <span className="name-chip__avatar" aria-hidden>
                    <Avatar player={p} size="sm" />
                  </span>
                  <span className="name-chip__text">
                    <span className="name-chip__name">{p.firstName}</span>
                    {p.role === 'coach' && <span className="name-chip__role">Coach</span>}
                  </span>
                  {pinOwners?.has(p.id) && (
                    <span className="name-chip__lock" title="Har en egen kod">
                      <IconLock width={13} height={13} />
                      <span className="sr-only">, har kod</span>
                    </span>
                  )}
                </button>
              ))}
            </div>
            {adding ? (
              <AddSelfForm
                team={team}
                members={members}
                onCancel={() => setAdding(false)}
                onAdded={(id) => {
                  setAdding(false);
                  // Ny spelare väljer en kod; den som kommer tillbaka skriver sin gamla, om hen hade en.
                  openPin(id);
                }}
              />
            ) : (
              <>
                <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => setAdding(true)}>
                  Hittar du inte ditt namn?
                </button>
                <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
                  Varje namn skyddas med en egen kod på fyra siffror. Bara ditt förnamn sparas, och koden så att ingen
                  kan läsa den.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * "Jag finns inte i listan": spelaren lägger till sig själv med förnamn, första
 * bokstaven i efternamnet och (i lag med födelseår) vilket år hen är född.
 */
function AddSelfForm({
  team,
  members,
  onCancel,
  onAdded,
}: {
  team: Team;
  members: Player[];
  onCancel: () => void;
  /** Spelaren är tillagd; hen väljer sin kod innan appen öppnas. */
  onAdded: (playerId: string) => void;
}) {
  const { addSelf } = useBingo();
  const years = birthYearsForTeam(team.id);
  const [firstName, setFirstName] = useState('');
  const [initial, setInitial] = useState('');
  const [year, setYear] = useState<number | null>(years.length === 1 ? years[0] : null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo('.add-self > *', { autoAlpha: 0, y: 10 }, shown({ stagger: 0.05, duration: 0.3, ease: EASE.out }));
    },
    { scope: formRef },
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = formatSelfAddedName(firstName, initial);
    if (!name) {
      setError('Skriv ditt förnamn och första bokstaven i ditt efternamn.');
      return;
    }
    if (years.length > 0 && year === null) {
      setError('Välj vilket år du är född.');
      return;
    }
    if (nameTaken(members, name)) {
      setError('Det namnet finns redan i listan. Välj det där.');
      return;
    }
    setError(null);
    setSaving(true);
    const added = await addSelf(team.id, name, years.length > 0 ? year : null);
    if (!added) {
      setSaving(false);
      setError('Det namnet finns redan i listan. Välj det där.');
      return;
    }
    onAdded(added);
  }

  return (
    <form className="stack add-self" ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="field__label">Lägg till dig i {team.name}</div>
      <div className="field">
        <label className="field__label" htmlFor="self-first">
          Förnamn
        </label>
        <input
          id="self-first"
          className="input"
          value={firstName}
          onChange={(e) => { setFirstName(e.target.value); setError(null); }}
          maxLength={FIRST_NAME_MAX_LENGTH}
          autoCapitalize="words"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="self-initial">
          Första bokstaven i efternamnet
        </label>
        <input
          id="self-initial"
          className="input input--initial"
          value={initial}
          onChange={(e) => { setInitial(e.target.value); setError(null); }}
          maxLength={1}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </div>
      {years.length > 0 && (
        <div className="field" role="group" aria-labelledby="self-year">
          <div className="field__label" id="self-year">
            Vilket år är du född?
          </div>
          <div className="year-options">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className={`btn ${year === y ? 'btn--primary' : 'btn--ghost'}`}
                aria-pressed={year === y}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && (
        <div className="login__error" role="alert" style={{ color: 'var(--color-danger)' }}>
          {error}
        </div>
      )}
      <button className="btn btn--primary btn--block" type="submit" disabled={saving}>
        Lägg till mig
      </button>
      <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
        Bara förnamn och en bokstav sparas. Säg till din tränare så att du kommer med i listan.
      </p>
      <button type="button" className="link-btn" style={{ alignSelf: 'center' }} onClick={onCancel}>
        Tillbaka till listan
      </button>
    </form>
  );
}
