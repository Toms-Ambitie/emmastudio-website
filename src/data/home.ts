import { MODULE_PRICE, MODULE_PRIJS_VANAF, modulePrijzenZin } from './modules';
import { BRANCHEPAKKET_PRIJS, BRANCHEPAKKET_LOS_SAMEN } from './packages';

/* ============================================================
   Homepage-inhoud die niet in modules.ts / packages.ts / proof.ts /
   articles.ts zit. Eén plek zodat elke claim auditbaar is (afgesproken
   in ronde 2, briefing v3 stap 3a). Presentatie staat in
   src/components/emma/HomePage.tsx; hier alleen tekst en cijfers.

   Herkomst per blok en de correcties tegen de Higgsfield-export staan
   in de comments. Dwingende correcties (briefing v3):
   - Eerlijkheid-als-USP schrappen (§3.5): "Niet uit een pitch deck",
     "Open over hoe we bouwen", verwijderd.
   - Onware serverclaim (§3.5): "servers in Amsterdam en Frankfurt" in de
     FAQ gecorrigeerd naar de vastgestelde Frankfurt-tekst.
   - Security-sectie: de drie live kaarten uit §3.5, verbatim.
   - Blog-preview: de zes verzonnen BLOG_POSTS vervallen; de sectie toont
     de drie echte artikelen uit articles.ts (§5.4).
   ============================================================ */

/* ── HERO ──
   Copy verbatim uit de export, met twee correcties:
   - De assurance-regel "Bewezen in productie sinds eind 2024" (onwaar voor
     EmmaStudio zelf) is vervangen door HERO_BADGE uit proof.ts
     ("Gebouwd op 18 maanden praktijk", §3.2/§4.3), die wordt in de
     component uit proof.ts gehaald, niet hier gedupliceerd.
   - De hero-CTA schakelt met LAUNCHED: nu open → "Begin vandaag" naar
     SIGNUP_URL (app.emmastudio.nl/signup). */
export const HERO = {
  eyebrow: 'Software voor ondernemers',
  titleLine1: 'Jij doet je werk.',
  titleLine2: 'Emma de rest.',
  intro: 'Zes modules die het saaie werk overnemen: boekhouden, cijfers, personeel en je markt. Online bedrijfssoftware voor ondernemers met een klein team in Nederland.',
  // assurances: eerste komt uit HERO_BADGE (proof.ts), rest verbatim
  assurances: [`Vanaf €${MODULE_PRIJS_VANAF} per maand`, 'Je data blijft van jou'],
};

/* ── HET PROBLEEM ──
   THREE_PROBLEMS verbatim uit de export (emma-data.ts). Ware copy, geen
   claim die correctie behoeft. In stap 2 niet aangeraakt omdat er niets
   te corrigeren viel; met akkoord van Tom (ronde 2) hier meegenomen. */
export const THREE_PROBLEMS = [
  { num: '01', title: 'Boekhouding vreet je avonden op', desc: 'Bonnetjes overtypen als de zaak dicht is. Zes tabbladen open en nog steeds geen idee wat je marge is. Het werk is niet moeilijk, het is alleen nooit klaar.', solution: 'EmmaBoekt + EmmaWaakt' },
  { num: '02', title: 'Personeel geeft papierwerk', desc: 'Contracten in een map, verlof via een appje, een ziekmelding tussendoor en een cao die verandert. Het staat overal een beetje, en één fout is er één te veel.', solution: 'EmmaLoont' },
  { num: '03', title: 'Goed personeel vinden en houden', desc: 'Vakmensen zijn schaars en werken vaak al ergens in de buurt. En de mensen die je hebt, wil je zien groeien, maar dat gesprek schiet er tussen de klanten door bij in.', solution: 'EmmaVindt + EmmaCoacht' },
];
export const PROBLEM_PULL = {
  stat: 'Werk dat je niet gekozen hebt toen je voor jezelf begon.',
  sub: 'De grootste klacht van ondernemers: geen rust.',
};

/* ── MANIFESTO ── inline copy, verbatim. */
export const MANIFESTO = 'Emma is een rustige copiloot. Geen vervanger voor je vak, maar een schil eromheen die het saaie werk overneemt.';

