import { useEffect } from 'react';
import type { AdventEntry, Player } from '../../data/types';
import { ADVENT_DAYS, buildAdventLeaderboard, litDoors } from '../../domain/advent';
import { teamThreshold } from '../../domain/scoring';
import type { getTeamMembers } from '../../domain/selectors';
import { Avatar } from '../Avatar';
import { ChristmasTree } from '../ChristmasTree';
import { IconCrown } from '../icons';

/** Hur ofta Ledartoppen hämtar nytt medan den visas (gemensam databas). */
const LEADERS_REFRESH_MS = 60_000;

export function TeamTree({
  entries,
  members,
  teamSize,
  year,
  today,
}: {
  entries: AdventEntry[];
  members: ReturnType<typeof getTeamMembers>;
  teamSize: number;
  year: number;
  today: number | null;
}) {
  const lit = litDoors(entries, members);
  const threshold = teamThreshold(members);
  const rows = buildAdventLeaderboard(members, entries, year);
  const todaysDone = today
    ? members.filter((p) => p.role === 'player' && entries.some((e) => e.day === today && e.playerId === p.id))
    : [];

  return (
    <>
      <div className="card stack">
        <ChristmasTree lit={lit} />
        <div className="text-center">
          <div className="section-title" style={{ justifyContent: 'center' }}>
            {lit.size} av {ADVENT_DAYS} ljus tända
          </div>
          <p className="section-sub">
            Ett ljus tänds när minst {threshold} av lagets {teamSize} spelare klarat luckan. När alla 24 lyser tänds
            stjärnan i toppen.
          </p>
        </div>
      </div>

      {today && (
        <div className="card stack">
          <div className="section-title" style={{ fontSize: '1rem' }}>
            Dagens lucka ({today}): {todaysDone.length} av {teamSize} klara
          </div>
          {todaysDone.length > 0 ? (
            <div className="row" style={{ flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {todaysDone.map((p) => (
                <Avatar key={p.id} player={p} size="md" />
              ))}
            </div>
          ) : (
            <p className="section-sub">Ingen har klarat dagens lucka än. Bli först!</p>
          )}
        </div>
      )}

      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Julkalenderns topplista
        </div>
        <LeaderList rows={rows} empty="Inga poäng än. Den första luckan avgör!" />
      </div>
    </>
  );
}

/**
 * Ledartoppen: föreningens alla ledare i en egen tävling. Samma luckor och
 * poäng som spelarna, men ledarna påverkar inte lagens granar eller topplistor.
 */
export function LeadersBoard({
  leaders,
  entries,
  teamName,
  year,
  meId,
  refresh,
}: {
  leaders: Player[];
  entries: AdventEntry[];
  teamName: (teamId: string) => string;
  year: number;
  meId: string;
  refresh: () => Promise<void>;
}) {
  // Hämta alla ledares resultat när fliken visas, och sedan med jämna mellanrum.
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), LEADERS_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  // Bara ledare som kommit igång listas; resten sammanfattas på en rad.
  const rows = buildAdventLeaderboard(leaders, entries, year, 'coach').filter((r) => r.doors > 0);
  const active = rows.length;
  const waiting = leaders.length - active;
  const meWaiting = leaders.some((l) => l.id === meId) && !rows.some((r) => r.player.id === meId);

  return (
    <div className="card stack">
      <div>
        <div className="section-title" style={{ fontSize: '1rem' }}>
          🎅 Ledartoppen
        </div>
        <p className="section-sub">
          Föreningens ledare tävlar mot varandra i samma luckor som spelarna. {active} av {leaders.length} ledare är
          igång.
        </p>
      </div>
      <LeaderList
        rows={rows}
        meId={meId}
        meta={(row) => teamName(row.player.teamId)}
        empty="Ingen ledare har klarat en lucka än. Vem tar ledningen?"
      />
      {active > 0 && waiting > 0 && (
        <p className="section-sub" style={{ margin: 0 }}>
          {waiting} ledare har inte klarat någon lucka än
          {meWaiting ? ' – du är en av dem!' : '.'}
        </p>
      )}
    </div>
  );
}

/** Gemensam rad-lista för topplistorna. */
export function LeaderList({
  rows,
  empty,
  meId,
  meta,
}: {
  rows: ReturnType<typeof buildAdventLeaderboard>;
  empty: string;
  meId?: string;
  meta?: (row: ReturnType<typeof buildAdventLeaderboard>[number]) => string;
}) {
  if (rows.length === 0 || rows.every((r) => r.points === 0)) return <p className="section-sub">{empty}</p>;
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));
  return (
    <div className="stack">
      {rows.map((row) => {
        const first = row.rank === 1 && row.points > 0;
        const extra = meta?.(row);
        return (
          <div
            key={row.player.id}
            className={`leader ${first ? 'leader--first' : ''}`}
            style={row.player.id === meId ? { outline: '2px solid var(--color-primary, currentColor)', outlineOffset: 2 } : undefined}
          >
            <div className="leader__rank">
              {first ? <IconCrown className="crown" width={22} height={22} /> : row.rank}
            </div>
            <Avatar player={row.player} size="md" />
            <div className="leader__body">
              <div className="leader__name">{row.player.firstName}</div>
              <div className="leader__meta">
                {extra ? `${extra} · ` : ''}
                {row.doors} {row.doors === 1 ? 'lucka' : 'luckor'}
                {row.onTime > 0 ? ` · ⭐ ${row.onTime}` : ''}
              </div>
              <div className="leader__bar">
                <div className="leader__bar-fill" style={{ width: `${(row.points / maxPoints) * 100}%` }} />
              </div>
            </div>
            <div className="leader__score">
              <div className="leader__points">{row.points}</div>
              <div className="leader__points-label">poäng</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
