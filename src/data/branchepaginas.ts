import { MODULES, SIGNUP_URL } from './modules';
import { BRANCHEPAKKET_PRIJS, formatPrice } from './packages';
import { FAQ } from './home';

/**
 * De inhoud van de branchepagina's /salons, /horeca en /installateurs (ronde LANDING, 26-12-2026). De opbouw staat in
 * src/components/BranchePagina.tsx en is voor alle drie dezelfde; hier staat alleen wat per branche verschilt.
 *
 * WAT ER WAAR IS. Elke productzin hieronder is nagegaan in de app-code of op Supabase prod (26-12-2026); de bron staat
 * bij de zin. Wat niet aan te tonen was, staat er niet in:
 *   - EmmaVindt zoekt kandidaten in het KvK-register met de zoekcodes van je vak (vindt/index.ts:319-327, 1025-1040).
 *     Voor restaurants is dat SBI 56101, voor loodgieters- en installatiewerk 43221 (app.branche_zoekcodes op prod).
 *     Of dat in de horeca en bij installateurs bruikbare kandidaten oplevert, is NIET aangetoond: op prod staan alleen
 *     voor een kapsalon gevonden kandidaten (100); bij horeca en installateurs alleen handmatige demokandidaten. Op die
 *     twee pagina's beloven we dus geen zoektocht in je regio, alleen wat los daarvan werkt: vacature met concepttekst
 *     (Vacatures.tsx:24, 185), kandidaten op een bord en zelf toevoegen, en een berichtconcept dat jij verstuurt
 *     (Prospects.tsx:148, 185-188).
 *   - Geen koppeling met kassa- of installatiesoftware. Omzet komt uit e-Boekhouden.nl, Moneybird of Exact Online (koppelbaar = true
 *     op prod; SnelStart false), of uit een upload die Emma leest en jij controleert (WaaktUpload.tsx:37,
 *     286 "Boekings- of kassasysteem", 1317 "PDF, schermafdruk (PNG of JPG), Excel of CSV").
 *   - De cao: Horeca- en aanverwante bedrijf (182, 792 cellen, 0 afwijkingen) en Technisch Installatiebedrijf (2297, 660
 *     cellen, 0 afwijkingen), allebei op prod. De loonschaal staat bij het contract en Emma waarschuwt onder de cao
 *     (ContractModal.tsx:1076, 1099). Niet iedere zaak in de branche volgt die cao, dus "volg je de ..., dan".
 *   - De knop gaat naar de gewone aanmelding: de app leest geen branche uit de link (marketing.ts:16-18, 108-118;
 *     .rAANMELDBR-verslag.md:168). Na de bedrijfsgegevens vraagt de aanmelding je vak en zet het pakket voor dat vak
 *     bovenaan (VakVraag.tsx:8-11, live op prod sinds 26-12-2026).
 *   - De vier vragen komen letterlijk uit de bestaande FAQ's (home.ts en modules.ts), net als op /salons.
 *   - De afdrukken zijn echte schermen van de demobedrijven: Demo Salon Verknipt, Demo Eetcafé Aangebrand en Demo
 *     Installatiebedrijf (public/assets/app/).
 */

export type Branchepagina = {
  pad: string;
  label: string;
  /** <title> en meta description; de canonical is altijd de kale URL. */
  titel: string;
  beschrijving: string;
  boodschappen: Record<string, { kop: string; alinea: string; beeld: string; alt: string; blok: string }>;
  standaard: string;
  blokken: readonly { id: string; h: string; p: string }[];
  stappen: readonly { h: string; p: string }[];
  pastHet: string;
  vragen: { q: string; a: string }[];
  /** Achtergrond van de prijsband: de branchetint uit brandbook v2.1, p. 13 (als volledige klasse, voor Tailwind). */
  prijsband: string;
  /** Kleur van "per maand, exclusief btw" in de prijsband. Subtekst (#6E655C) haalt AA (4,5:1) niet op de salontint
   *  (4,23:1) en de installateurstint (4,44:1); daar staat de lopende-tekstkleur (7,30:1 en 7,66:1). Op de horecatint
   *  haalt subtekst 4,55:1. */
  prijsbandSubtekst: string;
  verderLezen: { href: string; tekst: string };
  aanmeldUrl: string;
};

