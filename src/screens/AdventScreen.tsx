import { useCallback, useMemo, useReducer, useRef, useState } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import type { AdventEntry } from '../data/types';
import {
  ADVENT_DAYS,
  adventEndKey,
  adventScore,
  dateKey,
  daysUntilDoor,
  doorCompletionCount,
  isAdventOver,
  isDoorEditable,
  isDoorOpen,
  isOnTime,
  todaysDoor,
} from '../domain/advent';
import { ageBandLabel, doorForBand, type AgeBandId } from '../domain/ageBands';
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
import { teamThreshold } from '../domain/scoring';
import { getNow, isSimulatedDate, setSimulatedDate } from '../lib/today';
import { BETA, BETA_ALL_OPEN } from '../beta/config';
import { DoorSheet } from '../components/DoorSheet';
import { AgeBandPicker } from '../components/advent/AgeBandPicker';
import { LeadersBoard, TeamTree } from '../components/advent/Boards';
import { AdventGuideSheet, GuideButton } from '../components/advent/AdventGuide';
import { Celebration, type CelebrationInfo } from '../components/motion';
import { CalendarHero } from '../components/advent/CalendarHero';
import { CalendarNotice } from '../components/advent/CalendarNotice';
import { CalendarStats } from '../components/advent/CalendarStats';
import { DoorGrid, type DoorTileInfo } from '../components/advent/DoorGrid';
import { LEVEL_POINTS } from '../data/types';
import { graphic } from '../data/adventImages';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';
import { PERSON_GROUPS } from '../data/seed';
import { onePerPerson } from '../domain/linkedPlayers';

// Luckornas placering i ett 5 × 5-rutnät (som bingobrickan). Lucka 24 är dubbelt
// så bred, så 23 + 2 = 25 rutor. Ordningen är blandad, som i en riktig kalender.
const DOOR_ORDER = [9, 3, 17, 12, 21, 5, 14, 1, 19, 8, 16, 24, 6, 11, 22, 10, 2, 13, 18, 7, 20, 15, 4, 23];

