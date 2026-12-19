import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { uid } from '../lib/uid';
import type { BingoRepository } from './repository';
import { SEED_VERSION } from './seed';
import { isPinCheckResult, type PinCheckResult } from './pin';
import type { AgeBandId } from '../domain/ageBands';
import {
  FREE_CELL_INDEX,
  type AdventCalendar,
  type AdventDoor,
  type AdventEntry,
  type Club,
  type DataStore,
  type Entry,
  type Level,
  type Player,
  type Task,
  type Team,
  type TeamSettings,
  type Week,
  type WeekStatus,
} from './types';

// ---------------------------------------------------------------------------
// Supabase-implementation av datalagret. Alla spelare delar samma databas, så
// lagets julgran och topplistor visar allas resultat.
//
// Trafiksnålt (gratisplanen har 5 GB/månad):
//   * Vid start hämtas allt en gång.
//   * Därefter hämtar refresh(teamId) bara det valda lagets resultat och
//     inställningar – det är bara det som visas.
//   * Egna ändringar skrivs direkt och läggs in i den lokala kopian.
// ---------------------------------------------------------------------------

const PAGE = 1000; // Supabase returnerar högst 1000 rader per anrop.

type Row = Record<string, unknown>;

export class SupabaseRepository implements BingoRepository {
  readonly shared = true;
  private client: SupabaseClient;
  private db: DataStore | null = null;