/** Een antwoord uit een bestaande FAQ, of een fout bij de build als de vraag verdwenen is. */
function antwoord(lijst: readonly { q: string; a: string }[], vraag: string): string {
  const a = lijst.find((x) => x.q === vraag)?.a;
  if (!a) throw new Error(`branchepagina's: de vraag "${vraag}" staat niet meer in de FAQ waar het antwoord vandaan komt`);
  return a;
}

/** De vier vragen van /salons, voor alle drie de pagina's gelijk. */
const VRAGEN = [
  {
    q: 'Moet ik mijn boekhouder of boekhoudpakket vervangen?',
    a: `${antwoord(FAQ.items, 'Moet ik mijn boekhoudsoftware vervangen?')} ${antwoord(MODULES.boekt.faq, 'Werkt het samen met mijn accountant?').replace(/^Ja\. /, '')}`,
  },
  { q: 'Maakt Emma loonstroken?', a: antwoord(MODULES.loont.faq, 'Vervangt het mijn salarisadministratie?') },
  { q: 'Wat gebeurt er na 14 dagen?', a: antwoord(FAQ.items, 'Wat gebeurt er na die 14 dagen?') },
  { q: 'Zien mijn medewerkers mijn omzet?', a: `Nee. ${antwoord(MODULES.loont.faq, 'Krijgen mijn medewerkers zelf toegang?').replace(/^Als je dat wilt\. /, '')}` },
];

const PRIJS = `€ ${formatPrice(BRANCHEPAKKET_PRIJS)} per maand`;

/** Omzet en kosten: dezelfde zin als op /salons (koppeling of upload, nagekeken in CALC3-D). */
const BLOK_OMZET = { id: 'omzet', h: 'Omzet en kosten naast elkaar', p: 'Koppel e-Boekhouden.nl, Moneybird of Exact Online, of upload je omzet- en kostenoverzicht als Excel, pdf of schermafdruk. Emma zet ze op één scherm, met je doel ernaast.' };

/** Personeel werven zonder zoektocht in de regio (zie boven: voor horeca en installateurs niet aangetoond). */
const BLOK_WERVEN = { id: 'personeel', h: 'Personeel werven', p: 'Leg een vacature vast en Emma schrijft er een concepttekst bij, die jij zelf plaatst. Kandidaten zet je op één bord, van nieuw tot match. Voor je bericht aan een kandidaat schrijft Emma een concept dat jij verstuurt.' };

