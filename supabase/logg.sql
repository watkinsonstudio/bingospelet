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
