/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Betaversionen av julkalendern får egen titel och beskrivning, även i
// förhandsvisningen när länken delas (Open Graph/Twitter).
const BETA_TEXTS = {
  beta: {
    title: 'Julkalendern Beta',
    description: 'Testversion av julkalendern: en fotbollsutmaning om dagen 1–24 december.',
  },
  'beta-oppen': {
    title: 'Julkalendern Allt öppet',
    description: 'Testversion av julkalendern med alla 24 luckor öppna, för ledare som vill se allt.',
  },
};
const betaHtml = ({ title: BETA_TITLE, description: BETA_DESCRIPTION }: { title: string; description: string }): Plugin => ({
  name: 'julkalender-beta-html',
  transformIndexHtml: (html) =>
    html
      .replace(/<title>[^<]*<\/title>/, `<title>${BETA_TITLE}</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${BETA_DESCRIPTION}" />`)
      .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${BETA_TITLE}" />`)
      .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${BETA_DESCRIPTION}" />`)
      .replace(/<meta name="apple-mobile-web-app-title"[^>]*>/, `<meta name="apple-mobile-web-app-title" content="${BETA_TITLE}" />`)
      .replace(/<meta name="application-name"[^>]*>/, `<meta name="application-name" content="${BETA_TITLE}" />`)
      .replace(/<meta name="twitter:card"[^>]*>/, (card) =>
        `${card}\n    <meta name="twitter:title" content="${BETA_TITLE}" />\n    <meta name="twitter:description" content="${BETA_DESCRIPTION}" />`,
      ),
});

// Kör med `--mode singlefile` för att baka in allt i en enda self-contained
// HTML-fil (för förhandsvisning/testning utan server). Se .env.singlefile.
// `--mode beta` bygger testversionen av julkalendern på samma sätt (.env.beta),
// `--mode beta-oppen` samma med alla luckor öppna (.env.beta-oppen).
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    ...(mode.startsWith('singlefile') || mode in BETA_TEXTS ? [viteSingleFile()] : []),
    ...(mode in BETA_TEXTS ? [betaHtml(BETA_TEXTS[mode as keyof typeof BETA_TEXTS])] : []),
  ],
  // Leta bara beroenden från appens egen ingång, inte i andra mappar i
  // projektet (t.ex. signe-skogens-vaktare/ med en egen three-kopia).
  optimizeDeps: {
    entries: ['index.html'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
