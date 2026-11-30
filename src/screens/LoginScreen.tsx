import { useMemo, useState } from 'react';
import { CLUB_ID, useBingo } from '../state/BingoProvider';
import { getClub, getTeamByCode, getTeamMembers } from '../domain/selectors';
import { FIRST_NAME_MAX_LENGTH, formatSelfAddedName, nameTaken, sortForLogin } from '../domain/players';
import { birthYearsForTeam } from '../data/teamAges';
import type { Player, Team } from '../data/types';
import { Avatar } from '../components/Avatar';
import { IconBall } from '../components/icons';

export function LoginScreen() {
  const { db, login } = useBingo();
  const club = getClub(db, CLUB_ID);

  const [code, setCode] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const team = useMemo(
    () => (submittedCode ? getTeamByCode(db, submittedCode) : null),
    [db, submittedCode],
  );
  const members = useMemo(() => (team ? sortForLogin(getTeamMembers(db, team.id)) : []), [db, team]);

  const demoCodes = db.teams.filter((t) => t.clubId === CLUB_ID).map((t) => t.joinCode);

  function handleSubmitCode(e: React.FormEvent) {
    e.preventDefault();
    const found = getTeamByCode(db, code);
    if (!found) {
      setError('Ingen lag-kod matchar. Kontrollera med din tränare.');
      setSubmittedCode(null);
      return;
    }
    setError(null);
    setSubmittedCode(code);
  }

  return (
    <div className="login">
      <div className="login__brand">
        <div className="login__crest">
          <IconBall width={40} height={40} />
        </div>
        <div className="login__title">Sommarbingo</div>
        <div className="login__tag">{club?.name ?? 'Föreningen'} · håll igång i sommar</div>
      </div>

      <div className="login__card">
        {!team ? (
          <form className="stack" onSubmit={handleSubmitCode}>
            <div className="field">
              <label className="field__label" htmlFor="code">
                Lag-kod
              </label>
              <input
                id="code"
                className="input input--code"
                placeholder="T.EX. F1113"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            {error && <div className="login__error" style={{ color: 'var(--color-danger)' }}>{error}</div>}
            <button className="btn btn--primary btn--block" type="submit" disabled={!code.trim()}>
              Fortsätt
            </button>
          </form>
        ) : (
          <div className="stack">
            <div className="row row--between">
              <div>
                <div className="field__label">Välj ditt namn</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{team.name}</div>
              </div>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setSubmittedCode(null);
                  setCode('');
                  setAdding(false);
                }}
              >
                Byt kod
              </button>
            </div>
            <div className="name-grid">
              {members.map((p) => (
                <button key={p.id} className="name-chip" onClick={() => login(p.id)}>
                  <Avatar player={p} size="sm" />
                  <span className="grow">{p.firstName}</span>
                  {p.role === 'coach' && <span className="name-chip__role">Coach</span>}
                </button>
              ))}
            </div>
            {adding ? (
              <AddSelfForm team={team} members={members} onCancel={() => setAdding(false)} />
            ) : (
              <>
                <button className="link-btn" style={{ alignSelf: 'center' }} onClick={() => setAdding(true)}>
                  Hittar du inte ditt namn?
                </button>
                <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
                  Inga lösenord. Bara ditt förnamn sparas.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {!team && (
        <div className="login__hint">
          <p style={{ marginBottom: 'var(--space-2)' }}>Demokoder att testa:</p>
          <div className="login__codes">
            {demoCodes.map((c) => (
              <button key={c} className="code-chip" onClick={() => setCode(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * "Jag finns inte i listan": spelaren lägger till sig själv med förnamn, första
 * bokstaven i efternamnet och (i lag med födelseår) vilket år hen är född.
 */
function AddSelfForm({ team, members, onCancel }: { team: Team; members: Player[]; onCancel: () => void }) {
  const { addSelf } = useBingo();
  const years = birthYearsForTeam(team.id);
  const [firstName, setFirstName] = useState('');
  const [initial, setInitial] = useState('');
  const [year, setYear] = useState<number | null>(years.length === 1 ? years[0] : null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = formatSelfAddedName(firstName, initial);
    if (!name) {
      setError('Skriv ditt förnamn och första bokstaven i ditt efternamn.');
      return;
    }
    if (years.length > 0 && year === null) {
      setError('Välj vilket år du är född.');
      return;
    }
    if (nameTaken(members, name)) {
      setError('Det namnet finns redan i listan. Välj det där.');
      return;
    }
    setError(null);
    setSaving(true);
    const added = await addSelf(team.id, name, years.length > 0 ? year : null);
    if (!added) {
      setSaving(false);
      setError('Det namnet finns redan i listan. Välj det där.');
    }
  }

  return (
    <form className="stack add-self" onSubmit={handleSubmit} noValidate>
      <div className="field__label">Lägg till dig i {team.name}</div>
      <div className="field">
        <label className="field__label" htmlFor="self-first">
          Förnamn
        </label>
        <input
          id="self-first"
          className="input"
          value={firstName}
          onChange={(e) => { setFirstName(e.target.value); setError(null); }}
          maxLength={FIRST_NAME_MAX_LENGTH}
          autoCapitalize="words"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="self-initial">
          Första bokstaven i efternamnet
        </label>
        <input
          id="self-initial"
          className="input input--initial"
          value={initial}
          onChange={(e) => { setInitial(e.target.value); setError(null); }}
          maxLength={1}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
        />
      </div>
      {years.length > 0 && (
        <div className="field" role="group" aria-labelledby="self-year">
          <div className="field__label" id="self-year">
            Vilket år är du född?
          </div>
          <div className="year-options">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className={`btn ${year === y ? 'btn--primary' : 'btn--ghost'}`}
                aria-pressed={year === y}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && (
        <div className="login__error" role="alert" style={{ color: 'var(--color-danger)' }}>
          {error}
        </div>
      )}
      <button className="btn btn--primary btn--block" type="submit" disabled={saving}>
        Lägg till mig
      </button>
      <p className="text-muted" style={{ fontSize: '0.78rem', textAlign: 'center' }}>
        Bara förnamn och en bokstav sparas. Säg till din tränare så att du kommer med i listan.
      </p>
      <button type="button" className="link-btn" style={{ alignSelf: 'center' }} onClick={onCancel}>
        Tillbaka till listan
      </button>
    </form>
  );
}
