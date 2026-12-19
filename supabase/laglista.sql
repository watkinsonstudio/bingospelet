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
