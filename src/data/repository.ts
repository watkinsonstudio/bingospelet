import { uid } from '../lib/uid';
import { SupabaseRepository } from './supabaseRepository';
import { PIN_STORAGE_KEY, loadStore, resetStore, saveStore } from './localStore';
import { LocalPinStore, localStoragePinStorage, type PinCheckResult, type PinStorage } from './pin';
import type { AgeBandId } from '../domain/ageBands';
import { sameName } from '../domain/players';
import {
  FREE_CELL_INDEX,
  type AdventEntry,
  type DataStore,
  type Entry,
  type Level,
  type Player,
  type Task,
  type Week,
  type WeekStatus,
} from './types';

/**
 * Abstraktion över datalagret. Den lokala implementationen nedan använder
 * seed-data + localStorage så att appen fungerar direkt. För att koppla mot
 * Supabase byter man bara ut denna klass mot en variant som gör motsvarande
 * SQL-anrop (schemat finns i /supabase/schema.sql). Varje metod returnerar en
 * färsk ögonblicksbild så att UI-lagret kan uppdatera state på samma sätt
 * oavsett backend.
 */
export interface BingoRepository {
  /** true när datan delas mellan alla enheter (Supabase), false för lokal lagring. */
  readonly shared: boolean;
  getSnapshot(): Promise<DataStore>;
  /**
   * Hämtar färska resultat för ett lag från servern (lagkompisarnas luckor,
   * coachens inställningar). Lokalt finns inget att hämta.
   */
  refresh(teamId: string | null): Promise<DataStore>;
  /** Hämtar färska adventsresultat för valda spelare (t.ex. alla ledare till Ledartoppen). */
  refreshAdventEntries(playerIds: string[]): Promise<DataStore>;
  /** Skapar eller uppdaterar en spelares entry för en ruta (byte av nivå = uppdatering). */
  completeCell(weekId: string, playerId: string, cellIndex: number, level: Level): Promise<DataStore>;
  /** Ångrar en avklarad ruta. */
  clearCell(weekId: string, playerId: string, cellIndex: number): Promise<DataStore>;
  /** Sätter status på en vecka (t.ex. arkivering). */
  setWeekStatus(weekId: string, status: WeekStatus): Promise<DataStore>;
  /** Skapar en ny vecka med tillhörande uppgifter och gör den aktiv. */
  createWeek(week: Week, tasks: Task[]): Promise<DataStore>;
  /** Uppdaterar en uppgift (coach redigerar veckans innehåll). */
  updateTask(taskId: string, patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>): Promise<DataStore>;
  /** Låser upp / låser sommarfinalen för ett lag. */
  setFinalUnlocked(teamId: string, unlocked: boolean): Promise<DataStore>;
  /** Markerar en adventslucka som klarad (byte av nivå behåller första tidsstämpeln). */
  completeDoor(calendarId: string, playerId: string, day: number, level: Level, completedAt?: string): Promise<DataStore>;
  /** Ångrar en klarad adventslucka. */
  clearDoor(calendarId: string, playerId: string, day: number): Promise<DataStore>;
  /** Öppnar alla adventsluckor direkt för ett lag (eller återgår till en om dagen). */
  setAdventAllOpen(teamId: string, open: boolean): Promise<DataStore>;
  /** Sätter en spelares åldersindelning för julkalendern (null = inte vald). */
  setPlayerAgeBand(playerId: string, band: AgeBandId | null): Promise<DataStore>;
  /**
   * Lägger till en spelare som saknas i trupplistan (spelaren lägger till sig själv
   * vid inloggningen). Ingenting ändras om id:t eller namnet redan finns i laget.
   */
  addPlayer(player: Player): Promise<DataStore>;
  /**
   * Tar bort spelare ur laglistan (removed = true) eller tar tillbaka dem. Inget
   * raderas: spelaren får bara en tidsstämpel, och resultaten ligger kvar.
   */
  setPlayersRemoved(playerIds: readonly string[], removed: boolean): Promise<DataStore>;

