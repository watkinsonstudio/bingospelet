import { BETA, BETA_DEFAULT_DATE } from '../beta/config';

// "Idag" för adventskalendern. Normalt den riktiga dagen, men för att kunna
// prova kalendern innan december går det att låtsas vara ett annat datum:
//   ?datum=2026-12-10   → appen beter sig som om det vore 10 december
//   ?datum=idag         → tillbaka till riktigt datum
// Valet sparas i sessionStorage så att det följer med mellan vyerna.
// I betabygget väljs testdatum i appen (setSimulatedDate) och sparas i
// localStorage; före december är 7 december förvalt.

const KEY = 'julkalender:datum';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const storage = (): Storage | null => {
  try {
    return BETA ? localStorage : sessionStorage;
  } catch {
    return null;
  }
};

function readOverride(): string | null {
  try {
    const param = new URLSearchParams(window.location.search).get('datum');
    if (param !== null) {
      if (DATE_RE.test(param)) storage()?.setItem(KEY, param);
      else storage()?.removeItem(KEY);
    }
    const stored = storage()?.getItem(KEY) ?? null;
    if (stored === 'idag') return null;
    if (stored && DATE_RE.test(stored)) return stored;
  } catch {
    /* ignore */
  }
  if (BETA && realDateKey() < '2026-12-01') return BETA_DEFAULT_DATE;
  return null;
}

function realDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Nuvarande tidpunkt – med simulerat datum men riktig klockslag om ?datum= används. */
export function getNow(): Date {
  const now = new Date();
  const override = typeof window === 'undefined' ? null : readOverride();
  if (!override) return now;
  const [y, m, d] = override.split('-').map(Number);
  return new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds());
}

/** Är datumet simulerat? Visas som en liten etikett i kalendern. */
export function isSimulatedDate(): boolean {
  return typeof window !== 'undefined' && readOverride() !== null;
}

/**
 * Appen är just nu Julkalendern året om: inloggning, startsida och meny är
 * kalenderns. Sätt till false för att låta sommarbingon ta över utanför julen.
 */
export const ADVENT_ALWAYS = true;

/**
 * Sommarbingons flikar, veckor och verktyg. Spelare ser dem aldrig under
 * julkalendern; coacher har dem kvar så länge detta är true.
 */
export const SUMMER_BINGO = false;  // sommarbingon är helt dold

/** Första advent: söndagen fyra veckor före juldagens närmast föregående söndag (27 nov–3 dec). */
export function firstAdvent(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const back = christmas.getDay() === 0 ? 7 : christmas.getDay();
  return new Date(year, 11, 25 - back - 21);
}

/**
 * Julsäsong: från första advent fram till trettondedag jul, eller alltid
 * när ADVENT_ALWAYS är satt. Då visar appen
 * julkalendern (med nedräkning fram till 1 december) i stället för sommarbingon.
 */
export function isChristmasSeason(now: Date = getNow()): boolean {
  return ADVENT_ALWAYS || isChristmasByDate(now);
}

/** Datumregeln för julsäsongen, utan hänsyn till ADVENT_ALWAYS. */
export function isChristmasByDate(now: Date = getNow()): boolean {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (now.getMonth() === 0) return now.getDate() <= 6;
  return day >= firstAdvent(now.getFullYear());
}

/** Väljer testdatum ("YYYY-MM-DD"), eller null för riktigt datum. */
export function setSimulatedDate(key: string | null): void {
  try {
    storage()?.setItem(KEY, key && DATE_RE.test(key) ? key : 'idag');
  } catch {
    /* ignore */
  }
}
