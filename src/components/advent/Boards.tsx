import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { AdventEntry, Player } from '../../data/types';
import { graphic, type AdventGraphic } from '../../data/adventImages';
import { ADVENT_DAYS, buildAdventLeaderboard, litDoors } from '../../domain/advent';
import { teamThreshold } from '../../domain/scoring';
import type { getTeamMembers } from '../../domain/selectors';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../../motion/gsap';
import { Avatar } from '../Avatar';
import { ChristmasTree } from '../ChristmasTree';
import { IconCrown } from '../icons';

/** Hur ofta Ledartoppen hämtar nytt medan den visas (gemensam databas). */
const LEADERS_REFRESH_MS = 60_000;

type LeaderRow = ReturnType<typeof buildAdventLeaderboard>[number];

export function TeamTree({
  entries,
  members,
  teamSize,
  year,
  today,
  meId,
}: {
  entries: AdventEntry[];
  members: ReturnType<typeof getTeamMembers>;
  teamSize: number;
  year: number;
  today: number | null;
  /** Den inloggade, som markeras med "Du" i topplistan. */
  meId?: string;
}) {
  const lit = litDoors(entries, members);
  const threshold = teamThreshold(members);
  const rows = buildAdventLeaderboard(members, entries, year);
  const todaysDone = today
    ? members.filter((p) => p.role === 'player' && entries.some((e) => e.day === today && e.playerId === p.id))
    : [];
  const allLit = lit.size >= ADVENT_DAYS;

  return (
    <>
      <div className="card stack">
        <ChristmasTree lit={lit} />
        <div className="text-center">
          <div className="section-title" style={{ justifyContent: 'center' }}>
            {lit.size} av {ADVENT_DAYS} ljus tända
          </div>
          {allLit ? (
            <p className="section-sub tree-status__sub--done">
              Alla 24 ljus lyser och stjärnan i toppen är tänd. Vilket lag!
            </p>
          ) : (
            <p className="section-sub">
              Ett ljus tänds när minst {threshold} av lagets {teamSize} spelare klarat luckan. När alla 24 lyser tänds
              stjärnan i toppen.
            </p>
          )}
        </div>
      </div>

      {today && <TodayCard today={today} done={todaysDone} teamSize={teamSize} />}

      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Julkalenderns topplista
        </div>
        <LeaderList rows={rows} meId={meId} empty="Inga poäng än. Den första luckan avgör!" />
      </div>
    </>
  );
}

