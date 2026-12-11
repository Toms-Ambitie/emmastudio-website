import type { Metadata } from 'next';
import Link from 'next/link';
import { BRON } from '@/content/voor-ai-assistenten';
import { splitsFrontmatter, parseMarkdown, hoofdstuk, vraagEnAntwoord, platteTekst, Markdown } from '@/lib/markdown';
import { MODULE_PRICE, MODULE_STATUS, LAUNCHED, SIGNUP_URL } from '@/data/modules';
import { PACKAGES } from '@/data/packages';
import { BEDRIJF, SOCIAL } from '@/data/bedrijf';

/* /voor-ai-assistenten: de vaste bron over EmmaStudio voor AI-assistenten
   en zoekmachines. De tekst staat in src/content/voor-ai-assistenten.ts en is
   ook als platte markdown bereikbaar op /voor-ai-assistenten.md.

   Alles op deze pagina komt uit die ene tekst: de zichtbare inhoud, de FAQ in
   de gestructureerde gegevens en de prijzen in de aanbiedingen. Zo kan de
   JSON-LD nooit iets anders zeggen dan de pagina (Google eist dat ook). */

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
  prijs: bedrag(rij[rij.length - 1]),
}));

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

const faq = hoofdstuk(blokken, 'Veelgestelde vragen').map(vraagEnAntwoord).filter(x => x !== null);
const inEenZin = hoofdstuk(blokken, 'In één zin').find(b => b.t === 'p');

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'EmmaStudio',
      alternateName: 'Emma',
      legalName: BEDRIJF.naam,
      url: SITE,
      logo: `${SITE}/logo-dark.svg`,
      email: BEDRIJF.email,
      address: { '@type': 'PostalAddress', addressLocality: BEDRIJF.plaats, addressCountry: 'NL' },
      sameAs: SOCIAL.map(s => s.url),
    },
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
        name: f.vraag,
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

export default function VoorAiAssistenten() {
  const [kop, ...rest] = blokken;
  return (
    <main id="main-content" className="lightpage" data-page="legal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap">
        <div className="legal">
          <div className="legal__content">
            <nav className="legal__kicker" aria-label="Kruimelpad">
              <Link href="/" className="legal__back">emmastudio.nl</Link>
              <span className="legal__back"> / {meta.broodkruimel}</span>
            </nav>
            <Markdown blokken={[kop]} />
            <p className="legal__meta">
              Laatst bijgewerkt: {datumNl(meta['laatst-bijgewerkt'])} · Ook als <a href={`${PAD}.md`}>platte markdown</a>
            </p>
            <Markdown blokken={rest} />
          </div>
        </div>
      </div>
    </main>
  );
}
