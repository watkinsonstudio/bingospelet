// Genererar supabase/seed.sql från appens seed-data (src/data/seed.ts), så att
// databasen får exakt samma klubb, lag, trupper, veckor och adventsluckor som
// appen – med samma id:n.
//
//   npm run gen:seed-sql
//
// Filen går att köra om i Supabase: lag, trupper och luckornas texter
// uppdateras, men spelarnas resultat och coachens inställningar rörs aldrig.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PERSON_GROUPS, createSeedData } from '../src/data/seed';

const db = createSeedData();

type Value = string | number | null | undefined | { json: unknown };

const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;

function lit(v: Value): string {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'object') return `${quote(JSON.stringify(v.json))}::jsonb`;
  return quote(v);
}

function insert(
  table: string,
  columns: string[],
  rows: Value[][],
  conflict: string,
  update: string[] | null,
): string {
  if (rows.length === 0) return '';
  const values = rows.map((r) => `  (${r.map(lit).join(', ')})`).join(',\n');
  const onConflict = update && update.length
    ? `on conflict (${conflict}) do update set\n  ${update.map((c) => `${c} = excluded.${c}`).join(',\n  ')}`
    : `on conflict (${conflict}) do nothing`;
  return `insert into ${table} (${columns.join(', ')}) values\n${values}\n${onConflict};\n`;
}

const parts: string[] = [];

parts.push(`-- ============================================================================
-- Föreningens Sommarbingo + Julkalendern – grunddata
-- ============================================================================
-- AUTOGENERERAD av scripts/gen-seed-sql.ts från src/data/seed.ts – redigera
-- inte för hand, kör \`npm run gen:seed-sql\` i stället.
--
-- Kör efter schema.sql. Går att köra om: lag, trupper och luckornas texter
-- uppdateras, men spelarnas resultat och coachens inställningar rörs inte.
--
-- ${db.clubs.length} klubb, ${db.teams.length} lag, ${db.players.length} personer, ${db.weeks.length} veckor, ${db.tasks.length} rutor,
-- ${db.adventCalendars.length} adventskalender med ${db.adventDoors.length} luckor.
-- ============================================================================

begin;
`);

parts.push(
  insert('clubs', ['id', 'name'], db.clubs.map((c) => [c.id, c.name]), 'id', ['name']),
);

parts.push(
  insert(
    'teams',
    ['id', 'club_id', 'name', 'join_code'],
    db.teams.map((t) => [t.id, t.clubId, t.name, t.joinCode]),
    'id',
    ['club_id', 'name', 'join_code'],
  ),
);

parts.push(
  insert(
    'players',
    ['id', 'team_id', 'first_name', 'color', 'role', 'age_band'],
    db.players.map((p) => [p.id, p.teamId, p.firstName, p.color, p.role, p.ageBand ?? null]),
    'id',
    // age_band sätts bara första gången – coachen kan ändra den i appen.
    ['team_id', 'first_name', 'color', 'role'],
  ),
);

parts.push(
  insert(
    'team_settings',
    ['team_id'],
    db.teams.map((t) => [t.id]),
    'team_id',
    null,
  ),
);

// Veckornas status ändras av coachen i appen – skriv inte över den.
parts.push(
  insert(
    'weeks',
    ['id', 'team_id', 'club_id', 'week_number', 'theme', 'date_range', 'status'],
    db.weeks.map((w) => [w.id, w.teamId, w.clubId, w.weekNumber, w.theme, w.dateRange, w.status]),
    'id',
    null,
  ),
);

// Rutornas texter kan redigeras av coachen i appen – skriv inte över dem.
parts.push(
  insert(
    'tasks',
    ['id', 'week_id', 'cell_index', 'title', 'level_easy_text', 'level_medium_text', 'level_hard_text', 'animation_url'],
    db.tasks.map((t) => [
      t.id,
      t.weekId,
      t.cellIndex,
      t.title,
      t.levelEasyText,
      t.levelMediumText,
      t.levelHardText,
      t.animationUrl,
    ]),
    'id',
    null,
  ),
);

parts.push(
  insert(
    'advent_calendars',
    ['id', 'club_id', 'year', 'title'],
    db.adventCalendars.map((c) => [c.id, c.clubId, c.year, c.title]),
    'id',
    ['club_id', 'year', 'title'],
  ),
);

parts.push(
  insert(
    'advent_doors',
    ['id', 'calendar_id', 'day', 'title', 'emoji', 'intro', 'place', 'how_to', 'tip', 'art', 'level_easy_text', 'level_medium_text', 'level_hard_text'],
    db.adventDoors.map((d) => [
      d.id,
      d.calendarId,
      d.day,
      d.title,
      d.emoji,
      d.intro,
      d.place,
      { json: d.howTo },
      d.tip,
      d.art,
      d.levelEasyText,
      d.levelMediumText,
      d.levelHardText,
    ]),
    'id',
    ['title', 'emoji', 'intro', 'place', 'how_to', 'tip', 'art', 'level_easy_text', 'level_medium_text', 'level_hard_text'],
  ),
);

// Samma person i flera lag (oftast ledare) delar resultat: appen sparar på alla
// personens id:n. Här stäms det som redan sparats av, så att alla id:n får samma
// resultat (högsta nivån, tidigaste tidpunkten). Går att köra om.
const mirrorSql = (table: string, slot: string[], ids: readonly string[]) => {
  const list = ids.map(lit).join(', ');
  const cols = slot.join(', ');
  return `insert into ${table} (id, ${cols}, player_id, level, completed_at)
select gen_random_uuid()::text, ${slot.map((c) => `e.${c}`).join(', ')}, t.pid, max(e.level), min(e.completed_at)
from ${table} e cross join (values ${ids.map((id) => `(${lit(id)})`).join(', ')}) as t(pid)
where e.player_id in (${list})
group by ${slot.map((c) => `e.${c}`).join(', ')}, t.pid
on conflict (${slot[0]}, player_id, ${slot[1]}) do update set
  level = greatest(${table}.level, excluded.level),
  completed_at = least(${table}.completed_at, excluded.completed_at);
`;
};
if (PERSON_GROUPS.length > 0) {
  parts.push('-- Samma person i flera lag: samma resultat på alla id:n (nivåerna L < M < S sorteras rätt som text).\n');
  for (const ids of PERSON_GROUPS) {
    parts.push(mirrorSql('advent_entries', ['calendar_id', 'day'], ids));
    parts.push(mirrorSql('entries', ['week_id', 'cell_index'], ids));
  }
}

parts.push('commit;\n');

const out = resolve(import.meta.dirname ?? __dirname, '../supabase/seed.sql');
writeFileSync(out, parts.filter(Boolean).join('\n'));
console.log(`Skrev ${out}: ${db.teams.length} lag, ${db.players.length} personer, ${db.adventDoors.length} luckor.`);
