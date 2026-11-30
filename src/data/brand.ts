// Skultuna IS logga ur designsystemet "Skultuna IS" (tillgångsgruppen Logotyp,
// 512 px-versionerna, nedskalade till 192 px). Får aldrig ritas om, färgas om
// eller beskäras. Minsta storlek är size-logo (34 px).
// - clubLogo: originalet i färg, för papper (Bruk).
// - clubLogoWhite: den vita öppna varianten, för mörka ytor (Arena) och foto.
import clubLogo from '../assets/brand/skultuna-is-logga.webp';
import clubLogoWhite from '../assets/brand/skultuna-is-logga-vit-oppen.webp';

export { clubLogo, clubLogoWhite };

/** Rätt logga för ytan: vit på Arena, färg på Bruk. */
export function logoFor(surface: 'arena' | 'bruk'): string {
  return surface === 'bruk' ? clubLogo : clubLogoWhite;
}
