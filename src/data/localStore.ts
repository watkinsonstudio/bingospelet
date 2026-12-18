import { BETA, BETA_ALL_OPEN } from '../beta/config';
import type { DataStore, Player } from './types';
import { PERSON_GROUPS, SEED_VERSION, createAdventSeed, createSeedData, isSelfAddedPlayerId } from './seed';
import { mirrorLinkedEntries } from '../domain/linkedPlayers';
import { buildAdventDoors } from './adventSeed';

// Betan sparar separat så att den aldrig blandas ihop med riktig data.
// Versionen med alla luckor öppna har en egen nyckel, så att den inte ärver
// en vanlig betas sparade data (där luckorna öppnas en om dagen).
const BETA_PREFIX = BETA_ALL_OPEN ? 'julkalender-beta-oppen' : 'julkalender-beta';
const STORAGE_KEY = BETA ? `${BETA_PREFIX}:db` : 'sommarbingo:db';
/** Sparad inloggning: spelar-id för den som är inloggad på enheten. */
const AUTH_KEY = BETA ? `${BETA_PREFIX}:auth` : 'sommarbingo:auth';
/**
 * Personliga koder i demoläget (bara saltade avtryck, aldrig koderna). Egen
 * nyckel, så att de aldrig hamnar i datalagret ovan.
 */
export const PIN_STORAGE_KEY = BETA ? `${BETA_PREFIX}:pins` : 'sommarbingo:pins';

/** Resultatet av en migrering: datan och vilka spelar-id:n som bytts. */
export interface MigrationResult {
  db: DataStore;
  /** Gammalt spelar-id → nytt, bara för spelare vars id ändrats. */
  playerIdMap: Record<string, string>;
}

/**
 * Läser hela datalagret från localStorage. Äldre schemaversioner migreras så att
 * inga resultat försvinner, och en sparad inloggning flyttas med till spelarens
 * nya id. Saknad eller okänd data seedas på nytt. All lagring sker lokalt i
 * webbläsaren – inga personuppgifter lämnar enheten (GDPR-snålt, spec avsnitt 2).
 */
export function loadStore(): DataStore {
  if (typeof localStorage === 'undefined') return createSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedAndPersist();
    const parsed = JSON.parse(raw) as unknown;
    const result = migrateStore(parsed);
    if (!result) return seedAndPersist();
    if (result.db !== parsed) {
      saveStore(result.db);
      remapAuth(result.playerIdMap);
    }
    return result.db;
  } catch {
    return seedAndPersist();
  }
}

/**
 * Ren migrering av sparad data till aktuell schemaversion, steg för steg
 * (v3 → v4 → v5 → v6 → v7 → v8 → v9). Returnerar samma objekt om datan redan är aktuell och
 * null om den inte går att migrera (då seedas en ny uppsättning).
 */
export function migrateStore(input: unknown): MigrationResult | null {
  if (!input || typeof input !== 'object') return null;
  let db = input as DataStore;
  let playerIdMap: Record<string, string> = {};
  if (db.version === 3) {
    // v3 → v4: lägg till adventskalendern men behåll sommarens resultat.
    db = { ...db, ...createAdventSeed(), version: 4 };
  }
  if (db.version === 4) {
    db = migrateV4ToV5(db);
  }
  if (db.version === 5) {
    ({ db, playerIdMap } = syncRosterWithSeed(db, 6));
  }
  if (db.version === 6) {
    // v6 → v7: nya lucktexter ("Så gör du", tips, illustrationer), behåll alla resultat.
    db = { ...db, adventDoors: buildAdventDoors(), version: 7 };
  }
  // v7 → v8: rättad trupplista, laget Styrelsen och ledare i flera lag som delar resultat.
  if (db.version === 7) ({ db, playerIdMap } = resync(db, 8, playerIdMap));
  // v8 → v9: laget Hockey Oldboys.
  if (db.version === 8) ({ db, playerIdMap } = resync(db, 9, playerIdMap));
  return db.version === SEED_VERSION ? { db, playerIdMap } : null;
}

/**
 * Stämmer av mot trupplistan igen (som i steget till v6) och ger samma person i
 * flera lag samma resultat. Tidigare id-byten i samma migrering följer med.
 */
function resync(db: DataStore, version: number, earlier: Record<string, string>): MigrationResult {
  const synced = syncRosterWithSeed(db, version);
  const chained: Record<string, string> = {};
  for (const [from, to] of Object.entries(earlier)) chained[from] = synced.playerIdMap[to] ?? to;
  return {
    db: mirrorLinkedEntries(synced.db, PERSON_GROUPS),
    playerIdMap: { ...synced.playerIdMap, ...chained },
  };
}

/** Som migrateStore men returnerar bara datan. */
export function migrate(input: unknown): DataStore | null {
  return migrateStore(input)?.db ?? null;
}

/**
 * v4 → v5: åldersindelningen infördes (coacher 16+, övriga inte valda). Den
 * riktiga indelningen och lagnamnen sätts från trupplistan i steget till v6.
 */
