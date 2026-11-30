import { useEffect, useRef, useState } from 'react';
import { useBingo } from '../state/BingoProvider';
import type { Player } from '../data/types';
import { PIN_LENGTH, PIN_LOCK_MS, cleanPinInput, isTooEasyPin } from '../data/pin';
import { Avatar } from '../components/Avatar';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';
import { LoginMascot, shown, useLoginEntrance, xmasLoginStyle } from './LoginScreen';
import { isChristmasSeason } from '../lib/today';

/**
 * Kodsteget i inloggningen: välj en ny kod (två gånger) eller skriv din kod.
 *
 * Koden ligger bara i inmatningsfältet tills den fjärde siffran skrivits; då
 * töms fältet direkt. Vid "skriv igen" hålls den första koden i en ref tills
 * den andra skrivits. Inget av det loggas eller sparas.
 *
 * Testskript: fältet är `#pin-input`, steget `.pin-step` med `data-pin-stage`
 * ("choose" | "confirm" | "enter"), tillbaka `.pin-step__back`, försök igen
 * `.pin-step__retry`, felet `.pin-step__message`.
 */

type Stage = 'choose' | 'confirm' | 'enter';
type Message = { text: string; kind: 'error' | 'info' };

const NETWORK_ERROR = 'Ingen kontakt med servern. Kontrollera att du har internet och försök igen.';

function lockText(minutes: number | null): string {
  const wait =
    minutes === null ? 'Vänta en stund (högst 5 minuter)' : minutes <= 1 ? 'Vänta en minut' : `Vänta ${minutes} minuter`;
  return `Fel kod för många gånger, så namnet är låst en stund. ${wait} och försök sedan igen.`;
}

