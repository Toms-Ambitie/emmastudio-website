import { MODULE_PRICE } from './modules';

/* ── VERGELIJKING PER MODULE ────────────────────────────────────────────────
   De inhoud van /vergelijk, en via de kennisbasis ook wat de chatbot over
   concurrenten mag zeggen. Eén bron, zodat site en chat nooit twee verhalen
   vertellen.

   HET KADER (met Tom vastgesteld, 10 augustus 2026): per module precies twee
   soorten concurrent. Het PRIJSANKER is het product waar we tegen afgezet
   willen worden; de STATUS QUO is wat de klant nu werkelijk doet, en van die
   tweede winnen we het vaakst. Niet vijf concurrenten per module: dat leest
   als een spreadsheet en verwatert de klap.

   Bij elke module hoort ook één eerlijke grens (btw-aangifte, loonstroken).
   Die is verplicht: vergelijkende reclame moet juist en actueel zijn
   (art. 6:194a BW), en een boekhouder die de tabel leest moet hem heel laten.

   PRIJZEN VAN ANDEREN: openbare prijsinformatie, op 12 december 2026 elk
   bedrag opnieuw op de bron zelf nagelezen (bron per regel hieronder en in
   docs/CONCURRENTIE-ANALYSE.md). Wat daar niet te vinden was, is weggehaald.
   Bronnen: SnelStart inZicht snelstart.nl/pakketten; Buddee
   buddee.nl/tarieven (gelezen 15 december 2026); werving en selectie youngcapital.nl/recruitment-guide/
   recruitment-kosten/kosten-werving-selectie; Semrush semrush.com/prices;
   Birdeye en Visionplanner tonen geen prijs (formulier of demo). Bewust afgerond en met "±" waar
   bronnen uiteenliepen. Verander een bedrag hier nooit zonder de peildatum
   bij te werken. e-Boekhouden.nl, Moneybird en SnelStart horen hier NIET als
   concurrent in: dat zijn motoren waar EmmaBoekt bovenop werkt. SnelStart is
   een boekhoudmotor; SnelStart inZicht is het duurste boekhoudpakket van
   SnelStart (€54 p/mnd, boekhouding met een inzicht-laag) en staat daarom wel
   als vergelijking bij EmmaWaakt. */

export const PEILDATUM = 'december 2026';

export const VERGELIJK_VOETNOOT =
  `Prijzen van andere aanbieders zijn openbare prijsinformatie, gepeild in ${PEILDATUM}, ` +
  'exclusief btw en waar nodig afgerond. Klopt er iets niet meer? Mail info@emmastudio.nl, dan passen we het aan.';

export type VergelijkAnker = {
  naam: string;
  prijs: string;
  toelichting?: string;
};

export type ModuleVergelijk = {
  /** De invalshoek boven het blok. */
  kop: string;
  /** Onze opstelling in één regel, inclusief prijs. */
  emma: string;
  /** Productankers: waar we tegen afgezet willen worden. Maximaal twee-drie. */
  ankers: VergelijkAnker[];
  /** Wat de klant nu werkelijk doet. */
  statusQuo: string;
  /** De verplichte eerlijke grens. */
  grens: string;
};

