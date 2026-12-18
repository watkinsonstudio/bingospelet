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
--   player_pins (hash av varje persons fyrsiffriga kod; bara via funktioner)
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
-- Appen har ingen riktig inloggning (spelarna är minderåriga: lagkod, namnval
-- och en personlig fyrsiffrig kod som kontrolleras av funktionerna sist i
-- filen). Webbappen pratar därför med databasen som "anon". Reglerna nedan
-- begränsar vad anon får göra:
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

-- Bara åldersindelningen på en spelare får ändras från appen (och om hen är med
-- i laglistan, se blocket LAGLISTAN nedan).
revoke update on players from anon, authenticated;
grant update (age_band) on players to anon, authenticated;

-- >>> LAGLISTAN – samma block finns i supabase/schema.sql
-- ---------------------------------------------------------------------------
-- Rensa laglistorna: spelare som gjort färre än två luckor tas bort ur
-- laglistan i appen (Coach → Julkalendern → Laglistan). Inget raderas: raden
-- får bara en tidsstämpel i removed_at, och resultaten ligger kvar. Borttagna
-- syns inte i namnlistan och räknas inte i lagets julgran eller topplistor.
-- När spelaren lägger till sig igen vid inloggningen töms removed_at.
--
-- Kör i SQL Editor INNAN den nya versionen av appen används för att rensa.
-- Går att köra om.
-- ---------------------------------------------------------------------------

alter table players add column if not exists removed_at timestamptz;

-- Appen får ändra åldersindelningen och om spelaren är med i laglistan, inget annat.
revoke update on players from anon, authenticated;
grant update (age_band, removed_at) on players to anon, authenticated;

-- Se läget (kör vid behov): spelare per lag med färre än två luckor.
--   select t.name as lag, p.first_name, count(distinct e.day) as luckor, p.removed_at
--   from players p
--   join teams t on t.id = p.team_id
--   left join advent_entries e on e.player_id = p.id
--   where p.role = 'player'
--   group by t.name, p.first_name, p.removed_at
--   having count(distinct e.day) < 2
--   order by t.name, p.first_name;
--
-- Ta tillbaka alla borttagna:
--   update players set removed_at = null where removed_at is not null;
-- <<< LAGLISTAN

-- Blocket nedan är exakt samma som supabase/pin.sql, som går att köra ensamt i
-- SQL Editor för att bara lägga till personliga koder i en befintlig databas.
-- >>> PERSONLIG KOD (PIN) – samma block finns sist i supabase/schema.sql
-- ---------------------------------------------------------------------------
-- Personlig kod: fyra siffror per spelare/coach
-- ---------------------------------------------------------------------------
-- Första gången någon väljer sitt namn väljer hen en kod; därefter krävs koden
-- för att logga in som det namnet. Coachen kan nollställa en glömd kod.
--
-- Bara en bcrypt-hash av koden sparas. Tabellen har RLS påslaget men inga
-- policyer och inga rättigheter för anon/authenticated, så den går varken att
-- läsa eller skriva via REST-API:t. Allt går genom funktionerna nedan
-- (security definer, fast search_path).
--
-- ÄRLIG BEGRÄNSNING: appen har ingen riktig inloggning. Webbläsaren pratar
-- med databasen som "anon" med den publika nyckeln, och vem som helst med den
-- nyckeln kan anropa funktionerna direkt, t.ex. nollställa en kod och välja en
-- ny. Koden stoppar busstreck mellan barn i appen, inte någon som anropar
-- API:t själv. Coach-rollen är inte serverskyddad (se README), så
-- reset_player_pin är lika öppen som coachens övriga inställningar.
--
-- Går att köra om: inget försvinner, funktionerna ersätts.
-- ---------------------------------------------------------------------------

-- crypt()/gen_salt(). På Supabase ligger pgcrypto i schemat "extensions";
-- funktionernas search_path täcker både public och extensions.
create extension if not exists "pgcrypto";

create table if not exists player_pins (
  player_id       text primary key references players (id) on delete cascade,
  pin_hash        text not null,
  failed_attempts int  not null default 0,
  locked_until    timestamptz,
  updated_at      timestamptz not null default now()
);

alter table player_pins enable row level security;
-- Inga policyer, och inga rättigheter för appens roller (Supabase ger annars
-- nya tabeller rättigheter automatiskt).
revoke all on table player_pins from public, anon, authenticated;

-- Vilka spelare som har en kod (så att appen vet om den ska fråga efter en ny
-- kod eller den befintliga). Avslöjar inget om själva koden.
create or replace function players_with_pin()
returns setof text
language sql
stable
security definer
set search_path = public, extensions
as $$
  select player_id from player_pins order by player_id;
$$;

-- Sätter en kod, men bara om spelaren finns och inte redan har en.
-- Returnerar true om koden sattes, false om spelaren saknas eller redan har kod.
create or replace function set_player_pin(p_player_id text, p_pin text)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, extensions
as $$
declare
  v_rows int;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'Koden ska vara fyra siffror.' using errcode = '22023';
  end if;
  if not exists (select 1 from players where id = p_player_id) then
    return false;
  end if;
  -- "on conflict do nothing": om två hinner samtidigt vinner den första.
  insert into player_pins (player_id, pin_hash)
  values (p_player_id, crypt(p_pin, gen_salt('bf')))
  on conflict (player_id) do nothing;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

