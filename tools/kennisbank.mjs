// Kennisbank-generator. Draait voor elke build en elke dev-start (prebuild/predev).
//
// Leest elk artikel uit content/kennisbank/<slug>.md, controleert het en schrijft
// src/data/kennisbank.generated.json. Die JSON is wat de site gebruikt
// (src/data/articles.ts); hij staat niet in git en wordt altijd opnieuw gemaakt.
//
// De build faalt hier, met een leesbare melding per artikel, als:
//   - de frontmatter onvolledig is of een onbekend veld bevat;
//   - de slug niet gelijk is aan de bestandsnaam;
//   - de publicatiedatum geen echte datum in de vorm JJJJ-MM-DD is;
//   - het beeld niet in public/kennisbank/ staat;
//   - de payoff in een variant voorkomt (alleen "Jij doet je werk. Emma de rest.");
//   - er een em- of en-streepje in de tekst staat (huisregel);
//   - er een codespoor in de tekst staat (backtick, ${, {{, }}, undefined, NaN).
// Bedragen worden gecontroleerd tegen de prijsbron in src/data/kennisbankBewaking.ts,
// omdat de prijzen in TypeScript staan; die controle draait als de site de JSON inlaadt.
//
// Hoe je een artikel toevoegt staat in CONTENT.md.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAP = path.join(root, 'content', 'kennisbank');
const UIT = path.join(root, 'src', 'data', 'kennisbank.generated.json');

const MAANDEN = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const MODULES = ['boekt','waakt','loont','vindt','coacht','ziet','schrijft','promoot'];
/** Standaard accentkleur per module (gedempte tint voor de kaart en de stip). */
const STANDAARD_ACCENT = { boekt:'#2F7A6E', waakt:'#44857C', loont:'#40548F', vindt:'#A14A36', coacht:'#B05A74', ziet:'#6B5091', schrijft:'#9C4456' };
const STANDAARD_INTRO = 'Meer hierover:';

const VERPLICHT = ['titel','metatitel','metabeschrijving','slug','auteur','publicatiedatum','categorie','beeld','module'];
const OPTIONEEL = ['beeldpositie','beeldalt','sectie','leestijd','accentkleur','uitgelicht','volgorde','verder-lezen-intro','verder-lezen','concept'];
const PAYOFF = 'Jij doet je werk. Emma de rest.';

const fouten = [];
const fout = (bestand, tekst) => fouten.push(`  ${bestand}: ${tekst}`);

/** Eén frontmatterwaarde: tekst tot het einde van de regel. Dubbele
 *  aanhalingstekens eromheen mogen (zoals in YAML) en worden weggehaald. */
function leesWaarde(ruw) {
  const v = ruw.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\(["\\])/g, '$1');
  }
  return v;
}

function leesFrontmatter(tekst, bestand) {
  const m = tekst.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) { fout(bestand, 'het bestand begint niet met een frontmatter tussen twee regels "---".'); return null; }
  const velden = {};
  let lijst = null;
  for (const regel of m[1].split(/\r?\n/)) {
    if (!regel.trim() || regel.trim().startsWith('#')) continue;
    const item = regel.match(/^\s+-\s+(.*)$/);
    if (item) {
      if (!lijst) { fout(bestand, `lijstregel "${regel.trim()}" hoort onder een veld als "verder-lezen:".`); continue; }
      velden[lijst].push(leesWaarde(item[1]));
      continue;
    }
    const kv = regel.match(/^([a-z-]+):\s*(.*)$/);
    if (!kv) { fout(bestand, `onleesbare frontmatterregel: "${regel}". Schrijf "veld: waarde".`); continue; }
    const [, sleutel, rest] = kv;
    if (!VERPLICHT.includes(sleutel) && !OPTIONEEL.includes(sleutel)) {
      fout(bestand, `onbekend veld "${sleutel}". Toegestaan: ${[...VERPLICHT, ...OPTIONEEL].join(', ')}.`);
      continue;
    }
    if (sleutel in velden) fout(bestand, `veld "${sleutel}" staat er twee keer in.`);
    if (rest.trim() === '' && sleutel === 'verder-lezen') { velden[sleutel] = []; lijst = sleutel; continue; }
    lijst = null;
    velden[sleutel] = leesWaarde(rest);
  }
  return { velden, body: m[2] };
}

// ── Markdown → blokken ─────────────────────────────────────────────────────
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const heeftOpmaak = s => /\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\)/.test(s);

/** Inline opmaak naar HTML: **vet**, *cursief* en [tekst](link). Alle andere
 *  tekens worden ge-escaped, zodat er nooit losse HTML in de pagina komt. */