  constructor(url: string, key: string) {
    this.client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  // --- Läsning --------------------------------------------------------------

  async getSnapshot(): Promise<DataStore> {
    if (!this.db) this.db = await this.loadAll();
    return snapshot(this.db);
  }

  async refresh(teamId: string | null): Promise<DataStore> {
    if (!this.db) return this.getSnapshot();
    if (!teamId) return snapshot(this.db);

    // Lagets trupp först – lagkompisar kan ha lagt till sig själva eller bytt ålder.
    const playerRows = await this.fetchAll('players', (q) => q.eq('team_id', teamId));
    const teamPlayers = playerRows.map(toPlayer);
    this.db = {
      ...this.db,
      players: [...this.db.players.filter((p) => p.teamId !== teamId), ...teamPlayers],
    };
    const playerIds = teamPlayers.map((p) => p.id);
    if (playerIds.length === 0) return snapshot(this.db);

    const [adventRows, entryRows, settingsRows] = await Promise.all([
      this.fetchAll('advent_entries', (q) => q.in('player_id', playerIds)),
      this.fetchAll('entries', (q) => q.in('player_id', playerIds)),
      this.fetchAll('team_settings', (q) => q.eq('team_id', teamId)),
    ]);

    const inTeam = new Set(playerIds);
    const db = this.db;
    this.db = {
      ...db,
      adventEntries: [
        ...db.adventEntries.filter((e) => !inTeam.has(e.playerId)),
        ...adventRows.map(toAdventEntry),
      ],
      entries: [...db.entries.filter((e) => !inTeam.has(e.playerId)), ...entryRows.map(toEntry)],
      teamSettings: [
        ...db.teamSettings.filter((s) => s.teamId !== teamId),
        ...settingsRows.map(toTeamSettings),
      ],
    };
    return snapshot(this.db);
  }

  async refreshAdventEntries(playerIds: string[]): Promise<DataStore> {
    if (!this.db) return this.getSnapshot();
    if (playerIds.length === 0) return snapshot(this.db);
    const rows = await this.fetchAll('advent_entries', (q) => q.in('player_id', playerIds));
    const wanted = new Set(playerIds);
    const db = this.db;
    this.db = {
      ...db,
      adventEntries: [...db.adventEntries.filter((e) => !wanted.has(e.playerId)), ...rows.map(toAdventEntry)],
    };
    return snapshot(this.db);
  }

  private async loadAll(): Promise<DataStore> {
    const [clubs, teams, players, weeks, tasks, entries, teamSettings, calendars, doors, adventEntries] =
      await Promise.all([
        this.fetchAll('clubs'),
        this.fetchAll('teams'),
        this.fetchAll('players'),
        this.fetchAll('weeks'),
        this.fetchAll('tasks'),
        this.fetchAll('entries'),
        this.fetchAll('team_settings'),
        this.fetchAll('advent_calendars'),
        this.fetchAll('advent_doors'),
        this.fetchAll('advent_entries'),
      ]);
    return {
      clubs: clubs.map(toClub),
      teams: teams.map(toTeam),
      players: players.map(toPlayer),
      weeks: weeks.map(toWeek),
      tasks: tasks.map(toTask),
      entries: entries.map(toEntry),
      teamSettings: teamSettings.map(toTeamSettings),
      adventCalendars: calendars.map(toCalendar),
      adventDoors: doors.map(toDoor),
      adventEntries: adventEntries.map(toAdventEntry),
      version: SEED_VERSION,
    };
  }

  /** Hämtar alla rader (i sidor om 1000), sorterat på id för stabil paginering. */
  private async fetchAll(
    table: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    filter?: (q: any) => any,
  ): Promise<Row[]> {
    const rows: Row[] = [];
    for (let from = 0; ; from += PAGE) {
      let q = this.client.from(table).select('*');
      if (filter) q = filter(q);
      const orderBy = table === 'team_settings' ? 'team_id' : 'id';
      const { data, error } = await q.order(orderBy).range(from, from + PAGE - 1);
      if (error) throw error;
      rows.push(...((data ?? []) as Row[]));
      if (!data || data.length < PAGE) return rows;
    }
  }

  private requireDb(): DataStore {
    if (!this.db) throw new Error('Datalagret är inte laddat ännu.');
    return this.db;
  }

  // --- Sommarbingon ---------------------------------------------------------

  async completeCell(weekId: string, playerId: string, cellIndex: number, level: Level): Promise<DataStore> {
    const db = this.requireDb();
    if (cellIndex === FREE_CELL_INDEX) return snapshot(db); // FRI-rutan lagras aldrig
    const now = new Date().toISOString();
    const match = { week_id: weekId, player_id: playerId, cell_index: cellIndex };

    // Byte av nivå: uppdatera raden och stämpla om tiden (blir "senast klarad").
    let row = await this.updateOne('entries', match, { level, completed_at: now });
    if (!row) {
      row = await this.insertOrUpdate('entries', { id: `entry-${uid()}`, ...match, level, completed_at: now }, match, {
        level,
        completed_at: now,
      });
    }
    const entry = toEntry(row);
    this.db = { ...this.requireDb(), entries: upsertBy(this.requireDb().entries, entry, sameCell) };
    return snapshot(this.db);
  }

  async clearCell(weekId: string, playerId: string, cellIndex: number): Promise<DataStore> {
    const { error } = await this.client
      .from('entries')
      .delete()
      .match({ week_id: weekId, player_id: playerId, cell_index: cellIndex });
    if (error) throw error;
    const db = this.requireDb();
    this.db = {
      ...db,
      entries: db.entries.filter(
        (e) => !(e.weekId === weekId && e.playerId === playerId && e.cellIndex === cellIndex),
      ),
    };
    return snapshot(this.db);
  }

  async setWeekStatus(weekId: string, status: WeekStatus): Promise<DataStore> {
    const { error } = await this.client.from('weeks').update({ status }).eq('id', weekId);
    if (error) throw error;
    const db = this.requireDb();
    this.db = { ...db, weeks: db.weeks.map((w) => (w.id === weekId ? { ...w, status } : w)) };
    return snapshot(this.db);
  }

  async createWeek(week: Week, tasks: Task[]): Promise<DataStore> {
    // En ny aktiv vecka arkiverar tidigare aktiv(a) veckor i samma klubb.
    const archive = await this.client
      .from('weeks')
      .update({ status: 'archived' })
      .eq('club_id', week.clubId)
      .eq('status', 'active');
    if (archive.error) throw archive.error;

    const insertWeek = await this.client.from('weeks').insert(fromWeek(week));
    if (insertWeek.error) throw insertWeek.error;
    const insertTasks = await this.client.from('tasks').insert(tasks.map(fromTask));
    if (insertTasks.error) throw insertTasks.error;

    const db = this.requireDb();
    const weeks = db.weeks.map((w) =>
      w.clubId === week.clubId && w.status === 'active' ? { ...w, status: 'archived' as const } : w,
    );
    this.db = { ...db, weeks: [...weeks, week], tasks: [...db.tasks, ...tasks] };
    return snapshot(this.db);
  }

  async updateTask(
    taskId: string,
    patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>,
  ): Promise<DataStore> {
    const row: Row = {};
    if ('title' in patch) row.title = patch.title;
    if ('levelEasyText' in patch) row.level_easy_text = patch.levelEasyText;
    if ('levelMediumText' in patch) row.level_medium_text = patch.levelMediumText;
    if ('levelHardText' in patch) row.level_hard_text = patch.levelHardText;
    if ('animationUrl' in patch) row.animation_url = patch.animationUrl;
    const { error } = await this.client.from('tasks').update(row).eq('id', taskId);
    if (error) throw error;
    const db = this.requireDb();
    this.db = { ...db, tasks: db.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) };
    return snapshot(this.db);
  }