export const SALONS: Branchepagina = {
  pad: '/salons',
  label: 'Emma voor Salons',
  titel: 'Emma voor Salons · Omzet, team en personeel op één plek',
  beschrijving: `Online bedrijfssoftware voor je salon: omzet en kosten op één scherm, je team op één plek en personeel vinden in je regio. ${PRIJS}, 14 dagen gratis.`,
  // EEN BOODSCHAP, EEN KNOP. `?boodschap=inzicht|portaal|personeel` kiest de kop, de eerste alinea, de schermafdruk en
  // welk blok vooraan staat; zonder of met een onbekende waarde is het inzicht. Op die varianten lopen Meta-advertenties.
  boodschappen: {
    inzicht: {
      kop: 'Je omzet en kosten op één scherm',
      alinea: 'Aan het eind van de maand weten wat er overblijft. Emma zet je omzet en je kosten naast elkaar. Jij doet je werk. Emma de rest.',
      beeld: '/assets/app/waakt.jpg',
      alt: 'Het scherm Resultaten van EmmaWaakt: omzet en winstmarge van de maand naast het doel, bij een demosalon.',
      blok: 'omzet',
    },
    portaal: {
      kop: 'Je team regelt het zelf',
      alinea: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Je medewerkers zien hun eigen gegevens, jij hoeft niets meer door te sturen.',
      beeld: '/assets/app/loont.jpg',
      alt: 'Het scherm Verlof en verzuim van EmmaLoont: twee verlofaanvragen die op je besluit wachten, bij een demosalon.',
      blok: 'team',
    },
    personeel: {
      kop: 'Personeel vinden in je regio',
      alinea: 'Een nieuwe collega nodig? Emma zoekt vakmensen bij jou in de buurt en houdt bij met wie je hebt gesproken.',
      beeld: '/assets/app/vindt.jpg',
      alt: 'Het scherm Personeel werven van EmmaVindt: kandidaten op een bord van nieuw tot match, bij een demobedrijf.',
      blok: 'personeel',
    },
  },
  standaard: 'inzicht',
  blokken: [
    BLOK_OMZET,
    { id: 'team', h: 'Je team op één plek', p: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Volg je de kapperscao, dan staat die ernaast; volg je geen cao, dan werkt het net zo goed.' },
    { id: 'personeel', h: 'Personeel vinden', p: 'Emma zoekt binnen een straal die je zelf instelt naar vakmensen in je regio, uit het openbare KvK-register en openbare teampagina\'s. Iedereen staat op één bord, en voor het eerste bericht schrijft Emma een concept dat jij verstuurt.' },
  ],
  stappen: [
    { h: 'Maak een account', p: 'Met je e-mailadres. Daarna vul je je bedrijf in; Emma zoekt het op bij de KvK. Je vult je betaalgegevens in, en de eerste 14 dagen zijn gratis.' },
    { h: 'Koppel of upload je cijfers', p: 'Koppel e-Boekhouden.nl, Moneybird of Exact Online. Werk je zonder een van die drie, dan upload je je omzet- en kostenoverzicht.' },
    { h: 'Nodig je team uit', p: 'Zet je medewerkers erin en stuur ze een uitnodiging. Ze krijgen een eigen inlog voor hun contract, verlof en declaraties.' },
  ],
  pastHet: 'Emma koppelt met e-Boekhouden.nl, Moneybird en Exact Online. Een rechtstreekse koppeling met je boekingssoftware is er nog niet. Je uploadt je omzetoverzicht, en Emma leest het bedrag en de periode eruit. Jij controleert.',
  vragen: VRAGEN,
  prijsband: 'bg-[#ECDCC0]',
  prijsbandSubtekst: 'text-emma-ink-2',
  verderLezen: { href: '/kennisbank/emmastudio-voor-kappers', tekst: 'EmmaStudio nu ook volledig voor kappers' },
  aanmeldUrl: SIGNUP_URL,
};

export const HORECA: Branchepagina = {
  pad: '/horeca',
  label: 'Emma voor Horeca',
  titel: 'Emma voor Horeca · Omzet, kosten en je team op één plek',
  beschrijving: `Online bedrijfssoftware voor je horecazaak: omzet en kosten op één scherm, contracten, verlof en verzuim met de horeca-cao ernaast. ${PRIJS}, 14 dagen gratis.`,
  boodschappen: {
    inzicht: {
      kop: 'Omzet en kosten van je zaak op één scherm',
      alinea: 'Aan het eind van de maand weten wat er overblijft. Emma zet je omzet en je kosten naast elkaar, met je winst en je marge erbij. Jij doet je werk. Emma de rest.',
      beeld: '/assets/app/overzicht.jpg',
      alt: 'Het Overzicht in EmmaStudio: omzet, winst en winstmarge van de maand naast elkaar, bij een demo-eetcafé.',
      blok: 'omzet',
    },
  },
  standaard: 'inzicht',
  blokken: [
    BLOK_OMZET,
    { id: 'team', h: 'Je team op één plek', p: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Volg je de horeca-cao, dan staat de loonschaal naast het contract; volg je geen cao, dan werkt het net zo goed.' },
    BLOK_WERVEN,
  ],
  stappen: [
    { h: 'Maak een account', p: 'Met je e-mailadres. Daarna vul je je bedrijf in; Emma zoekt het op bij de KvK. Je kiest je vak, en Emma voor Horeca staat bovenaan. Je vult je betaalgegevens in; 14 dagen lang betaal je niets.' },
    { h: 'Koppel of upload je cijfers', p: 'Koppel e-Boekhouden.nl, Moneybird of Exact Online. Werk je zonder een van die drie, dan upload je je omzet- en kostenoverzicht.' },
    { h: 'Nodig je team uit', p: 'Zet je medewerkers erin en stuur ze een uitnodiging. Ze krijgen een eigen inlog voor hun contract, verlof en declaraties.' },
  ],
  pastHet: 'Emma koppelt met e-Boekhouden.nl, Moneybird en Exact Online. SnelStart volgt later, zonder datum. Een rechtstreekse koppeling met je kassasysteem is er niet. Je uploadt je omzetoverzicht, en Emma leest het bedrag en de periode eruit. Jij controleert.',
  vragen: VRAGEN,
  prijsband: 'bg-[#F3E3D2]',
  prijsbandSubtekst: 'text-emma-subtext',
  verderLezen: { href: '/kennisbank/emmastudio-voor-horeca', tekst: 'EmmaStudio nu ook voor de horeca' },
  aanmeldUrl: SIGNUP_URL,
};

export const INSTALLATEURS: Branchepagina = {
  pad: '/installateurs',
  label: 'Emma voor Installateurs',
  titel: 'Emma voor Installateurs · Facturen, cijfers en je team op één plek',
  // Kop en beschrijving noemen de koppeling: zonder e-Boekhouden.nl, Moneybird of Exact Online vraagt EmmaBoekt eerst om te koppelen
  // (boekt/index.ts:784), dus het facturenoverzicht is alleen waar mét koppeling (LANDING2, 26-12-2026).
  beschrijving: `Online bedrijfssoftware voor je installatiebedrijf: koppel e-Boekhouden.nl, Moneybird of Exact Online en zie je facturen op één scherm, je team met de cao ernaast. ${PRIJS}, 14 dagen gratis.`,
  boodschappen: {
    inzicht: {
      kop: 'Zien wat er openstaat en wat er binnen is',
      alinea: 'Koppel e-Boekhouden.nl, Moneybird of Exact Online en zie je facturen op één scherm: wat op tijd is, wat betaald is en wat te laat is. Zonder dat je je boekhoudpakket opent. Jij doet je werk. Emma de rest.',
      beeld: '/assets/app/boekt.jpg',
      alt: 'Het scherm Facturen van EmmaBoekt: wat openstaat, betaald en te laat is, bij een demo-installatiebedrijf.',
      blok: 'omzet',
    },
  },
  standaard: 'inzicht',
  blokken: [
    BLOK_OMZET,
    { id: 'team', h: 'Je team op één plek', p: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Volg je de cao voor het technisch installatiebedrijf, dan staat de loonschaal naast het contract; volg je geen cao, dan werkt het net zo goed.' },
    BLOK_WERVEN,
  ],
  stappen: [
    { h: 'Maak een account', p: 'Met je e-mailadres. Daarna vul je je bedrijf in; Emma zoekt het op bij de KvK. Je kiest je vak, en Emma voor Installateurs staat bovenaan. Je vult je betaalgegevens in; 14 dagen lang betaal je niets.' },
    { h: 'Koppel of upload je cijfers', p: 'Koppel e-Boekhouden.nl, Moneybird of Exact Online. Werk je zonder een van die drie, dan upload je je omzet- en kostenoverzicht.' },
    { h: 'Nodig je team uit', p: 'Zet je medewerkers erin en stuur ze een uitnodiging. Ze krijgen een eigen inlog voor hun contract, verlof en declaraties.' },
  ],
  pastHet: 'Emma koppelt met e-Boekhouden.nl, Moneybird en Exact Online. SnelStart volgt later, zonder datum. Een rechtstreekse koppeling met je installatie- of offertesoftware is er niet. Je uploadt je omzetoverzicht, en Emma leest het bedrag en de periode eruit. Jij controleert.',
  vragen: VRAGEN,
  prijsband: 'bg-[#DDE4E8]',
  prijsbandSubtekst: 'text-emma-ink-2',
  verderLezen: { href: '/kennisbank/emmastudio-voor-technisch-installatiebedrijf', tekst: 'EmmaStudio nu ook voor het technisch installatiebedrijf' },
  aanmeldUrl: SIGNUP_URL,
};

export const BRANCHEPAGINAS = [SALONS, HORECA, INSTALLATEURS] as const;
