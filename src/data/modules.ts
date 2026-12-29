import { CAO_GEVALIDEERD, CAO_REGEL, caoDekkingZin } from './cao';

export type ModuleVignette = {
  type: 'factuur' | 'inlezen' | 'schil' | 'doel' | 'prognose' | 'signaal' |
        'strook' | 'contract' | 'verlof' | 'pipeline' | 'score' | 'klant' |
        'scorecard' | 'checkin' | 'vraag' | 'prijs' | 'review' | 'concurrent' |
        'kanban' | 'kanalen' | 'stem' | 'campagnes' | 'attributie' | 'budget';
};

export type ModuleFeat = {
  tag: string;
  h: string;
  p: string;
  list: string[];
  vig: string;
  /** Een link onder het blok (CALC3-D: van Proforma naar de gratis rekenhulp). */
  link?: { href: string; label: string };
};

export type ModuleStep = {
  n: string;
  h: string;
  p: string;
};

export type ModuleFaq = {
  q: string;
  a: string;
};

export type ModuleData = {
  id: string;
  name: string;
  num: string;
  /** `null` = in ontwikkeling, geen prijs tonen (zie MODULE_PRICE). */
  price: number | null;
  accentVar: string;
  chip: string;
  head: string;
  intro: string;
  heroVig: string;
  does: { title: string; sub: string; feats: ModuleFeat[] };
  /** Optioneel: functies die nog niet bestaan maar wel op de roadmap staan,
   *  apart van `does.feats` (dat alleen aantoonbare, live functies bevat).
   *  Briefing v2 §4.1: voor EmmaZiet moeten prijsvergelijking, reviews-
   *  analyse en sentiment-over-tijd hier staan, niet bij `does.feats`. */
  roadmap?: { title: string; items: string[] };
  steps: { title: string; items: ModuleStep[] };
  faq: ModuleFaq[];
};

export const ICONS: Record<string, string> = {
  boekt:    '<path d="M4 5A1.6 1.6 0 0 1 5.6 3.4H12v17.2H5.6A1.6 1.6 0 0 0 4 22.2Z"/><path d="M20 5A1.6 1.6 0 0 0 18.4 3.4H12v17.2h6.4A1.6 1.6 0 0 1 20 22.2Z"/>',
  waakt:    '<path d="M12 3l7 2.8v5.2c0 4.4-3 7.5-7 8.8-4-1.3-7-4.4-7-8.8V5.8L12 3Z"/><path d="m9 11.8 2 2 4-4"/>',
  loont:    '<circle cx="12" cy="12" r="8.2"/><path d="M14.8 9.2a3.6 3.6 0 1 0 .2 5.7M8.4 11.2h4.8M8.4 13.2h4.8"/>',
  vindt:    '<circle cx="10.5" cy="10.5" r="6.4"/><path d="m20 20-4.8-4.8"/>',
  coacht:   '<circle cx="12" cy="8.2" r="3.4"/><path d="M5.6 20a6.4 6.4 0 0 1 12.8 0"/>',
  ziet:     '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.6"/><path d="M7 15l3.2-3.2 2.4 2.4L17.2 9"/>',
  schrijft: '<path d="M12.5 19.5H21"/><path d="M16.6 4.4a2.05 2.05 0 0 1 2.9 2.9L7.8 19 3.5 20.5 5 16.2Z"/>',
  promoot:  '<path d="m4 10 14-5.5v15L4 14Z"/><path d="M8 14v2.8a2 2 0 0 0 4 0v-1.4"/><path d="M19 9.2a3 3 0 0 1 0 5.6"/>',
};

export const MODULE_TAGS: Record<string, string> = {
  boekt:    'Boekhouden zonder je boekhoudsoftware aan te raken.',
  waakt:    'Het financiële brein van je zaak.',
  loont:    'Contracten, verlof, verzuim en loonstroken bewaren, zonder gedoe.',
  vindt:    'Vind personeel dat past.',
  coacht:   'Coaching en voortgang voor jou en je team.',
  ziet:     'Weet wat je concurrenten in de buurt doen.',
  schrijft: 'Teksten die klinken als jij.',
  promoot:  'Zie welke euro écht omzet oplevert.',
};

/** Maandprijs per module, exclusief btw. DE bron voor elk modulebedrag op de
 *  site, in de chatbot en in de gestructureerde gegevens; teksten halen het
 *  bedrag hier op in plaats van het zelf te noemen.
 *
 *  Prijsbesluit 11 december 2026: Boekt, Vindt en Coacht 12, Waakt en Ziet 19,
 *  Loont 24 (was 9, 9, 9, 9, 9, 19). Besluit 15 december 2026: Loont 19, omdat
 *  EmmaLoont geen loonstroken meer maakt.
 *
 *  `null` = in ontwikkeling, niet te koop, GEEN prijs. Brandbook v2.1:
 *  "Verkoop niets wat 'in ontwikkeling' is." Dat geldt voor Schrijft en
 *  Promoot: geen enkel scherm, geen JSON-LD en geen tekst mag voor die twee een
 *  bedrag tonen. Toon in plaats van een prijs `IN_ONTWIKKELING` (gebruik
 *  `modulePrijsLabel`). Krijgt zo'n module een prijs, zet die dan hier en
 *  zet tegelijk MODULE_STATUS[id].live op true. */
export const MODULE_PRICE: Record<string, number | null> = {
  boekt:12, waakt:19, loont:19, vindt:12, coacht:12, ziet:19, schrijft:null, promoot:null,
};

/** Wat er staat waar bij een module zonder prijs een bedrag zou staan. */
export const IN_ONTWIKKELING = 'In ontwikkeling';

/** Bedrag per maand voor een module die te koop is, of `null` als hij in
 *  ontwikkeling is. Gooit niets; elke plek moet het `null`-geval afhandelen. */
export function modulePrijs(id: string): number | null {
  return MODULE_PRICE[id] ?? null;
}

/** De prijs als korte tekst voor kaarten en regels: "€12/mnd", of
 *  "In ontwikkeling" voor een module zonder prijs. `fmt` bepaalt de notatie. */
export function modulePrijsLabel(id: string, fmt: (n: number) => string = n => `€${n}/mnd`): string {
  const p = modulePrijs(id);
  return p === null ? IN_ONTWIKKELING : fmt(p);
}

/** Laagste moduleprijs, voor teksten als "vanaf €12 per maand". Alleen
 *  modules met een prijs tellen mee. */
export const MODULE_PRIJS_VANAF = Math.min(
  ...Object.values(MODULE_PRICE).filter((p): p is number => p !== null),
);

/** SEO-metadata per modulepagina (doc 08 / SEO-plan). Los van `head`/`intro`
 *  zodat de <title> en meta-description zoekwoorden dragen zonder de merk-H1
 *  of de hero-tekst te veranderen. `title` mikt kort (<60 tekens) met het
 *  zoekwoord vooraan; `desc` ~150-160 tekens. Gebruikt in generateMetadata
 *  van modules/[id]/page.tsx. */
export const MODULE_SEO: Record<string, { title: string; desc: string }> = {
  boekt: {
    title: 'EmmaBoekt · Schil om e-Boekhouden.nl, Moneybird en Exact Online',
    desc: 'EmmaBoekt legt een rustige schil over e-Boekhouden.nl, Moneybird of Exact Online. Facturen maken, bonnetjes inlezen, offertes versturen. Je boekhouding blijft waar hij is.',
  },
  waakt: {
    title: 'EmmaWaakt · Financieel dashboard en advies op je cijfers',
    desc: `EmmaWaakt is je financiële dashboard: doelen, prognoses en wekelijks advies op je eigen cijfers. Zie hoe je bedrijf ervoor staat, zonder Excel. €${MODULE_PRICE.waakt} per maand.`,
  },
  loont: {
    title: `EmmaLoont · Contracten, verlof en je cao, €${MODULE_PRICE.loont} per maand`,
    desc: 'EmmaLoont houdt je personeelsadministratie bij: contracten ondertekenen, verlof, verzuim en declaraties, met je cao ernaast. Werkt naast je salarisadministratie.',
  },
  vindt: {
    title: 'EmmaVindt · Personeel werven in je eigen regio',
    desc: 'EmmaVindt zoekt vakmensen in je regio via het openbare KvK-register en openbare teampagina\'s, en zet ze op één bord tot het eerste contact. Zonder dure recruitmenttool.',
  },
  coacht: {
    title: 'EmmaCoacht · Medewerkers coachen met structuur en cijfers',
    desc: `EmmaCoacht: gesprekken met je team op een vast ritme, scorecards per functie en onderwerpen op je laatste cijfers. Jij voert het gesprek, Emma denkt mee. €${MODULE_PRICE.coacht} per maand.`,
  },
  ziet: {
    title: 'EmmaZiet · Concurrenten in de buurt in beeld, automatisch',
    desc: `EmmaZiet vindt je concurrenten in de buurt via het KvK-register, zet ze op de kaart en meldt het als er een bijkomt. Weet wat er om je heen gebeurt. €${MODULE_PRICE.ziet} per maand.`,
  },
  schrijft: {
    title: 'EmmaSchrijft · Content en blogs schrijven in je eigen stem',
    desc: 'EmmaSchrijft schrijft je blogs, e-mails en posts in je eigen stem, SEO-geoptimaliseerd. Van idee tot gepubliceerd, met een planner. Content die eindelijk gebeurt.',
  },
  promoot: {
    title: 'EmmaPromoot · Zelf adverteren op Google en Meta, op omzet',
    desc: 'EmmaPromoot maakt je advertenties compleet: beeld, tekst, campagne en meting op je echte omzet. Adverteren op Google en Meta zonder marketingbureau.',
  },
};