/* ── PRODUCT SHOWCASE ──
   `shots` is een expliciete lijst, geen afgeleide van MODULE_ORDER. Dat is
   bewust: hier hoort alleen een scherm te staan waarvan er een echte afdruk
   uit de app ligt. Vroeger liep dit blok over alle acht modules en werd het
   gevuld met getekende schermen, inclusief een BTW-scherm en een chat die
   niet bestaan. Een lijst die zichzelf uit MODULE_ORDER vult, vult zich ook
   met modules die alleen op papier bestaan.

   Voor EmmaCoacht, EmmaSchrijft en EmmaPromoot staat hier dus niets. Die zijn
   niet gebouwd (zie MODULE_STATUS in modules.ts). Zodra er één live is:
   afdruk in /public/assets/app/ zetten en hier een regel toevoegen.

   De omschrijvingen beschrijven wat er op het scherm te zien is, niet wat de
   module belooft. Wijk daar niet van af zonder de afdruk opnieuw te bekijken. */
export const SHOWCASE = {
  eyebrow: 'Het product',
  title1: 'Software zo slim,',
  title2: 'dat het simpel voelt.',
  intro: 'Eén overzicht plus de zes modules die nu te koop zijn. Echte schermen uit EmmaStudio, met de voorbeeldgegevens van onze demobedrijven.',
  shots: [
    {
      src: '/assets/app/overzicht.jpg',
      label: 'Overzicht',
      desc: 'Je dag in één blik: omzet, winst, wat er nog binnen moet komen, en wat Emma ziet dat aandacht vraagt.',
    },
    {
      src: '/assets/app/boekt.jpg',
      label: 'EmmaBoekt',
      desc: 'Je facturen met wat op tijd, betaald of te laat is. Zonder dat je je boekhoudpakket opent.',
    },
    {
      src: '/assets/app/waakt.jpg',
      label: 'EmmaWaakt',
      desc: 'Hoe je ervoor staat tegenover je doelen, per maand. Met prognose, omzet, kosten en teamprestaties ernaast.',
    },
    {
      src: '/assets/app/loont.jpg',
      label: 'EmmaLoont',
      desc: 'Verlofaanvragen en ziekmeldingen bij elkaar, met het saldo per medewerker. Jij keurt goed of wijst af.',
    },
    {
      src: '/assets/app/vindt.jpg',
      label: 'EmmaVindt',
      desc: 'Vakmensen in je regio op één bord, van nieuw tot match. Wie drie weken niets van je hoorde, staat op slapend.',
    },
    {
      src: '/assets/app/ziet.jpg',
      label: 'EmmaZiet',
      desc: 'Jouw prijzen naast die van de zaken die je volgt, per dienst. Emma haalt ze op, jij ziet waar je staat.',
    },
    {
      src: '/assets/app/coacht.jpg',
      label: 'EmmaCoacht',
      desc: 'De vaste punten waarop je in elk gesprek kijkt, per functie. En een scorecard voor jezelf.',
    },
  ],
};

/* ── SOLUTION ── inline copy, verbatim. Punt 3 "Geen AI-product, wel slim"
   blijft bewust staan (briefing §9: dit doet de export goed, behouden). */
export const SOLUTION = {
  title1: 'Een plek waar',
  title2: 'alles samenkomt.',
  intro: 'Emma is een rustige copiloot. Geen vervanger voor je vak, maar een schil eromheen die het saaie werk overneemt. Kies wat je nodig hebt.',
  points: [
    { icon: 'shield', title: 'Je data blijft van jou', text: 'Stop je met Emma, dan staat je administratie gewoon in je eigen pakket. Emma is een schil, geen kooi.' },
    { icon: 'link', title: 'Echt verbonden', text: 'Modules lezen elkaars gegevens live. Eén waarheid per cijfer, dus geen twee versies van je omzet die uit elkaar lopen.' },
    { icon: 'chat', title: 'Rustig slim', text: 'Emma leest, rekent en stelt voor. Jij bevestigt. Niets gebeurt zonder jou.' },
  ],
};

