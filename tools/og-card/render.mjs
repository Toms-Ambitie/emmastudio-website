#!/usr/bin/env node
/* Rendert tools/og-card/og-card.html naar public/og-card.png (1200x630,
   deviceScaleFactor 1). Gebruik:

     npm run build        # eenmalig: levert de fonts zoals de site ze laadt
     npm run og-card

   FONTS. Het beeld gebruikt dezelfde fonts als de site, uit de code gelezen
   en niet opnieuw opgehaald: next/font zet ze bij de build in .next/static.
   Dit script zoekt in de gebouwde CSS de @font-face-regels en de waarden van
   --ff-display, --ff-body en --ff-mono (layout.tsx), en zet die in het
   sjabloon. Geen build, dan stopt het script met een melding; zo kan het
   beeld nooit stil terugvallen op een systeemfont.

   CONTROLE. Na het renderen meet het script of de fonts echt geladen zijn
   (document.fonts.check) en of de payoff letterlijk klopt. */
import { chromium } from 'playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HIER, '..', '..');
const CHUNKS = join(ROOT, '.next', 'static', 'chunks');
const UIT = join(ROOT, 'public', 'og-card.png');
const PAYOFF = 'Jij doet je werk. Emma de rest.';

function fontsUitBuild() {
  if (!existsSync(CHUNKS)) {
    throw new Error('Geen .next/static/chunks gevonden. Draai eerst `npm run build`.');
  }
  const css = readdirSync(CHUNKS)
    .filter(f => f.endsWith('.css'))
    .map(f => readFileSync(join(CHUNKS, f), 'utf8'))
    .find(t => t.includes('--ff-display') && t.includes('@font-face'));
  if (!css) throw new Error('Geen CSS met @font-face en --ff-display in de build gevonden.');

  const vars = {};
  for (const naam of ['--ff-display', '--ff-body', '--ff-mono']) {
    const m = css.match(new RegExp(`${naam}:([^;}]+)`));
    if (!m) throw new Error(`${naam} niet gevonden in de gebouwde CSS.`);
    vars[naam] = m[1].trim();
  }
  // Alle @font-face-blokken, met de relatieve url's naar .next/static/media
  // omgezet in absolute file-url's.
  const faces = (css.match(/@font-face\{[^}]*\}/g) ?? [])
    .map(b => b.replace(/url\(\.\.\/media\/([^)]+)\)/g, (_, f) =>
      `url(${pathToFileURL(join(ROOT, '.next', 'static', 'media', f)).href})`));
  if (!faces.length) throw new Error('Geen @font-face-regels gevonden.');
  const rootVars = Object.entries(vars).map(([k, v]) => `${k}:${v};`).join('');
  return { css: `${faces.join('\n')}\n:root{${rootVars}}`, vars };
}

const { css, vars } = fontsUitBuild();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(HIER, 'og-card.html')).href);
  await page.addStyleTag({ content: css });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));

  const familie = v => v.split(',')[0].trim().replace(/^["']|["']$/g, '');
  const meting = await page.evaluate(({ display, body, mono }) => ({
    display: document.fonts.check(`800 112px "${display}"`),
    body: document.fonts.check(`500 32px "${body}"`),
    mono: document.fonts.check(`500 22px "${mono}"`),
    geladen: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family),
    payoff: document.querySelector('.payoff').innerText.replace(/\s+/g, ' ').trim(),
  }), { display: familie(vars['--ff-display']), body: familie(vars['--ff-body']), mono: familie(vars['--ff-mono']) });

  const geladen = new Set(meting.geladen.map(f => f.replace(/^["']|["']$/g, '')));
  for (const v of ['--ff-display', '--ff-body', '--ff-mono']) {
    if (!geladen.has(familie(vars[v]))) throw new Error(`Font ${familie(vars[v])} (${v}) is niet geladen.`);
  }
  if (meting.payoff !== PAYOFF) throw new Error(`Payoff wijkt af: "${meting.payoff}"`);

  await page.screenshot({ path: UIT, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`og-card: ${UIT} (1200x630). Fonts geladen: ${[...geladen].join(', ')}.`);
} finally {
  await browser.close();
}