/** Contextuele interne links per modulepagina (doc 08 / SEO-plan, Deel 3 punt 4
 *  en briefing punt 5: minimaal 3 beschrijvende links per pagina). Elke anchor
 *  is een beschrijvende zin, geen "lees meer". Gerenderd als prose-alinea in de
 *  body van modules/[id]/page.tsx, los van het "Meer van Emma"-kaartenraster. */
export const MODULE_RELATED: Record<string, { lead: string; links: { href: string; anchor: string }[] }> = {
  boekt: { lead: 'EmmaBoekt werkt goed samen met', links: [
    { href: '/modules/waakt', anchor: 'EmmaWaakt om je cijfers in de gaten te houden' },
    { href: '/modules/loont', anchor: 'EmmaLoont voor de contracten en het verlof van je team' },
    { href: '/vergelijk', anchor: 'de vergelijking met losse boekhoudtools' },
  ] },
  waakt: { lead: 'EmmaWaakt werkt goed samen met', links: [
    { href: '/modules/boekt', anchor: 'EmmaBoekt als bron voor je cijfers' },
    { href: '/modules/coacht', anchor: 'EmmaCoacht om je team te begeleiden' },
    { href: '/modules/ziet', anchor: 'EmmaZiet om je prijzen naast die van de buurt te leggen' },
  ] },
  loont: { lead: 'EmmaLoont werkt goed samen met', links: [
    { href: '/modules/boekt', anchor: 'EmmaBoekt voor je dagelijkse boekhouding' },
    { href: '/modules/coacht', anchor: 'EmmaCoacht om je mensen te begeleiden' },
    { href: '/modules/vindt', anchor: 'EmmaVindt om nieuw personeel te vinden' },
  ] },
  vindt: { lead: 'EmmaVindt werkt goed samen met', links: [
    { href: '/modules/loont', anchor: 'EmmaLoont om het contract vast te leggen als je iemand aanneemt' },
    { href: '/modules/coacht', anchor: 'EmmaCoacht om nieuwe mensen te laten groeien' },
    { href: '/modules/ziet', anchor: 'EmmaZiet om je marktgebied te kennen' },
  ] },
  coacht: { lead: 'EmmaCoacht werkt goed samen met', links: [
    { href: '/modules/waakt', anchor: 'EmmaWaakt voor de cijfers onder je gesprekken' },
    { href: '/modules/loont', anchor: 'EmmaLoont voor je personeelsadministratie' },
    { href: '/modules/vindt', anchor: 'EmmaVindt om nieuwe mensen te vinden' },
  ] },
  ziet: { lead: 'EmmaZiet werkt goed samen met', links: [
    { href: '/modules/vindt', anchor: 'EmmaVindt om personeel te werven' },
    { href: '/modules/waakt', anchor: 'EmmaWaakt om je eigen cijfers ernaast te zien' },
    { href: '/pakketten', anchor: 'een branchepakket waarin EmmaZiet zit' },
  ] },
  schrijft: { lead: 'EmmaSchrijft werkt goed samen met', links: [
    { href: '/modules/promoot', anchor: 'EmmaPromoot voor je betaalde advertenties' },
    { href: '/modules/vindt', anchor: 'EmmaVindt om personeel te werven' },
    { href: '/modules/ziet', anchor: 'EmmaZiet om te weten wat de buurt doet' },
  ] },
  promoot: { lead: 'EmmaPromoot werkt goed samen met', links: [
    { href: '/modules/schrijft', anchor: 'EmmaSchrijft voor je organische content' },
    { href: '/modules/waakt', anchor: 'EmmaWaakt om op je echte omzet te meten' },
    { href: '/modules/vindt', anchor: 'EmmaVindt om personeel te werven' },
  ] },
};

/** Natuurlijke/canonieke modulevolgorde (nummering 01-08). Voor de weergave
 *  gebruiken we niet deze array maar MODULE_ORDER hieronder, die live modules
 *  vooraan zet. */
const MODULE_BASE_ORDER = ['boekt','waakt','loont','vindt','coacht','ziet','schrijft','promoot'];

/** DE LANCEERSCHAKELAAR. Zet op true zodra de boekhoudmodule live is op
 *  app.emmastudio.nl. Alle teksten en CTA's op de site schakelen dan mee
 *  van "lanceert in juli" naar "nu live" met directe aanmeldknoppen. */
export const LAUNCHED = true;

/** Lanceerstatus per module. `live: true` = de software draait (bevestigd
 *  in Supabase-prod); `when` is de roadmap-aanduiding voor wat nog niet
 *  draait. Eén bron van waarheid voor homepage, modulepagina's en footer.
 *
 *  Stand 8 augustus 2026, gemeten en vastgelegd in emmastudio-app/docs/
 *  FUNCTIES.md: vijf modules draaien en staan op `plans.purchasable = true`
 *  op prod (boekt, waakt, ziet, vindt, loont). EmmaLoont stond hier ten
 *  onrechte op "Binnenkort" terwijl hij op prod al te koop was.
 *  Besluit Tom 15 december 2026: EmmaLoont maakt geen loonstroken meer. Wat de
 *  module doet: contracten met ondertekening, proforma, cao, verlof, verzuim en
 *  declaraties. Wat hij niet doet, bewaakt loonBewaking.ts.
 *  EmmaZiet is niet langer "gedeeltelijk": prijsvergelijking, reviews en
 *  sentiment-over-tijd draaien ook, dus het roadmap-blok is vervallen.
 *  EmmaCoacht draait sinds december 2026 en is te koop (plans en entitlements
 *  op prod, gemeten 9 december 2026). Schrijft en Promoot bestaan niet: geen
 *  scherm, geen tabel, geen edge function. Die blijven "In ontwikkeling" zonder datum (briefing: "Geen
 *  datums. [...] Een gemiste datum doet meer schade dan geen datum.").
 *
 *  `live` staat hier bewust LOS van `LAUNCHED`. `live` beschrijft of de
 *  software draait (een technisch feit, Supabase toont actieve tabellen
 *  en een draaiende tenant voor boekt/waakt/ziet). `LAUNCHED` beschrijft
 *  of de publieke signup open staat (een marketingbeslissing). Dat zijn
 *  onafhankelijke assen; ze aan elkaar knopen zou betekenen dat het
 *  omzetten van de signup-knop ook de modulestatus verandert, of andersom.
 *  `when` optioneel maken (`when?: string`) brak destijds de typecheck van
 *  `JourneySection.tsx`. Dat bestand is inmiddels verwijderd (het werd
 *  nergens geïmporteerd en bevatte verouderde teksten), dus die blokkade
 *  is weg. De keuze zelf blijft staan omdat hij op zichzelf klopt: er is
 *  geen betekenisvol verschil tussen "geen `when`" en "lege `when`", en
 *  verplicht houden dwingt af dat je er bij een nieuwe module over
 *  nadenkt. Daarom blijft `when: string` verplicht en is het leeg voor
 *  boekt/waakt/ziet: een module die draait heeft geen "komt in ...", en
 *  elke huidige plek die `.when` gebruikt doet dat al alleen wanneer
 *  `!live` (geverifieerd), dus deze lege string wordt nergens zichtbaar
 *  geïnterpoleerd. */
export type ModuleStatus = { live: boolean; when: string };
/** Echte afdrukken uit de app, per module. Alleen voor wat er draait: een
 *  modulepagina is de belangrijkste pagina om te beslissen, en daar hoort het
 *  echte scherm te staan in plaats van een tekening. Staat een module hier
 *  niet in, dan valt de pagina terug op de gestileerde impressie-kaart.
 *
 *  Zelfde bestanden als de showcase op de homepage. Nieuwe afdruk maken: zie
 *  emmastudio-app/docs/DEMO-OMGEVING.md, en let op dat de demo-tenant geen
 *  echte klantgegevens toont. */
export const MODULE_SHOT: Record<string, string> = {
  boekt: '/assets/app/boekt.jpg',
  waakt: '/assets/app/waakt.jpg',
  loont: '/assets/app/loont.jpg',
  vindt: '/assets/app/vindt.jpg',
  ziet:  '/assets/app/ziet.jpg',
  coacht: '/assets/app/coacht.jpg',
};

export const MODULE_STATUS: Record<string, ModuleStatus> = {
  boekt:    { live: true, when: '' },
  waakt:    { live: true, when: '' },
  loont:    { live: true, when: '' },
  vindt:    { live: true, when: '' },
  coacht:   { live: true, when: '' },
  ziet:     { live: true, when: '' },
  schrijft: { live: false, when: 'In ontwikkeling' },
  promoot:  { live: false, when: 'In ontwikkeling' },
};

/** DE weergavevolgorde overal op de site (homepage-grid + slider, /modules-
 *  grid, nav, footer, "meer van Emma"). Regel: LIVE modules altijd vóór de
 *  "in ontwikkeling"-modules, met binnen elke groep de canonieke volgorde. Dit is
 *  een STABIELE sortering op MODULE_BASE_ORDER, dus zodra een module live gaat
 *  (MODULE_STATUS[...].live = true) schuift die vanzelf naar voren. Nu:
 *  Boekt · Waakt · Vindt · Ziet · Loont · Coacht · Schrijft · Promoot. */
export const MODULE_ORDER = [...MODULE_BASE_ORDER].sort(
  (a, b) => Number(MODULE_STATUS[b].live) - Number(MODULE_STATUS[a].live)
);