  // --- Personlig kod (PIN) ---------------------------------------------------
  // Koder och avtryck ligger aldrig i DataStore. Alla fyra kastar vid nätverksfel.
  /** Id:n för alla som har valt en kod. */
  playersWithPin(): Promise<string[]>;
  /** Sätter en kod om spelaren finns och inte redan har en. Returnerar om den sattes. */
  setPin(playerId: string, pin: string): Promise<boolean>;
  /** Kontrollerar en kod. 5 fel i rad låser namnet i 5 minuter. */
  checkPin(playerId: string, pin: string): Promise<PinCheckResult>;
  /** Tar bort en kod (coachen nollställer en glömd kod). */
  resetPin(playerId: string): Promise<void>;

  /** Nollställer till seed-data (demo). */
  reset(): Promise<DataStore>;
}

/** Lokal implementation: en ögonblicksbild i minnet, speglad till localStorage. */
export class LocalRepository implements BingoRepository {
  readonly shared = false;
  private db: DataStore;
  private pins: LocalPinStore;

  /** `pins`/`now` går att byta ut i tester. */
  constructor(options: { pins?: PinStorage; now?: () => number } = {}) {
    this.db = loadStore();
    this.pins = new LocalPinStore(options.pins ?? localStoragePinStorage(PIN_STORAGE_KEY), options.now);
  }

  private commit(next: DataStore): DataStore {
    this.db = next;
    saveStore(next);
    return snapshot(next);
  }

  async getSnapshot(): Promise<DataStore> {
    return snapshot(this.db);
  }

  async refresh(): Promise<DataStore> {
    return snapshot(this.db);
  }

  async refreshAdventEntries(): Promise<DataStore> {
    return snapshot(this.db);
  }

  async completeCell(weekId: string, playerId: string, cellIndex: number, level: Level): Promise<DataStore> {
    if (cellIndex === FREE_CELL_INDEX) return snapshot(this.db); // FRI-rutan lagras aldrig
    const now = new Date().toISOString();
    const existing = this.db.entries.find(
      (e) => e.weekId === weekId && e.playerId === playerId && e.cellIndex === cellIndex,
    );

    let entries: Entry[];
    if (existing) {
      // Byte av nivå: uppdatera raden och stämpla om tiden (blir "senast klarad").
      entries = this.db.entries.map((e) =>
        e.id === existing.id ? { ...e, level, completedAt: now } : e,
      );
    } else {
      const entry: Entry = {
        id: `entry-${uid()}`,
        weekId,
        playerId,
        cellIndex,
        level,
        completedAt: now,
      };
      entries = [...this.db.entries, entry];
    }
    return this.commit({ ...this.db, entries });
  }

  async clearCell(weekId: string, playerId: string, cellIndex: number): Promise<DataStore> {
    const entries = this.db.entries.filter(
      (e) => !(e.weekId === weekId && e.playerId === playerId && e.cellIndex === cellIndex),
    );
    return this.commit({ ...this.db, entries });
  }

  async setWeekStatus(weekId: string, status: WeekStatus): Promise<DataStore> {
    const weeks = this.db.weeks.map((w) => (w.id === weekId ? { ...w, status } : w));
    return this.commit({ ...this.db, weeks });
  }

  async createWeek(week: Week, tasks: Task[]): Promise<DataStore> {
    // En ny aktiv vecka arkiverar tidigare aktiv(a) veckor i samma klubb.
    const weeks = this.db.weeks.map((w) =>
      w.clubId === week.clubId && w.status === 'active' ? { ...w, status: 'archived' as const } : w,
    );
    return this.commit({
      ...this.db,
      weeks: [...weeks, week],
      tasks: [...this.db.tasks, ...tasks],
    });
  }