  async setFinalUnlocked(teamId: string, unlocked: boolean): Promise<DataStore> {
    const stamp = unlocked ? new Date().toISOString() : null;
    return this.saveTeamSettings(teamId, { final_unlocked_at: stamp }, { finalUnlockedAt: stamp });
  }

  // --- Julkalendern ---------------------------------------------------------

  async completeDoor(
    calendarId: string,
    playerId: string,
    day: number,
    level: Level,
    completedAt: string = new Date().toISOString(),
  ): Promise<DataStore> {
    const match = { calendar_id: calendarId, player_id: playerId, day };
    // Nivåbyte: behåll completed_at så att "klarad i tid" inte går förlorad.
    let row = await this.updateOne('advent_entries', match, { level });
    if (!row) {
      row = await this.insertOrUpdate(
        'advent_entries',
        { id: `advent-${uid()}`, ...match, level, completed_at: completedAt },
        match,
        { level },
      );
    }
    const entry = toAdventEntry(row);
    const db = this.requireDb();
    this.db = { ...db, adventEntries: upsertBy(db.adventEntries, entry, sameDoor) };
    return snapshot(this.db);
  }

  async clearDoor(calendarId: string, playerId: string, day: number): Promise<DataStore> {
    const { error } = await this.client
      .from('advent_entries')
      .delete()
      .match({ calendar_id: calendarId, player_id: playerId, day });
    if (error) throw error;
    const db = this.requireDb();
    this.db = {
      ...db,
      adventEntries: db.adventEntries.filter(
        (e) => !(e.calendarId === calendarId && e.playerId === playerId && e.day === day),
      ),
    };
    return snapshot(this.db);
  }

  async setAdventAllOpen(teamId: string, open: boolean): Promise<DataStore> {
    const stamp = open ? new Date().toISOString() : null;
    return this.saveTeamSettings(teamId, { advent_all_open_at: stamp }, { adventAllOpenAt: stamp });
  }

  // --- Spelare --------------------------------------------------------------

  async setPlayerAgeBand(playerId: string, band: AgeBandId | null): Promise<DataStore> {
    const { error } = await this.client.from('players').update({ age_band: band }).eq('id', playerId);
    if (error) throw error;
    const db = this.requireDb();
    this.db = { ...db, players: db.players.map((p) => (p.id === playerId ? { ...p, ageBand: band } : p)) };
    return snapshot(this.db);
  }

  async addPlayer(player: Player): Promise<DataStore> {
    const { data, error } = await this.client
      .from('players')
      .insert({
        id: player.id,
        team_id: player.teamId,
        first_name: player.firstName,
        color: player.color,
        role: player.role,
        age_band: player.ageBand ?? null,
      })
      .select()
      .single();
    if (error) {
      // Namnet finns redan i laget (någon hann före): hämta laget och skapa inget.
      if (error.code === '23505') return this.refresh(player.teamId);
      throw error;
    }
    const db = this.requireDb();
    this.db = { ...db, players: [...db.players, toPlayer(data as Row)] };
    return snapshot(this.db);
  }

