import { BETA } from '../beta/config';
import { isChristmasSeason } from './today';

export type Surface = 'arena' | 'bruk';

/**
 * Designsystemet Skultuna IS: fliken bestämmer ytan. Arena (mörk, mässing) för
 * kalendern, laget och bingon; Bruk (papper) för tränarvyn och "Tyck till".
 */
export function surfaceFor(pathname: string, loggedIn: boolean): Surface {
  if (!loggedIn) return 'arena';
  return pathname.startsWith('/coach') || pathname.startsWith('/tyck-till') ? 'bruk' : 'arena';
}

/** Julnatt: i julsäsongen (och i betan) är Arena tallgrön natt i stället för grå. */
export function seasonNow(): 'jul' | null {
  return BETA || isChristmasSeason() ? 'jul' : null;
}
