import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { repository } from '../data/repository';
import { uid } from '../lib/uid';
import type { DataStore, Level, Task, Week } from '../data/types';
import { FREE_CELL_INDEX } from '../data/types';
import { getActiveWeek, getAdventCalendar, getClubWeeks, getPlayer, getTeamMembers } from '../domain/selectors';
import { getNow } from '../lib/today';
import type { AgeBandId } from '../domain/ageBands';
import { buildSelfAddedPlayer, nameTaken } from '../domain/players';
import { ADVENT_YEAR } from '../data/adventSeed';
import { clearAuth, readAuth, writeAuth } from '../data/localStore';
import { PERSON_GROUPS } from '../data/seed';
import { linkedIds } from '../domain/linkedPlayers';
export const CLUB_ID = 'club-skultuna';

/** Hur ofta lagkompisarnas resultat hämtas medan appen är öppen (gemensam databas). */
const REFRESH_MS = 60_000;

const SAVE_ERROR =
  'Det gick inte att spara. Kontrollera att du har internet och försök igen.';

interface BingoContextValue {
  loading: boolean;
  db: DataStore;
  /** true när alla delar samma databas (Supabase). */
  shared: boolean;

  // Aktuellt läge
  currentPlayerId: string | null;
  selectedTeamId: string | null;
  selectedWeekId: string | null;
  isCoach: boolean;

  // Åtgärder
  login: (playerId: string) => void;
  logout: () => void;
  selectTeam: (teamId: string) => void;
  selectWeek: (weekId: string) => void;
  completeCell: (cellIndex: number, level: Level) => Promise<void>;
  clearCell: (cellIndex: number) => Promise<void>;
  archiveWeek: (weekId: string) => Promise<void>;
  createNextWeek: (theme: string) => Promise<void>;
  updateTask: (taskId: string, patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>) => Promise<void>;
  setFinalUnlocked: (teamId: string, unlocked: boolean) => Promise<void>;
  completeDoor: (day: number, level: Level) => Promise<void>;
  clearDoor: (day: number) => Promise<void>;
  setAdventAllOpen: (teamId: string, open: boolean) => Promise<void>;
  /** Julkalenderns åldersindelning. Spelaren väljer sin egen, coachen kan ändra för laget. */
  setPlayerAgeBand: (playerId: string, band: AgeBandId | null) => Promise<void>;
  /**
   * Lägger till en spelare som saknas i trupplistan och loggar in direkt.
   * `name` kommer från formatSelfAddedName, `birthYear` är null för lag utan år.
   * Returnerar false (och skapar inget) om namnet redan finns i laget.
   */
  addSelf: (teamId: string, name: string, birthYear: number | null) => Promise<boolean>;
  resetDemo: () => Promise<void>;
  /** Hämtar alla ledares adventsresultat (Ledartoppen). Tyst vid fel. */
  refreshLeaders: () => Promise<void>;
}

const BingoContext = createContext<BingoContextValue | null>(null);

/**
 * Gör samma sak för alla spelar-id:n som hör till samma person (t.ex. en ledare i
 * två lag), så att det som klaras i ett lag räknas i alla. Returnerar sista läget.
 */
async function forEachSelf(
  db: DataStore,
  playerId: string,
  save: (id: string) => Promise<DataStore>,
): Promise<DataStore> {
  let next = db;
  for (const id of linkedIds(PERSON_GROUPS, playerId)) {
    if (id === playerId || getPlayer(db, id)) next = await save(id);
  }
  return next;
}