-- Kontrollerar en kod. Svarar 'ok', 'wrong', 'locked' eller 'none' (ingen kod).
-- Hashen lämnar aldrig funktionen. Efter 5 fel i rad låses namnet i 5 minuter;
-- räknaren nollas vid rätt kod och när låsningen gått ut. Raden låses med
-- "for update" så att samtidiga försök räknas ett i taget.
create or replace function check_player_pin(p_player_id text, p_pin text)
returns text
language plpgsql
volatile
security definer
set search_path = public, extensions
as $$
declare
  v_row    player_pins%rowtype;
  v_failed int;
begin
  select * into v_row from player_pins where player_id = p_player_id for update;
  if not found then
    return 'none';
  end if;

  if v_row.locked_until is not null and v_row.locked_until > now() then
    return 'locked';
  end if;

  if p_pin is not null and p_pin ~ '^[0-9]{4}$'
     and v_row.pin_hash = crypt(p_pin, v_row.pin_hash) then
    if v_row.failed_attempts <> 0 or v_row.locked_until is not null then
      update player_pins
         set failed_attempts = 0, locked_until = null, updated_at = now()
       where player_id = p_player_id;
    end if;
    return 'ok';
  end if;

  -- Fel kod. En utgången låsning börjar om räkningen från noll.
  v_failed := case when v_row.locked_until is not null then 0 else v_row.failed_attempts end + 1;
  if v_failed >= 5 then
    update player_pins
       set failed_attempts = 0, locked_until = now() + interval '5 minutes', updated_at = now()
     where player_id = p_player_id;
    return 'locked';
  end if;
  update player_pins
     set failed_attempts = v_failed, locked_until = null, updated_at = now()
   where player_id = p_player_id;
  return 'wrong';
end;
$$;

-- Coachen nollställer en glömd kod; spelaren väljer en ny nästa gång.
-- Inte serverskyddat (se ovan): coach-rollen finns bara i appen.
create or replace function reset_player_pin(p_player_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, extensions
as $$
declare
  v_rows int;
begin
  delete from player_pins where player_id = p_player_id;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

revoke all on function players_with_pin() from public;
revoke all on function set_player_pin(text, text) from public;
revoke all on function check_player_pin(text, text) from public;
revoke all on function reset_player_pin(text) from public;
grant execute on function players_with_pin() to anon, authenticated;
grant execute on function set_player_pin(text, text) to anon, authenticated;
grant execute on function check_player_pin(text, text) to anon, authenticated;
grant execute on function reset_player_pin(text) to anon, authenticated;

-- Be API:t läsa in de nya funktionerna direkt.
notify pgrst, 'reload schema';
-- <<< PERSONLIG KOD (PIN)

-- Säkerhetsloggen nedan är identisk med supabase/logg.sql.
-- ---------------------------------------------------------------------------
-- Säkerhetslogg
--
-- Varje ny, ändrad och raderad rad i resultattabellerna sparas här. Appen
-- kommer inte åt loggen (ingen behörighet, inga policys), så den kan varken
-- läsas eller rensas med appens nyckel. Loggen hindrar ingen ändring, men
-- ingenting går förlorat: raderade eller ändrade resultat kan återställas.
--
-- Kör hela filen i Supabase SQL Editor. Den kan köras flera gånger.
-- ---------------------------------------------------------------------------

create table if not exists change_log (
  id         bigint generated always as identity primary key,
  changed_at timestamptz not null default now(),
  table_name text not null,
  action     text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  row_id     text,
  old_row    jsonb,
  new_row    jsonb
);

create index if not exists idx_change_log_time on change_log (changed_at);
create index if not exists idx_change_log_row on change_log (table_name, row_id);

alter table change_log enable row level security;
revoke all on change_log from anon, authenticated;

create or replace function log_change() returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_new jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
begin
  insert into change_log (table_name, action, row_id, old_row, new_row)
  values (
    tg_table_name,
    tg_op,
    coalesce(v_new ->> tg_argv[0], v_old ->> tg_argv[0]),
    v_old,
    v_new
  );
  return null;
end;
$$;

revoke all on function log_change() from public, anon, authenticated;

drop trigger if exists trg_log_advent_entries on advent_entries;
create trigger trg_log_advent_entries
  after insert or update or delete on advent_entries
  for each row execute function log_change('id');

drop trigger if exists trg_log_entries on entries;
create trigger trg_log_entries
  after insert or update or delete on entries
  for each row execute function log_change('id');

drop trigger if exists trg_log_team_settings on team_settings;
create trigger trg_log_team_settings
  after insert or update or delete on team_settings
  for each row execute function log_change('team_id');

drop trigger if exists trg_log_players on players;
create trigger trg_log_players
  after insert or update or delete on players
  for each row execute function log_change('id');

-- ---------------------------------------------------------------------------
-- Så använder du loggen (kör i SQL Editor vid behov)
--
-- Senaste händelserna:
--   select changed_at, table_name, action, row_id, old_row, new_row
--   from change_log order by id desc limit 100;
--
-- Återställ julkalenderluckor som raderats efter en viss tidpunkt:
--   insert into advent_entries
--   select r.*
--   from change_log c,
--        jsonb_populate_record(null::advent_entries, c.old_row) r
--   where c.table_name = 'advent_entries'
--     and c.action = 'DELETE'
--     and c.changed_at >= '2026-12-10 18:00+01'
--   on conflict do nothing;
-- ---------------------------------------------------------------------------