export const MODULE_VERGELIJK: Record<string, ModuleVergelijk> = {
  /* EmmaBoekt komt bovenop je boekhoudpakket. Exact Online, Twinfield, AFAS en
     de andere pakketten zijn de motor eronder, niet het alternatief (Tom,
     12-12-2026). De alternatieven zijn wat de ondernemer nu doet: zelf boeken in
     zijn eigen pakket, of de bonnen door de boekhouder laten inboeken.
     Bron voor het uurtarief: Qonto, "Kosten boekhouder zzp: wat betaal je in
     2026?", 18 juni 2026: "Uurtarief traditionele boekhouder: €50 – €125 per uur
     exclusief btw" en "Boekhouders rekenen per uur — ook voor het uitpluizen van
     rommelige bonnetjes". https://qonto.com/nl/blog/bedrijfsbeheer/boekhouding/kosten-boekhouder-zzp
     Een maandbedrag voor "alles bij de boekhouder" staat er niet meer: daar is
     geen openbare bron voor gevonden. */
  boekt: {
    kop: 'Je eigen pakket, zonder het uitzoekwerk',
    emma:
      `Jouw boekhoudpakket als motor plus EmmaBoekt à €${MODULE_PRICE.boekt} per maand. ` +
      'Vandaag werkt EmmaBoekt met e-Boekhouden.nl en Moneybird; SnelStart en Exact Online volgen later, zonder datum.',
    ankers: [
      { naam: 'Zelf boeken in je eigen pakket', prijs: 'geen extra kosten', toelichting: 'wel je eigen tijd: inloggen, de juiste rekening kiezen en elke boeking zelf afmaken' },
      { naam: 'Je bonnen laten inboeken door je boekhouder', prijs: '€50 tot €125 per uur', toelichting: 'uurtarief van een boekhouder, excl. btw (Qonto, juni 2026)' },
    ],
    statusQuo:
      'Alles bij de boekhouder laten: die rekent per uur, ook voor het uitzoeken van losse bonnen, en je wacht op je cijfers in plaats van dat je ze ziet. ' +
      'Met Emma houd je je boekhouder voor het jaarwerk en doe je het dagelijkse werk zelf, in minuten.',
    grens:
      'Eerlijk: de btw-aangifte dien je in via je boekhoudpakket of je boekhouder, niet via Emma.',
  },
  waakt: {
    kop: 'Elke week weten hoe je ervoor staat',
    emma: `EmmaWaakt à €${MODULE_PRICE.waakt} per maand: doelen, prognoses, kostensignalen en een advies op je eigen cijfers, op het ritme dat jij instelt. Elk advies gaat eerst langs een automatische controle; wat die niet goedkeurt, krijg je niet te zien.`,
    ankers: [
      { naam: 'SnelStart inZicht', prijs: '€54 p/mnd', toelichting: 'boekhouding met inzicht-laag' },
      { naam: 'Visionplanner', prijs: 'prijs op aanvraag', toelichting: 'rapportagetool, meestal via je accountant' },
    ],
    statusQuo:
      'Een spreadsheet op zondagavond, of de accountant die één keer per kwartaal belt als het al gebeurd is. ' +
      'Tussentijdse cijfers via je kantoor betaal je apart.',
    grens:
      'Eerlijk: Waakt is dag-tot-dag zicht, geen jaarrekening. Dat blijft werk voor je boekhouder.',
  },
  /* EmmaLoont werkt sinds 15 december 2026 (besluit Tom) naast de
     salarisadministratie en vervangt die niet. Salarispakketten en loonbureaus
     zijn dus geen concurrent meer; wat de ondernemer anders koopt is een
     HR-app, en wat hij nu doet is het zelf bijhouden.
     Bron: buddee.nl/tarieven, gelezen 15 december 2026: "HRM Essentials €4,50
     per medewerker/maand, minimaal 5 medewerkers", met verlofadministratie,
     verzuimregistratie, document- en contractbeheer (uit Basics) en
     declaraties. De pagina zegt niet of het bedrag met of zonder btw is. */
  loont: {
    kop: 'Je personeel op orde, naast je salarisadministratie',
    emma: `EmmaLoont à €${MODULE_PRICE.loont} per maand, vast, voor werkgever en werknemer: contracten die jullie in EmmaStudio ondertekenen, verlof, verzuim en declaraties, met je cao ernaast. Je medewerkers hebben een eigen inlog.`,
    ankers: [
      { naam: 'Zelf bijhouden in mappen, Excel en appjes', prijs: 'geen extra kosten', toelichting: 'wel je eigen tijd: contracten zoeken, verlof tellen en de cao erbij pakken' },
      { naam: 'Buddee HRM Essentials', prijs: '€4,50 per medewerker p/mnd', toelichting: 'HR-app met verlof, verzuim en declaraties, minimaal 5 medewerkers; de tarievenpagina zegt niet of dat met btw is' },
    ],
    statusQuo:
      'Het contract in een map, het verlof in een schriftje en de ziekmelding in een appje. ' +
      'Het werkt, tot iemand vraagt hoeveel dagen er nog staan of wat er ook alweer was afgesproken.',
    grens:
      'Eerlijk: EmmaLoont vervangt je salarisadministratie niet. De loonstroken en de loonaangifte ' +
      'bij de Belastingdienst blijven bij je boekhouder of salarisverwerker.',
  },
  vindt: {
    kop: 'Personeel vinden zonder bureaufee',
    emma:
      `EmmaVindt à €${MODULE_PRICE.vindt} per maand: kandidaten in jouw radius uit openbare bronnen zoals het KvK-register, ` +
      'op één bord van nieuw tot match, met het eerste bericht via WhatsApp of e-mail.',
    ankers: [
      { naam: 'Werving- en selectiebureau', prijs: '20 tot 35% van het brutojaarloon', toelichting: 'per aanname, al gauw duizenden euro\'s (YoungCapital)' },
    ],
    statusQuo:
      'Een vacature plaatsen en hopen dat de juiste persoon toevallig zoekt. ' +
      'Voor de fee van één bureau-aanname draait EmmaVindt tientallen jaren.',
    grens:
      'Eerlijk: Vindt levert namen om zelf te benaderen. Het is geen vacaturebank en voert het gesprek niet voor je. ' +
      'En klanten of leads zoeken zit er niet in; Vindt doet alleen personeel.',
  },
  ziet: {
    kop: 'Weten wat er om je heen gebeurt, zonder groot-bedrijf-budget',
    emma: `EmmaZiet à €${MODULE_PRICE.ziet} per maand: concurrenten in je buurt, hun prijzen naast de jouwe, reviews-sentiment en een melding als er iemand bijkomt.`,
    ankers: [
      { naam: 'Birdeye', prijs: 'prijs op aanvraag', toelichting: 'reputatiebeheer, gericht op grote ketens' },
      { naam: 'Semrush', prijs: 'vanaf $139 p/mnd', toelichting: 'online marketing intelligence' },
    ],
    statusQuo:
      'Niet weten. Zelf rondbellen, tabbladen bijhouden, of een eenmalige concurrentiescan die meteen begint te verouderen.',
    grens:
      'Eerlijk: die grote tools doen ook SEO en advertenties, en dat doet Ziet niet. ' +
      'En de prijsvergelijking per dienst werkt alleen waar concurrenten hun prijzen online zetten; doen ze dat niet, dan zegt het scherm dat eerlijk. ' +
      'Ziet doet wat een lokale ondernemer echt wil weten: wie er om je heen zit, wat ze vragen en wat hun klanten vinden.',
  },
};