export function BingoProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DataStore | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  // Ladda datalager + ev. sparad inloggning vid start.
  useEffect(() => {
    let active = true;
    setLoadError(false);
    repository
      .getSnapshot()
      .then((snapshot) => {
        if (!active) return;
        setDb(snapshot);
        const savedPlayerId = readAuth();
        const player = savedPlayerId ? getPlayer(snapshot, savedPlayerId) : null;
        if (player) {
          setCurrentPlayerId(player.id);
          setSelectedTeamId(player.teamId);
          setSelectedWeekId(getActiveWeek(snapshot, CLUB_ID)?.id ?? null);
        }
      })
      .catch((err) => {
        console.error('Kunde inte ladda datan', err);
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  /**
   * Kör en åtgärd mot datalagret. Misslyckas den (t.ex. ingen täckning) får
   * spelaren veta det i stället för att tro att luckan är sparad.
   */
  const run = useCallback(async (action: () => Promise<DataStore>) => {
    try {
      setDb(await action());
    } catch (err) {
      console.error(err);
      window.alert(SAVE_ERROR);
    }
  }, []);

  // Gemensam databas: hämta lagkompisarnas resultat när appen kommer fram
  // igen och med jämna mellanrum medan den är öppen. Bara det valda laget
  // hämtas, så att trafiken hålls nere.
  const viewedTeamId = selectedTeamId ?? (db && currentPlayerId ? getPlayer(db, currentPlayerId)?.teamId : null) ?? null;
  const refreshing = useRef(false);
  useEffect(() => {
    if (!repository.shared || !db || !viewedTeamId) return;
    const refresh = async () => {
      if (refreshing.current || document.visibilityState !== 'visible') return;
      refreshing.current = true;
      try {
        setDb(await repository.refresh(viewedTeamId));
      } catch (err) {
        console.warn('Kunde inte uppdatera', err);
      } finally {
        refreshing.current = false;
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
    // db ingår medvetet inte: en uppdatering ska inte starta om timern.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewedTeamId, db !== null]);

  const isCoach = useMemo(() => {
    if (!db || !currentPlayerId) return false;
    return getPlayer(db, currentPlayerId)?.role === 'coach';
  }, [db, currentPlayerId]);

  const login = useCallback(
    (playerId: string) => {
      if (!db) return;
      const player = getPlayer(db, playerId);
      if (!player) return;
      writeAuth(player.id);
      setCurrentPlayerId(player.id);
      setSelectedTeamId(player.teamId);
      setSelectedWeekId(getActiveWeek(db, CLUB_ID)?.id ?? null);
    },
    [db],
  );

  const logout = useCallback(() => {
    clearAuth();
    setCurrentPlayerId(null);
    setSelectedTeamId(null);
    setSelectedWeekId(null);
  }, []);

  const selectTeam = useCallback((teamId: string) => setSelectedTeamId(teamId), []);
  const selectWeek = useCallback((weekId: string) => setSelectedWeekId(weekId), []);

  const completeCell = useCallback(
    async (cellIndex: number, level: Level) => {
      if (!db || !currentPlayerId || !selectedWeekId || cellIndex === FREE_CELL_INDEX) return;
      await run(() =>
        forEachSelf(db, currentPlayerId, (id) => repository.completeCell(selectedWeekId, id, cellIndex, level)),
      );
    },
    [db, currentPlayerId, selectedWeekId, run],
  );

  const clearCell = useCallback(
    async (cellIndex: number) => {
      if (!db || !currentPlayerId || !selectedWeekId) return;
      await run(() => forEachSelf(db, currentPlayerId, (id) => repository.clearCell(selectedWeekId, id, cellIndex)));
    },
    [db, currentPlayerId, selectedWeekId, run],
  );

  const archiveWeek = useCallback(
    async (weekId: string) => run(() => repository.setWeekStatus(weekId, 'archived')),
    [run],
  );

  const createNextWeek = useCallback(
    async (theme: string) => {
      if (!db) return;
      const weeks = getClubWeeks(db, CLUB_ID);
      const nextNumber = weeks.reduce((max, w) => Math.max(max, w.weekNumber), 0) + 1;
      const weekId = `week-${uid()}`;
      const week: Week = {
        id: weekId,
        teamId: null,
        clubId: CLUB_ID,
        weekNumber: nextNumber,
        theme: theme.trim() || `Vecka ${nextNumber}`,
        dateRange: '',
        status: 'active',
      };
      const tasks: Task[] = Array.from({ length: 25 }, (_, cellIndex) => ({
        id: `${weekId}-t${cellIndex}`,
        weekId,
        cellIndex,
        title: cellIndex === FREE_CELL_INDEX ? 'FRI RUTA' : `Ruta ${cellIndex + 1}`,
        levelEasyText: null,
        levelMediumText: null,
        levelHardText: null,
        animationUrl: null,
      }));
      try {
        setDb(await repository.createWeek(week, tasks));
        setSelectedWeekId(weekId);
      } catch (err) {
        console.error(err);
        window.alert(SAVE_ERROR);
      }
    },
    [db],
  );

  const updateTask = useCallback(
    async (taskId: string, patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>) =>
      run(() => repository.updateTask(taskId, patch)),
    [run],
  );

  const setFinalUnlocked = useCallback(
    async (teamId: string, unlocked: boolean) => run(() => repository.setFinalUnlocked(teamId, unlocked)),
    [run],
  );

  const completeDoor = useCallback(
    async (day: number, level: Level) => {
      const calendar = db ? getAdventCalendar(db, CLUB_ID) : null;
      if (!db || !calendar || !currentPlayerId) return;
      const at = getNow().toISOString();
      await run(() => forEachSelf(db, currentPlayerId, (id) => repository.completeDoor(calendar.id, id, day, level, at)));
    },
    [db, currentPlayerId, run],
  );

  const clearDoor = useCallback(
    async (day: number) => {
      const calendar = db ? getAdventCalendar(db, CLUB_ID) : null;
      if (!db || !calendar || !currentPlayerId) return;
      await run(() => forEachSelf(db, currentPlayerId, (id) => repository.clearDoor(calendar.id, id, day)));
    },
    [db, currentPlayerId, run],
  );

  const setAdventAllOpen = useCallback(
    async (teamId: string, open: boolean) => run(() => repository.setAdventAllOpen(teamId, open)),
    [run],
  );

  const setPlayerAgeBand = useCallback(
    async (playerId: string, band: AgeBandId | null) => run(() => repository.setPlayerAgeBand(playerId, band)),
    [run],
  );

  const addSelf = useCallback(
    async (teamId: string, name: string, birthYear: number | null) => {
      if (!db) return false;
      const members = getTeamMembers(db, teamId);
      if (nameTaken(members, name)) return false;
      const player = buildSelfAddedPlayer({
        teamId,
        name,
        birthYear,
        members,
        calendarYear: ADVENT_YEAR,
        unique: uid(),
      });
      let next: DataStore;
      try {
        next = await repository.addPlayer(player);
      } catch (err) {
        console.error(err);
        window.alert(SAVE_ERROR);
        return false;
      }
      setDb(next);
      if (!getPlayer(next, player.id)) return false;
      writeAuth(player.id);
      setCurrentPlayerId(player.id);
      setSelectedTeamId(player.teamId);
      setSelectedWeekId(getActiveWeek(next, CLUB_ID)?.id ?? null);
      return true;
    },
    [db],
  );

  // Stabil funktion (läser db via ref) så att Ledartoppens timer inte startas om vid varje uppdatering.
  const dbRef = useRef(db);
  dbRef.current = db;
  const refreshLeaders = useCallback(async () => {
    const current = dbRef.current;
    if (!repository.shared || !current || document.visibilityState !== 'visible') return;
    const coachIds = current.players.filter((p) => p.role === 'coach').map((p) => p.id);
    try {
      setDb(await repository.refreshAdventEntries(coachIds));
    } catch (err) {
      console.warn('Kunde inte uppdatera Ledartoppen', err);
    }
  }, []);

  const resetDemo = useCallback(async () => {
    if (repository.shared) return; // skulle radera allas resultat
    const next = await repository.reset();
    setDb(next);
    // Behåll inloggningen om spelaren fortfarande finns.
    if (currentPlayerId && !getPlayer(next, currentPlayerId)) logout();
    else setSelectedWeekId(getActiveWeek(next, CLUB_ID)?.id ?? null);
  }, [currentPlayerId, logout]);

  const value = useMemo<BingoContextValue | null>(() => {
    if (!db) return null;
    // Säkerställ giltig lagvald/veckovald för valda vyer.
    const teamId = selectedTeamId ?? getPlayer(db, currentPlayerId)?.teamId ?? null;
    const weekId = selectedWeekId ?? getActiveWeek(db, CLUB_ID)?.id ?? null;
    return {
      loading: false,
      db,
      shared: repository.shared,
      currentPlayerId,
      selectedTeamId: teamId,
      selectedWeekId: weekId,
      isCoach,
      login,
      logout,
      selectTeam,
      selectWeek,
      completeCell,
      clearCell,
      archiveWeek,
      createNextWeek,
      updateTask,
      setFinalUnlocked,
      completeDoor,
      clearDoor,
      setAdventAllOpen,
      setPlayerAgeBand,
      addSelf,
      resetDemo,
      refreshLeaders,
    };
  }, [
    db,
    currentPlayerId,
    selectedTeamId,
    selectedWeekId,
    isCoach,
    login,
    logout,
    selectTeam,
    selectWeek,
    completeCell,
    clearCell,
    archiveWeek,
    createNextWeek,
    updateTask,
    setFinalUnlocked,
    completeDoor,
    clearDoor,
    setAdventAllOpen,
    setPlayerAgeBand,
    addSelf,
    resetDemo,
    refreshLeaders,
  ]);

  if (!value) {
    if (loadError) {
      return (
        <div className="app-loading" style={{ flexDirection: 'column', gap: 12, textAlign: 'center', padding: 24 }}>
          <div>Kunde inte ansluta. Kontrollera att du har internet.</div>
          <button className="btn btn--primary" onClick={() => setLoadAttempt((n) => n + 1)}>
            Försök igen
          </button>
        </div>
      );
    }
    return <div className="app-loading">Laddar…</div>;
  }

  return <BingoContext.Provider value={value}>{children}</BingoContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBingo(): BingoContextValue {
  const ctx = useContext(BingoContext);
  if (!ctx) throw new Error('useBingo måste användas inom BingoProvider');
  return ctx;
}
