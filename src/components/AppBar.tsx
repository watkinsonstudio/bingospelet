import { useLocation } from 'react-router-dom';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { getClub, getClubWeeks, getPlayer, getTeam } from '../domain/selectors';
import { IconLogout } from './icons';
import { BETA } from '../beta/config';
import { isChristmasSeason, SUMMER_BINGO } from '../lib/today';
import { useMascot } from '../state/useMascot';
import { SOMMARBINGO_WEEKS } from '../lib/features';

export function AppBar() {
  const { db, currentPlayerId, selectedTeamId, selectedWeekId, isCoach, selectTeam, selectWeek, logout } = useBingo();

  const club = getClub(db, CLUB_ID);
  const player = getPlayer(db, currentPlayerId);
  const selectedTeam = getTeam(db, selectedTeamId);
  const weeks = getClubWeeks(db, CLUB_ID);
  const clubTeams = db.teams.filter((t) => t.clubId === CLUB_ID);
  const showTeamSelect = isCoach && clubTeams.length > 1;
  // Veckoväljaren hör till bingon – julkalendern har sina egna luckor.
  // Den är dold tills vidare (se SOMMARBINGO_WEEKS), och betan har ingen
  // sommarbingo, så där behövs den aldrig.
  const { pathname } = useLocation();
  const showWeeks = SUMMER_BINGO && SOMMARBINGO_WEEKS && !BETA && pathname !== '/advent';
  const role = BETA ? 'Tränare' : 'Coach';
  // I julsäsongen (och i betan) bär märket kalenderns tomte.
  const tomte = useMascot('front');
  const mascot = BETA || isChristmasSeason() ? tomte : null;

  return (
    <header className="appbar">
      <div className="appbar__row">
        <div className="appbar__club">
          <div className={`appbar__crest${mascot ? ' appbar__crest--mascot' : ''}`} aria-hidden>
            {mascot ? (
              <img src={mascot} width={237} height={420} alt="" />
            ) : BETA ? (
              '🎄'
            ) : (
              club?.name.charAt(0) ?? 'S'
            )}
          </div>
          <div className="appbar__titles">
            <div className="appbar__club-name">
              <span className="appbar__club-text">{BETA ? 'Julkalendern' : club?.name ?? 'Föreningen'}</span>
              {BETA && <span className="beta-pill beta-pill--sm">Beta</span>}
            </div>
            <div className="appbar__subtitle">
              {/* Lagväljaren nedanför visar redan laget för tränare med flera lag. */}
              {showTeamSelect ? role : `${selectedTeam?.name ?? ''}${isCoach ? ` · ${role}` : ''}`}
            </div>
          </div>
        </div>

        {player && (
          <div className="appbar__user">
            <span>{player.firstName}</span>
            <button
              className="btn btn--ghost btn--sm appbar__logout"
              onClick={logout}
              aria-label={BETA ? 'Byt roll' : 'Logga ut'}
              title={BETA ? 'Byt roll' : 'Logga ut'}
            >
              <IconLogout width={16} height={16} />
            </button>
          </div>
        )}
      </div>

      {showTeamSelect && (
        <div className="appbar__selectors">
          <select
            className="team-select"
            value={selectedTeamId ?? ''}
            onChange={(e) => selectTeam(e.target.value)}
            aria-label="Välj lag"
          >
            {clubTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {showWeeks && (
        <nav className="weekbar" aria-label="Veckor">
          {weeks.map((w) => (
            <button
              key={w.id}
              className={`weekpill weekpill--${w.status}`}
              aria-pressed={w.id === selectedWeekId}
              onClick={() => selectWeek(w.id)}
            >
              <span className="weekpill__dot" />
              v.{w.weekNumber} · {w.theme}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