function inline(s) {
  const delen = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let laatste = 0, m;
  while ((m = re.exec(s))) {
    delen.push(opmaak(s.slice(laatste, m.index)));
    delen.push(`<a href="${m[2].replace(/"/g, '&quot;')}">${opmaak(m[1])}</a>`);
    laatste = m.index + m[0].length;
  }
  delen.push(opmaak(s.slice(laatste)));
  return delen.join('');
}
function opmaak(s) {
  return escape(s)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

function leesBody(md, bestand) {
  const regels = md.split(/\r?\n/);
  const blokken = [];
  let i = 0;
  const leeg = r => r.trim() === '';
  while (i < regels.length) {
    const r = regels[i];
    if (leeg(r)) { i++; continue; }
    let m;
    if ((m = r.match(/^###\s+(.*)$/))) { blokken.push({ t: 'h3', v: m[1].trim() }); i++; continue; }
    if ((m = r.match(/^##\s+(.*)$/))) { blokken.push({ t: 'h2', v: m[1].trim() }); i++; continue; }
    if (/^#\s/.test(r)) { fout(bestand, `een kop met één # ("${r.trim()}") mag niet: de titel komt uit de frontmatter. Gebruik ## of ###.`); i++; continue; }
    if (/^---\s*$/.test(r)) { blokken.push({ t: 'hr' }); i++; continue; }
    if (/^:::\s*notitie\s*$/.test(r)) {
      const inhoud = [];
      i++;
      while (i < regels.length && !/^:::\s*$/.test(regels[i])) { inhoud.push(regels[i]); i++; }
      if (i >= regels.length) fout(bestand, 'een notitie (::: notitie) wordt niet afgesloten met een regel ":::".');
      i++;
      blokken.push({ t: 'note', v: inline(inhoud.map(x => x.trim()).filter(Boolean).join(' ')) });
      continue;
    }
    if (/^>\s?/.test(r)) {
      const inhoud = [];
      while (i < regels.length && /^>\s?/.test(regels[i])) { inhoud.push(regels[i].replace(/^>\s?/, '').trim()); i++; }
      blokken.push({ t: 'pull', v: inhoud.join(' ') });
      continue;
    }
    if (/^\|/.test(r.trim())) {
      // Tabel (toegevoegd 2 januari 2027, artikel minimumloon-2027-werkgever): een kopregel,
      // een scheidingsregel met streepjes en daaronder de rijen, elk als | cel | cel |.
      const tabelregels = [];
      while (i < regels.length && /^\|/.test(regels[i].trim())) { tabelregels.push(regels[i].trim()); i++; }
      const cellen = x => x.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      if (tabelregels.length < 3 || !cellen(tabelregels[1]).every(c => /^:?-{3,}:?$/.test(c))) {
        fout(bestand, `tabel "${tabelregels[0]}": schrijf een kopregel, dan een regel als |---|---| en daaronder de rijen.`);
        continue;
      }
      const kop = cellen(tabelregels[0]);
      const rijen = tabelregels.slice(2).map(cellen);
      const scheef = rijen.find(rij => rij.length !== kop.length);
      if (scheef) fout(bestand, `tabelrij "| ${scheef.join(' | ')} |" heeft ${scheef.length} cellen, de kop heeft er ${kop.length}.`);
      const html = [...kop, ...rijen.flat()].some(heeftOpmaak);
      const cel = c => (html ? inline(c) : c);
      // v: alle cellen op een rij, zodat de controles (payoff, streepjes, bedragen, loon) ook de tabel lezen.
      blokken.push({ t: 'table', kop: kop.map(cel), rijen: rijen.map(rij => rij.map(cel)), v: [...kop, ...rijen.flat()].map(cel), ...(html ? { html: true } : {}) });
      continue;
    }
    const lijst = r.match(/^(-|\d+\.)\s+/);
    if (lijst) {
      const t = lijst[1] === '-' ? 'ul' : 'ol';
      const patroon = t === 'ul' ? /^-\s+(.*)$/ : /^\d+\.\s+(.*)$/;
      const items = [];
      while (i < regels.length && !leeg(regels[i])) {
        const it = regels[i].match(patroon);
        if (it) items.push(it[1].trim());
        else if (items.length && /^\s+\S/.test(regels[i])) items[items.length - 1] += ' ' + regels[i].trim();
        else { fout(bestand, `regel "${regels[i].trim()}" staat midden in een lijst. Zet een lege regel voor nieuwe tekst.`); }
        i++;
      }
      const html = items.some(heeftOpmaak);
      blokken.push(html ? { t, v: items.map(inline), html: true } : { t, v: items });
      continue;
    }
    const inhoud = [];
    while (i < regels.length && !leeg(regels[i])) { inhoud.push(regels[i].trim()); i++; }
    const tekst = inhoud.join(' ');
    blokken.push(heeftOpmaak(tekst) ? { t: 'p', v: inline(tekst), html: true } : { t: 'p', v: tekst });
  }
  return blokken;
}

// ── Controle per artikel ───────────────────────────────────────────────────
function datumTekst(iso, bestand) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!m || !d || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) {
    fout(bestand, `publicatiedatum "${iso}" is geen echte datum. Schrijf hem als JJJJ-MM-DD, bijvoorbeeld 2027-01-15.`);
    return null;
  }
  return { tekst: `${+m[3]} ${MAANDEN[+m[2] - 1]} ${m[1]}`, sleutel: +m[1] * 10000 + +m[2] * 100 + +m[3] };
}

function alleTekst(a) {
  return [a.title, a.dek, a.seoTitle, ...a.body.flatMap(b => Array.isArray(b.v) ? b.v : b.v ? [b.v] : []),
    ...(a.related ? [a.related.lead, ...a.related.links.map(l => l.anchor)] : [])].join('\n');
}

function controleerPayoff(a, bestand) {
  const tekst = alleTekst(a).replace(/<[^>]+>/g, '').split(PAYOFF).join(' ');
  const m = tekst.match(/[^\n.]{0,30}(jij doet (je|jouw|het) werk|emma (doet )?de rest)[^\n]{0,20}/i);
  if (m) fout(bestand, `de payoff staat er in een variant: "${m[0].trim()}". Hij is altijd precies "${PAYOFF}"`);
}

function controleerCodesporen(a, bestand) {
  const m = alleTekst(a).replace(/<[^>]+>/g, '').match(/[^\n]{0,30}(`|\$\{|\{\{|\}\}|\[object Object\]|\bundefined\b|\bNaN\b)[^\n]{0,30}/);
  if (m) fout(bestand, `codespoor in "${m[0].trim()}". Backticks, \${, {{, }}, undefined en NaN horen niet in de tekst.`);
}

function controleerStreepjes(a, bestand) {
  const m = alleTekst(a).match(/[^\n]{0,30}[–—][^\n]{0,30}/);
  if (m) fout(bestand, `em- of en-streepje in "${m[0].trim()}". Herschrijf met een komma, dubbele punt of haakjes.`);
}

const artikelen = [];
const concepten = [];
const bestanden = existsSync(MAP) ? readdirSync(MAP).filter(f => f.endsWith('.md')).sort() : [];
if (bestanden.length === 0) fout('content/kennisbank', 'geen enkel artikel gevonden.');

for (const naam of bestanden) {
  const bestand = `content/kennisbank/${naam}`;
  const gelezen = leesFrontmatter(readFileSync(path.join(MAP, naam), 'utf8'), bestand);
  if (!gelezen) continue;
  const { velden: v, body } = gelezen;

  const ontbreekt = VERPLICHT.filter(k => !v[k]);
  if (ontbreekt.length) { fout(bestand, `frontmatter onvolledig, dit ontbreekt of is leeg: ${ontbreekt.join(', ')}.`); continue; }

  const slugUitNaam = naam.replace(/\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug)) fout(bestand, `slug "${v.slug}" mag alleen kleine letters, cijfers en koppeltekens bevatten.`);
  if (v.slug !== slugUitNaam) fout(bestand, `slug "${v.slug}" is niet gelijk aan de bestandsnaam "${slugUitNaam}". Maak ze gelijk.`);

  if (!MODULES.includes(v.module)) fout(bestand, `module "${v.module}" bestaat niet. Kies uit: ${MODULES.join(', ')}.`);

  const datum = datumTekst(v.publicatiedatum, bestand);

  const beeldNaam = v.beeld.replace(/^\/?kennisbank\//, '');
  if (beeldNaam.includes('/')) fout(bestand, `beeld "${v.beeld}": geef alleen de bestandsnaam, het beeld staat altijd in public/kennisbank/.`);
  else if (!/\.(jpe?g|png|webp)$/i.test(beeldNaam)) fout(bestand, `beeld "${v.beeld}" moet een .jpg, .png of .webp zijn.`);
  else if (!existsSync(path.join(root, 'public', 'kennisbank', beeldNaam))) fout(bestand, `beeld ontbreekt: public/kennisbank/${beeldNaam} bestaat niet.`);

  const sectie = v.sectie || 'kennisbank';
  if (!['kennisbank', 'blog'].includes(sectie)) fout(bestand, `sectie "${sectie}" moet "kennisbank" of "blog" zijn.`);

  const accent = v.accentkleur || STANDAARD_ACCENT[v.module];
  if (!accent) fout(bestand, `voor module "${v.module}" is er geen standaardkleur. Geef een accentkleur op, bijvoorbeeld "#9C4456".`);
  else if (!/^#[0-9A-Fa-f]{6}$/.test(accent)) fout(bestand, `accentkleur "${accent}" moet een kleurcode als #44857C zijn.`);

  if (v.uitgelicht && !['ja', 'nee'].includes(v.uitgelicht)) fout(bestand, `uitgelicht moet "ja" of "nee" zijn.`);
  if (v.concept && !['ja', 'nee'].includes(v.concept)) fout(bestand, `concept moet "ja" of "nee" zijn.`);
  if (v.volgorde && !/^\d+$/.test(v.volgorde)) fout(bestand, `volgorde moet een heel getal zijn.`);
  if (v.leestijd && !/^\d+$/.test(v.leestijd)) fout(bestand, `leestijd is het aantal minuten als getal, bijvoorbeeld 4.`);

  const blokken = leesBody(body, bestand);
  if (blokken.length === 0) fout(bestand, 'het artikel heeft geen tekst onder de frontmatter.');

  let related;
  if (v['verder-lezen']) {
    const links = [];
    for (const regel of v['verder-lezen']) {
      const m = regel.match(/^(\/\S*)\s+\|\s+(.+)$/);
      if (!m) { fout(bestand, `verder-lezen "${regel}": schrijf "- /pad | linktekst", bijvoorbeeld "- /modules/waakt | EmmaWaakt".`); continue; }
      links.push({ href: m[1], anchor: m[2].trim() });
    }
    if (links.length) related = { lead: v['verder-lezen-intro'] || STANDAARD_INTRO, links };
  } else if (v['verder-lezen-intro']) {
    fout(bestand, 'verder-lezen-intro staat er, maar verder-lezen (de links) niet.');
  }

  const woorden = blokken.flatMap(b => Array.isArray(b.v) ? b.v : b.v ? [b.v] : [])
    .join(' ').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  const minuten = v.leestijd ? +v.leestijd : Math.max(2, Math.ceil(woorden / 180));

  const artikel = {
    slug: v.slug,
    cat: v.categorie,
    accent,
    glyph: v.module,
    section: sectie,
    title: v.titel,
    dek: v.metabeschrijving,
    date: datum ? datum.tekst : '',
    read: `${minuten} min`,
    image: `/kennisbank/${beeldNaam}`,
    ...(v.beeldpositie ? { imagePosition: v.beeldpositie } : {}),
    ...(v.beeldalt ? { imageAlt: v.beeldalt } : {}),
    author: v.auteur,
    ...(v.uitgelicht === 'ja' ? { featured: true } : {}),
    body: blokken,
    seoTitle: v.metatitel,
    ...(related ? { related } : {}),
    _sleutel: datum ? datum.sleutel : 0,
    _volgorde: v.volgorde ? +v.volgorde : 1000,
  };
  controleerPayoff(artikel, bestand);
  controleerStreepjes(artikel, bestand);
  controleerCodesporen(artikel, bestand);
  // Een concept wordt wel gecontroleerd, maar komt niet in de JSON en dus nergens op de site.
  if (v.concept === 'ja') { concepten.push(naam); continue; }
  artikelen.push(artikel);
}

if (fouten.length) {
  console.error(`Kennisbank: ${fouten.length} probleem/problemen gevonden. De build stopt hier.\n`);
  console.error(fouten.join('\n'));
  console.error('\nZie CONTENT.md voor hoe een artikel eruit moet zien.');
  process.exit(1);
}

// Nieuwste eerst; bij dezelfde datum het laagste volgordenummer eerst, dan op slug.
artikelen.sort((a, b) => b._sleutel - a._sleutel || a._volgorde - b._volgorde || a.slug.localeCompare(b.slug));
for (const a of artikelen) { delete a._sleutel; delete a._volgorde; }

writeFileSync(UIT, JSON.stringify(artikelen, null, 1) + '\n');
console.log(`Kennisbank: ${artikelen.length} artikelen gelezen uit content/kennisbank/ en gecontroleerd.${concepten.length ? ` Concept, niet op de site: ${concepten.join(', ')}.` : ''}`);
