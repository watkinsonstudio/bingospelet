// Gör om ett self-contained Vite-bygge (vite-plugin-singlefile) till en sida
// som kan publiceras som delbar länk: titel, stilar, rot-element och skript,
// utan eget <html>/<head>/<body>-skal (det läggs på vid publicering).
// Användning: node scripts/artifact-page.mjs dist/index.html dist/julkalender-beta.html
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Användning: node scripts/artifact-page.mjs <in.html> <ut.html>');
  process.exit(1);
}

const html = readFileSync(input, 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';
const body = html.match(/<body>([\s\S]*?)<\/body>/i)?.[1] ?? '';

const title = head.match(/<title>[\s\S]*?<\/title>/i)?.[0] ?? '<title>Julkalendern Beta</title>';
const styles = head.match(/<style[^>]*>[\s\S]*?<\/style>/gi) ?? [];
const scripts = head.match(/<script[^>]*>[\s\S]*?<\/script>/gi) ?? [];
// Rot-elementet från body, utan Vites (redan inbakade) modul-skript.
const bodyContent = body.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').trim();

const page = [title, ...styles, bodyContent, ...scripts].join('\n') + '\n';
writeFileSync(output, page);
console.log(`${output}: ${(page.length / 1024).toFixed(0)} kB`);
