// Personlig kod (PIN): fyra siffror per spelare/coach. Den här filen har de
// rena reglerna och den lokala lagringen (demoläge utan Supabase). Mot den
// gemensamma databasen gäller samma regler, men i SQL (supabase/pin.sql).
//
// Ärligt om skyddet: koden stoppar busstreck i appen, t.ex. att en lagkompis
// loggar in som någon annan. Appen har ingen riktig inloggning, så den som
// anropar databasens API direkt kan ta sig förbi det.

export const PIN_LENGTH = 4;
/** Så många fel i rad innan namnet låses. */
export const PIN_MAX_FAILED = 5;
/** Så länge namnet är låst efter för många fel. */
export const PIN_LOCK_MS = 5 * 60_000;

/** Svar från en kontroll: rätt, fel, låst efter för många fel, eller ingen kod satt. */
export type PinCheckResult = 'ok' | 'wrong' | 'locked' | 'none';

export const isPinCheckResult = (v: unknown): v is PinCheckResult =>
  v === 'ok' || v === 'wrong' || v === 'locked' || v === 'none';

/** Exakt fyra siffror (0–9). */
export const isValidPin = (pin: string): boolean => /^[0-9]{4}$/.test(pin);

/** Behåller bara siffror och högst fyra av dem (inmatning, inklistring). */
export const cleanPinInput = (raw: string): string => raw.replace(/\D/g, '').slice(0, PIN_LENGTH);

/**
 * Koder som är för lätta att gissa: samma siffra fyra gånger (0000) eller en
 * rak följd uppåt eller nedåt (1234, 6789, 4321). Spärras när koden väljs.
 */
export function isTooEasyPin(pin: string): boolean {
  if (!isValidPin(pin)) return false;
  const d = [...pin].map(Number);
  const steps = d.slice(1).map((x, i) => x - d[i]);
  return steps.every((s) => s === 0) || steps.every((s) => s === 1) || steps.every((s) => s === -1);
}

// --- Lokal lagring (demoläge) ------------------------------------------------

/** En sparad kod. Själva koden sparas aldrig, bara ett saltat SHA-256-avtryck. */
interface LocalPinRecord {
  salt: string;
  hash: string;
  failed: number;
  lockedUntil: number | null;
}

/** Var de lokala koderna sparas. Separat från datalagret som cachas. */
export interface PinStorage {
  read(): string | null;
  write(value: string): void;
}

/** Ett enkelt lager i minnet (tester, eller när localStorage saknas). */
export function memoryPinStorage(): PinStorage {
  let value: string | null = null;
  return {
    read: () => value,
    write: (v) => {
      value = v;
    },
  };
}

export function localStoragePinStorage(key: string): PinStorage {
  if (typeof localStorage === 'undefined') return memoryPinStorage();
  return {
    read: () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write: (v) => {
      try {
        localStorage.setItem(key, v);
      } catch {
        /* privat läge: koden gäller bara tills sidan laddas om */
      }
    },
  };
}

const toHex = (buf: ArrayBuffer | Uint8Array) =>
  [...(buf instanceof Uint8Array ? buf : new Uint8Array(buf))].map((b) => b.toString(16).padStart(2, '0')).join('');

async function digest(salt: string, playerId: string, pin: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${playerId}:${pin}`);
  return toHex(await crypto.subtle.digest('SHA-256', data));
}

/**
 * Personliga koder i webbläsaren (demoläge). Samma regler och svar som
 * databasfunktionerna: en kod sätts bara en gång, 5 fel låser i 5 minuter,
 * räknaren nollas vid rätt kod och när låsningen gått ut.
 */
export class LocalPinStore {
  constructor(
    private storage: PinStorage,
    private now: () => number = () => Date.now(),
  ) {}

  private load(): Record<string, LocalPinRecord> {
    try {
      const raw = this.storage.read();
      const parsed = raw ? (JSON.parse(raw) as unknown) : null;
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, LocalPinRecord>) : {};
    } catch {
      return {};
    }
  }

  private save(pins: Record<string, LocalPinRecord>): void {
    this.storage.write(JSON.stringify(pins));
  }

  async playersWithPin(): Promise<string[]> {
    return Object.keys(this.load()).sort();
  }

  /** Sätter en kod om spelaren inte redan har en. Returnerar om den sattes. */
  async setPin(playerId: string, pin: string): Promise<boolean> {
    if (!isValidPin(pin)) throw new Error('Koden ska vara fyra siffror.');
    if (this.load()[playerId]) return false;
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await digest(salt, playerId, pin);
    // Läs om efter hashningen: en annan flik kan ha hunnit före.
    const pins = this.load();
    if (pins[playerId]) return false;
    pins[playerId] = { salt, hash, failed: 0, lockedUntil: null };
    this.save(pins);
    return true;
  }

  async checkPin(playerId: string, pin: string): Promise<PinCheckResult> {
    const record = this.load()[playerId];
    if (!record) return 'none';
    const now = this.now();
    if (record.lockedUntil !== null && record.lockedUntil > now) return 'locked';

    const correct = isValidPin(pin) && (await digest(record.salt, playerId, pin)) === record.hash;
    const pins = this.load();
    const current = pins[playerId];
    if (!current) return 'none';
    if (correct) {
      pins[playerId] = { ...current, failed: 0, lockedUntil: null };
      this.save(pins);
      return 'ok';
    }
    // Fel kod. En utgången låsning börjar om räkningen från noll.
    const failed = (current.lockedUntil !== null ? 0 : current.failed) + 1;
    if (failed >= PIN_MAX_FAILED) {
      pins[playerId] = { ...current, failed: 0, lockedUntil: now + PIN_LOCK_MS };
      this.save(pins);
      return 'locked';
    }
    pins[playerId] = { ...current, failed, lockedUntil: null };
    this.save(pins);
    return 'wrong';
  }

  /** Tar bort koden (coachen nollställer). Returnerar om det fanns en kod. */
  async resetPin(playerId: string): Promise<boolean> {
    const pins = this.load();
    if (!pins[playerId]) return false;
    delete pins[playerId];
    this.save(pins);
    return true;
  }
}