function migrateV4ToV5(db: DataStore): DataStore {
  return {
    ...db,
    players: db.players.map((p) => ({ ...p, ageBand: p.ageBand ?? (p.role === 'coach' ? 'a16' : null) })),
    version: 5,
  };
}

/**
 * Stämmer av sparad data mot trupplistan i seed (v5 → v6, och återanvändbar när
 * listan byggs om igen). Inget resultat försvinner eller hamnar på fel person:
 * - Spelarlistan byggs från seed. Varje gammal spelare matchas mot en ny, först
 *   på id och sedan på (lag, namn), och entries/adventEntries skrivs om till det
 *   nya id:t.
 * - Gamla spelare utan motsvarighet behålls oförändrade om de har minst ett
 *   resultat, annars tas de bort. Spelare som lagt till sig själva (id med
 *   "-ny-") finns aldrig i seed och behålls alltid.
 * - Lagens namn och kod uppdateras från seed; nya lag läggs till.
 */
export function syncRosterWithSeed(db: DataStore, version: number): MigrationResult {
  const seed = createSeedData();
  const seedById = new Map(seed.players.map((p) => [p.id, p]));
  const seedByName = new Map(seed.players.map((p) => [nameKey(p), p]));

  const claimed = new Set<string>();
  const matchOf = new Map<Player, Player>();
  const claim = (old: Player, next: Player | undefined) => {
    if (!next || claimed.has(next.id) || matchOf.has(old)) return;
    claimed.add(next.id);
    matchOf.set(old, next);
  };
  // Först exakta id:n (stabila sedan v6), sedan namn inom laget.
  for (const old of db.players) claim(old, seedById.get(old.id));
  for (const old of db.players) {
    if (!isSelfAddedPlayerId(old.id)) claim(old, seedByName.get(nameKey(old)));
  }

  const playerIdMap: Record<string, string> = {};
  for (const [old, next] of matchOf) {
    if (old.id !== next.id) playerIdMap[old.id] = next.id;
  }
  const remap = (playerId: string) => playerIdMap[playerId] ?? playerId;
  const removedById = new Map(
    [...matchOf].filter(([old]) => old.removedAt).map(([old, next]) => [next.id, old.removedAt ?? null]),
  );

  const withResults = new Set([...db.entries, ...db.adventEntries].map((e) => e.playerId));
  const kept = db.players.filter(
    (p) => !matchOf.has(p) && !seedById.has(p.id) && (isSelfAddedPlayerId(p.id) || withResults.has(p.id)),
  );

  const seedTeams = new Map(seed.teams.map((t) => [t.id, t]));
  const teams = db.teams.map((t) => {
    const s = seedTeams.get(t.id);
    return s ? { ...t, name: s.name, joinCode: s.joinCode } : t;
  });
  const knownTeams = new Set(teams.map((t) => t.id));
  const newTeams = seed.teams.filter((t) => !knownTeams.has(t.id));
  const knownSettings = new Set(db.teamSettings.map((s) => s.teamId));

  return {
    db: {
      ...db,
      teams: [...teams, ...newTeams],
      teamSettings: [
        ...db.teamSettings,
        ...seed.teamSettings.filter((s) => !knownSettings.has(s.teamId)),
      ],
      // Den som tagits bort ur laglistan förblir borttagen när listan byggs om.
      players: [...seed.players.map((p) => withRemoval(p, removedById.get(p.id))), ...kept],
      entries: db.entries.map((e) => ({ ...e, playerId: remap(e.playerId) })),
      adventEntries: db.adventEntries.map((e) => ({ ...e, playerId: remap(e.playerId) })),
      version,
    },
    playerIdMap,
  };
}

const withRemoval = (p: Player, removedAt: string | null | undefined): Player =>
  removedAt ? { ...p, removedAt } : p;

const nameKey = (p: Pick<Player, 'teamId' | 'firstName'>) => `${p.teamId}\u0000${p.firstName}`;

// --- Sparad inloggning --------------------------------------------------------

export function readAuth(): string | null {
  try {
    return localStorage.getItem(AUTH_KEY);
  } catch {
    return null;
  }
}

export function writeAuth(playerId: string): void {
  try {
    localStorage.setItem(AUTH_KEY, playerId);
  } catch {
    /* ignore */
  }
}

export function clearAuth(): void {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    /* ignore */
  }
}

/** Flyttar en sparad inloggning till spelarens nya id efter en migrering. */
function remapAuth(playerIdMap: Record<string, string>): void {
  const saved = readAuth();
  const next = saved ? playerIdMap[saved] : undefined;
  if (next) writeAuth(next);
}

/** Sparar hela datalagret. */
export function saveStore(db: DataStore): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Full lagring eller privat läge – appen fortsätter fungera i minnet.
  }
}

/** Nollställer allt till seed-datan (för demo/utveckling). */
export function resetStore(): DataStore {
  return seedAndPersist();
}

function seedAndPersist(): DataStore {
  const db = createSeedData();
  saveStore(db);
  return db;
}