  async setPlayersRemoved(playerIds: readonly string[], removed: boolean): Promise<DataStore> {
    const stamp = removed ? new Date().toISOString() : null;
    const ids = [...new Set(playerIds)];
    // Kräver kolumnen removed_at (supabase/laglista.sql). Små omgångar så att adressen inte blir för lång.
    for (let i = 0; i < ids.length; i += 50) {
      const { error } = await this.client.from('players').update({ removed_at: stamp }).in('id', ids.slice(i, i + 50));
      if (error) throw error;
    }
    const set = new Set(ids);
    const db = this.requireDb();
    this.db = { ...db, players: db.players.map((p) => (set.has(p.id) ? { ...p, removedAt: stamp } : p)) };
    return snapshot(this.db);
  }

  // --- Personlig kod (PIN) ---------------------------------------------------
  // Bara via databasfunktionerna i supabase/pin.sql; tabellen player_pins går
  // inte att läsa från appen. Koden skickas till funktionen och glöms sedan.

  async playersWithPin(): Promise<string[]> {
    const { data, error } = await this.client.rpc('players_with_pin');
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error('Oväntat svar från players_with_pin.');
    // "setof text" kommer som en lista med strängar (äldre API-versioner: objekt).
    return (data as unknown[]).map((v) =>
      typeof v === 'string' ? v : String((v as Record<string, unknown>)?.players_with_pin ?? ''),
    ).filter(Boolean);
  }

  async setPin(playerId: string, pin: string): Promise<boolean> {
    const { data, error } = await this.client.rpc('set_player_pin', { p_player_id: playerId, p_pin: pin });
    if (error) throw error;
    return data === true;
  }

  async checkPin(playerId: string, pin: string): Promise<PinCheckResult> {
    const { data, error } = await this.client.rpc('check_player_pin', { p_player_id: playerId, p_pin: pin });
    if (error) throw error;
    if (!isPinCheckResult(data)) throw new Error('Oväntat svar från check_player_pin.');
    return data;
  }

  async resetPin(playerId: string): Promise<void> {
    const { error } = await this.client.rpc('reset_player_pin', { p_player_id: playerId });
    if (error) throw error;
  }

  /** Nollställning finns inte mot den delade databasen – den skulle radera allas resultat. */
  async reset(): Promise<DataStore> {
    throw new Error('Nollställning är avstängd när appen använder den gemensamma databasen.');
  }

  // --- Hjälpare -------------------------------------------------------------

  private async saveTeamSettings(
    teamId: string,
    row: Row,
    patch: Partial<TeamSettings>,
  ): Promise<DataStore> {
    const { data, error } = await this.client
      .from('team_settings')
      .upsert({ team_id: teamId, ...row }, { onConflict: 'team_id' })
      .select()
      .single();
    if (error) throw error;
    const saved = data ? toTeamSettings(data as Row) : { teamId, finalUnlockedAt: null, ...patch };
    const db = this.requireDb();
    this.db = {
      ...db,
      teamSettings: [...db.teamSettings.filter((s) => s.teamId !== teamId), saved],
    };
    return snapshot(this.db);
  }

  /** Uppdaterar en befintlig rad. Returnerar raden, eller null om den inte fanns. */
  private async updateOne(table: string, match: Row, values: Row): Promise<Row | null> {
    const { data, error } = await this.client.from(table).update(values).match(match).select();
    if (error) throw error;
    return data && data.length > 0 ? (data[0] as Row) : null;
  }

  /**
   * Lägger till en rad. Om någon annan flik/enhet hann före (unik-krock) blir
   * det i stället en uppdatering av den raden.
   */
  private async insertOrUpdate(table: string, values: Row, match: Row, onExisting: Row): Promise<Row> {
    const { data, error } = await this.client.from(table).insert(values).select().single();
    if (!error && data) return data as Row;
    if (error && error.code === '23505') {
      const row = await this.updateOne(table, match, onExisting);
      if (row) return row;
    }
    throw error ?? new Error('Kunde inte spara.');
  }
}

// ---------------------------------------------------------------------------
// Mappning snake_case (databas) ↔ camelCase (app)
// ---------------------------------------------------------------------------

const str = (v: unknown): string => (v == null ? '' : String(v));
const strOrNull = (v: unknown): string | null => (v == null ? null : String(v));

