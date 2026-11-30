import type { DataStore } from './types';
import { SEED_VERSION, createAdventSeed, createSeedData } from './seed';

const STORAGE_KEY = 'sommarbingo:db';

/**
 * Läser hela datalagret från localStorage. Äldre schemaversioner migreras så att
 * inga resultat försvinner. Saknad eller okänd data seedas på nytt. All lagring
 * sker lokalt i webbläsaren – inga personuppgifter lämnar enheten (GDPR-snålt,
 * spec avsnitt 2).
 */
export function loadStore(): DataStore {
  if (typeof localStorage === 'undefined') return createSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedAndPersist();
    const parsed = JSON.parse(raw) as unknown;
    const migrated = migrate(parsed);
    if (!migrated) return seedAndPersist();
    if (migrated !== parsed) saveStore(migrated);
    return migrated;
  } catch {
    return seedAndPersist();
  }
}

/**
 * Ren migrering av sparad data till aktuell schemaversion, steg för steg
 * (v3 → v4 → v5). Returnerar samma objekt om datan redan är aktuell och null
 * om den inte går att migrera (då seedas en ny uppsättning).
 */
export function migrate(input: unknown): DataStore | null {
  if (!input || typeof input !== 'object') return null;
  let db = input as DataStore;
  if (db.version === 3) {
    // v3 → v4: lägg till adventskalendern men behåll sommarens resultat.
    db = { ...db, ...createAdventSeed(), version: 4 };
  }
  if (db.version === 4) {
    db = migrateV4ToV5(db);
  }
  return db.version === SEED_VERSION ? db : null;
}

/**
 * v4 → v5: åldersindelning på befintliga spelare (matchas på spelar-id mot
 * seed) och nya lagnamn/lagkoder (matchas på lag-id). Alla resultat behålls.
 */
function migrateV4ToV5(db: DataStore): DataStore {
  const seed = createSeedData();
  const seedPlayers = new Map(seed.players.map((p) => [p.id, p]));
  const seedTeams = new Map(seed.teams.map((t) => [t.id, t]));
  return {
    ...db,
    teams: db.teams.map((t) => {
      const s = seedTeams.get(t.id);
      return s ? { ...t, name: s.name, joinCode: s.joinCode } : t;
    }),
    players: db.players.map((p) => {
      const s = seedPlayers.get(p.id);
      // Spelare som inte finns i seed: coacher får 16+, övriga väljer själva.
      const ageBand = s ? s.ageBand ?? null : p.role === 'coach' ? 'a16' : null;
      return { ...p, ageBand };
    }),
    version: 5,
  };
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
