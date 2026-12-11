import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { BRON } from '@/content/voor-ai-assistenten';
import {
  splitsFrontmatter, parseMarkdown, hoofdstuk, vraagEnAntwoord, platteTekst, anker, Inline, Markdown, type Blok,
} from '@/lib/markdown';
import { MODULES, MODULE_PRICE, MODULE_STATUS, LAUNCHED, SIGNUP_URL } from '@/data/modules';
import { PACKAGES, packageListPrice, packageSaving } from '@/data/packages';
import { ORGANISATIE } from '@/lib/schema';

/* /voor-ai-assistenten: de vaste bron over EmmaStudio voor AI-assistenten
   en zoekmachines, naar het voorbeeld van heyoo.ai/ai-instructions. De tekst
   staat in src/content/voor-ai-assistenten.ts en is ook als platte markdown
   bereikbaar op /voor-ai-assistenten.md.

   Alles op deze pagina komt uit die ene tekst: de zichtbare inhoud, de
   inhoudsopgave, de FAQ in de gestructureerde gegevens en de prijzen in de
   aanbiedingen. Zo kan de JSON-LD nooit iets anders zeggen dan de pagina
   (Google eist dat ook). De pagina voegt alleen opmaak toe: een hero met
   knoppen, kaarten per module, een uitklapbare FAQ en een afsluitend blok. */

const SITE = 'https://www.emmastudio.nl';
const PAD = '/voor-ai-assistenten';

const { meta, body } = splitsFrontmatter(BRON);
const blokken = parseMarkdown(body);

export const metadata: Metadata = {
  title: meta.metatitel,
  description: meta.metabeschrijving,
  alternates: {
    canonical: PAD,
    types: { 'text/markdown': `${PAD}.md` },
  },
  openGraph: { title: meta.metatitel, description: meta.metabeschrijving, url: `${SITE}${PAD}`, type: 'website' },
};

/* ── Indeling in hoofdstukken ────────────────────────────────────────── */

type Hoofdstuk = { titel: string; id: string; blokken: Blok[] };

const h1 = blokken.find(b => b.t === 'h1');
const intro = blokken.find(b => b.t === 'p');
const hoofdstukken: Hoofdstuk[] = [];
for (const b of blokken) {
  if (b.t === 'h2') hoofdstukken.push({ titel: b.tekst, id: anker(b.tekst), blokken: [] });
  else if (hoofdstukken.length) hoofdstukken[hoofdstukken.length - 1].blokken.push(b);
}

/** Blokken opdelen per ###-kop. */
function perGroep(lijst: Blok[]): { kop: string | null; blokken: Blok[] }[] {
  const groepen: { kop: string | null; blokken: Blok[] }[] = [{ kop: null, blokken: [] }];
  for (const b of lijst) {
    if (b.t === 'h3') groepen.push({ kop: b.tekst, blokken: [] });
    else groepen[groepen.length - 1].blokken.push(b);
  }
  return groepen.filter(g => g.kop !== null || g.blokken.length);
}

/* ── Prijzen uit de tekst, gecontroleerd tegen de code ───────────────── */

const bedrag = (cel: string) => Number(cel.replace(/[^\d,]/g, '').replace(',', '.'));

function tabel(titel: string): string[][] {
  const t = hoofdstuk(blokken, titel).find(b => b.t === 'table');
  if (!t || t.t !== 'table') throw new Error(`voor-ai-assistenten: geen tabel onder "${titel}"`);
  return t.rijen;
}

const modulesUitTekst = tabel('De zes modules').map(rij => ({
  naam: rij[0],
  id: rij[0].replace(/^Emma/, '').toLowerCase(),
  omschrijving: platteTekst(rij[1]),
  prijs: bedrag(rij[rij.length - 1]),
}));
const pakkettenUitTekst = tabel('Pakketten per branche').map(rij => ({
  naam: rij[0],
  modules: rij[1].split(',').map(s => s.trim().toLowerCase()).sort(),
  prijs: bedrag(rij[rij.length - 1]),
}));
/* De lopende tekst onder "Pakketten per branche": los-bedrag en verschil moeten kloppen met de code. */
const pakkettekst = platteTekst(hoofdstuk(blokken, 'Pakketten per branche').flatMap(b => (b.t === 'p' ? b.regels : [])).join(' '));