const toClub = (r: Row): Club => ({ id: str(r.id), name: str(r.name) });

const toTeam = (r: Row): Team => ({
  id: str(r.id),
  clubId: str(r.club_id),
  name: str(r.name),
  joinCode: str(r.join_code),
});

const toPlayer = (r: Row): Player => ({
  id: str(r.id),
  teamId: str(r.team_id),
  firstName: str(r.first_name),
  color: str(r.color),
  role: r.role === 'coach' ? 'coach' : 'player',
  ageBand: (r.age_band ?? null) as AgeBandId | null,
  removedAt: strOrNull(r.removed_at),
});

const toWeek = (r: Row): Week => ({
  id: str(r.id),
  teamId: strOrNull(r.team_id),
  clubId: str(r.club_id),
  weekNumber: Number(r.week_number),
  theme: str(r.theme),
  dateRange: str(r.date_range),
  status: r.status as WeekStatus,
});

const fromWeek = (w: Week): Row => ({
  id: w.id,
  team_id: w.teamId,
  club_id: w.clubId,
  week_number: w.weekNumber,
  theme: w.theme,
  date_range: w.dateRange,
  status: w.status,
});

const toTask = (r: Row): Task => ({
  id: str(r.id),
  weekId: str(r.week_id),
  cellIndex: Number(r.cell_index),
  title: str(r.title),
  levelEasyText: strOrNull(r.level_easy_text),
  levelMediumText: strOrNull(r.level_medium_text),
  levelHardText: strOrNull(r.level_hard_text),
  animationUrl: strOrNull(r.animation_url),
});

const fromTask = (t: Task): Row => ({
  id: t.id,
  week_id: t.weekId,
  cell_index: t.cellIndex,
  title: t.title,
  level_easy_text: t.levelEasyText,
  level_medium_text: t.levelMediumText,
  level_hard_text: t.levelHardText,
  animation_url: t.animationUrl,
});

const toEntry = (r: Row): Entry => ({
  id: str(r.id),
  weekId: str(r.week_id),
  playerId: str(r.player_id),
  cellIndex: Number(r.cell_index),
  level: r.level as Level,
  completedAt: str(r.completed_at),
});

const toTeamSettings = (r: Row): TeamSettings => ({
  teamId: str(r.team_id),
  finalUnlockedAt: strOrNull(r.final_unlocked_at),
  adventAllOpenAt: strOrNull(r.advent_all_open_at),
});

const toCalendar = (r: Row): AdventCalendar => ({
  id: str(r.id),
  clubId: str(r.club_id),
  year: Number(r.year),
  title: str(r.title),
});

const toDoor = (r: Row): AdventDoor => ({
  id: str(r.id),
  calendarId: str(r.calendar_id),
  day: Number(r.day),
  title: str(r.title),
  emoji: str(r.emoji),
  intro: str(r.intro),
  place: r.place as AdventDoor['place'],
  howTo: Array.isArray(r.how_to) ? (r.how_to as unknown[]).map(String) : [],
  tip: strOrNull(r.tip),
  art: strOrNull(r.art),
  levelEasyText: str(r.level_easy_text),
  levelMediumText: str(r.level_medium_text),
  levelHardText: str(r.level_hard_text),
});

const toAdventEntry = (r: Row): AdventEntry => ({
  id: str(r.id),
  calendarId: str(r.calendar_id),
  playerId: str(r.player_id),
  day: Number(r.day),
  level: r.level as Level,
  completedAt: str(r.completed_at),
});

const sameCell = (a: Entry, b: Entry) =>
  a.weekId === b.weekId && a.playerId === b.playerId && a.cellIndex === b.cellIndex;

const sameDoor = (a: AdventEntry, b: AdventEntry) =>
  a.calendarId === b.calendarId && a.playerId === b.playerId && a.day === b.day;

function upsertBy<T>(list: T[], item: T, same: (a: T, b: T) => boolean): T[] {
  return list.some((x) => same(x, item)) ? list.map((x) => (same(x, item) ? item : x)) : [...list, item];
}

/** Kopia så att konsumenter inte muterar det interna lagret. */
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
