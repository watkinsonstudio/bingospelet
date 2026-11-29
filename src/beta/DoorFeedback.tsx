import { useFeedback, type DoorVerdict } from './feedbackStore';

const VERDICTS: DoorVerdict[] = ['bra', 'för lätt', 'för svår', 'byt ut'];

/** Snabbomdöme om en lucka, längst ner i luckbladet (endast betaversionen). */
export function DoorFeedback({ day }: { day: number }) {
  const { draft, setDoor } = useFeedback();
  const note = draft.doors[day] ?? { verdict: null, note: '' };

  return (
    <div className="door-fb">
      <div className="sheet__eyebrow">Testare: vad tycker du om luckan?</div>
      <div className="fb-chips">
        {VERDICTS.map((v) => (
          <button
            key={v}
            type="button"
            className="fb-chip fb-chip--sm"
            aria-pressed={note.verdict === v}
            onClick={() => setDoor(day, { verdict: note.verdict === v ? null : v })}
          >
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
      <input
        id={`fb-door-${day}`}
        className="input"
        style={{ minHeight: 38 }}
        placeholder="Kommentar (frivilligt)"
        value={note.note}
        onChange={(e) => setDoor(day, { note: e.target.value })}
        aria-label={`Kommentar om lucka ${day}`}
      />
    </div>
  );
}