/** Dagens lucka: vilka i laget som redan klarat den. Nya avatarer ploppar in. */
function TodayCard({ today, done, teamSize }: { today: number; done: Player[]; teamSize: number }) {
  const root = useRef<HTMLDivElement>(null);
  const ids = done.map((p) => p.id);
  const idsKey = ids.join(',');
  // Avatarer som redan visats; nollställs när kortet avmonteras.
  const seen = useRef<Set<string> | null>(null);
  const emptyArt = graphic('empty-no-completions');

  // Första visningen: alla avatarer (eller tomt-bilden) kommer in i tur och ordning.
  useGSAP(
    () => {
      seen.current = new Set(ids);
      if (!prefersReducedMotion()) {
        const tl = gsap.timeline({ defaults: { ease: EASE.pop } });
        if (ids.length > 0) {
          tl.from('.today-card__avatar', {
            autoAlpha: 0,
            scale: 0.3,
            y: 10,
            duration: 0.45,
            stagger: Math.min(0.07, 0.9 / ids.length),
            delay: 0.15,
          });
        } else {
          tl.from('.today-card__empty-art', { autoAlpha: 0, y: 14, scale: 0.94, duration: 0.6, ease: EASE.out });
        }
      }
      return () => {
        seen.current = null;
      };
    },
    { scope: root },
  );

  // Någon klarar dagens lucka medan kortet visas: hen ploppar in med en studs.
  useGSAP(
    () => {
      const before = seen.current;
      seen.current = new Set(ids);
      if (!before || prefersReducedMotion()) return;
      const added = ids.filter((id) => !before.has(id));
      if (added.length === 0) return;
      gsap.fromTo(
        added.map((id) => `[data-player="${CSS.escape(id)}"]`).join(','),
        { autoAlpha: 0, scale: 0, rotation: -25 },
        { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.8, ease: EASE.spring, stagger: 0.1 },
      );
    },
    { scope: root, dependencies: [idsKey] },
  );

  return (
    <div className="card stack today-card" ref={root}>
      <div className="section-title" style={{ fontSize: '1rem' }}>
        Dagens lucka ({today}): {done.length} av {teamSize} klara
      </div>
      {done.length > 0 ? (
        <div className="today-card__avatars">
          {done.map((p) => (
            <span key={p.id} className="today-card__avatar" data-player={p.id}>
              <Avatar player={p} size="md" />
            </span>
          ))}
        </div>
      ) : (
        <div className="today-card__empty">
          {emptyArt && (
            <div className="today-card__stage">
              <img className="today-card__empty-art" src={emptyArt} alt="" width={667} height={513} draggable={false} />
            </div>
          )}
          <p className="section-sub">Ingen har klarat dagens lucka än. Bli först!</p>
        </div>
      )}
    </div>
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
  /** Lagen som visas under namnet (en ledare kan finnas i flera lag). */
  teamName: (player: Player) => string;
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
          Ledartoppen
        </div>
        <p className="section-sub">
          Föreningens ledare tävlar mot varandra i samma luckor som spelarna. {active} av {leaders.length} ledare är
          igång.
        </p>
      </div>
      <LeaderList
        rows={rows}
        meId={meId}
        meta={(row) => teamName(row.player)}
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

/** Det som syns av en rad: används för att bara animera verkliga ändringar. */
interface RowSnapshot {
  points: number;
  fill: number;
}

const fillOf = (points: number, maxPoints: number) => points / maxPoints;

/** Pågående uppräkning per element, så att en ny uppräkning kan ersätta den gamla. */
const counting = new WeakMap<Element, gsap.core.Tween>();

/** Räknar upp poängen i ett element från ett värde till ett annat. */
function countUp(el: Element, from: number, to: number, duration: number) {
  counting.get(el)?.kill();
  const counter = { v: from };
  el.textContent = String(from);
  const tween = gsap.to(counter, {
    v: to,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      el.textContent = String(Math.round(counter.v));
    },
    onComplete: () => {
      el.textContent = String(to);
      counting.delete(el);
    },
  });
  counting.set(el, tween);
  return tween;
}

/** Gemensam rad-lista för topplistorna. */
export function LeaderList({
  rows,
  empty,
  meId,
  meta,
  emptyImage = 'empty-no-points',
}: {
  rows: ReturnType<typeof buildAdventLeaderboard>;
  empty: string;
  meId?: string;
  meta?: (row: LeaderRow) => string;
  /** Illustration när listan är tom. */
  emptyImage?: AdventGraphic;
}) {
  const root = useRef<HTMLDivElement>(null);
  const isEmpty = rows.length === 0 || rows.every((r) => r.points === 0);
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));
  const dataKey = isEmpty
    ? 'empty'
    : rows.map((r) => `${r.player.id}:${r.points}:${fillOf(r.points, maxPoints).toFixed(4)}`).join('|');

  // Vad som senast visades per spelare; nollställs när listan avmonteras.
  const snapshot = useRef<Map<string, RowSnapshot> | null>(null);
  const takeSnapshot = () =>
    new Map<string, RowSnapshot>(
      isEmpty ? [] : rows.map((r) => [r.player.id, { points: r.points, fill: fillOf(r.points, maxPoints) }]),
    );

  // Första visningen: raderna glider in, staplarna växer och poängen räknas upp.
  useGSAP(
    (context) => {
      snapshot.current = takeSnapshot();
      if (prefersReducedMotion()) {
        return () => {
          snapshot.current = null;
        };
      }
      const q = (selector: string): HTMLElement[] => context.selector!(selector);
      if (isEmpty) {
        gsap.from(q('.leader-empty__art'), { autoAlpha: 0, y: 14, scale: 0.94, duration: 0.6, ease: EASE.out });
      } else {
        const rowEls = q('.leader');
        const each = Math.min(0.07, 0.8 / rowEls.length);
        const tl = gsap.timeline({ defaults: { ease: EASE.out } });
        tl.from(rowEls, { autoAlpha: 0, y: 18, duration: 0.5, stagger: each }, 0);
        tl.fromTo(
          q('.leader__bar-fill'),
          { scaleX: 0 },
          {
            scaleX: (_i: number, el: HTMLElement) => Number(el.dataset.fill ?? 0),
            duration: 0.9,
            ease: 'power3.out',
            stagger: each,
            clearProps: 'transform',
          },
          0.2,
        );
        q('.leader__points-num').forEach((el, i) => {
          const to = Number(el.dataset.points ?? 0);
          tl.add(countUp(el, 0, to, 0.9), 0.2 + i * each);
        });
      }
      return () => {
        snapshot.current = null;
      };
    },
    { scope: root },
  );

  // Uppdateringar (t.ex. Ledartoppens hämtning varje minut): bara det som faktiskt
  // ändrats rör sig. Nya rader glider in, ändrade poäng räknas upp.
  useGSAP(
    (context) => {
      const before = snapshot.current;
      snapshot.current = takeSnapshot();
      if (!before || isEmpty || prefersReducedMotion()) return;
      const q = (selector: string): HTMLElement[] => context.selector!(selector);
      q('.leader').forEach((rowEl) => {
        const id = rowEl.dataset.player ?? '';
        const prev = before.get(id);
        const now = snapshot.current!.get(id);
        if (!now) return;
        const fillEl = rowEl.querySelector('.leader__bar-fill');
        const numEl = rowEl.querySelector('.leader__points-num');
        if (!prev) {
          gsap.from(rowEl, { autoAlpha: 0, x: -16, duration: 0.5, ease: EASE.out });
          if (fillEl) {
            gsap.fromTo(fillEl, { scaleX: 0 }, { scaleX: now.fill, duration: 0.8, delay: 0.1, clearProps: 'transform' });
          }
          return;
        }
        if (fillEl && Math.abs(prev.fill - now.fill) > 0.0005) {
          gsap.fromTo(
            fillEl,
            { scaleX: prev.fill },
            { scaleX: now.fill, duration: 0.8, ease: 'power3.out', clearProps: 'transform' },
          );
        }
        if (numEl && prev.points !== now.points) {
          countUp(numEl, prev.points, now.points, 0.8);
          gsap.fromTo(
            rowEl.querySelector('.leader__score'),
            { scale: 1 },
            { keyframes: [{ scale: 1.18, duration: 0.15 }, { scale: 1, duration: 0.45, ease: EASE.pop }] },
          );
        }
      });
    },
    { scope: root, dependencies: [dataKey] },
  );

  const emptyArt = graphic(emptyImage);

  return (
    <div className="leader-list" ref={root}>
      {isEmpty ? (
        <div className="leader-empty">
          {emptyArt && (
            <div className="leader-empty__stage">
              <img className="leader-empty__art" src={emptyArt} alt="" width={720} height={458} draggable={false} />
            </div>
          )}
          <p className="section-sub">{empty}</p>
        </div>
      ) : (
        rows.map((row) => {
          const first = row.rank === 1 && row.points > 0;
          const me = row.player.id === meId;
          const extra = meta?.(row);
          const fill = fillOf(row.points, maxPoints);
          return (
            <div
              key={row.player.id}
              data-player={row.player.id}
              className={`leader${first ? ' leader--first' : ''}${me ? ' leader--me' : ''}`}
            >
              <div className="leader__rank">{first ? <LeaderCrown /> : row.rank}</div>
              <Avatar player={row.player} size="md" />
              <div className="leader__body">
                <div className="leader__name">
                  {row.player.firstName}
                  {me && <span className="leader__me-tag">Du</span>}
                </div>
                <div className="leader__meta">
                  {extra ? `${extra} · ` : ''}
                  {row.doors} {row.doors === 1 ? 'lucka' : 'luckor'}
                  {row.onTime > 0 ? ` · ${row.onTime} i tid` : ''}
                </div>
                <div className="leader__bar">
                  <div
                    className="leader__bar-fill leader__bar-fill--scaled"
                    data-fill={fill}
                    style={{ '--fill': fill } as CSSProperties}
                  />
                </div>
              </div>
              <div className="leader__score">
                <div className="leader__points">
                  <span className="leader__points-num" data-points={row.points}>
                    {row.points}
                  </span>
                </div>
                <div className="leader__points-label">poäng</div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/** Kronan för förstaplatsen: ploppar fram och gungar lite. */
function LeaderCrown() {
  const root = useRef<HTMLSpanElement>(null);
  const crown = graphic('crown');

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline();
      tl.from('.leader__crown', { scale: 0, rotation: -40, duration: 0.6, ease: EASE.pop, delay: 0.35 }).to(
        '.leader__crown',
        {
          keyframes: [
            { y: -3, rotation: -6, duration: 0.9, ease: 'sine.inOut' },
            { y: 0, rotation: 5, duration: 0.9, ease: 'sine.inOut' },
          ],
          repeat: -1,
          yoyo: true,
          transformOrigin: '50% 90%',
        },
      );
    },
    { scope: root },
  );

  return (
    <span className="leader__crown-wrap" ref={root}>
      {crown ? (
        <img className="leader__crown" src={crown} alt="Plats 1" width={30} height={30} draggable={false} />
      ) : (
        <IconCrown className="crown" width={22} height={22} />
      )}
    </span>
  );
}