/* ── MODULES-sectie kop ── inline copy. Kaarten komen uit modules.ts. */
export const MODULES_SECTION = {
  eyebrow: 'Zes modules',
  title1: 'Zes modules.',
  title2: 'Eén platform.',
  intro: `Elke module werkt op zichzelf. Neem er één, neem ze alle zes. Vanaf €${MODULE_PRIJS_VANAF} per maand, per module. EmmaSchrijft en EmmaPromoot volgen.`,
};

/* ── HOE HET WERKT ── inline copy, verbatim. */
export const HOW_IT_WORKS = {
  title: 'Hoe Emma werkt',
  steps: [
    { num: '01', title: 'Kies je modules', desc: 'Elke module staat zelfstandig. Begin met een, voeg er later meer toe.' },
    { num: '02', title: 'Koppel je data', desc: 'Emma leest live uit je boekhouding. Eén waarheid per cijfer, geen overtypen.' },
    { num: '03', title: 'Emma doet het werk', desc: 'Bonnen inlezen, facturen maken, signalen opmerken. Emma stelt voor, jij bevestigt.' },
    { num: '04', title: 'Jij bepaalt', desc: 'Emma legt uit waarom ze iets voorstelt. Jij bevestigt, past aan of laat het staan. Niets gaat je administratie in zonder jou.' },
  ],
};

/* ── PRIJSVERGELIJKING ── inline rijen, verbatim. Voettekst gecorrigeerd
   volgens §6.2 (was: "Emma Compleet (€77/mnd) bevat alles ..."). */
export const PRICE_COMPARISON = {
  eyebrow: 'Vergelijking',
  title: 'Emma vs. losse tools vs. bureau',
  intro: 'Zes losse abonnementen of een bureau dat niet alles doet. Emma brengt het samen, voor een stuk minder.',
  /* `modules` bepaalt of de Emma-kolom een vinkje krijgt of "In ontwikkeling".

     Waarom dat er nu staat: de Emma-kolom zette onvoorwaardelijk een vinkje
     bij élke rij, hard in de renderer. Bij "Marketing & ads" beloofde dat
     EmmaPromoot en EmmaSchrijft, en die bestaan geen van beide. Een vinkje in
     een vergelijkingstabel is precies de plek waar iemand zijn keuze op
     baseert, dus dat was de duurste plek om iets te beweren wat niet waar is.

     Een lege lijst betekent: dit gaat over het platform zelf, niet over een
     module, en krijgt altijd een vinkje. */
  rows: [
    { need: 'Boekhouding', modules: ['boekt'], loose: 'Losse boekhoudapp', bureau: 'Inbegrepen, maar traag' },
    { need: 'Contracten en verlof', modules: ['loont'], loose: 'HR-app, per medewerker', bureau: 'Meerprijs' },
    { need: 'Marketing & ads', modules: ['promoot', 'schrijft'], loose: 'Marketingbureau', bureau: 'Niet inbegrepen' },
    { need: 'Personeel werven', modules: ['vindt'], loose: 'Vacaturebank of recruiter', bureau: 'Niet inbegrepen' },
    { need: 'Zicht op je cijfers', modules: ['waakt'], loose: null, bureau: null },
    { need: 'Alles onder een dak', modules: [], loose: null, bureau: null },
  ],
  foot: `Gebaseerd op marktprijzen 2026. Losse modules zijn er vanaf €${MODULE_PRIJS_VANAF} per maand, en er zijn pakketten voor salons, horeca en installateurs.`,
};

/* ── MODULE-PRIJZEN ── benefits verbatim uit de export. */
export const MODULE_PRICES = {
  eyebrow: 'Prijs',
  title: 'Eén module, één eerlijke prijs.',
  intro: 'Je begint met één module en betaalt alleen daarvoor. Wil je er later een bij, dan zet je die los aan. Geen pakket verplicht.',
  benefits: [
    `Elke module kost vanaf €${MODULE_PRIJS_VANAF} per maand`,
    'Maandelijks opzegbaar, geen jaarcontract',
    // Gecontroleerd 11-12-2026: geen gebruikerslimiet in app, database (constraints, triggers,
    // RLS op prod) of billing (Stripe rekent quantity 1 per module of pakket).
    'Per onderneming, ongeacht het aantal gebruikers',
    `Een branchepakket bevat alle zes modules voor €${BRANCHEPAKKET_PRIJS} per maand, los samen €${BRANCHEPAKKET_LOS_SAMEN}`,
  ],
};

