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
