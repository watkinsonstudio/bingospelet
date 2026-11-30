// Lagens födelseår, per lag-slug i src/data/roster.ts. Används bara när en ny
// spelare som saknas i trupplistan lägger till sig själv vid inloggningen: då
// visas lagets år som knappar och svaret blir spelarens åldersindelning. Spelarna
// i listan får sin indelning direkt från roster.ts. Inga födelseår lagras per
// spelare, bara den indelning spelaren hamnar i.
//
// Tom lista = seniorlag (nya spelare får 16 år och äldre, ingen fråga om år).

export const TEAM_BIRTH_YEARS: Readonly<Record<string, readonly number[]>> = {
  f1113: [2010, 2011, 2012, 2013],
  f1415: [2014, 2015, 2016, 2017],
  f1718: [2017, 2018, 2019],
  p1213: [2011, 2012, 2013, 2014],
  p1415: [2013, 2014, 2015],
  p1617: [2016, 2017, 2018],
  p18: [2018],
  fkul1819: [2018, 2019, 2020], // P19
  herr: [],
  div8: [],
  styrelsen: [],
  hockey: [],
};

/** Lag-id i datalagret är "team-<slug>" (se seed.ts). */
const TEAM_ID_PREFIX = 'team-';

export const birthYearsForSlug = (slug: string): readonly number[] => TEAM_BIRTH_YEARS[slug] ?? [];

export const birthYearsForTeam = (teamId: string): readonly number[] =>
  birthYearsForSlug(teamId.startsWith(TEAM_ID_PREFIX) ? teamId.slice(TEAM_ID_PREFIX.length) : teamId);
