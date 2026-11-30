import { useRef, useState } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { getAdventCalendar, getAdventDoors } from '../domain/selectors';
import { feedbackText, hasFeedback, useFeedback, type FeedbackDraft } from './feedbackStore';
import { IconCheck } from '../components/icons';

const ROLES = ['Tränare', 'Ledare', 'Förälder', 'Spelare', 'Annat'];
const USE: Array<NonNullable<FeedbackDraft['wouldUse']>> = ['Ja', 'Kanske', 'Nej'];

export function FeedbackScreen() {
  const { db } = useBingo();
  const { draft, update, setDoor, clear } = useFeedback();
  const [copied, setCopied] = useState<'ok' | 'manual' | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const outRef = useRef<HTMLTextAreaElement>(null);

  const calendar = getAdventCalendar(db, CLUB_ID);
  const doors = calendar ? getAdventDoors(db, calendar.id) : [];
  const titles = new Map(doors.map((d) => [d.day, `${d.emoji} ${d.title}`]));
  const text = feedbackText(draft, titles);
  const doorDays = Object.keys(draft.doors)
    .map(Number)
    .sort((a, b) => a - b);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('ok');
    } catch {
      setCopied('manual');
      outRef.current?.focus();
      outRef.current?.select();
    }
  }

  return (
    <div className="stack">
      <div className="card stack">
        <div className="section-title">Tyck till om julkalendern</div>
        <p className="section-sub">
          Det här är en testversion. Svara på det du hinner, allt är frivilligt. Du kan också tycka till om enskilda
          luckor direkt när du öppnar dem. Inget skickas automatiskt: tryck på <strong>Kopiera svaret</strong> längst
          ner och klistra in det i ett sms, WhatsApp eller mejl till den som skickade länken.
        </p>
      </div>

      <div className="card stack">
        <fieldset className="fb-group">
          <legend className="field__label">Jag är</legend>
          <div className="fb-chips">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                className="fb-chip"
                aria-pressed={draft.role === r}
                onClick={() => update({ role: draft.role === r ? '' : r })}
              >
                {r}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label className="field__label" htmlFor="fb-team">
            Lag eller åldersgrupp (frivilligt)
          </label>
          <input
            id="fb-team"
            className="input"
            placeholder="t.ex. P13, F11"
            value={draft.team}
            onChange={(e) => update({ team: e.target.value })}
          />
        </div>

        <fieldset className="fb-group">
          <legend className="field__label">Helhetsintryck</legend>
          <div className="fb-stars" role="radiogroup" aria-label="Betyg 1 till 5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={draft.rating === n}
                aria-label={`${n} av 5`}
                className={`fb-star${draft.rating !== null && n <= draft.rating ? ' fb-star--on' : ''}`}
                onClick={() => update({ rating: draft.rating === n ? null : n })}
              >
                ★
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="fb-group">
          <legend className="field__label">Skulle du använda den med ditt lag i december?</legend>
          <div className="fb-chips">
            {USE.map((u) => (
              <button
                key={u}
                type="button"
                className="fb-chip"
                aria-pressed={draft.wouldUse === u}
                onClick={() => update({ wouldUse: draft.wouldUse === u ? null : u })}
              >
                {u}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label className="field__label" htmlFor="fb-good">
            Vad var bra?
          </label>
          <textarea
            id="fb-good"
            className="input fb-text"
            rows={3}
            value={draft.good}
            onChange={(e) => update({ good: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="fb-change">
            Vad borde ändras, läggas till eller tas bort?
          </label>
          <textarea
            id="fb-change"
            className="input fb-text"
            rows={3}
            value={draft.change}
            onChange={(e) => update({ change: e.target.value })}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="fb-name">
            Ditt namn (frivilligt)
          </label>
          <input id="fb-name" className="input" value={draft.name} onChange={(e) => update({ name: e.target.value })} />
        </div>
      </div>

      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Om luckorna
        </div>
        {doorDays.length === 0 ? (
          <p className="section-sub">
            Inga luckkommentarer än. Öppna en lucka i kalendern och välj Bra, För lätt, För svår eller Byt ut längst ner.
          </p>
        ) : (
          doorDays.map((day) => {
            const d = draft.doors[day];
            return (
              <div key={day} className="fb-door">
                <div className="grow">
                  <div style={{ fontWeight: 700 }}>
                    {day}. {titles.get(day)}
                  </div>
                  <div className="leader__meta">{[d.verdict, d.note.trim()].filter(Boolean).join(' – ')}</div>
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setDoor(day, { verdict: null, note: '' })}
                >
                  Ta bort
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Skicka ditt svar
        </div>
        <textarea
          ref={outRef}
          id="fb-out"
          className="input fb-out"
          readOnly
          rows={Math.min(14, text.split('\n').length + 1)}
          value={text}
          aria-label="Din feedback som text"
        />
        <button className="btn btn--primary btn--block" disabled={!hasFeedback(draft)} onClick={() => void copy()}>
          <IconCheck width={18} height={18} />
          Kopiera svaret
        </button>
        {copied === 'ok' && (
          <div className="banner banner--star">
            <span>Kopierat! Klistra in det i ett sms, WhatsApp eller mejl till den som skickade länken. Tack!</span>
          </div>
        )}
        {copied === 'manual' && (
          <div className="banner banner--archived">
            <span>Kopieringen gick inte här. Texten ovan är markerad: kopiera den själv och skicka den.</span>
          </div>
        )}
        {hasFeedback(draft) &&
          (confirmClear ? (
            <div className="row" style={{ gap: 'var(--space-2)' }}>
              <span className="section-sub grow">Rensa alla svar?</span>
              <button
                className="btn btn--danger btn--sm"
                onClick={() => {
                  clear();
                  setConfirmClear(false);
                  setCopied(null);
                }}
              >
                Rensa
              </button>
              <button className="btn btn--ghost btn--sm" onClick={() => setConfirmClear(false)}>
                Avbryt
              </button>
            </div>
          ) : (
            <button className="btn btn--ghost btn--sm" onClick={() => setConfirmClear(true)}>
              Börja om med tomt formulär
            </button>
          ))}
      </div>
    </div>
  );
}
