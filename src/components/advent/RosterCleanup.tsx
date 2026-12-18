// Tränarvyn: rensa laglistan. Spelare som gjort färre än två luckor tas bort ur
// laglistan, så att lagets julgran räknar med dem som är med. Inget raderas och
// coachen kan ta tillbaka en spelare. Spelaren själv kommer tillbaka genom att
// lägga till sig igen vid inloggningen (src/domain/rosterCleanup.ts).

import { useState } from 'react';
import { CLUB_ID, useBingo } from '../../state/BingoProvider';
import type { AdventEntry, DataStore, Player, Team } from '../../data/types';
import { isSelfAddedPlayerId } from '../../data/seed';
import { getAdventCalendar, getRemovedPlayers, getTeamAdventEntries, getTeamMembers } from '../../domain/selectors';
import { MIN_DOORS_TO_STAY_TEXT as MIN, cleanupCandidates, doorsByPlayer } from '../../domain/rosterCleanup';
import { litDoors } from '../../domain/advent';
import { teamThreshold } from '../../domain/scoring';

const SAVE_ERROR = 'Det gick inte att spara. Kontrollera internet och försök igen.';

const luckor = (n: number) => `${n} ${n === 1 ? 'lucka' : 'luckor'}`;

function teamEntries(db: DataStore, teamId: string): AdventEntry[] {
  const calendar = getAdventCalendar(db, CLUB_ID);
  if (!calendar) return [];
  // Även borttagnas luckor, så att antalet syns i listan "Borttagna".
  const ids = new Set(db.players.filter((p) => p.teamId === teamId).map((p) => p.id));
  return db.adventEntries.filter((e) => e.calendarId === calendar.id && ids.has(e.playerId));
}

/** Lagets julgran med en given laglista: hur många spelare, tröskeln och hur många ljus som lyser. */
function treeWith(members: readonly Player[], entries: readonly AdventEntry[]) {
  return {
    players: members.filter((m) => m.role === 'player').length,
    threshold: teamThreshold(members),
    lit: litDoors(entries, members).size,
  };
}

