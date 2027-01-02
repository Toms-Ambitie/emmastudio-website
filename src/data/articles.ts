// De artikelen zelf staan als Markdown in content/kennisbank/<slug>.md.
// tools/kennisbank.mjs leest ze voor elke build en dev-start (prebuild/predev),
// controleert frontmatter, beeld en payoff, en schrijft kennisbank.generated.json.
// Dit bestand maakt daar de vaste vormen van die de rest van de site al kende:
// ARTICLES, ARTICLE_SEO_TITLE en ARTICLE_RELATED. Een nieuw artikel vraagt dus
// geen codewijziging; zie CONTENT.md.
import gegenereerd from './kennisbank.generated.json';
import { controleerBedragen } from './kennisbankBewaking';
import { loonbeloften } from './loonBewaking';


/** `html: true` = de tekst bevat inline <b>, <i> of <a href> en wordt als HTML
 *  gerenderd, in dezelfde opmaak als de notitie en de gerelateerde links. Alleen
 *  voor tekst uit onze eigen bron, nooit voor iets van buiten. Toegevoegd voor
 *  het eerste artikel dat letterlijk uit een markdownbron komt (12-12-2026),
 *  zodat vet, de link naar EmmaWaakt en de genummerde lijst erin blijven. */
export type ArticleBlock =
  | { t: 'p'; v: string; html?: true }
  | { t: 'h2'; v: string }
  | { t: 'h3'; v: string }
  | { t: 'pull'; v: string }
  | { t: 'note'; v: string }
  | { t: 'ul'; v: string[]; html?: true }
  | { t: 'ol'; v: string[]; html?: true }
  /** Tabel (2 januari 2027). `v` bevat alle cellen op een rij, alleen voor de
   *  controles; de pagina tekent `kop` en `rijen`. */
  | { t: 'table'; kop: string[]; rijen: string[][]; v: string[]; html?: true }
  | { t: 'hr' };

export type Article = {
  slug: string;
  cat: string;
  accent: string;
  /** Sleutel uit ICONS (src/data/modules.ts). Elke modulesleutel mag. */
  glyph: 'boekt' | 'waakt' | 'loont' | 'vindt' | 'coacht' | 'ziet' | 'schrijft' | 'promoot';
  title: string;
  dek: string;
  date: string;
  read: string;
  /** Coverbeeld in /public/kennisbank/. Ontbreekt het bestand, dan valt de kaart
   *  terug op het gekleurde vlak met glyph-watermerk. */
  image?: string;
  /** CSS object-position voor het coverbeeld. Alleen nodig als het beeld niet
   *  liggend is: een staand portret zou bij de standaard (center) op borsthoogte
   *  worden bijgesneden. */
  imagePosition?: string;
  /** Alt-tekst van het coverbeeld op de artikelpagina (frontmatterveld `beeldalt`).
   *  Zonder dit veld is het beeld decoratief (alt=""), zoals tot nu toe. */
  imageAlt?: string;
  author: string;
  featured?: boolean;
  /** Voorbereiding op de latere blog/kennisbank-splitsing. Nu nog geen filter
   *  actief: /kennisbank toont alle artikelen ongeacht deze waarde.
   *  'kennisbank' = uitleg over hoe iets werkt, tijdloos.
   *  'blog' = verhaal over Emma zelf (herkomst, keuzes, voortgang). */
  section: 'blog' | 'kennisbank';
  body: ArticleBlock[];
};

const MAANDEN = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];

/** "19 juni 2026" omzetten naar een sorteerbaar getal (20260619).
 *  De datum staat als leesbare Nederlandse tekst in de data, want die tekst wordt
 *  ook getoond. Zonder deze sleutel zou de volgorde op de pagina de volgorde van
 *  de array zijn, en die zegt niets over hoe recent een artikel is.
 *
 *  Waarom dit een fout gooit en geen 0 teruggeeft: bij 0 zakt het artikel stil
 *  naar de onderkant. Je schrijft "15 sept 2026" in plaats van "15 september
 *  2026", je publiceert, en je nieuwste stuk verschijnt nergens bovenaan zonder
 *  dat iets je waarschuwt. Deze pagina's worden bij de build gegenereerd, dus een
 *  fout hier breekt de build en zie je het meteen in plaats van weken later. */
