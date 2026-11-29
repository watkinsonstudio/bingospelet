// Betaläget: en fristående testversion av julkalendern som går att dela med
// tränarkollegor. Byggs med `npm run build:beta` (VITE_BETA=1).
// - påhittade spelare (inga riktiga namn lämnar föreningen)
// - snabbstart som spelare eller tränare, utan lag-kod
// - testdatum-väljare, så att december går att prova i förväg
// - fliken "Tyck till" som samlar synpunkter att skicka tillbaka
export const BETA = Boolean(import.meta.env.VITE_BETA);

/** Testdatum som används om inget annat valts och december inte börjat än. */
export const BETA_DEFAULT_DATE = '2026-12-07';
