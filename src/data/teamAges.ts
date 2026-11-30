// Lagens födelseår, per lag-slug i src/data/roster.ts. Används för att föreslå
// julkalenderns åldersindelning. Inga födelseår eller datum lagras per spelare,
// bara den indelning spelaren hamnar i.
//
// Tom lista = seniorlag (alla får 16 år och äldre).

export const TEAM_BIRTH_YEARS: Readonly<Record<string, readonly number[]>> = {
  f1113: [2011, 2012, 2013],
  f1415: [2014, 2015],
  f1718: [2017, 2018],
  p1213: [2012, 2013],
  p1415: [2014, 2015],
  p1617: [2016, 2017],
  p18: [2018],
  fkul1819: [2019], // P19
  herr: [],
  div8: [],
};

/** Lag-id i datalagret är "team-<slug>" (se seed.ts). */
const TEAM_ID_PREFIX = 'team-';

export const birthYearsForSlug = (slug: string): readonly number[] => TEAM_BIRTH_YEARS[slug] ?? [];

export const birthYearsForTeam = (teamId: string): readonly number[] =>
  birthYearsForSlug(teamId.startsWith(TEAM_ID_PREFIX) ? teamId.slice(TEAM_ID_PREFIX.length) : teamId);