/* ── PAKKETTEN ── kop verbatim; data uit packages.ts. Voettekst verbatim.
   Emma voor Salons is koopbaar en krijgt de CTA, de andere kaarten tonen
   "In ontwikkeling" (zie packages.ts). Eén wachtlijstformulier onder de kaarten,
   voor wie wil horen wanneer Emma Compleet er is. */
export const PACKAGES_SECTION = {
  title: 'Of kies een pakket.',
  intro: `We bundelen alle zes modules in een pakket, voor €${BRANCHEPAKKET_PRIJS} per maand. Los samen kosten ze €${BRANCHEPAKKET_LOS_SAMEN}. Er is een pakket voor salons, horeca en installateurs, en Emma voor Ondernemers voor elk ander vak.`,
  foot: `Elke module blijft ook los te gebruiken: vanaf €${MODULE_PRIJS_VANAF}/mnd, excl. BTW en maandelijks opzegbaar.`,
  waitlist: {
    heading: 'Wil je weten wanneer Emma Compleet er is?',
    sub: 'Laat je e-mailadres achter. Dan mailen we je zodra het er is.',
    button: 'Houd me op de hoogte',
  },
};

/* ── HET BEWIJS ── kop; stats + intro uit proof.ts (STATS, PROOF_INTRO).
   "Niet uit een pitch deck" (eerlijkheid-USP) verwijderd, §4.3. */
export const PROOF_SECTION = {
  eyebrow: 'Waar Emma vandaan komt',
  title: 'Emma begon in een kapsalon.',
};

/* ── VEILIGHEID ── de DRIE live kaarten uit briefing §3.5, verbatim. De
   vierde export-kaart ("Open over hoe we bouwen") vervalt (eerlijkheid-USP).
   De onware "servers in Amsterdam en Frankfurt" is in kaart 3 al gecorrigeerd. */
export const SECURITY = {
  eyebrow: 'Veiligheid & privacy',
  title: 'Je gegevens zijn van jou.',
  intro: 'Emma verwerkt je bedrijfsdata. Dat doen we met zo min mogelijk rechten en zo min mogelijk kopieën.',
  cards: [
    { title: 'Jouw data, jouw eigendom', desc: 'Je gegevens worden alleen verwerkt om de modules te laten werken. Je bedrijfsgegevens, zoals je boekhouding en loon, worden nooit verkocht of gedeeld. De website meet bezoek met je toestemming via de cookiemelding.' },
    { title: 'Versleuteld gekoppeld', desc: 'Koppel je Emma aan een externe dienst, dan wordt je sleutel versleuteld opgeslagen en nooit getoond.' },
    { title: 'Opgeslagen in de EU', desc: 'Je bedrijfsdata staat binnen de Europese Unie, op servers in Frankfurt. Eens per week maken we een extra back-up; die staat versleuteld bij GitHub in de Verenigde Staten. Onze website en e-mailverzending lopen via Amerikaanse dienstverleners onder Europese standaardcontractbepalingen. Meer daarover lees je in ons privacybeleid.' },
  ],
};

/* ── FAQ ── zes vragen verbatim uit de export, met één correctie:
   vraag 6 bevatte "servers in Amsterdam en Frankfurt", dezelfde onware
   claim die op prod is gecorrigeerd (commit b5295a0). Vervangen door de
   vastgestelde Frankfurt-tekst uit §3.5 (server- en SCC-zin verbatim uit
   security-kaart 3), gevolgd door de bestaande FAQ-staart. Zie rapport. */
