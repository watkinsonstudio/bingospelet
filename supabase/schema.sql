-- ============================================================================
-- Föreningens Sommarbingo + Julkalendern – Supabase-schema
-- ============================================================================
-- Speglar domänmodellen i src/data/types.ts. Kör i Supabase SQL Editor i ett
-- tomt projekt, och kör sedan supabase/seed.sql (klubb, lag, trupper, veckor
-- och adventsluckor). Båda filerna går att köra om utan att något försvinner.
--
-- Id:n är text (inte uuid) så att de matchar appens seed-data rakt av
-- ("team-f1113", "p-f1113-0", "advent-2026" …). Det gör också att spelare som
-- redan loggat in i den lokala versionen förblir inloggade.
--
-- Datamodell:
--   clubs → teams → players
--   weeks (delade på klubbnivå) → tasks (25 rutor)
--   entries (en spelares avklarade ruta, med nivå + tidsstämpel)
--   team_settings (sommarfinalen upplåst, alla adventsluckor öppna)
--   advent_calendars → advent_doors (24 luckor)
--   advent_entries (en spelares klarade lucka)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tabeller
-- ---------------------------------------------------------------------------

create table if not exists clubs (
  id   text primary key default gen_random_uuid()::text,
  name text not null
);

create table if not exists teams (
  id        text primary key default gen_random_uuid()::text,
  club_id   text not null references clubs (id) on delete cascade,
  name      text not null,
  join_code text not null unique
);

create table if not exists players (
  id         text primary key default gen_random_uuid()::text,
  team_id    text not null references teams (id) on delete cascade,
  first_name text not null,
  color      text not null default '#2563eb',
  role       text not null default 'player' check (role in ('player', 'coach')),
  -- Julkalenderns åldersindelning (styr bara utmaningarnas text, inte poängen).
  -- null = inte vald än. Inget födelseår eller datum lagras, bara indelningen.
  age_band   text check (age_band in ('a7', 'a8_9', 'a10_11', 'a12_13', 'a14_15', 'a16'))
  -- Medvetet inga person-/kontaktuppgifter (GDPR-snålt).
);

-- Databaser skapade före åldersindelningen får kolumnen här.
alter table players add column if not exists age_band text
  check (age_band in ('a7', 'a8_9', 'a10_11', 'a12_13', 'a14_15', 'a16'));

-- Samma namn två gånger i ett lag går inte (skydd om två lägger till sig samtidigt).
create unique index if not exists uq_players_team_name on players (team_id, lower(first_name));

create table if not exists weeks (
  id          text primary key default gen_random_uuid()::text,
  -- team_id null = veckan delas på klubbnivå (gemensamt bibliotek).
  team_id     text references teams (id) on delete cascade,
  club_id     text not null references clubs (id) on delete cascade,
  week_number int  not null,
  theme       text not null,
  date_range  text not null default '',
  status      text not null default 'upcoming' check (status in ('upcoming', 'active', 'archived'))
);

create table if not exists tasks (
  id                text primary key default gen_random_uuid()::text,
  week_id           text not null references weeks (id) on delete cascade,
  cell_index        int  not null check (cell_index between 0 and 24), -- 12 = FRI
  title             text not null,
  level_easy_text   text,
  level_medium_text text,
  level_hard_text   text,
  animation_url     text,
  unique (week_id, cell_index)
);

create table if not exists entries (
  id           text primary key default gen_random_uuid()::text,
  week_id      text not null references weeks (id) on delete cascade,
  player_id    text not null references players (id) on delete cascade,
  cell_index   int  not null check (cell_index between 0 and 24 and cell_index <> 12),
  level        text not null check (level in ('L', 'M', 'S')),
  completed_at timestamptz not null default now(),
  -- Högst en entry per spelare/ruta/vecka – byte av nivå uppdaterar raden.
  unique (week_id, player_id, cell_index)
);

create table if not exists team_settings (
  team_id            text primary key references teams (id) on delete cascade,
  final_unlocked_at  timestamptz,
  -- Coachen har öppnat alla adventsluckor direkt (annars en om dagen).
  advent_all_open_at timestamptz
);

-- Adventskalendern: 24 luckor (1–24 december) med utmaningar i tre nivåer.
create table if not exists advent_calendars (
  id      text primary key default gen_random_uuid()::text,
  club_id text not null references clubs (id) on delete cascade,
  year    int  not null,
  title   text not null default 'Julkalendern',
  unique (club_id, year)
);

create table if not exists advent_doors (
  id                text primary key default gen_random_uuid()::text,
  calendar_id       text not null references advent_calendars (id) on delete cascade,
  day               int  not null check (day between 1 and 24),
  title             text not null,
  emoji             text not null default '🎁',
  intro             text not null default '',
  place             text not null default 'överallt' check (place in ('inne', 'ute', 'hemma', 'överallt')),
  level_easy_text   text not null,
  level_medium_text text not null,
  level_hard_text   text not null,
  unique (calendar_id, day)
);