export function datumSleutel(datum: string): number {
  const m = datum.trim().match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  const maand = m ? MAANDEN.indexOf(m[2].toLowerCase()) : -1;
  if (!m || maand < 0) {
    throw new Error(
      `Onleesbare artikeldatum: "${datum}". Schrijf hem voluit als "15 september 2026" ` +
      `(dag, volledige Nederlandse maandnaam, jaar). Afkortingen als "sept" en notaties ` +
      `als "15-09-2026" worden niet herkend.`,
    );
  }
  return Number(m[3]) * 10000 + (maand + 1) * 100 + Number(m[1]);
}

/** Nieuwste eerst. Nieuwe artikelen komen hierdoor vanzelf bovenaan te staan,
 *  op /kennisbank en in de preview op de homepage. */
export function nieuwsteEerst<T extends { date: string }>(lijst: T[]): T[] {
  return [...lijst].sort((a, b) => datumSleutel(b.date) - datumSleutel(a.date));
}

/** Sorteersleutel van vandaag, in Nederlandse tijd. De server draait op UTC;
 *  zonder tijdzone zou een artikel 's winters een of twee uur te vroeg of te
 *  laat verschijnen rond middernacht. */
export function vandaagSleutel(): number {
  const delen = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const pak = (t: string) => Number(delen.find(p => p.type === t)?.value ?? 0);
  return pak('year') * 10000 + pak('month') * 100 + pak('day');
}

/** Alleen artikelen waarvan de publicatiedatum is aangebroken. Een artikel met
 *  een datum in de toekomst staat klaar in de code maar is nergens zichtbaar:
 *  niet in de lijst, niet op de homepage, niet in de sitemap, niet voor de
 *  chatbot, en zijn eigen URL geeft 404 tot de dag zelf. De pagina's die dit
 *  gebruiken hebben een `revalidate`, zodat publiceren vanzelf gebeurt zonder
 *  nieuwe deploy. */
export function gepubliceerd<T extends { date: string }>(lijst: T[]): T[] {
  const vandaag = vandaagSleutel();
  return lijst.filter(a => datumSleutel(a.date) <= vandaag);
}


type Gegenereerd = Article & {
  seoTitle: string;
  related?: { lead: string; links: { href: string; anchor: string }[] };
};

const BRON = gegenereerd as unknown as Gegenereerd[];

/** Bedragen tegen de prijsbron. Klopt er één niet, dan stopt de build hier,
 *  met per artikel de zin die niet klopt. */
const prijsproblemen = controleerBedragen(BRON);
if (prijsproblemen.length > 0) {
  throw new Error(
    `Kennisbank: ${prijsproblemen.length} prijsprobleem/-problemen tegen de prijsbron ` +
    `(src/data/modules.ts en src/data/packages.ts):\n${prijsproblemen.join('\n')}`,
  );
}

/** EmmaLoont maakt geen loonstroken (besluit 15-12-2026): een artikel dat dat wel
 *  belooft, stopt de build. Een concept staat niet in BRON en telt niet mee. */
const loonproblemen = BRON.flatMap(a => {
  const tekst = [a.title, a.dek, a.seoTitle, ...a.body.flatMap(b => ('v' in b ? b.v : [])), ...(a.related?.links ?? []).map(l => l.anchor)]
    .join('\n').replace(/<[^>]+>/g, '');
  return loonbeloften(tekst).map(p => `  content/kennisbank/${a.slug}.md: ${p}`);
});
if (loonproblemen.length > 0) {
  throw new Error(`Kennisbank: ${loonproblemen.length} belofte(n) die EmmaLoont niet waarmaakt (src/data/loonBewaking.ts):\n${loonproblemen.join('\n')}`);
}

/** Alle artikelen, nieuwste eerst (zoals de generator ze sorteert). */
export const ARTICLES: Article[] = BRON.map(a => {
  const artikel: Article & Partial<Gegenereerd> = { ...a };
  delete artikel.seoTitle;
  delete artikel.related;
  return artikel;
});

/** SEO-<title> per artikel (frontmatterveld `metatitel`). Mikt op één long-tail
 *  vraag per artikel; los van de zichtbare H1. Gebruikt in generateMetadata van
 *  kennisbank/[slug]/page.tsx. */
export const ARTICLE_SEO_TITLE: Record<string, string> = Object.fromEntries(
  BRON.map(a => [a.slug, a.seoTitle]),
);

/** Contextuele interne links van artikel naar modulepagina's (frontmattervelden
 *  `verder-lezen` en `verder-lezen-intro`), gerenderd als prose-alinea onder de
 *  artikeltekst. */
export const ARTICLE_RELATED: Record<string, { lead: string; links: { href: string; anchor: string }[] }> =
  Object.fromEntries(BRON.filter(a => a.related).map(a => [a.slug, a.related!]));
