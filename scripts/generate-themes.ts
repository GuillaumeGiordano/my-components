// Generates the static theme CSS files from the catalogs.
// Run with: pnpm generate:themes   (Node 24+ runs TypeScript natively)
//
// - One file per theme (src/lib/styles/themes/) from THEMES.
// - One file per palette (src/lib/styles/palettes/) from PALETTES: three 60-30-10 colors expanded
//   into every color token, light and dark. A palette that fails a contrast rule stops the script.
// - One file per style (src/lib/styles/styles/) from STYLES: radii, shadows, fonts, motion and
//   surface tokens, never a color of its own, so any style goes with any palette.
// A consumer app imports ONE of them — no JavaScript engine, no whole catalog shipped.

import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, themeToCss } from '../src/lib/themes/catalog.ts';
import { PALETTES, checkPalette, paletteToCss } from '../src/lib/themes/palettes.ts';
import { STYLES, styleToCss } from '../src/lib/themes/styles.ts';

const here = dirname(fileURLToPath(import.meta.url));

/** Cleans + recreates a folder so removed entries don't leave stale files behind. */
function resetDir(path: string): string {
  const dir = resolve(here, path);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

const failures = PALETTES.flatMap(checkPalette);
if (failures.length) {
  console.error(`✗ ${failures.length} palette contrast failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

const themesDir = resetDir('../src/lib/styles/themes');
for (const t of THEMES) {
  writeFileSync(resolve(themesDir, `${t.id}.css`), themeToCss(t), 'utf8');
}

const palettesDir = resetDir('../src/lib/styles/palettes');
for (const p of PALETTES) {
  writeFileSync(resolve(palettesDir, `${p.id}.css`), paletteToCss(p), 'utf8');
}

const stylesDir = resetDir('../src/lib/styles/styles');
for (const s of STYLES) {
  writeFileSync(resolve(stylesDir, `${s.id}.css`), styleToCss(s), 'utf8');
}

console.log(`✓ Generated ${THEMES.length} theme CSS files → src/lib/styles/themes/`);
console.log(`✓ Generated ${PALETTES.length} palette CSS files → src/lib/styles/palettes/ (contrast checked)`);
console.log(`✓ Generated ${STYLES.length} style CSS files → src/lib/styles/styles/`);
