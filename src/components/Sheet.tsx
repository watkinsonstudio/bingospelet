import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';

/**
 * Ber bladet att stänga sig med sin utgångsanimation. `after` körs när bladet
 * har glidit ut (i stället för bladets onClose). Utan `after` anropas onClose.
 * Anrop medan bladet redan stänger ignoreras, så dubbeltryck kan inte köra
 * `after` två gånger.
 */
export type SheetCloseRequest = (after?: () => void) => void;

// Utanför ett Sheet: kör direkt, så att komponenter fungerar även fristående.
const SheetCloseContext = createContext<SheetCloseRequest>((after) => after?.());

/** För innehåll i ett Sheet: stäng bladet animerat och kör sedan `after`. */
export const useSheetClose = (): SheetCloseRequest => useContext(SheetCloseContext);

/** Utgångens längd. Kort, eftersom föräldern ofta startar ett firande direkt efter. */
const EXIT_S = 0.22;
/** Så långt (px) eller så snabbt (px/ms) måste bladet dras för att stängas. */
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 0.55;

// Dragzonen: greppet och rubrikraden, men aldrig knappar eller fält i dem.
const GRAB_ZONE = '.sheet__handle, .sheet__head';
const INTERACTIVE = 'button, a, input, select, textarea, label, video, [role="button"]';

interface DragState {
  pointerId: number;
  startY: number;
  lastY: number;
  lastT: number;
  velocity: number;
  dragging: boolean;
  height: number;
}

/**
 * Bottom sheet med overlay. Glider upp när det visas och ut innan det stängs
 * (Escape, klick utanför, dra nedåt i greppet, eller useSheetClose()).
 */
export function Sheet({
  onClose,
  children,
  label,
}: {
  onClose: () => void;
  children: ReactNode;
  label?: string;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);
  const mountedRef = useRef(false);
  const dragRef = useRef<DragState | null>(null);
  const timersRef = useRef<number[]>([]);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Ingång: overlay tonas in, bladet glider upp och landar mjukt.
  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      enterRef.current = gsap
        .timeline()
        .fromTo(scrimRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, 0)
        .fromTo(sheetRef.current, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'back.out(0.8)' }, 0);
    },
    { scope: overlayRef },
  );

  // Bladet kommer tillbaka (t.ex. om föräldern ändå inte stängde det).
  const restore = contextSafe(() => {
    closingRef.current = false;
    if (prefersReducedMotion()) {
      gsap.set(sheetRef.current, { y: 0, yPercent: 0 });
      gsap.set(scrimRef.current, { autoAlpha: 1 });
      return;
    }
    gsap.to(sheetRef.current, { y: 0, yPercent: 0, duration: 0.4, ease: EASE.out, overwrite: true });
    gsap.to(scrimRef.current, { autoAlpha: 1, duration: 0.25, overwrite: true });
  });

  // Utgång: bladet glider ner medan overlayn tonas ut, sedan körs done.
  const runExit = contextSafe((done: () => void) => {
    enterRef.current?.kill();
    gsap
      .timeline({ onComplete: done })
      .to(sheetRef.current, { yPercent: 100, duration: EXIT_S, ease: 'power2.in', overwrite: true }, 0)
      .to(scrimRef.current, { autoAlpha: 0, duration: EXIT_S, ease: 'power1.in', overwrite: true }, 0);
  });

  const requestClose: SheetCloseRequest = useCallback(
    (after) => {
      if (closingRef.current) return;
      closingRef.current = true;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        (after ?? onCloseRef.current)();
        // Skyddsnät: blev bladet kvar (föräldern stängde inte)? Visa det igen
        // i stället för att lämna en osynlig overlay som blockerar sidan.
        timersRef.current.push(
          window.setTimeout(() => {
            if (mountedRef.current && closingRef.current) restore();
          }, 300),
        );
      };
      if (prefersReducedMotion() || !sheetRef.current) {
        finish();
        return;
      }
      runExit(finish);
      // Om animationen inte hinner köras (t.ex. dold flik) stänger vi ändå.
      timersRef.current.push(window.setTimeout(finish, EXIT_S * 1000 + 200));
    },
    // runExit och restore är contextSafe-omslag som skapas om varje rendering
    // men gör samma sak; requestClose ska vara stabil för barnens skull.
    [],
  );

  // Escape, scrollspärr på sidan bakom och fokus in i bladet och tillbaka.
  useEffect(() => {
    mountedRef.current = true;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const prevFocus = document.activeElement as HTMLElement | null;
    sheetRef.current?.focus({ preventScroll: true });
    const timers = timersRef.current;
    return () => {
      mountedRef.current = false;
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      timers.forEach((t) => window.clearTimeout(t));
      timers.length = 0;
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [requestClose]);

  // ---- Dra nedåt för att stänga (greppet och rubrikraden) ----
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (closingRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const target = e.target as Element;
    if (!target.closest(GRAB_ZONE) || target.closest(INTERACTIVE)) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastT: e.timeStamp,
      velocity: 0,
      dragging: false,
      height: sheetRef.current?.offsetHeight ?? 600,
    };
  };

  const onPointerMove = contextSafe((e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId || closingRef.current) return;
    const dy = e.clientY - d.startY;
    if (!d.dragging) {
      if (Math.abs(dy) < 5) return;
      d.dragging = true;
      enterRef.current?.progress(1).kill();
      gsap.killTweensOf([sheetRef.current, scrimRef.current]);
      gsap.set(sheetRef.current, { yPercent: 0 });
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* pekaren kan redan vara släppt */
      }
    }
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.velocity = 0.7 * ((e.clientY - d.lastY) / dt) + 0.3 * d.velocity;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    // Nedåt följer bladet fingret, uppåt bara lite (gummiband).
    const y = dy >= 0 ? dy : Math.max(-18, dy * 0.15);
    gsap.set(sheetRef.current, { y });
    gsap.set(scrimRef.current, { autoAlpha: 1 - 0.7 * gsap.utils.clamp(0, 1, y / d.height) });
  });

  const endDrag = contextSafe((e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (!d.dragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* redan släppt */
    }
    const dy = e.clientY - d.startY;
    const flung = d.velocity > DISMISS_VELOCITY && dy > 20;
    if (!cancelled && (dy > Math.min(DISMISS_DISTANCE, d.height * 0.3) || flung)) {
      requestClose();
      return;
    }
    if (prefersReducedMotion()) {
      gsap.set(sheetRef.current, { y: 0 });
      gsap.set(scrimRef.current, { autoAlpha: 1 });
      return;
    }
    gsap.to(sheetRef.current, { y: 0, duration: 0.45, ease: 'back.out(1.6)', overwrite: true });
    gsap.to(scrimRef.current, { autoAlpha: 1, duration: 0.2, overwrite: true });
  });

  return (
    <div className="sheet-overlay" ref={overlayRef} onClick={() => requestClose()}>
      <div className="sheet-overlay__scrim" ref={scrimRef} aria-hidden />
      <div
        ref={sheetRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
      >
        <div className="sheet__handle" aria-hidden />
        <SheetCloseContext.Provider value={requestClose}>{children}</SheetCloseContext.Provider>
      </div>
    </div>
  );
}