export const FAQ = {
  eyebrow: 'Vragen',
  title: 'Goede vragen.',
  items: [
    { q: 'Moet ik mijn boekhoudsoftware vervangen?', a: 'Nee. EmmaBoekt is een schil rond je bestaande boekhoudpakket. De koppeling werkt met e-Boekhouden.nl, Moneybird en Exact Online. SnelStart volgt later, zonder datum. Het onderliggende pakket blijft de bron van waarheid. Stop je met Emma? Dan staat je volledige administratie gewoon in je eigen pakket.' },
    { q: 'Kan ik met een module beginnen en later uitbreiden?', a: `Ja. Elke module is zelfstandig levensvatbaar. Begin met EmmaBoekt voor €${MODULE_PRICE.boekt} per maand. Voeg er later andere modules aan toe.` },
    { q: 'Wat als ik stop met Emma?', a: 'Je verliest geen data. Alles wat je via Emma doet, landt ook in je onderliggende pakket. Emma is een schil, geen kooi. Je data blijft van jou.' },
    { q: 'Wat kost Emma?', a: `${modulePrijzenZin()}, exclusief btw. Een branchepakket met alle zes modules kost €${BRANCHEPAKKET_PRIJS} per maand. Je begint met 14 dagen gratis en je kunt maandelijks opzeggen.` },
    { q: 'Welke modules kan ik nu gebruiken?', a: `Zes. EmmaBoekt voor je boekhouding, EmmaWaakt voor je cijfers, EmmaZiet voor je markt, EmmaVindt voor personeel werven, EmmaCoacht voor gesprekken met je team en EmmaLoont voor contracten, verlof en je cao. ${modulePrijzenZin()}. Je begint met 14 dagen gratis en betaalt pas vanaf dag 15. EmmaSchrijft en EmmaPromoot zijn in ontwikkeling. Op elke modulepagina zie je waar een module staat.` },
    { q: 'Kan ik Emma gewoon een vraag stellen over mijn cijfers?', a: 'Ja. In EmmaStudio zit Vraag Emma: je typt een vraag over je eigen administratie, bijvoorbeeld wie er nog niet heeft betaald, en het antwoord komt uit je eigen gegevens. Emma zegt er altijd bij waarop het antwoord is gebaseerd en linkt naar het scherm waar je het zelf kunt nakijken.' },
    { q: 'Wat gebeurt er na die 14 dagen?', a: 'Bij het starten vul je je betaalgegevens in, met automatische incasso of een kaart. De eerste 14 dagen wordt er niets afgeschreven. Zeg je voor dag 15 op, dan betaal je niets. Opzeggen doe je zelf in EmmaStudio, onder Abonnement. Zeg je niet op, dan loopt je abonnement door en betaal je vanaf dag 15 per maand.' },
    { q: 'Hoe zit het met privacy en beveiliging?', a: 'Je bedrijfsdata staat binnen de Europese Unie, op servers in Frankfurt. Eens per week maken we een extra back-up; die staat versleuteld bij GitHub in de Verenigde Staten. Onze website en e-mailverzending lopen via Amerikaanse dienstverleners onder Europese standaardcontractbepalingen. Je gegevens worden alleen verwerkt om Emma te laten werken. Je bedrijfsgegevens, zoals je boekhouding en loon, worden nooit verkocht of gedeeld. De website meet bezoek met je toestemming via de cookiemelding. De koppeling met je boekhouding is versleuteld en voldoet aan de AVG.' },
  ],
};

/* ── KENNISBANK-PREVIEW ── (was "Blog" in de export). De zes verzonnen
   BLOG_POSTS vervallen; de sectie toont de drie echte artikelen uit
   articles.ts en linkt naar /kennisbank (§5.4). Kop hier, kaarten uit data. */
export const KB_PREVIEW = {
  eyebrow: 'Kennisbank',
  title: 'Inzichten voor ondernemers',
  link: 'Naar de kennisbank',
};

/* ── STICKY CTA ── weggehaald.
   De zwevende balk "Klaar om Emma te ontmoeten?" bestaat niet meer; er staat
   nog maar één zwevend element op de site en dat is de chatknop. De reden
   staat bij het lege blok in HomePage.tsx. Aanmelden staat nog steeds in de
   hero, de nav, het mobiele menu en de footer. */