export function PinStep({
  player,
  initialMode,
  onBack,
  backLabel = 'Tillbaka',
  onSuccess,
}: {
  player: Player;
  initialMode: 'choose' | 'enter';
  /** Tillbaka till namnlistan. Saknas i "Skydda ditt namn" (där loggar man ut i stället). */
  onBack?: () => void;
  backLabel?: string;
  /** Efter rätt/ny kod och den lilla bekräftelsen. */
  onSuccess: () => void;
}) {
  const { checkPin, choosePin } = useBingo();
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<Stage>(initialMode);
  const [digits, setDigits] = useState('');
  /** Visar fyra fyllda rutor medan koden kontrolleras (koden själv är redan tömd). */
  const [hold, setHold] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [errorTick, setErrorTick] = useState(0);
  const [canRetry, setCanRetry] = useState(false);

  const firstPin = useRef<string | null>(null);
  const retry = useRef<(() => void) | null>(null);
  const lastResult = useRef<string | null>(null);
  const lockedUntil = useRef<number | null>(null);
  const prevCount = useRef(0);

  // Glöm allt som rör koden när steget stängs.
  useEffect(
    () => () => {
      firstPin.current = null;
      retry.current = null;
    },
    [],
  );

  const focusInput = () => inputRef.current?.focus({ preventScroll: true });
  useEffect(() => {
    focusInput();
  }, [stage]);
  // Under entrén är steget dolt (autoAlpha) och kan då inte få fokus. Försök
  // igen när det syns, om inget annat har fått fokus under tiden.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body) focusInput();
    }, 1700);
    return () => window.clearTimeout(timer);
  }, []);

  const count = hold ? PIN_LENGTH : digits.length;

  // En siffra till: pricken poppar fram i sin ruta.
  useGSAP(
    () => {
      const before = prevCount.current;
      prevCount.current = count;
      if (count <= before || hold || prefersReducedMotion()) return;
      const dot = root.current?.querySelectorAll('.pin-box__dot')[count - 1];
      if (dot) gsap.fromTo(dot, { scale: 0.2, autoAlpha: 0 }, shown({ duration: 0.28, ease: EASE.pop }));
    },
    { dependencies: [count, hold], scope: root },
  );

  // Fel: rutorna skakar och meddelandet glider in.
  useGSAP(
    () => {
      if (errorTick === 0 || prefersReducedMotion()) return;
      gsap
        .timeline()
        .to('.pin-input__boxes', {
          keyframes: { x: [0, -12, 10, -8, 6, -3, 0], easeEach: 'power1.inOut' },
          duration: 0.45,
          clearProps: 'transform',
        })
        .fromTo('.pin-step__message', { autoAlpha: 0, y: -6 }, shown({ duration: 0.3 }), 0.05);
    },
    { dependencies: [errorTick], scope: root },
  );

  // Nytt läge (välj → skriv igen → skriv din kod): texten byts mjukt.
  const firstStage = useRef(true);
  useGSAP(
    () => {
      if (firstStage.current) {
        firstStage.current = false;
        return;
      }
      if (prefersReducedMotion()) return;
      gsap.fromTo('.pin-step__head-text, .pin-step__label', { autoAlpha: 0, y: 8 }, shown({ duration: 0.3, stagger: 0.05, ease: EASE.out }));
    },
    { dependencies: [stage], scope: root },
  );

  const { contextSafe } = useGSAP({ scope: root });

  // Rätt kod: rutorna blir gröna och studsar, sedan öppnas appen.
  const celebrate = contextSafe(() => {
    setOk(true);
    if (prefersReducedMotion()) {
      onSuccess();
      return;
    }
    gsap
      .timeline({ onComplete: onSuccess })
      .fromTo('.pin-box', { scale: 1 }, { scale: 1.14, duration: 0.14, stagger: 0.05, ease: 'power2.out' })
      .to('.pin-box', { scale: 1, duration: 0.3, stagger: 0.05, ease: EASE.pop }, 0.14);
  });

  function fail(text: string, nextStage: Stage = stage) {
    setHold(false);
    setDigits('');
    setStage(nextStage);
    setMessage({ text, kind: 'error' });
    setErrorTick((n) => n + 1);
    focusInput();
  }

  function info(text: string, nextStage: Stage) {
    setHold(false);
    setDigits('');
    setStage(nextStage);
    setMessage({ text, kind: 'info' });
    focusInput();
  }

  /** Kör ett anrop mot datalagret. Vid nätverksfel loggas ingen in och "Försök igen" visas. */
  async function call(action: () => Promise<void>) {
    setBusy(true);
    setHold(true);
    setCanRetry(false);
    retry.current = null;
    try {
      await action();
    } catch {
      retry.current = () => void call(action);
      setCanRetry(true);
      setHold(false);
      setMessage({ text: NETWORK_ERROR, kind: 'error' });
      setErrorTick((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const submitEnter = (pin: string) =>
    call(async () => {
      const result = await checkPin(player.id, pin);
      const previous = lastResult.current;
      lastResult.current = result;
      if (result === 'ok') {
        retry.current = null;
        celebrate();
      } else if (result === 'wrong') {
        fail('Fel kod. Försök igen.');
      } else if (result === 'locked') {
        // Låstes namnet nyss (efter vårt eget femte fel) vet vi exakt hur länge.
        if (previous === 'wrong' || lockedUntil.current === null) {
          lockedUntil.current = previous === 'wrong' ? Date.now() + PIN_LOCK_MS : null;
        }
        const minutes =
          lockedUntil.current === null ? null : Math.max(1, Math.ceil((lockedUntil.current - Date.now()) / 60_000));
        fail(lockText(minutes));
      } else {
        firstPin.current = null;
        info('Du har ingen kod än. Välj en ny kod med fyra siffror.', 'choose');
      }
    });

  const submitChoose = (pin: string) =>
    call(async () => {
      const set = await choosePin(player.id, pin);
      firstPin.current = null;
      if (set) {
        retry.current = null;
        celebrate();
      } else {
        fail('Någon har precis valt en kod för det här namnet. Skriv koden. Är det inte du? Säg till din tränare.', 'enter');
      }
    });

  function complete(pin: string) {
    // Koden lämnar fältet direkt; rutorna visar fyra prickar medan vi väntar.
    setDigits('');
    setMessage(null);
    if (stage === 'enter') {
      void submitEnter(pin);
      return;
    }
    if (stage === 'choose') {
      if (isTooEasyPin(pin)) {
        fail('Den koden är för lätt att gissa. Välj en annan.');
        return;
      }
      firstPin.current = pin;
      setStage('confirm');
      return;
    }
    // confirm
    if (pin !== firstPin.current) {
      firstPin.current = null;
      fail('Koderna var inte likadana. Välj en kod igen.', 'choose');
      return;
    }
    void submitChoose(pin);
  }

  function handleChange(raw: string) {
    if (busy || ok) return;
    const next = cleanPinInput(raw);
    if (next.length > 0 && message?.kind === 'error' && !canRetry) setMessage(null);
    if (next.length === PIN_LENGTH) complete(next);
    else setDigits(next);
  }

  function back() {
    firstPin.current = null;
    retry.current = null;
    onBack?.();
  }

  const title = stage === 'enter' ? 'Skriv din kod' : 'Välj en hemlig kod';
  const label =
    stage === 'confirm'
      ? 'Skriv samma kod en gång till'
      : stage === 'choose'
        ? `Fyra siffror som bara du vet`
        : `Din kod, fyra siffror`;

  return (
    <div className="stack login__step pin-step" ref={root} data-pin-stage={stage}>
      <div className="row row--between pin-step__head">
        <div className="row pin-step__who">
          <span aria-hidden>
            <Avatar player={player} size="sm" />
          </span>
          <div className="pin-step__head-text">
            <div className="field__label">{title}</div>
            <div className="pin-step__name">{player.firstName}</div>
          </div>
        </div>
        {onBack && (
          <button type="button" className="btn btn--ghost btn--sm pin-step__back" onClick={back}>
            {backLabel}
          </button>
        )}
      </div>

      {stage !== 'enter' && (
        <p className="pin-step__why">
          Så att ingen annan kan logga in som du. Glömmer du koden kan din tränare hjälpa dig.
        </p>
      )}

      <form
        className="stack pin-step__form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (digits.length === PIN_LENGTH) complete(digits);
        }}
      >
        <label className="field__label pin-step__label" htmlFor="pin-input">
          {label}
        </label>
        <div className={`pin-input${ok ? ' pin-input--ok' : ''}${busy ? ' pin-input--busy' : ''}`}>
          <input
            id="pin-input"
            ref={inputRef}
            className="pin-input__field"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
            value={digits}
            readOnly={busy || ok}
            onChange={(e) => handleChange(e.target.value)}
            aria-invalid={message?.kind === 'error' ? true : undefined}
            aria-describedby={message ? 'pin-message pin-hint' : 'pin-hint'}
            aria-busy={busy || undefined}
            data-1p-ignore
            data-lpignore="true"
          />
          <div className="pin-input__boxes" aria-hidden onClick={focusInput}>
            {Array.from({ length: PIN_LENGTH }, (_, i) => (
              <span
                key={i}
                className={`pin-box${i < count ? ' pin-box--filled' : ''}${i === count && !busy && !ok ? ' pin-box--active' : ''}`}
              >
                <span className="pin-box__dot" />
              </span>
            ))}
          </div>
        </div>
        <span id="pin-hint" className="sr-only">
          Siffrorna visas som prickar. Koden skickas när du skrivit fyra siffror.
        </span>
      </form>

      {message && (
        <div
          className={`pin-step__message${message.kind === 'error' ? ' login__error' : ' pin-step__message--info'}`}
          id="pin-message"
          role="alert"
          style={message.kind === 'error' ? { color: 'var(--color-danger)' } : undefined}
        >
          {message.text}
        </div>
      )}
      {canRetry && (
        <button
          type="button"
          className="btn btn--primary btn--block pin-step__retry"
          disabled={busy}
          onClick={() => retry.current?.()}
        >
          Försök igen
        </button>
      )}

      {stage === 'enter' && <p className="pin-step__forgot">Glömt koden? Be din tränare nollställa den.</p>}
    </div>
  );
}

/**
 * Visas i stället för appen när den som är inloggad på enheten inte har valt
 * någon kod än (t.ex. inloggad innan koderna fanns, eller koden nollställd).
 * Går inte att stänga, men det går att logga ut.
 */
export function ProtectNameScreen({ player }: { player: Player }) {
  const { logout, finishPinLogin } = useBingo();
  const root = useRef<HTMLDivElement>(null);
  const christmas = isChristmasSeason();

  useLoginEntrance(root);

  return (
    <div
      className={`login protect-name${christmas ? ' login--xmas' : ''}`}
      ref={root}
      style={christmas ? xmasLoginStyle() : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="protect-title"
    >
      {christmas && <div className="login__backdrop" aria-hidden />}
      <div className="login__brand">
        <LoginMascot />
        <div className="login__title" id="protect-title">
          Skydda ditt namn med en kod
        </div>
        <div className="login__tag">Nu får alla en egen hemlig kod. Det tar bara en sekund.</div>
      </div>
      <div className="login__card">
        {/* Hinner någon annan välja en kod för namnet går steget över till "Skriv din kod". */}
        <PinStep player={player} initialMode="choose" onSuccess={() => finishPinLogin(player.id)} />
        <button type="button" className="link-btn protect-name__logout" style={{ alignSelf: 'center' }} onClick={logout}>
          Det är inte jag – logga ut
        </button>
      </div>
    </div>
  );
}
