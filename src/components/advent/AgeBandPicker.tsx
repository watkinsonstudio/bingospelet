import { useRef } from 'react';
import { graphic } from '../../data/adventImages';
import { AGE_BANDS, type AgeBandId } from '../../domain/ageBands';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../../motion/gsap';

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
  const root = useRef<HTMLDivElement>(null);
  const mascot = graphic('mascot-front');

  // Tomten hoppar upp och vinkar, texten och knapparna kommer efter.
  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: EASE.out } });
      tl.from('.band-picker__mascot', {
        autoAlpha: 0,
        yPercent: 40,
        scale: 0.6,
        duration: 0.7,
        ease: EASE.pop,
        transformOrigin: '50% 100%',
      })
        .to(
          '.band-picker__mascot',
          {
            keyframes: [
              { rotation: -8, duration: 0.18 },
              { rotation: 7, duration: 0.22 },
              { rotation: 0, duration: 0.3, ease: EASE.pop },
            ],
            transformOrigin: '50% 100%',
          },
          '>-0.1',
        )
        .from('.band-picker__intro > *', { autoAlpha: 0, y: 10, duration: 0.45, stagger: 0.08 }, 0.2)
        .from(
          '.band-picker__btn',
          { autoAlpha: 0, y: 16, scale: 0.92, duration: 0.45, ease: EASE.pop, stagger: 0.06 },
          0.35,
        )
        .from('.band-picker__cancel', { autoAlpha: 0, duration: 0.4 }, '>-0.2')
        // Sedan andas tomten lugnt medan man väljer.
        .to('.band-picker__mascot', {
          y: -4,
          duration: 1.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
    },
    { scope: root },
  );

  // Tryckkänsla på knapparna: de trycks ner och fjädrar tillbaka.
  const press = contextSafe((el: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.to(el, { scale: 0.93, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
  });
  const release = contextSafe((el: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap.to(el, { scale: 1, duration: 0.5, ease: EASE.spring, overwrite: 'auto' });
  });

  return (
    <div className="card stack band-picker" ref={root}>
      <div className="text-center">
        {mascot ? (
          <img
            className="band-picker__mascot"
            src={mascot}
            alt=""
            width={237}
            height={420}
            draggable={false}
          />
        ) : (
          <div className="band-picker__icon" aria-hidden>
            🎁
          </div>
        )}
        <div className="band-picker__intro">
          <div className="section-title" style={{ justifyContent: 'center' }}>
            Hur gammal är du?
          </div>
          <p className="section-sub">Då får du utmaningar som passar din ålder. Poängen är samma för alla.</p>
        </div>
      </div>
      <div className="band-picker__options band-picker__options--labels">
        {AGE_BANDS.map((b) => (
          <button
            key={b.id}
            className={`btn band-picker__btn band-picker__btn--label ${current === b.id ? 'btn--primary' : 'btn--ghost'}`}
            aria-pressed={current === b.id}
            onClick={() => onPick(b.id)}
            onPointerDown={(e) => press(e.currentTarget)}
            onPointerUp={(e) => release(e.currentTarget)}
            onPointerLeave={(e) => release(e.currentTarget)}
            onPointerCancel={(e) => release(e.currentTarget)}
          >
            {b.label}
          </button>
        ))}
      </div>
      {onCancel && (
        <button
          className="btn btn--ghost btn--sm band-picker__cancel"
          style={{ alignSelf: 'center' }}
          onClick={onCancel}
        >
          Avbryt
        </button>
      )}
    </div>
  );
}
