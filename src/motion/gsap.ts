import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

// Gemensam GSAP-grund för appens rörelser. Importera alltid gsap och useGSAP
// härifrån, så registreras tilläggen en gång och standardvärdena gäller överallt.
gsap.registerPlugin(useGSAP);
gsap.defaults({ duration: 0.5, ease: 'power2.out' });

/** Har användaren valt "minska rörelse" i sitt operativsystem? */
export const prefersReducedMotion = (): boolean => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Appens återkommande kurvor, så att rörelserna känns som en familj. */
export const EASE = {
  /** Mjuk inbromsning: det mesta som kommer in i bild. */
  out: 'power3.out',
  /** Liten studs förbi målet: luckor, märken, belöningar. */
  pop: 'back.out(1.7)',
  /** Fjädrande: firanden. */
  spring: 'elastic.out(1, 0.55)',
  /** In och ut: sådant som rör sig mellan två lägen. */
  inOut: 'power2.inOut',
} as const;

export { gsap, useGSAP };
