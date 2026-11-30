import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import type { AdventEntry, Player } from '../data/types';
import {
  ADVENT_DAYS,
  adventEndKey,
  adventScore,
  buildAdventLeaderboard,
  dateKey,
  daysUntilDoor,
  doorCompletionCount,
  isAdventOver,
  isDoorEditable,
  isDoorOpen,
  isOnTime,
  litDoors,
  todaysDoor,
} from '../domain/advent';
import { teamThreshold } from '../domain/scoring';
import { AGE_BANDS, ageBandLabel, doorForBand, type AgeBandId } from '../domain/ageBands';
import {
  adventAllOpenFor,
  getAdventCalendar,
  getAdventDoors,
  getPlayer,
  getPlayerAdventEntries,
  getTeam,
  getTeamAdventEntries,
  getTeamMembers,
} from '../domain/selectors';
import { getNow, isSimulatedDate, setSimulatedDate } from '../lib/today';
import { BETA } from '../beta/config';
import { Avatar } from '../components/Avatar';
import { ChristmasTree } from '../components/ChristmasTree';
import { DoorSheet } from '../components/DoorSheet';
import { IconCrown, IconLock } from '../components/icons';
import { Celebration, CountUp, Snowfall, type CelebrationInfo } from '../components/motion';
import { LEVEL_POINTS } from '../data/types';
import { doorImage } from '../data/adventImages';

// Luckornas placering i ett 5 × 5-rutnät (som bingobrickan). Lucka 24 är dubbelt
// så bred, så 23 + 2 = 25 rutor. Ordningen är blandad, som i en riktig kalender.
const DOOR_ORDER = [9, 3, 17, 12, 21, 5, 14, 1, 19, 8, 16, 24, 6, 11, 22, 10, 2, 13, 18, 7, 20, 15, 4, 23];

type Tab = 'mine' | 'team' | 'leaders';

/** Hur ofta Ledartoppen hämtar nytt medan den visas (gemensam databas). */
const LEADERS_REFRESH_MS = 60_000;

/** Testdatum att välja mellan i betaversionen. */
const BETA_DATES: Array<[string, string]> = [
  ['2026-11-30', '30 november (innan start)'],
  ...Array.from({ length: 24 }, (_, i): [string, string] => [
    `2026-12-${String(i + 1).padStart(2, '0')}`,
    i === 23 ? '24 december (julafton)' : `${i + 1} december`,
  ]),
  ['2026-12-28', '28 december (mellandagarna)'],
  ['2027-01-07', '7 januari (kalendern stängd)'],
];