type Tab = 'mine' | 'team' | 'leaders';
const TABS: Array<[Tab, string]> = [
  ['mine', 'Min kalender'],
  ['team', 'Lagets julgran'],
  ['leaders', 'Ledartoppen'],
];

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
  const [tab, setTabState] = useState<Tab>('mine');
  const [choosingBand, setChoosingBand] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [justDone, setJustDone] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<CelebrationInfo | null>(null);
  const endCelebration = useCallback(() => setCelebration(null), []);
  const endSlam = useCallback(() => setJustDone(null), []);
  const [, rerender] = useReducer((n: number) => n + 1, 0);

  const setTab = (next: Tab) => {
    if (next === tab) return;
    // En stämpel som inte hunnit smällas på plats ska inte vänta till nästa besök.
    if (!celebration) setJustDone(null);
    setTabState(next);
  };

  // Flikarna: markeringen glider till vald flik och innehållet glider in från rätt håll.
  const tabsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevTab = useRef<Tab | null>(null);
  useGSAP(
    () => {
      const idx = TABS.findIndex(([t]) => t === tab);
      const prevIdx = prevTab.current === null ? -1 : TABS.findIndex(([t]) => t === prevTab.current);
      prevTab.current = tab;
      const pill = tabsRef.current?.querySelector('.advent-tabs__pill');
      const still = prevIdx < 0 || prefersReducedMotion();
      if (pill) {
        const to = { xPercent: idx * 100, x: idx * 4 };
        if (still) gsap.set(pill, to);
        else gsap.to(pill, { ...to, duration: 0.38, ease: EASE.out, overwrite: true });
      }
      if (!still && panelRef.current && prevIdx !== idx) {
        gsap.fromTo(
          panelRef.current,
          { autoAlpha: 0, x: idx > prevIdx ? 22 : -22 },
          { autoAlpha: 1, x: 0, duration: 0.3, ease: EASE.out, overwrite: true, clearProps: 'transform,opacity,visibility' },
        );
      }
    },
    { dependencies: [tab] },
  );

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
  const beforeStart = !today && !allOpen && !over && todayKey < `${year}-12-01`;

  const members = getTeamMembers(db, team.id);
  const teamSize = members.filter((p) => p.role === 'player').length;
  const playerTeamMembers = getTeamMembers(db, player.teamId);
  const playerTeamEntries = calendar ? getTeamAdventEntries(db, calendar.id, player.teamId) : [];

  // Ledartoppen: en rad per person, även för ledare som finns i flera lag.
  const leaderRows = onePerPerson(
    db.players.filter((p) => p.role === 'coach' && db.teams.some((t) => t.id === p.teamId && t.clubId === CLUB_ID)),
    PERSON_GROUPS,
    player.id,
  );
  const leaderTeams = new Map(
    leaderRows.map((r) => [r.player.id, r.teamIds.map((id) => getTeam(db, id)?.name ?? '').join(', ')]),
  );

  const openDoor = openDay !== null ? doorByDay.get(openDay) ?? null : null;

  // Indelningen kommer från trupplistan. Väljaren visas bara om den saknas eller spelaren vill byta.
  const showPicker = band === null || choosingBand;
  const pickBand = (next: AgeBandId) => {
    void setPlayerAgeBand(player.id, next);
    setChoosingBand(false);
  };

  const tiles: DoorTileInfo[] = DOOR_ORDER.flatMap((day) => {
    const door = doorByDay.get(day);
    if (!door) return [];
    const entry = myByDay.get(day);
    const opened = isDoorOpen(year, day, todayKey, allOpen);
    return [
      {
        day,
        title: door.title,
        emoji: door.emoji,
        state: entry ? 'done' : opened ? 'open' : 'locked',
        today: day === today,
        wide: day === ADVENT_DAYS,
        level: entry?.level,
        onTime: entry ? isOnTime(entry, year) : false,
        label: `Lucka ${day}${!opened ? ', inte öppnad än' : entry ? `, ${door.title}, klarad` : ', öppna'}`,
      },
    ];
  });

  const stampEasy = graphic('stamp-easy');
  const stampMedium = graphic('stamp-medium');
  const stampHard = graphic('stamp-hard');
  const starBonus = graphic('star-bonus');

  return (
    <div className="stack">
      <CalendarHero
        eyebrow={team.name}
        title={`${calendar.title} ${year}`}
        sub={
          over
            ? 'Kalendern är stängd. Tack för en fin december!'
            : afterXmas
              ? `God jul! Missade luckor går att klara fram till trettondedag jul (${adventEndKey(year).slice(8)}/1).`
              : BETA_ALL_OPEN && allOpen
                ? `Alla 24 luckor är öppna i den här testversionen.${today ? ` Lucka ${today} är dagens lucka.` : ''}`
                : today
                  ? `Lucka ${today} är öppen. En ny utmaning varje dag fram till julafton.`
                  : allOpen
                    ? 'Alla luckor är öppnade av er coach. Kör så det ryker!'
                    : daysToStart === 1
                      ? 'Första luckan öppnas i morgon!'
                      : `Första luckan öppnas 1 december, om ${daysToStart} dagar.`
        }
      >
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
        ) : simulated ? (
          <span className="advent-hero__sim">Låtsasdatum: {todayKey}</span>
        ) : null}
      </CalendarHero>

      <div className="segmented advent-tabs" role="tablist" aria-label="Visa" ref={tabsRef}>
        <span className="advent-tabs__pill" aria-hidden />
        {TABS.map(([id, label]) => (
          <button
            key={id}
            id={`advent-tab-${id}`}
            role="tab"
            aria-selected={tab === id}
            aria-controls="advent-panel"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="stack advent-panel" id="advent-panel" role="tabpanel" aria-labelledby={`advent-tab-${tab}`} ref={panelRef}>
        {tab === 'mine' && showPicker ? (
          <AgeBandPicker
            current={band}
            onPick={pickBand}
            onCancel={band !== null ? () => setChoosingBand(false) : undefined}
          />
        ) : tab === 'mine' ? (
          <>
            {beforeStart && <CalendarNotice kind="before" daysLeft={daysToStart} />}
            {over && <CalendarNotice kind="over" doors={score.doors} total={ADVENT_DAYS} />}

            <CalendarStats doors={score.doors} total={ADVENT_DAYS} points={score.points} onTime={score.onTime} />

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

            <DoorGrid
              tiles={tiles}
              activeDay={openDay}
              justDone={justDone}
              slamDay={celebration ? null : justDone}
              onOpen={setOpenDay}
              onSlamDone={endSlam}
              calm={over}
            />

            <div className="card">
              <div className="legend advent-legend">
                <span className="legend__item">
                  {stampEasy ? (
                    <img className="advent-legend__stamp" src={stampEasy} alt="" aria-hidden width={256} height={256} />
                  ) : (
                    <span className="legend__swatch" style={{ background: 'var(--level-easy)' }} />
                  )}{' '}
                  Lätt · 1p
                </span>
                <span className="legend__item">
                  {stampMedium ? (
                    <img className="advent-legend__stamp" src={stampMedium} alt="" aria-hidden width={256} height={256} />
                  ) : (
                    <span className="legend__swatch" style={{ background: 'var(--level-medium)' }} />
                  )}{' '}
                  Medel · 2p
                </span>
                <span className="legend__item">
                  {stampHard ? (
                    <img className="advent-legend__stamp" src={stampHard} alt="" aria-hidden width={256} height={256} />
                  ) : (
                    <span className="legend__swatch" style={{ background: 'var(--level-hard)' }} />
                  )}{' '}
                  Svår · 3p
                </span>
                <span className="legend__item">
                  {starBonus ? (
                    <img className="advent-legend__stamp" src={starBonus} alt="" aria-hidden width={222} height={222} />
                  ) : (
                    '⭐'
                  )}{' '}
                  Samma dag · +1p
                </span>
              </div>
            </div>

            <GuideButton leader={player.role === 'coach'} onOpen={() => setGuideOpen(true)} />
          </>
        ) : tab === 'leaders' ? (
          <LeadersBoard
            leaders={leaderRows.map((r) => r.player)}
            entries={db.adventEntries.filter((e) => e.calendarId === calendar.id)}
            teamName={(p) => leaderTeams.get(p.id) ?? ''}
            year={year}
            meId={player.id}
            refresh={refreshLeaders}
          />
        ) : (
          <TeamTree entries={teamEntries} members={members} teamSize={teamSize} year={year} today={today} meId={player.id} />
        )}
      </div>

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
              // Första gången luckan klaras: fira! Efter firandet smälls stämpeln på luckan.
              const star = openDoor.day === today;
              setCelebration({
                id: Date.now(),
                points: LEVEL_POINTS[level] + (star ? 1 : 0),
                star,
                title: openDoor.title,
              });
              setJustDone(openDoor.day);
            }
          }}
          onClear={() => {
            void clearDoor(openDoor.day);
            setOpenDay(null);
          }}
          onClose={() => setOpenDay(null)}
        />
      )}

      {guideOpen && (
        <AdventGuideSheet
          leader={player.role === 'coach'}
          teamSize={playerTeamMembers.filter((p) => p.role === 'player').length}
          threshold={teamThreshold(playerTeamMembers)}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {celebration && <Celebration key={celebration.id} info={celebration} onDone={endCelebration} />}
    </div>
  );
}