  async updateTask(
    taskId: string,
    patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>,
  ): Promise<DataStore> {
    const tasks = this.db.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t));
    return this.commit({ ...this.db, tasks });
  }

  async setFinalUnlocked(teamId: string, unlocked: boolean): Promise<DataStore> {
    const stamp = unlocked ? new Date().toISOString() : null;
    const existing = this.db.teamSettings.find((s) => s.teamId === teamId);
    const teamSettings = existing
      ? this.db.teamSettings.map((s) => (s.teamId === teamId ? { ...s, finalUnlockedAt: stamp } : s))
      : [...this.db.teamSettings, { teamId, finalUnlockedAt: stamp }];
    return this.commit({ ...this.db, teamSettings });
  }

  async completeDoor(
    calendarId: string,
    playerId: string,
    day: number,
    level: Level,
    completedAt: string = new Date().toISOString(),
  ): Promise<DataStore> {
    const existing = this.db.adventEntries.find(
      (e) => e.calendarId === calendarId && e.playerId === playerId && e.day === day,
    );
    let adventEntries: AdventEntry[];
    if (existing) {
      // Nivåbyte: behåll completedAt så att "klarad i tid" inte går förlorad.
      adventEntries = this.db.adventEntries.map((e) => (e.id === existing.id ? { ...e, level } : e));
    } else {
      adventEntries = [
        ...this.db.adventEntries,
        { id: `advent-${uid()}`, calendarId, playerId, day, level, completedAt },
      ];
    }
    return this.commit({ ...this.db, adventEntries });
  }

  async clearDoor(calendarId: string, playerId: string, day: number): Promise<DataStore> {
    const adventEntries = this.db.adventEntries.filter(
      (e) => !(e.calendarId === calendarId && e.playerId === playerId && e.day === day),
    );
    return this.commit({ ...this.db, adventEntries });
  }

  async setAdventAllOpen(teamId: string, open: boolean): Promise<DataStore> {
    const stamp = open ? new Date().toISOString() : null;
    const existing = this.db.teamSettings.find((s) => s.teamId === teamId);
    const teamSettings = existing
      ? this.db.teamSettings.map((s) => (s.teamId === teamId ? { ...s, adventAllOpenAt: stamp } : s))
      : [...this.db.teamSettings, { teamId, finalUnlockedAt: null, adventAllOpenAt: stamp }];
    return this.commit({ ...this.db, teamSettings });
  }

  async setPlayerAgeBand(playerId: string, band: AgeBandId | null): Promise<DataStore> {
    const players = this.db.players.map((p) => (p.id === playerId ? { ...p, ageBand: band } : p));
    return this.commit({ ...this.db, players });
  }

  async addPlayer(player: Player): Promise<DataStore> {
    const taken = this.db.players.some(
      (p) => p.id === player.id || (p.teamId === player.teamId && sameName(p.firstName, player.firstName)),
    );
    if (taken) return snapshot(this.db);
    return this.commit({ ...this.db, players: [...this.db.players, { ...player }] });
  }

  async setPlayersRemoved(playerIds: readonly string[], removed: boolean): Promise<DataStore> {
    const ids = new Set(playerIds);
    const stamp = removed ? new Date().toISOString() : null;
    const players = this.db.players.map((p) => (ids.has(p.id) ? { ...p, removedAt: stamp } : p));
    return this.commit({ ...this.db, players });
  }

  async playersWithPin(): Promise<string[]> {
    return this.pins.playersWithPin();
  }

  async setPin(playerId: string, pin: string): Promise<boolean> {
    if (!this.db.players.some((p) => p.id === playerId)) return false;
    return this.pins.setPin(playerId, pin);
  }

  async checkPin(playerId: string, pin: string): Promise<PinCheckResult> {
    return this.pins.checkPin(playerId, pin);
  }

  async resetPin(playerId: string): Promise<void> {
    await this.pins.resetPin(playerId);
  }

  async reset(): Promise<DataStore> {
    this.db = resetStore();
    return snapshot(this.db);
  }
}

/** Djup(are) kopia så att konsumenter inte muterar det interna lagret. */
function snapshot(db: DataStore): DataStore {
  return {
    clubs: db.clubs.map((c) => ({ ...c })),
    teams: db.teams.map((t) => ({ ...t })),
    players: db.players.map((p) => ({ ...p })),
    weeks: db.weeks.map((w) => ({ ...w })),
    tasks: db.tasks.map((t) => ({ ...t })),
    entries: db.entries.map((e) => ({ ...e })),
    teamSettings: db.teamSettings.map((s) => ({ ...s })),
    adventCalendars: db.adventCalendars.map((c) => ({ ...c })),
    adventDoors: db.adventDoors.map((d) => ({ ...d })),
    adventEntries: db.adventEntries.map((e) => ({ ...e })),
    version: db.version,
  };
}

/**
 * Standardinstans som appen använder. Med VITE_SUPABASE_URL och
 * VITE_SUPABASE_ANON_KEY satta (t.ex. i Vercel) delar alla samma databas;
 * annars sparas allt lokalt i webbläsaren (demo/utveckling).
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const repository: BingoRepository =
  SUPABASE_URL && SUPABASE_KEY ? new SupabaseRepository(SUPABASE_URL, SUPABASE_KEY) : new LocalRepository();
