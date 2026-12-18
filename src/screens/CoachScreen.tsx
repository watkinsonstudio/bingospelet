import { useRef, useState } from 'react';
import { sortForLogin } from '../domain/players';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { FREE_CELL_INDEX, type Player, type Task } from '../data/types';
import { AGE_BANDS, isAgeBandId, type AgeBandId } from '../domain/ageBands';
import { isSelfAddedPlayerId } from '../data/seed';
import {
  adventAllOpenFor,
  getActiveWeek,
  getClubWeeks,
  getTasks,
  getTeamMembers,
  getWeek,
} from '../domain/selectors';
import { IconArchive, IconCheck, IconUnlock, IconWhistle } from '../components/icons';
import { BETA } from '../beta/config';
import { isChristmasSeason, SUMMER_BINGO } from '../lib/today';
import { SOMMARBINGO_WEEKS } from '../lib/features';
import { graphic } from '../data/adventImages';
import { AdventGuideSheet, GuideButton } from '../components/advent/AdventGuide';
import { RosterCleanup, RosterCleanupAll } from '../components/advent/RosterCleanup';
import { teamThreshold } from '../domain/scoring';
import { EASE, gsap, prefersReducedMotion, useGSAP } from '../motion/gsap';

export function CoachScreen() {
  const {
    db,
    shared,
    selectedWeekId,
    isCoach,
    updateTask,
    archiveWeek,
    createNextWeek,
    resetDemo,
    setAdventAllOpen,
    setPlayerAgeBand,
  } = useBingo();
  const [newTheme, setNewTheme] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);

  if (!isCoach) return null;
  if (BETA) return <BetaCoach />;

  const week = getWeek(db, selectedWeekId) ?? getActiveWeek(db, CLUB_ID);
  const activeWeek = getActiveWeek(db, CLUB_ID);
  const weeks = getClubWeeks(db, CLUB_ID);
  const tasks = week ? getTasks(db, week.id) : [];
  const clubTeams = db.teams.filter((t) => t.clubId === CLUB_ID);

  // Julkalendern: överst under julen, annars efter veckorna som tidigare.
  // Sommarbingons delar (veckor, uppgifter, arkivering, finalen) är dolda
  // tills vidare, se SOMMARBINGO_WEEKS.
  const christmas = isChristmasSeason();
  const bingo = SUMMER_BINGO && SOMMARBINGO_WEEKS;
  const adventSection = (
    <div className="card stack">
      <AdventTitle>Julkalendern</AdventTitle>
      <p className="section-sub">
        En ny lucka öppnas varje dag 1–24 december. Missade luckor går att klara i efterhand fram till trettondedag
        jul (6 januari).
      </p>
      <p className="section-sub">
        Vill ni provköra, eller ska laget komma ikapp? Slå på <strong>Öppna alla</strong> så kan lagets spelare öppna
        alla 24 luckor direkt. Slår du av igen gäller en lucka om dagen. Det spelarna redan klarat ligger kvar.
      </p>
      <p className="section-sub">
        Utmaningarnas text anpassas efter spelarens åldersindelning, poängen är samma för alla. Under{' '}
        <strong>Åldersindelning</strong> ser du vad spelarna valt och kan ändra det.
      </p>
      <p className="section-sub">
        Alla loggar in med en egen kod på fyra siffror. Har någon glömt sin kod nollställer du den under{' '}
        <strong>Koder</strong>, så väljer hen en ny nästa gång.
      </p>
      <p className="section-sub">
        Under <strong>Laglistan</strong> tar du bort spelare som gjort färre än två luckor, så att julgranen räknar med
        dem som är med. Inget raderas, och den som vill vara med igen lägger till sig på nytt vid inloggningen.
      </p>
      <GuideButton leader onOpen={() => setGuideOpen(true)} />
      <RosterCleanupAll teams={clubTeams} />
      {clubTeams.map((t) => {
        const open = adventAllOpenFor(db, t.id);
        const teamPlayers = getTeamMembers(db, t.id).filter((m) => m.role === 'player');
        return (
          <div key={t.id} className="team-advent">
            <AdventOpenToggle teamName={t.name} open={open} onToggle={() => setAdventAllOpen(t.id, !open)} />
            <RosterCleanup team={t} />
            <AgeBandList players={teamPlayers} onChange={(id, band) => void setPlayerAgeBand(id, band)} />
            <PinList teamName={t.name} members={sortForLogin(getTeamMembers(db, t.id))} />
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="stack">
      {bingo && (
        <div className="card stack">
          <div className="section-title">
            <IconWhistle width={22} height={22} /> Coach
          </div>
          <p className="section-sub">
            Lägg upp veckans uppgifter, arkivera och se alla lag. Använd veckoväljaren högst upp för att välja vilken
            vecka du redigerar.
          </p>
        </div>
      )}

      {christmas && adventSection}
      {guideOpen && <AdventGuideSheet leader onClose={() => setGuideOpen(false)} />}

      {SUMMER_BINGO && (
        <>
      {/* Skapa ny vecka */}
      {bingo && (
        <div className="card stack">
          <div className="section-title" style={{ fontSize: '1rem' }}>
            Ny vecka
          </div>
          <p className="section-sub">Skapar en ny aktiv bricka. Nuvarande aktiva vecka arkiveras automatiskt.</p>
          <div className="field">
            <input
              className="input"
              placeholder="Tema, t.ex. Avslutsveckan"
              value={newTheme}
              onChange={(e) => setNewTheme(e.target.value)}
            />
          </div>
          <button
            className="btn btn--primary btn--block"
            disabled={!newTheme.trim()}
            onClick={() => {
              void createNextWeek(newTheme);
              setNewTheme('');
            }}
          >
            Skapa &amp; aktivera
          </button>
        </div>
      )}

      {/* Redigera veckans uppgifter */}
      {bingo && week && (
        <div className="card stack">
          <div className="row row--between">
            <div className="section-title" style={{ fontSize: '1rem' }}>
              Redigera v.{week.weekNumber}
            </div>
            <span className={`tag ${week.status === 'active' ? 'tag--code' : ''}`}>
              {week.status === 'active' ? 'Aktiv' : week.status === 'archived' ? 'Arkiverad' : 'Kommande'}
            </span>
          </div>
          {week.status === 'archived' && (
            <div className="banner banner--archived">
              <IconArchive className="banner__icon" width={18} height={18} />
              <span>Den här veckan är arkiverad. Ändringar påverkar historiken – redigera helst aktiv vecka.</span>
            </div>
          )}
          <div className="stack">
            {tasks.map((task) => (
              <TaskEditor key={task.id} task={task} onSave={updateTask} />
            ))}
          </div>
        </div>
      )}

      {/* Arkivera */}
      {bingo && activeWeek && (
        <div className="card stack">
          <div className="section-title" style={{ fontSize: '1rem' }}>
            Arkivera veckan
          </div>
          <p className="section-sub">
            Sätter v.{activeWeek.weekNumber} ({activeWeek.theme}) till arkiverad och skrivskyddad. Ingen data raderas.
          </p>
          <button className="btn btn--ghost btn--block" onClick={() => void archiveWeek(activeWeek.id)}>
            <IconArchive width={18} height={18} /> Arkivera v.{activeWeek.weekNumber}
          </button>
        </div>
      )}

        </>
      )}

      {!christmas && adventSection}

      {/* Alla lag */}
      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Alla lag
        </div>
        {clubTeams.map((t) => {
          const members = getTeamMembers(db, t.id);
          const players = members.filter((m) => m.role === 'player').length;
          return (
            <div key={t.id} className="team-manage">
              <div className="grow">
                <div style={{ fontWeight: 700 }}>{t.name}</div>
                <div className="leader__meta">
                  {players} spelare · {members.length - players} coach
                </div>
              </div>
              <span className="tag tag--code">{t.joinCode}</span>
            </div>
          );
        })}
        {bingo && <p className="section-sub">Sommarfinalen låses upp per lag under fliken Final.</p>}
      </div>

      {/* Data */}
      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          {shared ? 'Data' : 'Demo'}
        </div>
        {shared ? (
          <p className="section-sub">
            Alla spelare delar föreningens gemensamma databas, så lagets resultat syns på allas telefoner.
          </p>
        ) : (
          <>
            <p className="section-sub">
              All data lagras lokalt i den här webbläsaren. Nollställ för att återgå till exempeldatan.
            </p>
            <button className="btn btn--danger btn--block" onClick={() => void resetDemo()}>
              Nollställ demodata
            </button>
          </>
        )}
        {bingo && (
          <div className="row" style={{ gap: 'var(--space-2)', color: 'var(--color-text-faint)', fontSize: '0.75rem' }}>
            <IconUnlock width={14} height={14} />
            <span>{weeks.length} veckor i biblioteket.</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Hopfällbar lista med lagets spelare (inte coacher) och deras åldersindelning. */
function AgeBandList({
  players,
  onChange,
}: {
  players: Player[];
  onChange: (playerId: string, band: AgeBandId | null) => void;
}) {
  if (players.length === 0) return null;
  const notChosen = players.filter((p) => !p.ageBand).length;
  return (
    <details className="band-list">
      <summary>
        <span className="grow">Åldersindelning</span>
        <span className={`tag ${notChosen > 0 ? 'tag--code' : ''}`}>
          {notChosen > 0 ? `${notChosen} av ${players.length} har inte valt` : 'Alla har valt'}
        </span>
      </summary>
      <div className="band-list__rows">
        {players.map((p) => (
          <label key={p.id} className="band-list__row">
            <span className="grow">
              {p.firstName}
              {isSelfAddedPlayerId(p.id) && <span className="band-list__self"> (tillagd själv)</span>}
            </span>
            <select
              className="input band-list__select"
              value={p.ageBand ?? ''}
              onChange={(e) => onChange(p.id, isAgeBandId(e.target.value) ? e.target.value : null)}
              aria-label={`Åldersindelning för ${p.firstName}`}
            >
              <option value="">Inte vald</option>
              {AGE_BANDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </details>
  );
}

/**
 * Hopfällbar lista med lagets alla (spelare och coacher) och om de valt en
 * kod. Coachen kan nollställa en glömd kod, efter en bekräftelse.
 */
function PinList({ teamName, members }: { teamName: string; members: Player[] }) {
  const { pinOwners, refreshPins, resetPin, currentPlayerId } = useBingo();
  const root = useRef<HTMLDetailsElement>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ id: string; ok: boolean; text: string } | null>(null);

  // Bekräftelsen eller felet glider in under raden.
  useGSAP(
    () => {
      if (!feedback || prefersReducedMotion()) return;
      gsap.fromTo(
        '.pin-list__feedback',
        { autoAlpha: 0, y: -4 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: EASE.out, clearProps: 'opacity,visibility,transform' },
      );
    },
    { dependencies: [feedback], scope: root },
  );

  if (members.length === 0) return null;
  const without = pinOwners ? members.filter((m) => !pinOwners.has(m.id)).length : null;

  async function load() {
    setLoadFailed(!(await refreshPins()));
  }

  async function reset(p: Player) {
    setBusyId(p.id);
    setFeedback(null);
    try {
      await resetPin(p.id);
      setConfirmId(null);
      setFeedback({
        id: p.id,
        ok: true,
        text:
          p.id === currentPlayerId
            ? 'Din kod är nollställd. Välj en ny kod nu.'
            : `Koden för ${p.firstName} är nollställd. ${p.firstName} väljer en ny kod nästa gång.`,
      });
    } catch (err) {
      console.warn('Kunde inte nollställa koden', err);
      setFeedback({ id: p.id, ok: false, text: 'Det gick inte att nollställa. Kontrollera internet och försök igen.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <details
      className="band-list pin-list"
      ref={root}
      onToggle={(e) => {
        if ((e.currentTarget as HTMLDetailsElement).open) void load();
      }}
    >
      <summary>
        <span className="grow">Koder</span>
        <span className={`tag ${without ? 'tag--code' : ''}`}>
          {without === null ? 'Okänt' : without > 0 ? `${without} av ${members.length} saknar kod` : 'Alla har kod'}
        </span>
      </summary>
      <div className="band-list__rows">
        {loadFailed && (
          <div className="pin-list__feedback pin-list__feedback--error" role="alert">
            Kunde inte hämta vilka som har kod.{' '}
            <button type="button" className="link-btn" onClick={() => void load()}>
              Försök igen
            </button>
          </div>
        )}
        {members.map((p) => {
          const has = pinOwners?.has(p.id) ?? false;
          const confirming = confirmId === p.id;
          const busy = busyId === p.id;
          return (
            <div key={p.id} className="pin-list__item">
              <div className="band-list__row pin-list__row">
                <span className="grow">
                  {p.firstName}
                  {p.role === 'coach' && <span className="band-list__self"> (coach)</span>}
                  {p.id === currentPlayerId && <span className="band-list__self"> (du)</span>}
                </span>
                <span className={`pin-list__status${has ? ' pin-list__status--has' : ''}`}>
                  {pinOwners === null ? '–' : has ? 'Har kod' : 'Ingen kod än'}
                </span>
                {has && !confirming && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm pin-list__reset"
                    onClick={() => {
                      setFeedback(null);
                      setConfirmId(p.id);
                    }}
                    aria-label={`Nollställ koden för ${p.firstName} i ${teamName}`}
                  >
                    Nollställ kod
                  </button>
                )}
              </div>
              {confirming && (
                <div className="pin-list__confirm" role="group" aria-label={`Bekräfta nollställning för ${p.firstName}`}>
                  <span className="grow">
                    {p.id === currentPlayerId
                      ? 'Nollställa din egen kod? Du får välja en ny direkt.'
                      : `Nollställa koden för ${p.firstName}? ${p.firstName} väljer en ny nästa gång.`}
                  </span>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm pin-list__confirm-yes"
                    disabled={busy}
                    aria-busy={busy || undefined}
                    onClick={() => void reset(p)}
                  >
                    {busy ? 'Nollställer…' : 'Nollställ'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    disabled={busy}
                    onClick={() => {
                      setConfirmId(null);
                      setFeedback(null);
                    }}
                  >
                    Avbryt
                  </button>
                </div>
              )}
              {feedback?.id === p.id && (
                <div
                  className={`pin-list__feedback${feedback.ok ? '' : ' pin-list__feedback--error'}`}
                  role={feedback.ok ? 'status' : 'alert'}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}

/** Redigerar en enskild uppgift. Lokalt state, sparar vid blur. */
function TaskEditor({
  task,
  onSave,
}: {
  task: Task;
  onSave: (id: string, patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>) => Promise<void>;
}) {
  const [title, setTitle] = useState(task.title);
  const [easy, setEasy] = useState(task.levelEasyText ?? '');
  const [medium, setMedium] = useState(task.levelMediumText ?? '');
  const [hard, setHard] = useState(task.levelHardText ?? '');

  if (task.cellIndex === FREE_CELL_INDEX) {
    return (
      <div className="coach-task">
        <div className="coach-task__head">
          <span className="coach-task__cell">{task.cellIndex + 1}</span>
          <span>FRI RUTA (räknas alltid som klar)</span>
        </div>
      </div>
    );
  }

  const commit = (patch: Partial<Omit<Task, 'id' | 'weekId' | 'cellIndex'>>) => {
    void onSave(task.id, patch);
  };

  return (
    <div className="coach-task">
      <div className="coach-task__head">
        <span className="coach-task__cell">{task.cellIndex + 1}</span>
        <input
          className="input"
          style={{ minHeight: 38 }}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => title !== task.title && commit({ title: title.trim() || task.title })}
          aria-label={`Titel ruta ${task.cellIndex + 1}`}
        />
      </div>
      <LevelField label="Lätt" value={easy} onChange={setEasy} onBlur={() => commit({ levelEasyText: emptyToNull(easy) })} />
      <LevelField
        label="Medel"
        value={medium}
        onChange={setMedium}
        onBlur={() => commit({ levelMediumText: emptyToNull(medium) })}
      />
      <LevelField label="Svår" value={hard} onChange={setHard} onBlur={() => commit({ levelHardText: emptyToNull(hard) })} />
    </div>
  );
}

function LevelField({
  label,
  value,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  return (
    <label className="row" style={{ gap: 'var(--space-2)', alignItems: 'flex-start' }}>
      <span className="tag" style={{ marginTop: 8, width: 52, justifyContent: 'center', flexShrink: 0 }}>
        {label}
      </span>
      <input
        className="input grow"
        style={{ minHeight: 38 }}
        value={value}
        placeholder="—"
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      />
      {value.trim() && <IconCheck width={16} height={16} className="text-muted" style={{ marginTop: 11 }} />}
    </label>
  );
}

const emptyToNull = (s: string): string | null => (s.trim() ? s.trim() : null);

/** Tränarvyn i betaversionen: bara julkalenderns inställningar. */
function BetaCoach() {
  const { db, setAdventAllOpen, resetDemo } = useBingo();
  const [confirmReset, setConfirmReset] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const team = db.teams.find((t) => t.clubId === CLUB_ID);
  if (!team) return null;
  const open = adventAllOpenFor(db, team.id);
  const members = getTeamMembers(db, team.id);
  const players = members.filter((m) => m.role === 'player').length;

  return (
    <div className="stack">
      <div className="card stack">
        <div className="section-title">
          <IconWhistle width={22} height={22} /> Tränare
        </div>
        <p className="section-sub">
          Som tränare ser du samma kalender som spelarna, plus lagets julgran och topplista. Här styr du hur luckorna
          öppnas för laget. Tränare räknas inte in i julgranen eller topplistan.
        </p>
        <GuideButton leader onOpen={() => setGuideOpen(true)} />
      </div>

      <div className="card stack">
        <AdventTitle>Luckorna</AdventTitle>
        <div className="team-advent">
          <AdventOpenToggle
            teamName={team.name}
            meta={`${players} spelare`}
            open={open}
            onToggle={() => setAdventAllOpen(team.id, !open)}
          />
        </div>
        <p className="section-sub">
          Normalt öppnas lucka 1 den 1 december och så vidare. Slå på <strong>Öppna alla</strong> om laget ska komma
          ikapp, eller för att se alla utmaningar på en gång. Det spelarna redan klarat ligger kvar.
        </p>
      </div>

      <div className="card stack">
        <div className="section-title" style={{ fontSize: '1rem' }}>
          Testdata
        </div>
        <p className="section-sub">
          Laget är påhittat och resten av spelarna har redan klarat några luckor. Allt sparas bara på den här enheten.
        </p>
        {confirmReset ? (
          <div className="row" style={{ gap: 'var(--space-2)' }}>
            <span className="section-sub grow">Börja om från början?</span>
            <button
              className="btn btn--danger btn--sm"
              onClick={() => {
                void resetDemo();
                setConfirmReset(false);
              }}
            >
              Börja om
            </button>
            <button className="btn btn--ghost btn--sm" onClick={() => setConfirmReset(false)}>
              Avbryt
            </button>
          </div>
        ) : (
          <button className="btn btn--ghost btn--block" onClick={() => setConfirmReset(true)}>
            Nollställ testdatan
          </button>
        )}
      </div>

      {guideOpen && (
        <AdventGuideSheet
          leader
          teamSize={players}
          threshold={teamThreshold(members)}
          onClose={() => setGuideOpen(false)}
        />
      )}
    </div>
  );
}

/** Rubrik för julkalenderns inställningar, med den tända granen. */
function AdventTitle({ children }: { children: React.ReactNode }) {
  const tree = graphic('tree-lit');
  return (
    <div className="section-title coach-advent__title" style={{ fontSize: '1rem' }}>
      {tree ? <img src={tree} width={22} height={28} alt="" /> : <span aria-hidden>🎄</span>}
      {children}
    </div>
  );
}

/**
 * Brytare för "Öppna alla luckor" i ett lag. Knoppen glider över, och
 * statusraden byts med en liten rörelse så att tränaren ser att det tog.
 */
function AdventOpenToggle({
  teamName,
  meta,
  open,
  onToggle,
}: {
  teamName: string;
  meta?: string;
  open: boolean;
  onToggle: () => Promise<void> | void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const shownState = useRef<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useGSAP(
    () => {
      const thumb = root.current?.querySelector('.coach-switch__thumb');
      if (!thumb) return;
      const changed = shownState.current !== null && shownState.current !== open;
      shownState.current = open;
      const x = open ? 20 : 0;
      if (!changed || prefersReducedMotion()) {
        gsap.set(thumb, { x, scaleX: 1 });
        return;
      }
      const tl = gsap.timeline();
      tl.to(thumb, { x, scaleX: 1, duration: 0.35, ease: EASE.pop })
        .fromTo('.coach-advent__status', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: EASE.out, clearProps: 'opacity,visibility,transform' }, 0.05);
      if (open) {
        tl.fromTo(
          '.coach-advent__star',
          { autoAlpha: 0, scale: 0.3, rotation: -40 },
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: EASE.pop, clearProps: 'opacity,visibility,transform' },
          0.1,
        );
      }
    },
    { dependencies: [open], scope: root },
  );

  const { contextSafe } = useGSAP({ scope: root });
  const toggle = contextSafe(async () => {
    if (busy) return;
    setBusy(true);
    const thumb = root.current?.querySelector('.coach-switch__thumb');
    const animate = Boolean(thumb) && !prefersReducedMotion();
    // Knoppen trycks ihop direkt, innan sparningen är klar.
    if (animate) {
      gsap.to(thumb!, { scaleX: 1.25, duration: 0.12, ease: 'power2.out', transformOrigin: open ? '100% 50%' : '0% 50%' });
    }
    try {
      await onToggle();
    } finally {
      setBusy(false);
      if (animate && thumb!.isConnected) gsap.to(thumb!, { scaleX: 1, duration: 0.2, ease: EASE.out });
    }
  });

  const star = graphic('star-bonus');
  const statusId = `advent-status-${teamName.replace(/\W+/g, '-')}`;

  return (
    <div className={`coach-advent${open ? ' coach-advent--open' : ''}`} ref={root}>
      <div className="grow">
        <div className="coach-advent__team">{teamName}</div>
        <div className="coach-advent__status leader__meta" id={statusId} aria-live="polite">
          {open && star && <img className="coach-advent__star" src={star} width={16} height={16} alt="" />}
          {meta ? `${meta} · ` : ''}
          {open ? 'Alla 24 luckor öppna' : 'En ny lucka varje dag'}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={open}
        aria-label={`Öppna alla luckor för ${teamName}`}
        aria-describedby={statusId}
        aria-busy={busy || undefined}
        className="coach-switch"
        onClick={() => void toggle()}
      >
        <span className="coach-switch__label" aria-hidden>
          Öppna alla
        </span>
        <span className="coach-switch__track" aria-hidden>
          <span className="coach-switch__thumb" />
        </span>
      </button>
    </div>
  );
}