export function AdventScreen() {
  const { db, currentPlayerId, selectedTeamId, completeDoor, clearDoor, setPlayerAgeBand, refreshLeaders } = useBingo();
  const [tab, setTab] = useState<Tab>('mine');
  const [choosingBand, setChoosingBand] = useState(false);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [openingDay, setOpeningDay] = useState<number | null>(null);
  const [shakingDay, setShakingDay] = useState<number | null>(null);
  const [justDone, setJustDone] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  const endCelebration = useCallback(() => setCelebration(null), []);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const openTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const now = getNow();
  const todayKey = dateKey(now);
  const simulated = isSimulatedDate();

  const calendar = getAdventCalendar(db, CLUB_ID);
  const player = getPlayer(db, currentPlayerId);
  const team = getTeam(db, selectedTeamId);

  const myEntries = useMemo(
    () => (calendar && player ? getPlayerAdventEntries(db, calendar.id, player.id) : []),
    [db, calendar, player],
  );
  const teamEntries = useMemo(
    () => (calendar && team ? getTeamAdventEntries(db, calendar.id, team.id) : []),
    [db, calendar, team],
  );

  if (!calendar || !player || !team) return null;

  const year = calendar.year;
  // Åldersindelningen byter bara texterna på luckorna. Poäng och granen är desamma för alla.
  const band: AgeBandId | null = player.ageBand ?? null;
  const doors = getAdventDoors(db, calendar.id).map((d) => doorForBand(d, band));
  const doorByDay = new Map(doors.map((d) => [d.day, d]));
  const myByDay = new Map<number, AdventEntry>(myEntries.map((e) => [e.day, e]));
  const score = adventScore(myEntries, year);

  const allOpen = adventAllOpenFor(db, player.teamId);
  const today = todaysDoor(year, todayKey);
  const daysToStart = daysUntilDoor(year, 1, now);
  const over = isAdventOver(year, todayKey);
  const afterXmas = todayKey > `${year}-12-24` && !over;

  const members = getTeamMembers(db, team.id);
  const teamSize = members.filter((p) => p.role === 'player').length;
  const playerTeamMembers = getTeamMembers(db, player.teamId);
  const playerTeamEntries = calendar ? getTeamAdventEntries(db, calendar.id, player.teamId) : [];

  const openDoor = openDay !== null ? doorByDay.get(openDay) ?? null : null;

  // Indelningen kommer från trupplistan. Väljaren visas bara om den saknas eller spelaren vill byta.
  const showPicker = band === null || choosingBand;
  const pickBand = (next: AgeBandId) => {
    void setPlayerAgeBand(player.id, next);
    setChoosingBand(false);
  };

  const handleDoor = (day: number) => {
    const opened = isDoorOpen(year, day, todayKey, allOpen);
    window.clearTimeout(openTimer.current);
    if (myByDay.has(day)) {
      setOpenDay(day);
      return;
    }
    if (!opened) {
      // Låst lucka: den skakar till innan nedräkningen visas.
      setShakingDay(day);
      openTimer.current = window.setTimeout(() => {
        setShakingDay(null);
        setOpenDay(day);
      }, 450);
      return;
    }
    // Luckan svänger upp på sina gångjärn innan utmaningen visas.
    setOpeningDay(day);
    openTimer.current = window.setTimeout(() => {
      setOpeningDay(null);
      setOpenDay(day);
    }, 520);
  };

  return (
    <div className="stack">
      <div className="advent-hero">
        <Snowfall />
        <div className="advent-hero__eyebrow">{team.name}</div>
        <div className="advent-hero__title">
          {calendar.title} {year}
        </div>
        <p className="advent-hero__sub">
          {over
            ? 'Kalendern är stängd. Tack för en fin december!'
            : afterXmas
              ? `God jul! Missade luckor går att klara fram till trettondedag jul (${adventEndKey(year).slice(8)}/1).`
              : today
                ? `Lucka ${today} är öppen. En ny utmaning varje dag fram till julafton.`
                : allOpen
                  ? 'Alla luckor är öppnade av er coach. Kör så det ryker!'
                  : daysToStart === 1
                    ? 'Första luckan öppnas i morgon!'
                    : `Första luckan öppnas 1 december, om ${daysToStart} dagar.`}
        </p>
        {BETA ? (
          <label className="advent-hero__datebar">
            <span>Testa som om det vore</span>
            <select
              id="beta-date"
              className="advent-hero__select"
              value={simulated ? todayKey : 'idag'}
              onChange={(e) => {
                setSimulatedDate(e.target.value === 'idag' ? null : e.target.value);
                setOpenDay(null);
                rerender();
              }}
            >
              <option value="idag">idag ({dateKey(new Date())})</option>
              {BETA_DATES.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
              {simulated && !BETA_DATES.some(([k]) => k === todayKey) && <option value={todayKey}>{todayKey}</option>}
            </select>
          </label>
        ) : (
          simulated && <span className="advent-hero__sim">Låtsasdatum: {todayKey}</span>
        )}
      </div>

      <div className="segmented" role="tablist" aria-label="Visa">
        <button role="tab" aria-selected={tab === 'mine'} onClick={() => setTab('mine')}>
          Min kalender
        </button>
        <button role="tab" aria-selected={tab === 'team'} onClick={() => setTab('team')}>
          Lagets julgran
        </button>
        <button role="tab" aria-selected={tab === 'leaders'} onClick={() => setTab('leaders')}>
          Ledartoppen
        </button>
      </div>

      {tab === 'mine' && showPicker ? (
        <AgeBandPicker
          current={band}
          onPick={pickBand}
          onCancel={band !== null ? () => setChoosingBand(false) : undefined}
        />
      ) : tab === 'mine' ? (
        <>
          <div className="stat-row">
            <div className="stat">
              <div className="stat__value">
                <CountUp value={score.doors} />/{ADVENT_DAYS}
              </div>
              <div className="stat__label">Luckor</div>
            </div>
            <div className="stat">
              <div className="stat__value">
                <CountUp value={score.points} />
              </div>
              <div className="stat__label">Poäng</div>
            </div>
            <div className="stat">
              <div className="stat__value">
                ⭐ <CountUp value={score.onTime} />
              </div>
              <div className="stat__label">I tid</div>
            </div>
          </div>

          {player.role === 'coach' && (
            <p className="section-sub text-center" style={{ margin: 0 }}>
              Som ledare tävlar du i <strong>Ledartoppen</strong> mot föreningens andra ledare. Dina luckor räknas
              inte i lagets julgran.
            </p>
          )}

          {band && (
            <div className="band-line">
              <span>Utmaningar för {ageBandLabel(band)}</span>
              <span aria-hidden>·</span>
              <button className="link-btn" onClick={() => setChoosingBand(true)}>
                Byt
              </button>
            </div>
          )}

          <div className="advent-grid" role="group" aria-label="Adventskalender">
            {DOOR_ORDER.map((day, index) => {
              const door = doorByDay.get(day);
              if (!door) return null;
              const entry = myByDay.get(day);
              const opened = isDoorOpen(year, day, todayKey, allOpen);
              const classes = [
                'door',
                `door--v${day % 3}`,
                day === ADVENT_DAYS ? 'door--wide' : '',
                !opened ? 'door--locked' : '',
                entry ? `door--done door--${entry.level}` : '',
                day === today ? 'door--today' : '',
                openingDay === day ? 'door--opening' : '',
                shakingDay === day ? 'door--shake' : '',
                justDone === day ? 'door--just-done' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={day}
                  className={classes}
                  style={{ '--i': index } as React.CSSProperties}
                  onClick={() => handleDoor(day)}
                  aria-label={`Lucka ${day}${!opened ? ', inte öppnad än' : entry ? `, ${door.title}, klarad` : ', öppna'}`}
                >
                  {entry ? (
                    <>
                      {doorImage(day) ? (
                        <img className="door__img" src={doorImage(day)!} alt="" aria-hidden />
                      ) : (
                        <span className="door__emoji" aria-hidden>
                          {door.emoji}
                        </span>
                      )}
                      <span className="door__day">{day}</span>
                      {day === ADVENT_DAYS && <span className="door__title">{door.title}</span>}
                      {isOnTime(entry, year) && (
                        <span className="door__star" aria-hidden>
                          ⭐
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="door__num">{day}</span>
                      {!opened && <IconLock className="door__lock" width={12} height={12} />}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <div className="card">
            <div className="legend">
              <span className="legend__item">
                <span className="legend__swatch" style={{ background: 'var(--level-easy)' }} /> Lätt · 1p
              </span>
              <span className="legend__item">
                <span className="legend__swatch" style={{ background: 'var(--level-medium)' }} /> Medel · 2p
              </span>
              <span className="legend__item">
                <span className="legend__swatch" style={{ background: 'var(--level-hard)' }} /> Svår · 3p
              </span>
              <span className="legend__item">⭐ Samma dag · +1p</span>
            </div>
          </div>
        </>
      ) : tab === 'leaders' ? (
        <LeadersBoard
          leaders={db.players.filter(
            (p) => p.role === 'coach' && db.teams.some((t) => t.id === p.teamId && t.clubId === CLUB_ID),
          )}
          entries={db.adventEntries.filter((e) => e.calendarId === calendar.id)}
          teamName={(teamId) => getTeam(db, teamId)?.name ?? ''}
          year={year}
          meId={player.id}
          refresh={refreshLeaders}
        />
      ) : (
        <TeamTree
          entries={teamEntries}
          members={members}
          teamSize={teamSize}
          year={year}
          today={today}
        />
      )}

      {openDoor && (
        <DoorSheet
          key={openDoor.day}
          door={openDoor}
          bandLabel={band ? ageBandLabel(band) : null}
          year={year}
          locked={!isDoorOpen(year, openDoor.day, todayKey, allOpen)}
          daysLeft={daysUntilDoor(year, openDoor.day, now)}
          editable={isDoorEditable(year, openDoor.day, todayKey, allOpen)}
          isToday={openDoor.day === today}
          currentLevel={myByDay.get(openDoor.day)?.level ?? null}
          onTime={(() => {
            const e = myByDay.get(openDoor.day);
            return e ? isOnTime(e, year) : false;
          })()}
          teamDone={doorCompletionCount(playerTeamEntries, playerTeamMembers, openDoor.day)}
          teamSize={playerTeamMembers.filter((p) => p.role === 'player').length}
          onComplete={(level) => {
            const before = myByDay.get(openDoor.day);
            void completeDoor(openDoor.day, level);
            setOpenDay(null);
            if (!before) {
              // Första gången luckan klaras: fira!
              const star = openDoor.day === today;
              setCelebration({
                id: Date.now(),
                points: LEVEL_POINTS[level] + (star ? 1 : 0),
                star,
                title: openDoor.title,
              });
              setJustDone(openDoor.day);
              window.setTimeout(() => setJustDone((d) => (d === openDoor.day ? null : d)), 1200);
            }
          }}
          onClear={() => {
            void clearDoor(openDoor.day);
            setOpenDay(null);
          }}
          onClose={() => setOpenDay(null)}
        />
      )}

      {celebration && <Celebration key={celebration.id} info={celebration} onDone={endCelebration} />}
    </div>
  );
}

/** Val av åldersindelning bland de sex indelningarna. */
function AgeBandPicker({
  current,
  onPick,
  onCancel,
}: {
  current: AgeBandId | null;
  onPick: (band: AgeBandId) => void;
  onCancel?: () => void;
}) {
  return (
    <div className="card stack band-picker">
      <div className="text-center">
        <div className="band-picker__icon" aria-hidden>
          🎁
        </div>
        <div className="section-title" style={{ justifyContent: 'center' }}>
          Hur gammal är du?
        </div>
        <p className="section-sub">Då får du utmaningar som passar din ålder. Poängen är samma för alla.</p>
      </div>
      <div className="band-picker__options band-picker__options--labels">
        {AGE_BANDS.map((b) => (
          <button
            key={b.id}
            className={`btn band-picker__btn band-picker__btn--label ${current === b.id ? 'btn--primary' : 'btn--ghost'}`}
            aria-pressed={current === b.id}
            onClick={() => onPick(b.id)}
          >
            {b.label}
          </button>
        ))}
      </div>
      {onCancel && (
        <button className="btn btn--ghost btn--sm" style={{ alignSelf: 'center' }} onClick={onCancel}>
          Avbryt
        </button>
      )}
    </div>
  );
}

function TeamTree({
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
function LeadersBoard({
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
function LeaderList({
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