/** Hopfällbar del per lag under Coach → Julkalendern. */
export function RosterCleanup({ team }: { team: Team }) {
  const { db, setPlayersRemoved } = useBingo();
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const calendar = getAdventCalendar(db, CLUB_ID);
  const members = getTeamMembers(db, team.id);
  const entries = calendar ? getTeamAdventEntries(db, calendar.id, team.id) : [];
  const candidates = cleanupCandidates(members, entries);
  const chosen = candidates.filter((c) => !kept.has(c.player.id));
  const removed = getRemovedPlayers(db, team.id);
  const doors = doorsByPlayer(teamEntries(db, team.id));

  if (members.every((m) => m.role !== 'player') && removed.length === 0) return null;

  const chosenIds = new Set(chosen.map((c) => c.player.id));
  const now = treeWith(members, entries);
  const after = treeWith(
    members.filter((m) => !chosenIds.has(m.id)),
    entries,
  );

  async function change(ids: string[], remove: boolean, done: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await setPlayersRemoved(ids, remove);
      setConfirming(false);
      setKept(new Set());
      setFeedback({ ok: true, text: done });
    } catch (err) {
      console.warn('Kunde inte ändra laglistan', err);
      setFeedback({ ok: false, text: SAVE_ERROR });
    } finally {
      setBusy(false);
    }
  }

  const toggle = (id: string) =>
    setKept((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <details className="band-list pin-list roster-cleanup">
      <summary>
        <span className="grow">Laglistan</span>
        <span className={`tag ${candidates.length > 0 ? 'tag--code' : ''}`}>
          {candidates.length > 0
            ? `${candidates.length} har gjort färre än ${MIN} luckor`
            : `Alla har gjort minst ${MIN} luckor`}
        </span>
      </summary>
      <div className="band-list__rows">
        <p className="roster-cleanup__text">
          {now.players} spelare i laglistan. Ett ljus i julgranen tänds när {now.threshold} av dem klarat luckan. Nu
          lyser {now.lit} av 24.
        </p>

        {candidates.length > 0 && (
          <>
            <p className="roster-cleanup__text">
              De här har gjort färre än {MIN} luckor. Tar du bort dem ur laglistan räknas julgranen om
              direkt, även för luckor som redan varit. Bocka ur den som ska stå kvar.
            </p>
            {candidates.map(({ player, doors: n }) => (
              <label key={player.id} className="band-list__row roster-cleanup__row">
                <input
                  type="checkbox"
                  checked={!kept.has(player.id)}
                  onChange={() => toggle(player.id)}
                  disabled={busy}
                />
                <span className="grow">
                  {player.firstName}
                  {isSelfAddedPlayerId(player.id) && <span className="band-list__self"> (tillagd själv)</span>}
                </span>
                <span className="pin-list__status">{luckor(n)}</span>
              </label>
            ))}
            {chosen.length > 0 && (
              <p className="roster-cleanup__text roster-cleanup__after">
                Efter: {after.players} spelare, ett ljus tänds när {after.threshold} klarat luckan och {after.lit} av 24
                lyser.
              </p>
            )}
            {!confirming ? (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={chosen.length === 0 || busy}
                onClick={() => {
                  setFeedback(null);
                  setConfirming(true);
                }}
              >
                Ta bort {chosen.length} ur laglistan
              </button>
            ) : (
              <div className="pin-list__confirm" role="group" aria-label={`Bekräfta borttagning i ${team.name}`}>
                <span className="grow">
                  Ta bort {chosen.length} spelare ur {team.name}? De kan lägga
                  till sig igen vid inloggningen, och det de redan klarat finns kvar.
                </span>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  disabled={busy}
                  aria-busy={busy || undefined}
                  onClick={() =>
                    void change(
                      chosen.map((c) => c.player.id),
                      true,
                      `${chosen.length} borttagna. Julgranen räknar nu med ${after.players} spelare.`,
                    )
                  }
                >
                  {busy ? 'Tar bort…' : 'Ta bort'}
                </button>
                <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setConfirming(false)}>
                  Avbryt
                </button>
              </div>
            )}
          </>
        )}

        {feedback && (
          <div
            className={`pin-list__feedback${feedback.ok ? '' : ' pin-list__feedback--error'}`}
            role={feedback.ok ? 'status' : 'alert'}
          >
            {feedback.text}
          </div>
        )}

        {removed.length > 0 && (
          <>
            <div className="roster-cleanup__heading">Borttagna ({removed.length})</div>
            {removed.map((p) => (
              <div key={p.id} className="band-list__row pin-list__row">
                <span className="grow">{p.firstName}</span>
                <span className="pin-list__status">{luckor(doors.get(p.id) ?? 0)}</span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm pin-list__reset"
                  disabled={busy}
                  onClick={() => void change([p.id], false, `${p.firstName} är med i laglistan igen.`)}
                  aria-label={`Ta tillbaka ${p.firstName} i ${team.name}`}
                >
                  Ta tillbaka
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </details>
  );
}

/** Rensa alla lag på en gång (överst under Coach → Julkalendern). */
export function RosterCleanupAll({ teams }: { teams: readonly Team[] }) {
  const { db, setPlayersRemoved } = useBingo();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const calendar = getAdventCalendar(db, CLUB_ID);
  const perTeam = teams
    .map((team) => ({
      team,
      ids: cleanupCandidates(
        getTeamMembers(db, team.id),
        calendar ? getTeamAdventEntries(db, calendar.id, team.id) : [],
      ).map((c) => c.player.id),
    }))
    .filter((t) => t.ids.length > 0);
  const total = perTeam.reduce((sum, t) => sum + t.ids.length, 0);

  if (total === 0 && !feedback) return null;

  async function removeAll() {
    setBusy(true);
    setFeedback(null);
    try {
      await setPlayersRemoved(
        perTeam.flatMap((t) => t.ids),
        true,
      );
      setConfirming(false);
      setFeedback({ ok: true, text: `${total} spelare borttagna. Lagens julgranar är uträknade på nytt.` });
    } catch (err) {
      console.warn('Kunde inte ändra laglistorna', err);
      setFeedback({ ok: false, text: SAVE_ERROR });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="team-advent roster-cleanup-all">
      <div style={{ fontWeight: 700 }}>Rensa laglistorna</div>
      {total > 0 && (
        <>
          <p className="roster-cleanup__text">
            {total} spelare i {perTeam.length} lag har gjort färre än {MIN} luckor (
            {perTeam.map((t) => `${t.team.name} ${t.ids.length}`).join(', ')}). Tas de bort ur laglistorna räknar
            julgranarna bara med dem som är med, och ljusen för luckor som redan varit tänds om tröskeln nås. Inget
            raderas. Vill du välja själv gör du det under <strong>Laglistan</strong> i varje lag.
          </p>
          {!confirming ? (
            <button
              type="button"
              className="btn btn--ghost btn--block"
              disabled={busy}
              onClick={() => {
                setFeedback(null);
                setConfirming(true);
              }}
            >
              Ta bort {total} spelare ur alla lag
            </button>
          ) : (
            <div className="pin-list__confirm" role="group" aria-label="Bekräfta rensning av alla lag">
              <span className="grow">
                Ta bort {total} spelare ur {perTeam.length} lag? De kan lägga till sig igen vid inloggningen, och det de
                redan klarat finns kvar.
              </span>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                disabled={busy}
                aria-busy={busy || undefined}
                onClick={() => void removeAll()}
              >
                {busy ? 'Tar bort…' : 'Ta bort'}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setConfirming(false)}>
                Avbryt
              </button>
            </div>
          )}
        </>
      )}
      {feedback && (
        <div
          className={`pin-list__feedback${feedback.ok ? '' : ' pin-list__feedback--error'}`}
          role={feedback.ok ? 'status' : 'alert'}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
