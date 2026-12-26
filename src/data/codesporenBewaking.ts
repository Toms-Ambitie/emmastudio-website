import * as modules from './modules';
import * as home from './home';
import * as packages from './packages';
import * as proof from './proof';
import * as vergelijk from './vergelijk';
import * as cao from './cao';
import * as bedrijf from './bedrijf';
import * as articles from './articles';
import { SUPPORT } from './kennis/support';
import { bouwKennisbasis } from './kennis/index';
import { loonbeloften } from './loonBewaking';
import * as voorAi from '../content/voor-ai-assistenten';
import { BRANCHEPAGINAS } from './branchepaginas';

/** Codesporenbewaking.
 *
 *  Op 11 december 2026 belandde bij een tekstvervanging "` }," midden in drie
 *  FAQ-vragen ("Kan ` },et nu al gebruiken?"). TypeScript vond het prima, want
 *  het bleef een geldige string, en het stond drie dagen live op de module-
 *  pagina's en /voor-ai-assistenten. Deze controle loopt bij elke build alle
 *  teksten na die op de site, in de JSON-LD, in de .md-routes, in llms.txt en in
 *  de chatbotkennis terechtkomen, en laat de build falen als er een codespoor in
 *  staat: een backtick, "${", "{{", "}}", of "undefined", "NaN" en
 *  "[object Object]" als woord.
 *
 *  Wordt aangeroepen vanuit src/app/sitemap.ts; die route wordt bij elke build
 *  geladen, dus een treffer stopt de build met de plek en de tekst erbij. De
 *  artikelen in content/kennisbank/ worden daarnaast al door tools/kennisbank.mjs
 *  gekeurd.
 *
 *  Dezelfde ronde kijkt sinds 15 december 2026 ook of er ergens beloofd wordt dat
 *  Emma loonstroken maakt (loonBewaking.ts). */

const SPOOR = /`|\$\{|\{\{|\}\}|\[object Object\]|\bundefined\b|\bNaN\b/;

/** Bewuste uitzonderingen: tekst die geen bezoeker ziet. De chatbotinstructie
 *  (kennis/gedrag.ts) noemt de naam van een gereedschap tussen backticks; dat is
 *  een opdracht aan het model, geen zichtbare tekst. */
const UITZONDERINGEN = ['`doorzetten_voorstellen`'];

function zoek(waarde: unknown, pad: string, gezien: Set<unknown>, treffers: string[], loon: string[]) {
  if (typeof waarde === 'string') {
    for (const b of loonbeloften(waarde)) loon.push(`  ${pad}: ${b}`);
    let tekst = waarde;
    for (const u of UITZONDERINGEN) tekst = tekst.split(u).join('');
    const m = tekst.match(SPOOR);
    if (m && m.index !== undefined) {
      treffers.push(`  ${pad}: "${tekst.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, ' ')}"`);
    }
    return;
  }
  if (typeof waarde === 'function') {
    // Functies zonder argumenten die tekst opleveren (zoals modulePrijzenZin) ook nalopen.
    if (waarde.length === 0) {
      try { zoek(waarde(), `${pad}()`, gezien, treffers, loon); } catch { /* geen tekstfunctie */ }
    }
    return;
  }
  if (waarde && typeof waarde === 'object') {
    if (gezien.has(waarde)) return;
    gezien.add(waarde);
    for (const [k, v] of Object.entries(waarde)) {
      if (k === 'ICONS') continue; // SVG-markup, geen tekst
      zoek(v, `${pad}.${k}`, gezien, treffers, loon);
    }
  }
}

export function controleerCodesporen(): void {
  const bronnen: Record<string, unknown> = {
    'src/data/modules.ts': modules,
    'src/data/home.ts': home,
    'src/data/packages.ts': packages,
    'src/data/proof.ts': proof,
    'src/data/vergelijk.ts': vergelijk,
    'src/data/cao.ts': cao,
    'src/data/bedrijf.ts': bedrijf,
    'src/data/articles.ts (content/kennisbank)': {
      ARTICLES: articles.ARTICLES, ARTICLE_SEO_TITLE: articles.ARTICLE_SEO_TITLE, ARTICLE_RELATED: articles.ARTICLE_RELATED,
    },
    'src/data/kennis/support.ts': SUPPORT,
    'src/content/voor-ai-assistenten.ts': voorAi,
    'src/data/branchepaginas.ts': BRANCHEPAGINAS,
    'chatbotkennis (bouwKennisbasis)': bouwKennisbasis(),
  };
  const treffers: string[] = [];
  const loon: string[] = [];
  for (const [naam, waarde] of Object.entries(bronnen)) zoek(waarde, naam, new Set(), treffers, loon);
  if (loon.length > 0) {
    throw new Error(
      `Loonbewaking: ${loon.length} zin(nen) beloven iets wat EmmaLoont niet doet ` +
      `(zie src/data/loonBewaking.ts):\n${loon.join('\n')}`,
    );
  }
  if (treffers.length > 0) {
    throw new Error(
      `Codesporenbewaking: ${treffers.length} codespoor/codesporen in zichtbare tekst ` +
      `(backtick, \${, {{, }}, undefined, NaN of [object Object]). Herstel de tekst:\n${treffers.join('\n')}`,
    );
  }
}