/** De prijzen van de modules die te koop zijn, als één zin, gegroepeerd per
 *  bedrag en uit MODULE_PRICE gelezen: "EmmaBoekt, EmmaVindt en EmmaCoacht
 *  kosten €12 per maand, EmmaWaakt, EmmaZiet en EmmaLoont €19".
 *  Zonder slotpunt, zodat de zin in een langere tekst past. `euro` bepaalt de
 *  notatie ("€12" of "€ 12"). Zo hoeft geen tekst de indeling zelf te kennen. */
export function modulePrijzenZin(euro: (n: number) => string = n => `€${n}`): string {
  const live = MODULE_ORDER.filter(id => MODULE_STATUS[id].live && MODULE_PRICE[id] !== null);
  const naam = (id: string) => `Emma${id.charAt(0).toUpperCase()}${id.slice(1)}`;
  const lijst = (xs: string[]) =>
    xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} en ${xs[xs.length - 1]}`;
  const bedragen = [...new Set(live.map(id => MODULE_PRICE[id] as number))].sort((a, b) => a - b);
  return lijst(bedragen.map((bedrag, i) => {
    const ids = live.filter(id => MODULE_PRICE[id] === bedrag);
    const kop = i === 0 ? `${ids.length > 1 ? ' kosten' : ' kost'} ` : ' ';
    return `${lijst(ids.map(naam))}${kop}${euro(bedrag)}${i === 0 ? ' per maand' : ''}`;
  }));
}

/* Bewaking bij de build: een module in ontwikkeling mag geen prijs hebben
   (brandbook v2.1: verkoop niets wat in ontwikkeling is), en een module die
   live is moet er wel een hebben. Klopt dat niet, dan faalt de build. */
for (const id of MODULE_BASE_ORDER) {
  const heeftPrijs = MODULE_PRICE[id] !== null && MODULE_PRICE[id] !== undefined;
  if (MODULE_STATUS[id].live !== heeftPrijs) {
    throw new Error(`MODULE_PRICE/MODULE_STATUS: Emma${id} is ${MODULE_STATUS[id].live ? 'live maar heeft geen prijs' : 'in ontwikkeling maar heeft een prijs'}`);
  }
}

export const APP_URL = 'https://app.emmastudio.nl';

/** De publieke aanmeldpagina. Eén generieke URL voor álle "Start 14 dagen
 *  gratis"-CTA's (hero, nav, module-PDP's, footer, /over, sticky). APP_URL
 *  blijft voor "Inloggen". Geen module-specifieke parameter (besluit Tom). */
export const SIGNUP_URL = 'https://app.emmastudio.nl/signup';

/** Modules die 18 maanden dagelijks bij Blondes Incognito draaiden, alleen
 *  die mogen de badge "Draait dagelijks in de praktijk" tonen. Overige live
 *  modules (bv. EmmaVindt) tonen het neutrale, ware "Nu beschikbaar". */
export const PROVEN_IN_PRACTICE = ['boekt', 'waakt', 'ziet'];

/** FAQ-antwoord op "wat kost het" voor een module in ontwikkeling. Eén tekst
 *  voor zichtbare FAQ én JSON-LD (die lezen allebei `faq`). Verwijst naar de
 *  bestaande wachtlijst: het formulier onderaan de modulepagina (#melden,
 *  WaitlistForm, knop "Zet me op de wachtlijst"; de herobutton "Houd me op de
 *  hoogte" springt ernaartoe). Geen bedrag: zie MODULE_PRICE. */
const WACHTLIJST_ANTWOORD = (naam: string) =>
  `${naam} is nog in ontwikkeling en nog niet te koop. De prijs maken we bekend zodra de module live gaat. Wil je het als eerste horen? Zet je dan op de wachtlijst onderaan deze pagina.`;

export const MODULES: Record<string, ModuleData> = {
  boekt:{
    id:'boekt', name:'Boekt', num:'01', price:MODULE_PRICE.boekt, accentVar:'--m-boekt',
    chip:'Werkt bovenop e-Boekhouden.nl, Moneybird of Exact Online',
    head:'Boekhouden zonder je boekhoud­software aan te raken.',
    intro:'EmmaBoekt is de schil om e-Boekhouden.nl, Moneybird of Exact Online. Je boekhouding blijft daar staan, maar het werk doe je in Emma: bonnetjes doorsturen, facturen maken, offertes versturen. Je logt bijna nooit meer rechtstreeks in.',
    heroVig:'boekt_inlezen',
    does:{
      title:'Wat EmmaBoekt voor je doet.',
      sub:'De dagelijkse boekhouding, teruggebracht tot een paar handelingen. Emma doet het typewerk, jij bevestigt.',
      feats:[
        { tag:'Slim inboeken', h:'Bonnetjes en facturen leest Emma zelf.',
          p:'Stuur een bon of inkomende factuur naar je inbox. Emma herkent de leverancier, het bedrag en de BTW, stelt de juiste grootboekrekening voor en legt uit waarom. Jij controleert en klikt op Boeken. Niets wordt automatisch geboekt.',
          list:['Leverancier, bedrag en BTW automatisch herkend','Grootboekrekening voorgesteld, met de reden erbij','Jij bevestigt elke boeking zelf'],
          vig:'boekt_inlezen' },
        { tag:'Facturen & offertes', h:'Factureren in een paar klikken.',
          p:'Maak en verstuur facturen en offertes vanuit één rustig scherm. Emma onthoudt je klanten en je tarieven, en een geaccepteerde offerte zet je met één klik om naar een factuur. Facturen die elke maand of elk kwartaal terugkomen, zet je één keer klaar.',
          list:['Facturen en offertes in je eigen stijl','Offerte geaccepteerd? Eén klik naar factuur','Terugkerende facturen, met de volgende datum erbij'],
          vig:'boekt_factuur' },
        { tag:'Klanten', h:'Je klantenbestand bijgehouden.',
          p:'Elke klant op één kaart: adresgegevens, contactpersonen en wat er openstaat. Vul een KvK-nummer in en Emma haalt de bedrijfsgegevens erbij, zodat je ze niet overtypt.',
          list:['Adres en contactpersonen per klant','Gegevens opgehaald uit het KvK-register','Betaalgedrag en openstaand bedrag in beeld'],
          vig:'boekt_factuur' },
        { tag:'Openstaande posten', h:'Zie wie er nog moet betalen.',
          p:'Debiteuren en crediteuren live uit je boekhouding, met per klant het openstaande bedrag en de betaalgeschiedenis. Loopt een factuur te ver achter, dan zegt Emma dat, en verstuur je met een paar klikken een herinnering.',
          list:['Debiteuren en crediteuren live uit je boekhouding','Openstaand bedrag en betaalgedrag per klant','Herinnering en laatste aanmaning vanuit Emma'],
          vig:'boekt_openstaand' },
        { tag:'Je pakket blijft', h:'De motor blijft waar hij is.',
          p:'EmmaBoekt werkt bovenop e-Boekhouden.nl, Moneybird of Exact Online. Alles wat je in Emma doet, staat gewoon in je boekhouding. Geen migratie, geen dubbel werk, en je accountant houdt toegang zoals altijd. SnelStart volgt later, zonder datum.',
          list:['Koppeling in een paar minuten, toegang versleuteld','Geen migratie, geen dubbel werk','Je accountant houdt gewoon toegang'],
          vig:'boekt_schil' },
      ],
    },
    steps:{ title:'Zo werkt het.', items:[
      { n:'01 · KOPPEL', h:'Verbind je boekhoudpakket', p:'Koppel e-Boekhouden.nl, Moneybird of Exact Online in een paar minuten. Je toegang wordt versleuteld opgeslagen en nooit getoond.' },
      { n:'02 · STUUR DOOR', h:'Bonnen naar je inbox', p:'Stuur bonnetjes en inkomende facturen door of sleep ze in je inbox. Emma leest ze en zet een voorstel klaar.' },
      { n:'03 · BEVESTIG', h:'Jij houdt de regie', p:'Controleer het voorstel van Emma, pas aan waar nodig en klik op Boeken. Niets gebeurt zonder jou.' },
      { n:'04 · KLAAR', h:'Alles staat in je boekhouding', p:'Elke boeking en factuur staat direct goed in je boekhoudpakket. Je btw-aangifte doe je daar of bij je boekhouder, zoals je gewend bent.' },
    ] },
    faq:[
      { q:'Vervangt EmmaBoekt mijn boekhoudpakket?', a:'Nee, juist niet. e-Boekhouden.nl, Moneybird of Exact Online blijft de motor van je boekhouding en alles blijft daar netjes staan. Emma is de schil eromheen die het dagelijkse werk makkelijker, sneller en leuker maakt. Je logt alleen bijna nooit meer rechtstreeks in.' },
      { q:'Boekt Emma dingen automatisch?', a:'Nee. Emma leest je bonnen en facturen, herkent de bedragen en stelt de juiste boeking voor, met de reden erbij. Jij controleert en bevestigt. Niets verdwijnt vanzelf in je administratie.' },
      { q:'Werkt het samen met mijn accountant?', a:'Ja. Je accountant houdt gewoon toegang tot je boekhoudpakket en blijft eindverantwoordelijk. Emma neemt het voorbereidende werk over, zodat er minder uren overblijven om te factureren.' },
      { q:'Ik gebruik SnelStart. Kan ik ook meedoen?', a:'Nog niet. EmmaBoekt werkt met e-Boekhouden.nl, Moneybird en Exact Online. SnelStart volgt later, zonder datum. Laat je e-mail achter, dan hoor je het als hij er is.' },
      { q:'Wat kost EmmaBoekt?', a:`€${MODULE_PRICE.boekt} per maand, exclusief btw. Je probeert Emma eerst 14 dagen gratis en je kunt maandelijks opzeggen.` },
      { q:'Kan ik de boekhoudmodule nu al gebruiken?', a: LAUNCHED
          ? 'Ja. De boekhoudmodule is de eerste module van Emma en is nu te gebruiken. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup en je bent binnen een paar minuten gekoppeld.'
          : 'EmmaBoekt draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het op de dag dat je kunt starten.' },
    ],
  },
  waakt:{
    id:'waakt', name:'Waakt', num:'02', price:MODULE_PRICE.waakt, accentVar:'--m-waakt',
    chip:'Werkt op je eigen cijfers',
    head:'Het financiële brein van je zaak.',
    intro:'EmmaWaakt is je financiële dashboard: doelen, prognoses en een wekelijks advies op je eigen cijfers. Emma kijkt mee en zegt het op tijd als iets afwijkt, zodat je stuurt in plaats van het achteraf te ontdekken bij de boekhouder.',
    heroVig:'waakt_doel',
    does:{
      title:'Wat EmmaWaakt voor je doet.',
      sub:'Je cijfers, vertaald naar richting. Geen dashboard om in te verdwalen, maar de dingen die er deze week toe doen, met advies erbij.',
      feats:[
        { tag:'Doelen', h:'Stel doelen, op elk niveau.', p:'Bepaal doelen voor je bedrijf en per medewerker. Emma houdt de voortgang bij en laat rustig zien waar je staat.',
          list:['Doelen op bedrijfs- en teamniveau','Voortgang automatisch bijgehouden','Altijd actueel, zonder bijwerken'], vig:'waakt_signaal' },
        { tag:'Prognoses', h:'Vooruitkijken op echte cijfers.', p:'Prognoses op basis van je werkelijke data en seizoenspatronen, zodat je weet wat eraan komt in plaats van het te gokken.',
          list:['Gebaseerd op je eigen historie','Houdt rekening met het seizoen','Zie verwachte omzet en kosten'], vig:'waakt_prognose' },
        { tag:'Kosten', h:'Zie waar je geld heen gaat.', p:'Je kosten per categorie en per maand, over het hele jaar. Zo zie je welke post oploopt voordat je het aan je resultaat merkt.',
          list:['Kosten per categorie en per maand','Jaaroverzicht in één beeld','Stijgende posten vallen op'], vig:'waakt_signaal' },
        { tag:'Teamprestaties', h:'Wie staat waar.', p:'Per medewerker de omzet van de maand, naast het doel dat je voor die persoon hebt gesteld. Bedoeld om het gesprek te voeren, niet om af te rekenen.',
          list:['Omzet per medewerker, per maand','Naast het doel dat jij hebt gesteld','Op basis van de cijfers die je aanlevert'], vig:'waakt_doel' },
        { tag:'Cijfers uploaden', h:'Ook zonder boekhoudkoppeling.', p:'Heb je EmmaBoekt niet? Dan upload je je omzet- en kostenoverzicht als screenshot, Excel of PDF. Emma leest het bedrag en de periode eruit, jij bevestigt. Uit één medewerkersexport haalt Emma tegelijk je omzet en de cijfers per medewerker.',
          list:['Screenshot, Excel of PDF uit je eigen systeem','Emma leest het voor, jij bevestigt of corrigeert','Eén medewerkersexport voedt omzet én teamcijfers'], vig:'waakt_prognose' },
        { tag:'Wekelijks advies', h:'Drie acties, elke week.', p:'Een rustig, kort advies op je cijfers, op het ritme dat jij instelt. Elk advies gaat eerst langs een automatische controle. Wat die niet goedkeurt, krijg je niet te zien. Er leest niemand van EmmaStudio mee in je cijfers of gesprekken.',
          list:['Kort advies op jouw situatie','Eerst langs een automatische controle','Jij beslist wat je doet'], vig:'waakt_doel' },
      ],
    },
    steps:{ title:'Zo houd je grip.', items:[
      { n:'01 · KOPPEL', h:'Verbind je cijfers', p:'Met EmmaBoekt leest Waakt je boekhouding direct mee. Heb je die niet, dan upload je je omzet- en kostenoverzicht zelf.' },
      { n:'02 · DOELEN', h:'Stel je doelen', p:'Bepaal waar je naartoe wilt, voor je bedrijf en je team. Emma vertaalt dat naar voortgang.' },
      { n:'03 · VOLG', h:'Volg de voortgang', p:'In één rustig overzicht zie je hoe je ervoor staat, zonder zelf cijfers te hoeven uitpluizen.' },
      { n:'04 · STUUR', h:'Stuur op tijd bij', p:'Elke week een kort advies met concrete acties. Jij beslist, Emma rekent het voor je uit.' },
    ] },
    faq:[
      { q:'Heb ik verstand van cijfers nodig?', a:'Nee. EmmaWaakt is juist bedoeld voor ondernemers die geen analist willen worden. Je krijgt de paar inzichten die ertoe doen in gewone taal, met een concrete suggestie erbij.' },
      { q:'Werkt EmmaWaakt samen met EmmaBoekt?', a:'Ja. Heb je EmmaBoekt, dan leest Waakt die cijfers direct mee. Heb je Boekt niet, dan upload je je omzet en kosten zelf. Waakt werkt allebei de manieren.' },
      { q:'Wat kost EmmaWaakt?', a:`€${MODULE_PRICE.waakt} per maand, exclusief btw. Je probeert Emma eerst 14 dagen gratis en je kunt maandelijks opzeggen.` },
      { q:'Kan ik EmmaWaakt nu al gebruiken?', a: LAUNCHED
          ? 'Ja. EmmaWaakt is nu te gebruiken. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup.'
          : 'EmmaWaakt draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het op de dag dat je kunt starten.' },
      { q:'Verzint Emma cijfers als er geen data is?', a:'Nee. Als er geen gegevens zijn, zie je dat. Geen nul waar niets staat, geen schatting die eruitziet als een meting. Emma rekent niet zelf: de database rekent, Emma vertelt wat eruit komt.' },
    ],
  },
  loont:{
    id:'loont', name:'Loont', num:'03', price:MODULE_PRICE.loont, accentVar:'--m-loont',
    chip:'contracten, verlof, je cao en loondocumenten op één plek',
    head:'Je personeel op orde, zonder gedoe.',
    intro:'De personeelsadministratie op één plek, naast je salarisadministratie. Contracten, verlof, verzuim en declaraties, met je cao ernaast als die is ingelezen. De loonstroken maakt je boekhouder of salarisverwerker; je bewaart ze in Emma, voor jou en je medewerker.',
    heroVig:'loont_contract',
    does:{
      title:'Wat EmmaLoont voor je doet.',
      sub:'Alles rond je personeel, rustig geregeld. Van de eerste berekening tot het getekende contract en het verlof daarna.',
      feats:[
        { tag:'Contracten', h:'Contracten vastgelegd en ondertekend.', p:'Leg per medewerker het contract vast met uren, functie en beloning. Elke wijziging wordt een nieuwe versie, zodat je altijd terug kunt zien wat er wanneer gold. Werkgever en medewerker ondertekenen allebei in EmmaStudio; Emma legt vast wie er wanneer tekende.',
          list:['Contract per medewerker, met versiehistorie','Ondertekend in Emma, door beide kanten','De cao-schaal ernaast als ondergrens'], vig:'loont_contract' },
        { tag:'Proforma', h:'Wat gaat het kosten, en wat blijft er netto over?', p:'Reken het loon door vóór iemand in dienst is. Handig in een sollicitatiegesprek: je laat zien wat er netto ongeveer overblijft, en je ziet zelf wat de werkgeverslasten worden. Een proforma is een indicatie, geen loonstrook.',
          list:['Doorrekenen zonder iemand in dienst te nemen','Netto voor de kandidaat, bruto en lasten voor jou','Bewaren en later teruglezen'], vig:'loont_proforma',
          link:{ href:'/werkgeverslasten-berekenen', label:'Probeer het gratis met de rekenhulp' } },
        { tag:'Cao', h:'Je cao ernaast, als die er is.', p:`Emma leest openbare cao-loontabellen in en bewaart ze per versie. ${caoDekkingZin()} Bij het vastleggen van een contract zie je die schaal ernaast staan, met een waarschuwing als je eronder gaat zitten. Volg je geen cao, dan werkt de module net zo goed: je legt het contract vast zonder schaal ernaast.`,
          list:[`Gecontroleerd en te kiezen: ${CAO_GEVALIDEERD.join(', ')}`,'De schaal staat naast je contract, als hulp','Geen cao? Dan gewoon zonder schaal'], vig:'loont_contract' },
        { tag:'Verlof, verzuim & declaraties', h:'Aangevraagd, beoordeeld, vastgelegd.', p:'Je medewerker vraagt verlof aan, jij keurt goed. Ziekmeldingen en declaraties lopen langs dezelfde weg: indienen, beoordelen, afhandelen. Een goedgekeurde declaratie betaal je zelf uit, buiten Emma.',
          list:['Verlof aanvragen en goedkeuren','Verzuim in- en uitmelden','Declaraties indienen, beoordelen en afhandelen'], vig:'loont_verlof' },
        { tag:'Loondocumenten', h:'Loonstroken en jaaropgaven op één veilige plek.', p:'Je bewaart de loonstroken en jaaropgaven van je boekhouder of salarisverwerker in Emma. Alleen jij en de medewerker zelf kunnen ze openen, en elke opening wordt vastgelegd. Ze blijven 7 jaar bewaard. Daarna vraagt Emma of ze weg mogen. Emma rekent een loonstrook niet na: het document van je boekhouder is leidend.',
          list:['Loonstroken en jaaropgaven van je boekhouder bewaren','Alleen jij en de medewerker zelf openen ze, elke opening vastgelegd','7 jaar bewaard, daarna vraagt Emma of ze weg mogen'], vig:'loont_contract' },
        { tag:'Voor je medewerkers', h:'Je team regelt het zelf.', p:'Nodig je je medewerkers uit, dan krijgen ze een eigen inlog. Daar staat hun contract, vragen ze verlof aan en dienen ze een declaratie in met de bon erbij. Jij krijgt het ter beoordeling binnen, in plaats van via een appje of een briefje. In hun eigen omgeving zien ze ook hun loonstroken en jaaropgaven. Gaan ze uit dienst, dan kunnen ze die tot en met 31 december van het jaar daarna nog lezen.',
          list:['Eigen contract teruglezen en ondertekenen','Verlof aanvragen, met het saldo erbij','Declaratie indienen met bon of factuur','Eigen loonstroken en jaaropgaven lezen'], vig:'loont_verlof' },
        { tag:'Wel en niet', h:'Wat EmmaLoont wel en niet doet.', p:'EmmaLoont legt contracten vast en laat ze in EmmaStudio ondertekenen, zet je cao ernaast, rekent vooraf door wat iemand kost en houdt verlof, verzuim en declaraties bij. EmmaLoont maakt geen loonstroken, betaalt geen loon uit, boekt geen loonkosten en doet geen loonaangifte bij de Belastingdienst. Dat blijft bij je boekhouder of salarisverwerker.',
          list:['Contracten, cao, verlof en verzuim: ja','Vooraf doorrekenen wat iemand kost: ja, als indicatie','Loonstroken maken en loonaangifte: nee, die blijven bij je salarisadministratie'], vig:'loont_contract' },
      ],
    },
    steps:{ title:'Zo werkt het.', items:[
      { n:'01 · KIES CAO', h:'Stel je branche in', p:'Kies je cao als die is ingelezen, of geef aan dat je er geen volgt. Emma zet de loontabellen klaar.' },
      { n:'02 · VOEG TOE', h:'Zet je team erin', p:'Voeg je medewerkers toe en leg per persoon het contract vast. Volg je een cao, dan staat de schaal ernaast.' },
      { n:'03 · TEKEN', h:'Onderteken het contract', p:'Jij tekent, je medewerker tekent, allebei in EmmaStudio. Emma legt vast wie dat wanneer deed.' },
      { n:'04 · HOUD BIJ', h:'Verlof en verzuim lopen mee', p:'Aanvragen, ziekmeldingen en declaraties komen bij jou binnen. Jij beoordeelt, Emma houdt het bij.' },
    ] },
    faq:[
      { q:'Voor wie is EmmaLoont bedoeld?', a:'Voor ondernemers met één of meer medewerkers, in salons, horeca, installatiebedrijven en andere kleine teams. Werk je alleen, dan heb je deze module simpelweg niet nodig.' },
      { q:'Welke cao\'s ondersteunt het?', a:`${caoDekkingZin()} Er staat niets half klaar: wat erin zit, is cel voor cel gecontroleerd tegen de gepubliceerde bron. ${CAO_REGEL}` },
      { q:'Vervangt het mijn salarisadministratie?', a:'Nee. Emma werkt ernaast: contracten, verlof en verzuim, declaraties en de cao op één plek. Het loon uitrekenen, de loonstroken maken en de loonaangifte doen blijft bij je boekhouder of salarisverwerker.' },
      { q:'Krijgen mijn medewerkers zelf toegang?', a:'Als je dat wilt. Je nodigt ze uit met hun e-mailadres en de rol medewerker. Ze zien dan alleen hun eigen scherm: hun contract, hun verlofsaldo en hun declaraties. Niet de cijfers van het bedrijf en niets van collega\'s. Zet je de loonstroken van je boekhouder in Emma, dan zien ze die ook in hun eigen omgeving.' },
      { q:'Kunnen contracten in Emma ondertekend worden?', a:'Ja. Werkgever en medewerker ondertekenen het contract allebei in EmmaStudio, en Emma legt vast wie er wanneer tekende. Op het contract staat dan: ondertekend in Emma. Het is geen gekwalificeerde elektronische handtekening met certificaat; wie die specifiek nodig heeft, regelt dat buiten Emma om.' },
      { q:'Wat als ik onder de cao-schaal wil betalen?', a:'Dat mag, en Emma houdt je niet tegen. Er zijn legitieme redenen voor, bijvoorbeeld een andere urenbasis of functie. Wat Emma wel doet: de schaal ernaast zetten en waarschuwen als je eronder gaat zitten, zodat je het bewust doet.' },
      { q:'Wat kost EmmaLoont en kan ik het nu gebruiken?', a: LAUNCHED
          ? `Ja, EmmaLoont is nu te gebruiken. €${MODULE_PRICE.loont} per maand, exclusief btw. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup.`
          : `€${MODULE_PRICE.loont} per maand, exclusief btw. EmmaLoont draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het zodra je kunt starten.` },
    ],
  },
  vindt:{
    id:'vindt', name:'Vindt', num:'04', price:MODULE_PRICE.vindt, accentVar:'--m-vindt',
    chip:'werving in je eigen regio',
    head:'Vind personeel dat past.',
    intro:'Een zoeker voor personeelswerving: vakmensen in je regio vinden, op één bord zetten en opvolgen, tot aan het eerste contact.',
    heroVig:'vindt_pipeline',
    does:{
      title:'Wat EmmaVindt voor je doet.',
      sub:'Werven begint met de juiste mensen in beeld krijgen. Rustig, gericht, en netjes vastgelegd.',
      feats:[
        { tag:'Recruitment', h:'Kandidaten in de buurt.', p:'Emma zoekt binnen een straal die je zelf instelt naar vakmensen in je regio, en je kunt ook zelf iemand toevoegen. Iedereen staat op één bord: nieuw, contact, in gesprek, match of afgewezen. Wie drie weken of langer niets van je hoorde, staat op slapend.',
          list:['Straal zelf instelbaar, per kilometer','Eén bord van nieuw tot match','Slapend na drie weken zonder contact'], vig:'vindt_pipeline' },
        { tag:'Eerste contact', h:'Een bericht dat niet als sjabloon leest.', p:'Emma schrijft een concept voor het eerste bericht, op basis van wat er openbaar over iemand te vinden is. Jij leest het na, past het aan en verstuurt het, via WhatsApp of e-mail. Onder elk bericht staat hoe iemand zich afmeldt. Wat je afspreekt en wanneer, leg je erbij vast.',
          list:['Berichtconcept op openbare informatie','Jij verstuurt, via WhatsApp of e-mail','Afmelden staat er altijd onder'], vig:'vindt_pipeline' },
        { tag:'Vacatures', h:'Je vacature netjes op papier.', p:'Leg je vacature vast in Emma: functie, uren en wat je zoekt. Emma schrijft er een tekstconcept bij dat alleen gebruikt wat jij hebt ingevuld, zonder verzonnen details. Jij leest het na en plaatst het waar jij wilt; Emma publiceert niets. Kandidaten uit je pipeline koppel je aan de vacature, zodat je ziet wie waarvoor in beeld is.',
          list:['Vacature met status, van open tot vervuld','Tekstconcept door Emma, publiceren doe jij','Kandidaten uit je pipeline eraan gekoppeld'], vig:'vindt_pipeline' },
        { tag:'AVG-proof', h:'Netjes en navolgbaar.', p:'Een audit-log houdt bij wat er gebeurt, zodat je werving voldoet aan de privacyregels.',
          list:['Audit-log voor de AVG','Inzichtelijk wie je benadert','Rustig en verantwoord opgezet'], vig:'vindt_pipeline' },
      ],
    },
    steps:{ title:'Zo werkt het ontdekken.', items:[
      { n:'01 · STEL IN', h:'Bepaal je vak en straal', p:'Geef op in welk vak je werft en hoe ver je wilt zoeken. Emma zoekt binnen jouw buurt en branche.' },
      { n:'02 · ZET OP HET BORD', h:'Houd overzicht', p:'Kandidaten uit de regio of die je zelf toevoegt, op één bord. Emma laat zien wie al te lang niets van je hoorde.' },
      { n:'03 · VOLG OP', h:'Houd je pipeline', p:'Van eerste contact tot match, alles netjes en AVG-proof vastgelegd.' },
    ] },
    faq:[
      { q:'Is dit een vacaturebank?', a:'Nee. EmmaVindt helpt je actief ontdekken wie in jouw buurt past, in plaats van te wachten op reacties op een vacature. Je vacature zelf kun je er wel in vastleggen: Emma schrijft een tekstconcept op basis van wat jij invult, en jij plaatst hem waar je wilt.' },
      { q:'Waar komen kandidaten vandaan?', a:'Uit het openbare KvK-register en van openbare teampagina\'s van bedrijven in je buurt. Emma houdt zich daarbij aan de regels die een website zelf stelt (robots.txt) en legt vast waar een naam vandaan komt. Herkent Emma iemand als vermoedelijke eigenaar van de zaak, dan zet ze die meteen op afgewezen, met de reden erbij.' },
      { q:'Hoe zit het met privacy?', a:'De gegevens komen uit het openbare KvK-register en openbare bedrijfswebsites. Geen LinkedIn, geen social media. Dat mag niet volgens hun voorwaarden en brengt je account in gevaar. EmmaVindt werkt met de AVG als uitgangspunt en houdt met een audit-log bij wie je benadert.' },
      { q:'Voor wie is het handig?', a:'Voor ondernemers die zelf personeel werven, zoals salons en installatiebedrijven, waar vakmensen schaars zijn en vaak al ergens in de buurt werken.' },
      { q:'Verstuurt Emma zelf berichten?', a:'Nee. Emma schrijft een concept, jij leest het na en verstuurt het. Geeft iemand aan geen berichten te willen, dan legt Emma dat vast en houdt ze die persoon buiten je berichten.' },
      { q:'Vindt Emma ook mensen die niet op zoek zijn?', a:'Het uitgangspunt is het openbare KvK-register, dus je vindt vooral ondernemers en zelfstandigen in jouw vak. Dat is precies de groep die niet op vacaturebanken kijkt. Of iemand openstaat voor een gesprek, weet je pas als je het vraagt.' },
      { q:'Wat kost het en kan ik het nu gebruiken?', a: LAUNCHED
          ? `€${MODULE_PRICE.vindt} per maand, exclusief btw. EmmaVindt is nu te gebruiken. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup.`
          : `€${MODULE_PRICE.vindt} per maand, exclusief btw. EmmaVindt draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het zodra je kunt starten.` },
    ],
  },
  coacht:{
    id:'coacht', name:'Coacht', num:'05', price:MODULE_PRICE.coacht, accentVar:'--m-coacht',
    chip:'gesprekken met je team',
    head:'Je team laten groeien, rustig.',
    intro:'Gesprekken met je team op een vast ritme, met de vorige afspraken erbij. Emma geeft onderwerpen op de laatste cijfers; wat eruit volgt, besluit jij.',
    heroVig:'coacht_scorecard',
    does:{
      title:'Wat EmmaCoacht voor je doet.',
      sub:'Goede gesprekken beginnen met goede voorbereiding. Emma houdt de lijn vast, zodat jij je op je mensen kunt richten.',
      feats:[
        { tag:'Gesprekken', h:'Op een vast ritme, met de vorige afspraken erbij.', p:'Je ziet wie er aan de beurt is: wie volgens het ritme een gesprek heeft openstaan, nu of binnen twee weken. Bij elk gesprek staan de open afspraken van de vorige keer, zodat het ene gesprek voortbouwt op het andere.',
          list:['Wie er aan de beurt is, op jouw ritme','Open afspraken van de vorige keer erbij','Gepland, begonnen of nog niet gevoerd, in één lijst'], vig:'coacht_checkin' },
        { tag:'Scorecards', h:'Vaste punten per functie.', p:'Een scorecard is het lijstje punten waarop je in elk gesprek kijkt. Je richt er een in per functie, en een voor jezelf. De score per punt vul je in het gesprek zelf in.',
          list:['Scorecard per functie, zelf aan te passen','Score per punt, ingevuld in het gesprek','Een eigen scorecard voor jouw voortgang'], vig:'coacht_scorecard' },
        { tag:'Onderwerpen', h:'Goed voorbereid het gesprek in.', p:'Emma stelt onderwerpen voor op basis van de laatste cijfers. Het blijft een voorstel: Emma beoordeelt geen mensen, en wat er uit het gesprek volgt, besluit jij.',
          list:['Onderwerpen op de laatste cijfers','Een voorstel, geen oordeel over personen','Jij voert het gesprek en besluit'], vig:'coacht_vraag' },
        { tag:'Open', h:'Niets wat alleen jij ziet.', p:'Wat je over iemand vastlegt, kan die persoon zelf lezen bij Mijn coaching. Zo weet je medewerker waar hij aan toe is, en blijft het een gesprek in plaats van een dossier.',
          list:['Je medewerker leest mee bij Mijn coaching','Je team uitnodigen per e-mail','Eigen voortgang voor jou als ondernemer'], vig:'coacht_checkin' },
      ],
    },
    steps:{ title:'Zo coach je rustiger.', items:[
      { n:'01 · RICHT IN', h:'Scorecard per functie', p:'Leg de vaste punten vast waarop je in elk gesprek kijkt. Eén per functie, en een voor jezelf.' },
      { n:'02 · PLAN', h:'Een vast ritme', p:'Emma zet op een rij wie er aan de beurt is voor een gesprek, nu of binnen twee weken.' },
      { n:'03 · BEREID VOOR', h:'Onderwerpen op de cijfers', p:'Voor elk gesprek stelt Emma onderwerpen voor op de laatste cijfers. Jij kiest waar je het over hebt.' },
      { n:'04 · LEG VAST', h:'Houd de lijn vast', p:'Afspraken staan bij het volgende gesprek klaar, en je medewerker leest mee.' },
    ] },
    faq:[
      { q:'Voor wie is EmmaCoacht?', a:'Voor ondernemers met personeel dat ze willen laten groeien, zoals salons, horeca en installatiebedrijven. Werk je alleen, dan heb je deze module niet nodig.' },
      { q:'Waar komen de onderwerpen vandaan?', a:'Uit de laatste cijfers van je bedrijf. Emma stelt onderwerpen voor; ze beoordeelt geen mensen. Wat je ermee doet, besluit jij.' },
      { q:'Kan mijn medewerker zien wat ik vastleg?', a:'Ja. Wat je in een gesprek over iemand vastlegt, kan die persoon zelf lezen bij Mijn coaching. Er is niets wat alleen jij ziet.' },
      { q:'Moet ik andere modules hebben?', a:'Nee. Je kunt met alleen EmmaCoacht beginnen en je team zelf toevoegen.' },
      { q:'Wat kost het en kan ik het nu gebruiken?', a: LAUNCHED
          ? `€${MODULE_PRICE.coacht} per maand, exclusief btw. EmmaCoacht is nu te gebruiken. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup.`
          : `€${MODULE_PRICE.coacht} per maand, exclusief btw. EmmaCoacht draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het zodra je kunt starten.` },
    ],
  },
  ziet:{
    id:'ziet', name:'Ziet', num:'06', price:MODULE_PRICE.ziet, accentVar:'--m-ziet',
    chip:'Op basis van het KvK-register',
    head:'Weet wat je concurrenten in de buurt doen.',
    intro:'Emma zoekt in het KvK-register wie er in jouw vak binnen een straal om je heen zit, zet ze op de kaart, en zegt het als er iemand bijkomt. Jij bepaalt wie er op je lijst staat.',
    heroVig:'ziet_concurrent',
    does:{
      title:'Wat EmmaZiet voor je doet.',
      sub:'Emma zoekt, jij kiest. De lijst is een voorstel, geen oordeel.',
      feats:[
        { tag:'Concurrent-detectie', h:'Emma zoekt, jij kiest.',
          p:'Op basis van je SBI-code en een straal die je zelf instelt, zoekt Emma in het KvK-register wie er in jouw vak zit. Je krijgt een lijst en bepaalt zelf wie erop blijft staan.',
          list:['Zoekt op SBI-code binnen jouw straal','Straal zelf instelbaar, per kilometer','Jij bepaalt wie op je lijst staat'],
          vig:'ziet_concurrent' },
        { tag:'Kaartvisualisatie', h:'Zie in één blik waar ze zitten.',
          p:'Elke concurrent die je selecteert, staat op de kaart. Je ziet in één oogopslag wie er dichtbij zit en wie aan de rand van je gebied.',
          list:['Alle geselecteerde concurrenten op één kaart','Je eigen adres uitgesloten','Klik door naar wat Emma van ze weet'],
          vig:'ziet_concurrent' },
        { tag:'Prijsvergelijking', h:'Wat vragen ze verderop?',
          p:'Zet je eigen diensten en prijzen erin. Emma haalt de prijzen van de websites van je concurrenten op en legt ze ernaast. Alleen bij diensten die jij hebt gekoppeld, want een verzonnen vergelijking is erger dan geen vergelijking. Elke maand haalt Emma de prijzen opnieuw op. Het werkt in elke branche waar concurrenten hun prijzen online zetten; doen ze dat niet, dan zegt Emma dat.',
          list:['Prijzen van concurrent-websites uitgelezen','Per dienst naast je eigen prijs gelegd','Niet gekoppeld is niet vergeleken, nooit gegokt'],
          vig:'ziet_prijs' },
        { tag:'Reviews & positie', h:'Hoe sta jij ervoor tegenover de buurt?',
          p:'Emma haalt de Google-reviews van je concurrenten op, haalt de thema\'s eruit en houdt bij of het sentiment beter of slechter wordt. Google geeft per zaak maximaal vijf reviews mee, dus de thema\'s zijn een indruk, geen onderzoek. Daarboven staat het antwoord op de vraag waar het echt om gaat: waar sta jij.',
          list:['Reviewscore en aantal, naast het gemiddelde in je buurt','Sentiment over tijd, verbetert of verslechtert het','Positie-update: waar sta jij in de buurt'],
          vig:'ziet_review' },
        { tag:'Wekelijkse monitoring', h:'Emma let op, ook als jij dat niet doet.',
          p:'Elke week kijkt Emma of er iemand nieuw is in jouw gebied. Zo ja, dan zie je het bij de signalen op je overzicht en krijg je een mail. Die mail staat standaard aan en zet je uit als je hem niet wilt. Geen mail met "geen wijzigingen", alleen een bericht als er echt iets verandert.',
          list:['Wekelijkse controle op nieuwe inschrijvingen','Mail bij een nieuwe concurrent, uit te zetten','Komt binnen bij je andere signalen'],
          vig:'ziet_concurrent' },
      ],
    },
    steps:{ title:'Zo werkt het.', items:[
      { n:'01 · STEL IN', h:'Geef je werkgebied', p:'Bepaal je locatie en de radius waarbinnen Emma moet zoeken.' },
      { n:'02 · DETECTEER', h:'Emma zoekt automatisch', p:'Concurrenten in de buurt worden via KvK en SBI-codes automatisch gevonden.' },
      { n:'03 · KIES', h:'Jij kiest', p:'Wie hoort erbij, wie niet. Emma doet een voorstel op basis van het register, jij weet wie je echte concurrent is.' },
      { n:'04 · MONITORT', h:'Emma houdt bij', p:'Elke week een controle. Komt er iemand bij, dan hoor je het. En op de kaart zie je meteen waar.' },
    ] },
    faq:[
      { q:'Hoe komt Emma aan deze gegevens?', a:'De concurrenten komen uit het openbare KvK-register, op basis van je SBI-code en een straal die je zelf instelt. Reviews komen van Google. Geen social media, geen LinkedIn. Alleen openbare bronnen.' },
      { q:'Voor wie is het vooral nuttig?', a:'Voor lokale ondernemers zoals salons, horeca en installatiebedrijven, die willen weten wie er in hun buurt actief is zonder daar zelf naar te hoeven zoeken.' },
      { q:'Word ik er niet onrustig van?', a:'Nee. EmmaZiet stuurt geen doorlopende alarmen, alleen een signaal als er daadwerkelijk een nieuwe concurrent bijkomt.' },
      { q:'Hoe betrouwbaar is de prijsvergelijking?', a:'Emma leest de prijzen van de websites van je concurrenten. Staat er geen prijslijst op een site, dan is er niets te vergelijken en zegt Emma dat ook. Je koppelt zelf welke dienst van jou bij welke dienst van hen hoort. Zonder die koppeling toont Emma geen vergelijking, want een gegokte match is erger dan een lege plek.' },
      { q:'Waar komen de reviews vandaan?', a:'Van Google. Emma haalt de reviews van je concurrenten op, haalt er de terugkerende thema\'s uit en houdt bij of het sentiment beter of slechter wordt. Google geeft per zaak maximaal vijf reviews mee, dus zie de thema\'s als een indruk. Je ziet ook je eigen positie ertegenover.' },
      { q:'Wat kost EmmaZiet?', a:`€${MODULE_PRICE.ziet} per maand, exclusief btw. Je probeert het eerst 14 dagen gratis en je kunt maandelijks opzeggen.` },
      { q:'Kan ik EmmaZiet nu al gebruiken?', a: LAUNCHED
          ? 'Ja. EmmaZiet is nu te gebruiken. Je probeert het 14 dagen gratis. Je betaalgegevens vul je meteen in, met automatische incasso of een kaart, maar er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets. Maak een account aan op app.emmastudio.nl/signup.'
          : 'EmmaZiet draait al, maar de aanmelding staat nog niet open. Laat je e-mail achter, dan hoor je het op de dag dat je kunt starten.' },
    ],
  },
  schrijft:{
    id:'schrijft', name:'Schrijft', num:'07', price:MODULE_PRICE.schrijft, accentVar:'--m-schrijft',
    chip:'in jouw eigen stem',
    head:'Teksten die klinken als jij.',
    intro:'Alles rond schrijven en plannen op één plek. Blogs, social, e-mail en SEO vanuit één planner, in de toon van je bedrijf, met jou aan het roer van de eindredactie.',
    heroVig:'schrijft_kanban',
    does:{
      title:'Wat EmmaSchrijft voor je doet.',
      sub:'Van leeg scherm naar geplande content, zonder dat het uren kost of klinkt als een ander. Jij houdt de eindredactie.',
      feats:[
        { tag:'Eén planner', h:'Al je content op één plek.', p:'Een centrale planner voor blogs, social en e-mail, zodat je overzicht houdt over wat wanneer uitgaat.',
          list:['Blog, social en e-mail samen','Kanban van idee tot gepland','Publiceert naar WordPress en Mailchimp, plant voor Instagram'], vig:'schrijft_kanban' },
        { tag:'Jouw stem', h:'Geschreven zoals jij praat.', p:'Emma leert de toon van je bedrijf, zodat concepten klinken als jij, niet als een willekeurige tekst.',
          list:['Leert de stem van je bedrijf','Concepten als startpunt','Jij doet de eindredactie'], vig:'schrijft_stem' },
        { tag:'SEO', h:'Gevonden worden.', p:'SEO-teksten op basis van echte zoekwoorddata, zodat je content ook gevonden wordt.',
          list:['Op basis van zoekwoorddata','Praktische SEO, geen trucs','Klaar om te plannen'], vig:'schrijft_kanalen' },
        { tag:'Organisch', h:'Schrijven, geen adverteren.', p:'EmmaSchrijft gaat over wat je onbetaald publiceert: blogs, e-mails en posts. Betaald adverteren, met advertentiebeelden en campagnes, is EmmaPromoot. En doorwrochte social-visuals horen er bewust niet bij: Emma maakt een eenvoudige visual bij je tekst, geen volledige beeldproductie.',
          list:['Blogs, e-mail en posts: ja','Betaald adverteren: dat is EmmaPromoot','Eenvoudige visuals, geen social-beeldproductie'], vig:'schrijft_stem' },
      ],
    },
    steps:{ title:'Zo plan je je content.', items:[
      { n:'01 · STEM', h:'Leer Emma je toon', p:'Geef een paar voorbeelden van je stijl. Emma leert hoe jouw bedrijf klinkt.' },
      { n:'02 · KIES', h:'Kies een onderwerp', p:'Blog, social-post of e-mail. Emma maakt een concept als startpunt.' },
      { n:'03 · REDIGEER', h:'Maak het van jou', p:'Schaaf het concept bij. Jij houdt de eindredactie, altijd.' },
      { n:'04 · PLAN', h:'Zet het klaar', p:'Plan het op het juiste kanaal en moment, vanuit één overzicht.' },
    ] },
    faq:[
      { q:'Schrijft Emma alles voor me?', a:'Emma maakt concepten als startpunt, in de stem van je bedrijf. Jij houdt altijd de eindredactie, zodat het klopt en klinkt als jij. Het neemt het lege scherm weg, niet je stem.' },
      { q:'Met welke kanalen werkt het?', a:'EmmaSchrijft publiceert naar WordPress en Mailchimp, met SEO op basis van zoekwoorddata. Social zoals Instagram plan je in de planner en publiceer je zelf. Welke koppelingen bij de lancering klaarstaan, communiceren we vooraf.' },
      { q:'Voor wie is het handig?', a:'Voor elke ondernemer die regelmatig content maakt maar er weinig tijd voor heeft, in alle branches en pakketten.' },
      { q:'Wat kost het en kan ik het nu gebruiken?', a:WACHTLIJST_ANTWOORD('EmmaSchrijft') },
    ],
  },
  promoot:{
    id:'promoot', name:'Promoot', num:'08', price:MODULE_PRICE.promoot, accentVar:'--m-promoot',
    chip:'gekoppeld aan je echte omzet',
    head:'Zie welke euro écht werkt.',
    intro:'Alles rond geld in marketing. Google en Meta Ads in één overzicht, gekoppeld aan je cijfers, zodat je ziet welke advertentie echt omzet oplevert en welke niet.',
    heroVig:'promoot_attributie',
    does:{
      title:'Wat EmmaPromoot voor je doet.',
      sub:'Adverteren hoeft geen blind budget te zijn. Emma laat zien wat werkt, gekoppeld aan je echte omzet.',
      feats:[
        { tag:'Eén overzicht', h:'Al je advertenties samen.', p:'Google Ads en Meta Ads in één scherm, zodat je niet langer tussen platforms hoeft te springen.',
          list:['Google en Meta naast elkaar','Resultaten per campagne en kanaal','Geen losse logins meer'], vig:'promoot_kanalen' },
        { tag:'Attributie', h:'Weet wat omzet oplevert.', p:'Resultaten gekoppeld aan je omzet, tot op de dienst, zodat je ziet welke euro echt iets doet.',
          list:['Toegerekend aan je omzet','Inzicht per dienst','Stop met gokken op gevoel'], vig:'promoot_attributie' },
        { tag:'Budgetadvies', h:'Zet je geld waar het werkt.', p:'Een advies voor je budgetverdeling, direct gekoppeld aan de cijfers uit EmmaWaakt.',
          list:['Advies voor je budgetverdeling','Gekoppeld aan EmmaWaakt','Jij beslist, Emma onderbouwt'], vig:'promoot_budget' },
        { tag:'Creatives', h:'Emma maakt de hele advertentie.', p:'Beeld én tekst, per platform op maat. Je kunt geen campagne draaien zonder creative, dus EmmaPromoot maakt ze: een advertentiebeeld en een pakkende tekst, klaar om te draaien op Google of Meta. Dat is het verschil met een dashboard dat alleen cijfers laat zien.',
          list:['Advertentiebeeld en -tekst','Per platform op maat','Klaar om te draaien op Google en Meta'], vig:'promoot_kanalen' },
      ],
    },
    steps:{ title:'Zo adverteer je gericht.', items:[
      { n:'01 · KOPPEL', h:'Verbind je kanalen', p:'Koppel Google en Meta Ads. Emma haalt je campagnes en resultaten op.' },
      { n:'02 · MEET', h:'Koppel aan omzet', p:'Resultaten worden toegerekend aan je echte omzet, tot op de dienst.' },
      { n:'03 · ZIE', h:'Zie wat werkt', p:'In één overzicht zie je welke campagne oplevert en welke geld kost.' },
      { n:'04 · VERDEEL', h:'Stuur je budget', p:'Volg het advies om je budget te zetten waar het rendeert, of kies zelf.' },
    ] },
    faq:[
      { q:'Is EmmaPromoot ook bewezen bij Blondes Incognito?', a:'EmmaPromoot is de enige module die niet is meegegroeid in de praktijk bij Blondes Incognito. De aanpak is beproefd, maar deze module bouwen we nu opnieuw op.' },
      { q:'Met welke platforms werkt het?', a:'EmmaPromoot is opgezet voor Google Ads en Meta Ads, met attributie op basis van je webstatistieken. Welke koppelingen bij de lancering klaarstaan, communiceren we vooraf.' },
      { q:'Voor wie is het bedoeld?', a:'Voor ondernemers met een actief advertentiebudget. Heb je dat niet, dan is dit niet de juiste module.' },
      { q:'Wat kost het en kan ik het nu gebruiken?', a:`${WACHTLIJST_ANTWOORD('EmmaPromoot')} Het advertentiebudget zelf betaal je straks rechtstreeks aan Google of Meta.` },
    ],
  },
};

export const VIGNETTES: Record<string, string> = {
  boekt_factuur:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Facturen &amp; offertes</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Factuur · Blondes Incognito</span><b class="vig__pill">verstuurd</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Offerte · nieuwe klant</span><b class="vig__pill">bekeken</b></div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Concept · maandfactuur</span><b class="vig__pill vig__pill--w">opstellen…</b></div>`,
  boekt_inlezen:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Inkomende post</div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Leverancier · PDF</span><b class="vig__pill vig__pill--w">inlezen…</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Bedrag &amp; BTW herkend</span><b class="vig__pill">geboekt</b></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Emma stelt de <b>grootboekrekening</b> voor, jij bevestigt</div>`,
  boekt_openstaand:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Openstaand</div>
    <div class="vig__pay"><span>Debiteuren</span><i></i></div>
    <div class="vig__pay"><span>Waarvan te laat</span><i style="width:46%"></i></div>
    <div class="vig__bar"><span>Twee facturen langer dan 30 dagen open</span><i></i></div>`,
  boekt_schil:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Gekoppeld</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>eBoekhouden.nl</span><b class="vig__pill">verbonden</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Moneybird of Exact Online</span><b class="vig__pill">kan ook</b></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Jij werkt in Emma. Je cijfers blijven <b>op hun plek</b></div>`,
  waakt_doel:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Omzet vs. doel</div>
    <div class="vig__chart"><i style="height:44%"></i><i style="height:58%"></i><i style="height:50%"></i><i style="height:71%"></i><i style="height:63%"></i><i style="height:84%"></i></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Je loopt iets achter op je doel. <b>Drie acties</b> voor deze week</div>`,
  waakt_prognose:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Prognose dit kwartaal</div>
    <div class="vig__pay"><span>Deze maand</span><i></i></div>
    <div class="vig__pay"><span>Verwacht</span><i style="width:62%"></i></div>
    <div class="vig__pay"><span>Doel</span><i style="width:70%"></i></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Op basis van je <b>werkelijke cijfers</b> en het seizoen</div>`,
  waakt_signaal:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Deze week</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Omzet op koers</span><b class="vig__pill">+ doel</b></div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Kosten lopen op</span><b class="vig__pill vig__pill--w">let op</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Marge stabiel</span><b class="vig__pill">rustig</b></div>`,
  loont_proforma:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Proforma</div>
    <div class="vig__pay"><span>Brutoloon</span><i></i></div>
    <div class="vig__pay"><span>Werkgeverslasten</span><i style="width:54%"></i></div>
    <div class="vig__pay"><span>Netto voor de kandidaat</span><i style="width:72%"></i></div>
    <div class="vig__li" style="margin-top:12px"><span class="vig__tick">✓</span><span>Vóór iemand in dienst is</span><b class="vig__pill">indicatie</b></div>`,
  loont_contract:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Contract</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Arbeidsovereenkomst</span><b class="vig__pill">vastgelegd</b></div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Versiehistorie</span><b class="vig__pill vig__pill--w">bewaard</b></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Met de <b>CAO van jouw branche</b> als basis</div>`,
  loont_verlof:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Verlof &amp; verzuim</div>
    <div class="vig__pay"><span>Opgenomen</span><i style="width:40%"></i></div>
    <div class="vig__pay"><span>Resterend saldo</span><i style="width:60%"></i></div>
    <div class="vig__li" style="margin-top:12px"><span class="vig__tick">✓</span><span>Saldo automatisch bijgewerkt</span></div>`,
  vindt_pipeline:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Pipeline</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Kandidaat · in de buurt</span><b class="vig__pill">match</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Lead · binnen 25 km</span><b class="vig__pill">gesprek</b></div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Nieuw profiel gevonden</span><b class="vig__pill vig__pill--w">nieuw</b></div>`,
  vindt_score:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Match-score</div>
    <div class="vig__scale"><span class="vig__band"></span><span class="vig__me" style="left:74%">deze</span><span class="vig__avg" style="left:50%"></span></div>
    <div class="vig__legend"><span><i class="vig__lg vig__lg--me"></i> deze kandidaat</span><span><i class="vig__lg"></i> gemiddelde</span></div>
    <div class="vig__li" style="margin-top:6px"><span class="vig__tick">✓</span><span>Past bij je vacature</span></div>`,
  /* vindt_klant is verwijderd samen met het sales-blok op /modules/vindt: het
     was de enige plek die deze vignette gebruikte. */
  coacht_scorecard:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Scorecard · monteur</div>
    <div class="vig__pay"><span>Vakkennis</span><i style="width:82%"></i></div>
    <div class="vig__pay"><span>Veilig werken</span><i style="width:90%"></i></div>
    <div class="vig__pay"><span>Samenwerken</span><i style="width:64%"></i></div>`,
  coacht_checkin:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Gesprekken</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Vorig gesprek</span><b class="vig__pill">1 open afspraak</b></div>
    <div class="vig__li vig__li--soft"><span class="vig__scan"></span><span>Volgend gesprek</span><b class="vig__pill vig__pill--w">aan de beurt</b></div>`,
  coacht_vraag:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Voorbereiding</div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Onderwerp: <b>de omzet van deze maand</b>, op de laatste cijfers</div>
    <div class="vig__li" style="margin-top:8px"><span class="vig__tick">✓</span><span>Een voorstel, jij besluit</span></div>`,
  ziet_concurrent:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> In de buurt</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Concurrenten in kaart</span><b class="vig__pill">2 km</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Wekelijkse update</span><b class="vig__pill">rustig</b></div>`,
  ziet_prijs:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Prijs per dienst</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Knippen</span><b class="vig__pill">gelijk</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Highlights</span><b class="vig__pill">8% onder</b></div>`,
  ziet_review:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Jouw positie</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Jouw score</span><b class="vig__pill">4,7</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Buurtgemiddelde</span><b class="vig__pill">4,4</b></div>`,
  schrijft_kanban:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Contentplanner</div>
    <div class="vig__kan">
      <div class="vig__col"><span class="vig__colh">Idee</span><i></i><i style="width:70%"></i></div>
      <div class="vig__col"><span class="vig__colh">Concept</span><i style="background:var(--sc);opacity:.9"></i><i style="width:60%"></i></div>
      <div class="vig__col"><span class="vig__colh">Gepland</span><i style="width:80%"></i></div>
    </div>`,
  schrijft_kanalen:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Klaar om te plannen</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Blog · WordPress</span><b class="vig__pill">concept</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Social · Instagram</span><b class="vig__pill">gepland</b></div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>E-mail · Mailchimp</span><b class="vig__pill">klaar</b></div>`,
  schrijft_stem:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Jouw stem</div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Geschreven in de <b>toon van je bedrijf</b>, jij doet de eindredactie</div>
    <div class="vig__li" style="margin-top:8px"><span class="vig__tick">✓</span><span>SEO op je keywords</span></div>`,
  promoot_kanalen:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Advertenties</div>
    <div class="vig__pay"><span>Google Ads</span><i style="width:74%"></i></div>
    <div class="vig__pay"><span>Meta Ads</span><i style="width:48%"></i></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Eén overzicht, <b>alle kanalen</b></div>`,
  promoot_attributie:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Wat levert het op?</div>
    <div class="vig__li"><span class="vig__tick">✓</span><span>Toegerekend aan omzet</span><b class="vig__pill">per dienst</b></div>
    <div class="vig__insight"><span class="vig__spark">◆</span> Zie welke euro <b>écht</b> iets oplevert</div>`,
  promoot_budget:`
    <div class="vig__row vig__row--head"><span class="vig__dot"></span> Budgetadvies</div>
    <div class="vig__pay"><span>Nu</span><i style="width:50%"></i></div>
    <div class="vig__pay"><span>Voorstel</span><i style="width:68%"></i></div>
    <div class="vig__li" style="margin-top:12px"><span class="vig__tick">✓</span><span>Gekoppeld aan je cijfers in EmmaWaakt</span></div>`,
};