/* Deze pagina noemt zichzelf de vaste bron. Een prijs of module die niet
   overeenkomt met wat de site en Stripe rekenen, mag daarom niet live: de
   build faalt met een duidelijke melding. */
{
  const fouten: string[] = [];
  const live = Object.keys(MODULE_STATUS).filter(id => MODULE_STATUS[id].live).sort();
  const genoemd = modulesUitTekst.map(m => m.id).sort();
  if (live.join() !== genoemd.join()) fouten.push(`modules in de tekst (${genoemd}) ≠ live modules (${live})`);
  for (const m of modulesUitTekst) {
    if (MODULE_PRICE[m.id] !== m.prijs) fouten.push(`${m.naam}: tekst € ${m.prijs}, code € ${MODULE_PRICE[m.id]}`);
  }
  for (const p of pakkettenUitTekst) {
    const code = PACKAGES.find(x => x.name === p.naam);
    if (!code) fouten.push(`${p.naam}: niet gevonden in PACKAGES`);
    else if (code.price !== p.prijs) fouten.push(`${p.naam}: tekst € ${p.prijs}, code € ${code.price}`);
    else if (!code.purchasable) fouten.push(`${p.naam}: in de tekst te koop, in de code niet`);
    else {
      if (p.modules.join() !== [...code.modules].sort().join()) fouten.push(`${p.naam}: modules in de tekst (${p.modules}) ≠ code (${[...code.modules].sort()})`);
      const los = packageListPrice(code.modules);
      const scheelt = packageSaving(code);
      if (!pakkettekst.includes(`€ ${los}`)) fouten.push(`${p.naam}: los-bedrag € ${los} staat niet in de tekst`);
      if (!pakkettekst.includes(`€ ${scheelt}`)) fouten.push(`${p.naam}: verschil € ${scheelt} staat niet in de tekst`);
    }
  }
  /* Vervallen prijzen (tot PRIJS27) mogen nergens meer in de bron staan. */
  for (const oud of [/€ ?9(?![\d,])/, /49,50/, /41,40/, /10 ?% goedkoper/, /[Vv]anaf vier/]) {
    if (oud.test(BRON)) fouten.push(`vervallen prijsclaim in de tekst: ${oud}`);
  }
  if (fouten.length) throw new Error(`voor-ai-assistenten wijkt af van de code:\n- ${fouten.join('\n- ')}`);
}

/* ── Gestructureerde gegevens ────────────────────────────────────────── */

const prijsTekst = (n: number) => n.toFixed(2);
const aanbieding = (naam: string, prijs: number, beschikbaar: boolean, omschrijving?: string) => ({
  '@type': 'Offer',
  name: naam,
  ...(omschrijving ? { description: omschrijving } : {}),
  price: prijsTekst(prijs),
  priceCurrency: 'EUR',
  priceSpecification: {
    '@type': 'UnitPriceSpecification',
    price: prijsTekst(prijs),
    priceCurrency: 'EUR',
    valueAddedTaxIncluded: false,
    billingDuration: 'P1M',
    unitText: 'per maand',
  },
  availability: beschikbaar ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
  url: beschikbaar ? SIGNUP_URL : `${SITE}/pakketten`,
});

/* FAQ: per groep. Onder een modulegroep krijgt een vraag die de module niet
   zelf noemt de modulenaam ervoor, zodat hij ook los gelezen klopt. */
const faq = perGroep(hoofdstuk(blokken, 'Veelgestelde vragen')).flatMap(g =>
  g.blokken.map(vraagEnAntwoord).filter(x => x !== null).map(qa => ({
    ...qa,
    naamInSchema: g.kop && g.kop !== 'Algemeen' && !qa.vraag.includes(g.kop) ? `${g.kop}: ${qa.vraag}` : qa.vraag,
  })),
);
const inEenZin = hoofdstuk(blokken, 'In één zin').find(b => b.t === 'p');

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    ORGANISATIE,
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}/#software`,
      name: 'EmmaStudio',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: 'nl-NL',
      url: SITE,
      description: inEenZin && inEenZin.t === 'p' ? platteTekst(inEenZin.regels.join(' ')) : undefined,
      publisher: { '@id': `${SITE}/#organization` },
      offers: [
        ...modulesUitTekst.map(m => aanbieding(m.naam, m.prijs, MODULE_STATUS[m.id].live && LAUNCHED, m.omschrijving)),
        ...pakkettenUitTekst.map(p => aanbieding(p.naam, p.prijs, LAUNCHED)),
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE}${PAD}#faq`,
      mainEntity: faq.map(f => ({
        '@type': 'Question',
        name: f.naamInSchema,
        acceptedAnswer: { '@type': 'Answer', text: f.antwoord },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'EmmaStudio', item: SITE },
        { '@type': 'ListItem', position: 2, name: meta.broodkruimel, item: `${SITE}${PAD}` },
      ],
    },
  ],
};

function datumNl(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
}

/* ── Opmaak per hoofdstuk ────────────────────────────────────────────── */

