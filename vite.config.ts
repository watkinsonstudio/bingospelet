/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Betaversionen av julkalendern får egen titel och beskrivning.
const betaHtml = (): Plugin => ({
  name: 'julkalender-beta-html',
  transformIndexHtml: (html) =>
    html
      .replace(/<title>[^<]*<\/title>/, '<title>Julkalendern Beta</title>')
      .replace(
        /<meta name="description"[^>]*>/,
        '<meta name="description" content="Testversion av julkalendern: en fotbollsutmaning om dagen 1–24 december." />',
      ),
});

// Kör med `--mode singlefile` för att baka in allt i en enda self-contained
// HTML-fil (för förhandsvisning/testning utan server). Se .env.singlefile.
// `--mode beta` bygger testversionen av julkalendern på samma sätt (.env.beta).
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    ...(mode.startsWith('singlefile') || mode === 'beta' ? [viteSingleFile()] : []),
    ...(mode === 'beta' ? [betaHtml()] : []),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