-- "Så gör du"-steg, extra tips och illustration per lucka.
alter table advent_doors add column if not exists how_to jsonb not null default '[]'::jsonb;
alter table advent_doors add column if not exists tip text;
alter table advent_doors add column if not exists art text;

create table if not exists advent_entries (
  id           text primary key default gen_random_uuid()::text,
  calendar_id  text not null references advent_calendars (id) on delete cascade,
  player_id    text not null references players (id) on delete cascade,
  day          int  not null check (day between 1 and 24),
  level        text not null check (level in ('L', 'M', 'S')),
  -- Första gången luckan klarades; ändras inte vid nivåbyte ("i tid"-bonusen).
  completed_at timestamptz not null default now(),
  unique (calendar_id, player_id, day)
);

-- ---------------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------------
create index if not exists idx_players_team on players (team_id);
create index if not exists idx_weeks_club on weeks (club_id, status);
create index if not exists idx_tasks_week on tasks (week_id);
create index if not exists idx_entries_week on entries (week_id);
create index if not exists idx_entries_player on entries (player_id);
create index if not exists idx_advent_entries_player on advent_entries (player_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
-- Appen har ingen inloggning med lösenord (spelarna är minderåriga och väljer
-- bara sitt namn efter att ha angett lagkoden). Webbappen pratar därför med
-- databasen som "anon". Reglerna nedan begränsar vad anon får göra:
--
--   * Läsa allt (behövs för lagets julgran, topplistor och coachens lagväljare).
--   * Skriva spelarnas resultat: entries + advent_entries (lägga till, ändra
--     nivå, ångra).
--   * Coach-funktioner: team_settings (öppna alla luckor, lås upp finalen),
--     weeks + tasks (ny vecka, redigera rutor, arkivera).
--   * Spelare: lägga till sig själv ("Hittar du inte ditt namn?") som vanlig
--     spelare, och ändra åldersindelning (age_band). Inget annat på en spelare
--     går att ändra, och ingen kan tas bort.
--   * Klubb, lag och adventsluckor går INTE att ändra från appen – bara här i
--     Supabase (eller genom att köra seed.sql igen).
--
-- Coach-rollen skyddas inte på serversidan; det kräver riktig inloggning.

do $$
declare t text;
begin
  foreach t in array array[
    'clubs','teams','players','weeks','tasks','entries','team_settings',
    'advent_calendars','advent_doors','advent_entries'
  ]
  loop
    execute format('alter table %I enable row level security;', t);
    -- Rensa gamla policyer (även den helt öppna "<tabell>_all" från v1).
    execute format('drop policy if exists %I on %I;', t || '_all', t);
    execute format('drop policy if exists %I on %I;', t || '_read', t);
    execute format('drop policy if exists %I on %I;', t || '_insert', t);
    execute format('drop policy if exists %I on %I;', t || '_update', t);
    execute format('drop policy if exists %I on %I;', t || '_delete', t);

    execute format(
      'create policy %I on %I for select to anon, authenticated using (true);',
      t || '_read', t
    );
  end loop;

  -- Spelarnas resultat: lägga till, ändra nivå och ångra.
  foreach t in array array['entries','advent_entries']
  loop
    execute format('create policy %I on %I for insert to anon, authenticated with check (true);', t || '_insert', t);
    execute format('create policy %I on %I for update to anon, authenticated using (true) with check (true);', t || '_update', t);
    execute format('create policy %I on %I for delete to anon, authenticated using (true);', t || '_delete', t);
  end loop;

  -- Spelare: självregistrering (bara som spelare, med id-markören "-ny-") och
  -- byte av åldersindelning (kolumnbehörigheten nedan släpper bara age_band).
  create policy players_insert on players for insert to anon, authenticated
    with check (role = 'player' and id like 'p-%-ny-%');
  create policy players_update on players for update to anon, authenticated
    using (true) with check (true);

  -- Coach-funktioner: skapa och ändra, men aldrig radera.
  foreach t in array array['team_settings','weeks','tasks']
  loop
    execute format('create policy %I on %I for insert to anon, authenticated with check (true);', t || '_insert', t);
    execute format('create policy %I on %I for update to anon, authenticated using (true) with check (true);', t || '_update', t);
  end loop;
end $$;

-- Tabellbehörigheter. Policyerna ovan räcker inte ensamma: rollerna måste
-- också ha rätt att röra tabellerna. Äldre Supabase-projekt gav detta
-- automatiskt, nyare gör det inte, och då svarar databasen 401 på allt.
grant usage on schema public to anon, authenticated;
grant select on
  clubs, teams, players, weeks, tasks, entries, team_settings,
  advent_calendars, advent_doors, advent_entries
  to anon, authenticated;
grant insert, update, delete on entries, advent_entries to anon, authenticated;
grant insert, update on team_settings, weeks, tasks to anon, authenticated;
grant insert on players to anon, authenticated;

-- Bara åldersindelningen på en spelare får ändras från appen.
revoke update on players from anon, authenticated;
grant update (age_band) on players to anon, authenticated;