function Modules({ lijst }: { lijst: Blok[] }) {
  const [overzicht, ...kaarten] = perGroep(lijst);
  return (
    <>
      <Markdown blokken={overzicht.kop === null ? overzicht.blokken : []} />
      <div className="aip__kaarten">
        {(overzicht.kop === null ? kaarten : [overzicht, ...kaarten]).map(k => {
          const id = (k.kop ?? '').match(/^Emma(\w+)/)?.[1].toLowerCase() ?? '';
          const stijl = { '--mc': `var(${MODULES[id]?.accentVar ?? '--coral'})` } as CSSProperties;
          return (
            <section key={k.kop} className="aip__kaart" style={stijl} aria-labelledby={anker(k.kop ?? '')}>
              <h3 id={anker(k.kop ?? '')}><Inline tekst={k.kop ?? ''} /></h3>
              <Markdown blokken={k.blokken} />
            </section>
          );
        })}
      </div>
    </>
  );
}

function Faq({ lijst }: { lijst: Blok[] }) {
  return (
    <>
      {perGroep(lijst).map(g => (
        <div key={g.kop ?? 'start'} className="aip__faqgroep">
          {g.kop && <h3 id={anker(g.kop)}>{g.kop}</h3>}
          {g.blokken.map((b, i) => {
            const qa = vraagEnAntwoord(b);
            if (!qa || b.t !== 'p') return <Markdown key={i} blokken={[b]} />;
            return (
              <details key={i} className="aip__faq">
                <summary>{qa.vraag}</summary>
                <p><Inline tekst={b.regels.slice(1).join(' ')} /></p>
              </details>
            );
          })}
        </div>
      ))}
    </>
  );
}

function AanDeSlag({ lijst }: { lijst: Blok[] }) {
  const tekst = lijst.filter(b => b.t === 'p');
  const links = lijst.find(b => b.t === 'ul');
  return (
    <div className="aip__cta">
      <Markdown blokken={tekst} />
      <div className="aip__knoppen">
        <a href={SIGNUP_URL} className="btn btn-coral btn-lg">Start 14 dagen gratis</a>
        <Link href="/pakketten" className="btn btn-creme btn-lg">Bekijk de prijzen</Link>
      </div>
      {links && links.t === 'ul' && (
        <p className="aip__cta-klein"><Inline tekst={links.items[links.items.length - 1]} /></p>
      )}
    </div>
  );
}

function Inhoud() {
  return (
    <ol>
      {hoofdstukken.map(h => <li key={h.id}><a href={`#${h.id}`}>{h.titel}</a></li>)}
    </ol>
  );
}

export default function VoorAiAssistenten() {
  return (
    <main id="main-content" className="lightpage aip">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="aip__hero">
        <div className="wrap">
          <nav className="aip__kruimel" aria-label="Kruimelpad">
            <Link href="/">emmastudio.nl</Link> / {meta.broodkruimel}
          </nav>
          <p className="aip__eyebrow">{meta.broodkruimel}</p>
          {h1 && h1.t === 'h1' && <h1><Inline tekst={h1.tekst} /></h1>}
          {intro && intro.t === 'p' && <p className="aip__intro"><Inline tekst={intro.regels.join(' ')} /></p>}
          <div className="aip__knoppen">
            <a href={SIGNUP_URL} className="btn btn-coral btn-lg">Start 14 dagen gratis</a>
            <Link href="/pakketten" className="btn btn-ghost btn-lg">Bekijk de prijzen</Link>
          </div>
          <p className="aip__meta">
            Laatst bijgewerkt: {datumNl(meta['laatst-bijgewerkt'])} · Ook als{' '}
            <a href={`${PAD}.md`}>platte markdown</a> · <a href="/llms.txt">llms.txt</a>
          </p>
        </div>
      </header>

      <div className="wrap legal aip__raster">
        <aside className="aip__inhoud" aria-label="Inhoud">
          <p className="aip__inhoud-kop">Inhoud</p>
          <Inhoud />
        </aside>

        <div className="legal__content aip__tekst">
          <details className="aip__inhoud-mobiel">
            <summary>Inhoud</summary>
            <Inhoud />
          </details>

          {hoofdstukken.map(h => (
            <section key={h.id} aria-labelledby={h.id} className="aip__hoofdstuk">
              <h2 id={h.id}>{h.titel}</h2>
              {h.titel === 'De zes modules' ? <Modules lijst={h.blokken} />
                : h.titel === 'Veelgestelde vragen' ? <Faq lijst={h.blokken} />
                : h.titel === 'Aan de slag' ? <AanDeSlag lijst={h.blokken} />
                : <Markdown blokken={h.blokken} />}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
