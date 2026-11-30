import { AGE_BANDS, type AgeBandId } from '../../domain/ageBands';

/** Val av åldersindelning bland de sex indelningarna. */
export function AgeBandPicker({
  current,
  onPick,
  onCancel,
}: {
  current: AgeBandId | null;
  onPick: (band: AgeBandId) => void;
  onCancel?: () => void;
}) {
  return (
    <div className="card stack band-picker">
      <div className="text-center">
        <div className="band-picker__icon" aria-hidden>
          🎁
        </div>
        <div className="section-title" style={{ justifyContent: 'center' }}>
          Hur gammal är du?
        </div>
        <p className="section-sub">Då får du utmaningar som passar din ålder. Poängen är samma för alla.</p>
      </div>
      <div className="band-picker__options band-picker__options--labels">
        {AGE_BANDS.map((b) => (
          <button
            key={b.id}
            className={`btn band-picker__btn band-picker__btn--label ${current === b.id ? 'btn--primary' : 'btn--ghost'}`}
            aria-pressed={current === b.id}
            onClick={() => onPick(b.id)}
          >
            {b.label}
          </button>
        ))}
      </div>
      {onCancel && (
        <button className="btn btn--ghost btn--sm" style={{ alignSelf: 'center' }} onClick={onCancel}>
          Avbryt
        </button>
      )}
    </div>
  );
}
