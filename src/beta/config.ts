// Betaläget: en fristående testversion av julkalendern som går att dela med
// tränarkollegor. Byggs med `npm run build:beta` (VITE_BETA=1).
// - påhittade spelare (inga riktiga namn lämnar föreningen)
// - snabbstart som spelare eller tränare, utan lag-kod
// - testdatum-väljare, så att december går att prova i förväg
// - fliken "Tyck till" som samlar synpunkter att skicka tillbaka
export const BETA = Boolean(import.meta.env.VITE_BETA);

/** Testdatum som används om inget annat valts och december inte börjat än. */
export const BETA_DEFAULT_DATE = '2026-12-07';

/**
 * "Allt öppet": samma testversion, men alla 24 luckor är öppna från början så
 * att ledare kan gå igenom hela kalendern på en gång. Byggs med
 * `npm run build:beta-oppen` (VITE_BETA_ALL_OPEN=1, se .env.beta-oppen).
 */
export const BETA_ALL_OPEN = BETA && Boolean(import.meta.env.VITE_BETA_ALL_OPEN);
