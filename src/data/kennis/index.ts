import { MODULES, MODULE_ORDER, MODULE_STATUS, MODULE_PRICE, LAUNCHED, APP_URL, SIGNUP_URL } from '@/data/modules';
import { PACKAGES, packageListPrice, packageSaving, formatPrice } from '@/data/packages';
import { FAQ, SECURITY } from '@/data/home';
import { ARTICLES, gepubliceerd } from '@/data/articles';
import { BEDRIJF } from '@/data/bedrijf';
import { MODULE_VERGELIJK, PEILDATUM } from '@/data/vergelijk';
import { MAANDEN_PRAKTIJK } from '@/data/proof';
import { GEDRAG } from './gedrag';
import { SUPPORT } from './support';

/* ── KENNISBASIS ────────────────────────────────────────────────────────────
   Alles wat de chatbot mag weten, als één stuk tekst.

   HET ONTWERPPRINCIPE: afleiden, niet overtypen. Elke modulenaam, prijs,
   status, functie en FAQ hieronder komt uit dezelfde bestanden die de
   modulepagina's renderen. Werk ik volgende week een modulepagina bij, dan
   weet de chatbot het meteen -- er is geen tweede plek die kan verouderen.
   Dat was deze hele week het terugkerende probleem: documenten die iets
   beweerden wat de code niet deed.

   Met de hand geschreven is alleen wat NERGENS anders staat: het gedrag
   (gedrag.ts) en de support-antwoorden over de randen van het product
   (support.ts).

   WAT ER BEWUST NIET IN ZIT. De interne documenten in de app-repo
   (FUNCTIES.md, MODULE-ATLAS-v6.md) bevatten regels als "Gebruik op prod is
   nog minimaal: 2 tenants". Waar zou de chatbot dat gebruiken? Bij de vraag
   "hoeveel klanten hebben jullie?" -- en dan antwoordt hij eerlijk: twee. Op
   je eigen verkooppagina. Daarom wordt hier niets geïmporteerd uit die
   documenten; wat eruit moest, staat overgeschreven in support.ts.

   VOLGORDE IS NIET WILLEKEURIG. Prompt caching werkt op een prefix-match:
   verandert er één byte, dan vervalt de cache voor alles daarna. Daarom
   staat het stabielste bovenaan (gedrag) en het meest veranderlijke onderaan
   (kennisbank-artikelen). */

/** Verwijdert HTML uit databronnen die het toevallig bevatten (zachte
 *  afbreekstreepjes, vignet-markup). De chatbot leest platte tekst. */
function plat(s: string): string {
  return s.replace(/<[^>]*>/g, '').replace(/­/g, '').trim();
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Modules: naam, prijs, status, wat het doet, functies en de eigen FAQ. */
function modulesBlok(): string {
  const regels: string[] = ['# De modules', ''];

  const live = MODULE_ORDER.filter(id => MODULE_STATUS[id].live);
  const komt = MODULE_ORDER.filter(id => !MODULE_STATUS[id].live);

  regels.push(
    `Er zijn acht modules. ${live.length} zijn nu te gebruiken: ` +
    `${live.map(id => `Emma${cap(id)}`).join(', ')}. ` +
    `${komt.length} bestaan nog niet: ${komt.map(id => `Emma${cap(id)}`).join(', ')}. ` +
    `Die kun je niet afnemen en er is geen datum voor.`,
    '',
    'Het hoofdproduct is een branchepakket met alle zes modules (zie Pakketten). Je kunt',
    'de modules ook los afnemen, als instap: je betaalt dan alleen voor wat je aanzet.',
    'Elke module begint met 14 dagen gratis.',
    '',
  );

  for (const id of MODULE_ORDER) {
    const m = MODULES[id];
    if (!m) continue;
    const st = MODULE_STATUS[id];

    regels.push(`## Emma${m.name} (€${m.price} per maand, exclusief btw)`);
    regels.push(`Pagina: /modules/${id}`);
    regels.push(st.live ? 'Status: nu te gebruiken.' : `Status: ${st.when}. Bestaat nog niet, niet af te nemen, geen datum.`);
    regels.push('');
    regels.push(plat(m.head));
    regels.push(plat(m.intro));
    regels.push('');

    if (st.live && m.does.feats.length) {
      regels.push('Wat het doet:');
      for (const f of m.does.feats) {
        regels.push(`- **${f.tag}**: ${plat(f.p)}`);
        for (const punt of f.list) regels.push(`  - ${plat(punt)}`);
      }
      regels.push('');
    }

    if (m.roadmap?.items.length) {
      regels.push(`Nog niet gebouwd, staat wel op de planning (${plat(m.roadmap.title)}):`);
      for (const punt of m.roadmap.items) regels.push(`- ${plat(punt)}`);
      regels.push('');
    }

    if (m.faq.length) {
      regels.push('Vragen over deze module:');
      for (const f of m.faq) regels.push(`- **${plat(f.q)}** ${plat(f.a)}`);
      regels.push('');
    }
  }

  return regels.join('\n');
}

/** Pakketten. De à-la-cartesom en het verschil worden berekend, niet vastgelegd,
 *  zodat ze niet uit elkaar kunnen lopen met MODULE_PRICE. */
function pakkettenBlok(): string {
  // Koopbaarheid wordt gelezen, niet opgeschreven: het veld volgt
  // plans.purchasable op prod (zie packages.ts) en hier telt de code zelf
  // welke pakketten te koop zijn. Er stond eerder "geen enkel pakket is te
  // koop" als vaste zin, en die veroudert stil.
  const teKoop = PACKAGES.filter(p => p.purchasable);

  const regels: string[] = [
    '# Pakketten',
    '',
    teKoop.length === 0
      ? `Er zijn ${PACKAGES.length} pakketten. Geen enkel pakket is op dit moment te koop; wie nu wil beginnen, neemt de modules los.`
      : `Er zijn ${PACKAGES.length} pakketten. Vandaag te koop: ${teKoop.map(p => p.name).join(', ')}. ` +
        'De andere pakketten zijn er nog niet; noem die nooit als iets dat iemand vandaag kan kopen. ' +
        'De modules zijn daarnaast altijd los af te nemen.',
    '',
  ];

  for (const p of PACKAGES) {
    const som = packageListPrice(p.modules);
    const scheelt = packageSaving(p);
    const modules = `Bevat ${p.modules.length} modules: ${p.modules.map(id => `Emma${cap(id)}`).join(', ')}.`;
    // Emma Compleet heeft nog geen prijs. Nooit een bedrag verzinnen of afleiden:
    // wat er niet is, moet ze ook niet noemen.
    regels.push(
      p.price === null
        ? `- **${p.name}**: nog geen prijs bekend (${p.status.toLowerCase()}). ${p.desc} ${modules} ` +
          `Los kosten die modules €${som} per maand.`
        : `- **${p.name}**: €${formatPrice(p.price)} per maand (${p.purchasable ? 'nu te koop, 14 dagen gratis proberen' : p.status.toLowerCase()}). ${p.desc} ${modules} ` +
          `Los kosten die modules samen €${som} per maand; het pakket scheelt €${scheelt}.`,
    );
  }

  regels.push('');
  return regels.join('\n');
}

function prijsBlok(): string {
  return [
    '# Prijzen',
    '',
    ...[...new Set(MODULE_ORDER.filter(id => MODULE_STATUS[id].live).map(id => MODULE_PRICE[id]))]
      .sort((a, b) => a - b)
      .map(prijs => `- €${prijs} per maand: ${MODULE_ORDER.filter(id => MODULE_STATUS[id].live && MODULE_PRICE[id] === prijs).map(id => `Emma${cap(id)}`).join(', ')}.`),
    'Een branchepakket met alle zes modules is altijd goedkoper dan vijf of zes modules',
    'los. Bij vier modules hangt het af van welke; zeg dus nooit dat het pakket vanaf',
    'vier modules goedkoper is. Noem geen kortingspercentage en geen doorgestreepte prijs.',
    'Prijzen gelden per onderneming, ongeacht het aantal gebruikers.',
    'Alle prijzen zijn exclusief btw.',
    'Alle acht modules los zouden €' + MODULE_ORDER.reduce((t, id) => t + (MODULE_PRICE[id] ?? 0), 0) + ' per maand zijn.',
    '',
    '- 14 dagen gratis proberen.',
    '- Maandelijks opzegbaar.',
    '- Betalen gaat per maand.',
    '- Bij het starten vul je je betaalgegevens in, met automatische incasso of',
    '  een kaart. De eerste 14 dagen wordt er niets afgeschreven. Wie voor dag 15',
    '  opzegt, betaalt niets; wie niet opzegt, betaalt vanaf dag 15 per maand.',
    '',
    /* PRICE_COMPARISON.foot hoort hier bewust NIET bij. Die voetnoot ("gebaseerd
       op marktprijzen 2026") gaat over de vergelijkingstabel met losse apps en
       bureaus, niet over Emma's eigen prijzen, hier zou hij lezen alsof Emma zijn
       tarief op een marktonderzoek is gebaseerd. Bovendien schrijft die
       voetnoot bedragen anders dan de rest, en dat zou de chatbot overnemen. */
  ].join('\n');
}

function bedrijfBlok(): string {
  return [
    '# Het bedrijf',
    '',
    `EmmaStudio wordt aangeboden door ${BEDRIJF.naam}, gevestigd in ${BEDRIJF.plaats}. Dat is de partij waarmee je het abonnement afsluit en de naam op je factuur.`,
    'Het volledige adres staat op /contact. Noem het niet zelf: verwijs naar die pagina.',
    `KvK ${BEDRIJF.kvk}, btw-identificatienummer ${BEDRIJF.btw}. E-mail: ${BEDRIJF.email}.`,
    '',
    `Emma begon bij kapsalon Blondes Incognito in Heeten, waar de bedrijfslogica`,
    `inmiddels ${MAANDEN_PRAKTIJK} maanden dagelijks draait. Daarop is het platform gebouwd.`,
    '',
    'Let op: op een factuur en op een bankafschrift verschijnt "Toms Ambitie",',
    'niet "Emma". Dat is dezelfde onderneming.',
    '',
    'Nuttige pagina\'s: /over, /contact, /veiligheid, /privacy,',
    '/algemene-voorwaarden, /cookiebeleid, /verwerkersovereenkomst.',
    '',
  ].join('\n');
}

function veiligheidBlok(): string {
  const regels = ['# Veiligheid en privacy', '', plat(SECURITY.intro), ''];
  for (const c of SECURITY.cards) regels.push(`- **${plat(c.title)}**: ${plat(c.desc)}`);
  regels.push(
    '',
    'Aanvullend, uit de privacyverklaring en de verwerkersovereenkomst:',
    '- Bedrijfsdata staat op servers binnen de EU (Frankfurt), bij Supabase.',
    '- Betalingen lopen via Stripe, e-mail via Resend, hosting via Vercel.',
    '- Bonnen, facturen en financiële overzichten worden uitgelezen door',
    '  Anthropic en Google, onder voorwaarden die training op klantdata uitsluiten.',
    '- De verwerkersovereenkomst staat online op /verwerkersovereenkomst en geldt',
    '  automatisch; klanten hoeven er niet om te vragen en niets te tekenen.',
    '- Bij een datalek meldt Toms Ambitie dat binnen 24 uur bij de klant.',
    '- Gegevens zijn te exporteren; stopt een klant, dan blijft de administratie',
    '  in zijn eigen boekhoudpakket staan.',
    '',
  );
  return regels.join('\n');
}

function platformFaqBlok(): string {
  const regels = ['# Algemene vragen over Emma', ''];
  for (const f of FAQ.items) regels.push(`- **${plat(f.q)}** ${plat(f.a)}`);
  regels.push('');
  return regels.join('\n');
}

/** Concurrentie per module, uit dezelfde bron als /vergelijk. Zonder dit blok
 *  verzint het model concurrentprijzen zodra iemand ernaar vraagt, en dat is
 *  erger dan er niets over kunnen zeggen. */
function vergelijkBlok(): string {
  const regels = [
    '# Vergelijking met alternatieven',
    '',
    `Op /vergelijk staat per module waar Emma mee concurreert. Prijzen van andere`,
    `aanbieders zijn openbare prijsinformatie, gepeild in ${PEILDATUM}, exclusief`,
    'btw. Noem je zo\'n prijs, zeg er dan altijd bij dat het een peiling uit die',
    'maand is en dat de actuele prijs bij de aanbieder zelf staat. Noem nooit een',
    'concurrentprijs die hieronder niet staat.',
    '',
    'Belangrijk bij EmmaBoekt: e-Boekhouden.nl, Moneybird en SnelStart zijn geen',
    'concurrenten maar boekhoudmotoren waar Emma bovenop werkt. Vandaag werkt de',
    'koppeling met e-Boekhouden.nl en Moneybird. Werkt iemand met SnelStart, dan',
    'kan hij zijn e-mail achterlaten en hoort hij het als we het ondersteunen. Beloof',
    'geen datum en noem Exact Online nooit als koppeling.',
    '',
  ];
  for (const [id, v] of Object.entries(MODULE_VERGELIJK)) {
    if (!MODULE_STATUS[id]?.live) continue;
    regels.push(`## Emma${cap(id)}: ${v.kop}`);
    regels.push(plat(v.emma));
    regels.push('Alternatieven en hun prijs:');
    for (const a of v.ankers) {
      regels.push(`- ${a.naam}: ${a.prijs}${a.toelichting ? ` (${a.toelichting})` : ''}`);
    }
    regels.push(`Wat veel ondernemers nu doen: ${plat(v.statusQuo)}`);
    regels.push(plat(v.grens));
    regels.push('');
  }
  return regels.join('\n');
}

function kennisbankBlok(): string {
  const regels = [
    '# Artikelen in de kennisbank',
    '',
    'Op /kennisbank staan deze artikelen. Verwijs ernaar als iemand meer diepgang wil.',
    '',
  ];
  // Alleen gepubliceerde artikelen: een gepland artikel staat al in de code
  // maar bestaat voor de bezoeker (en dus voor de chatbot) nog niet.
  for (const a of gepubliceerd(ARTICLES)) {
    regels.push(`- **${plat(a.title)}** (/kennisbank/${a.slug}): ${plat(a.dek)}`);
  }
  regels.push('');
  return regels.join('\n');
}

function beginnenBlok(): string {
  return [
    '# Beginnen',
    '',
    LAUNCHED
      ? `Aanmelden kan via ${SIGNUP_URL}. Je kiest je modules, probeert ze 14 dagen ` +
        'gratis. Betaalgegevens vul je meteen in, maar er wordt pas op dag 15 iets afgeschreven.'
      : 'De aanmelding staat nog niet open. Bezoekers kunnen hun e-mailadres ' +
        'achterlaten via het wachtlijstformulier op de homepage.',
    `Inloggen doen bestaande klanten op ${APP_URL}.`,
    '',
    'Voor EmmaBoekt is een account bij e-Boekhouden.nl of Moneybird nodig; die koppel je',
    'eenmalig. De andere modules werken zonder boekhoudkoppeling.',
    '',
  ].join('\n');
}

/* ── ZELFCONTROLE ───────────────────────────────────────────────────────────
   De waarde van dit bestand zit in wat er NIET in staat. Dat mag niet afhangen
   van wie er toevallig meeleest. Deze controle draait bij elke build; faalt
   hij, dan faalt de build. Luid falen is hier goedkoper dan stil publiceren.

   Voeg een regel toe zodra je een nieuwe bron aansluit. */
const MAG_NIET: { naam: string; patroon: RegExp }[] = [
  { naam: 'aantal tenants op productie', patroon: /\b\d+ tenants\b|twee tenants|gebruik (op prod )?is nog minimaal/i },
  { naam: 'HTML uit een databron', patroon: /<[a-zA-Z/][^>]*>/ },
  { naam: 'interne bestandspaden', patroon: /src\/data|supabase\/functions|edge function/i },
  { naam: 'inloggegevens', patroon: /wachtwoord|password|api[_-]?key|service[_ ]role/i },
  { naam: 'btw-aangifte als belofte', patroon: /bereidt (je |de )?btw-aangifte voor(?! niet)/i },
  { naam: 'digitaal ondertekenen als functie', patroon: /(kun je|kan je|laat) contracten digitaal (laten )?(onder)?tekenen(?!\.? Nog niet)/i },
  /* Gedachtestreepjes. Huisstijlregel, en een die ik zelf al eens heb
     overtreden: ik schoonde mijn eigen tekst en vergat dat de kennisbasis uit
     twintig andere bestanden wordt samengesteld. Eén em-dash in een moduletekst
     of een FAQ-antwoord en de chatbot neemt het patroon over in elk antwoord.
     Vandaar hier en niet alleen in gedrag.ts. */
  { naam: 'een em-dash of en-dash', patroon: /[—–]/ },
  /* Prijzen van vóór 11-12-2026 (ronde PRIJS27). "49,50" staat hier bewust niet bij: dat is ook
     het minimum van Loket.nl in de concurrentenvergelijking, en dat is een echte peiling. */
  { naam: 'een vervallen prijs (vóór PRIJS27)', patroon: /€ ?9(?![\d,.])|41,40|10 ?% (goedkoper|korting)|vanaf vier modules|SnelStart volgt/i },
];

/** Dingen die er juist wél in moeten. Verdwijnt er een bron, dan valt dit op. */
const MOET_WEL = [
  'doorzetten_voorstellen',
  // Het pakkettenblok moet er zijn, in welke koopstand dan ook. Beide
  // varianten van de openingszin beginnen zo:
  `Er zijn ${PACKAGES.length} pakketten.`,
  'exclusief btw',
  'e-Boekhouden.nl',
  // De cao-dekking. Verdwijnt deze regel, dan gokt Emma weer over cao's, en
  // dat was precies de klacht: "ik kan niet zien of jouw cao erin zit."
  'volledig ingelezen en gecontroleerd',
];

function keurKennisbasis(tekst: string): void {
  const fouten: string[] = [];

  for (const { naam, patroon } of MAG_NIET) {
    /* Alle treffers tonen, niet alleen de eerste, en met de tekst eromheen.
       Een melding als `bevat een em-dash: "—"` is waardeloos: de kennisbasis
       wordt uit twintig bestanden samengesteld en je weet dan niet welk. Met
       de context ernaast zie je meteen om welke zin het gaat. */
    const alle = [...tekst.matchAll(new RegExp(patroon.source, patroon.flags + 'g'))];
    for (const m of alle.slice(0, 8)) {
      const i = m.index ?? 0;
      const context = tekst.slice(Math.max(0, i - 45), i + m[0].length + 45).replace(/\s+/g, ' ');
      fouten.push(`bevat ${naam}: "...${context}..."`);
    }
    if (alle.length > 8) fouten.push(`  (nog ${alle.length - 8} keer ${naam})`);
  }
  for (const zin of MOET_WEL) {
    if (!tekst.includes(zin)) fouten.push(`mist verplichte regel: "${zin}"`);
  }
  // Onder de cachedrempel van elk model is caching stil uit; boven de 200k
  // tokens past het niet meer comfortabel. Beide zijn hier ver weg, maar een
  // bron die per ongeluk een heel document meeneemt valt zo op.
  if (tekst.length < 5_000) fouten.push(`verdacht kort: ${tekst.length} tekens`);
  if (tekst.length > 400_000) fouten.push(`verdacht lang: ${tekst.length} tekens`);

  if (fouten.length) {
    throw new Error(
      'De kennisbasis van de chatbot is afgekeurd. Dit zou naar bezoekers gaan:\n' +
      fouten.map(f => `  - ${f}`).join('\n'),
    );
  }
}

/**
 * Bouwt de volledige kennisbasis als één string.
 *
 * Deterministisch: dezelfde invoer levert byte-voor-byte dezelfde uitvoer, wat
 * een voorwaarde is voor prompt caching. Geen datums, geen willekeur, geen
 * objectiteratie in ongedefinieerde volgorde, alles loopt via MODULE_ORDER en
 * de vaste arrays.
 *
 * Gooit als de zelfcontrole hierboven iets vindt.
 */
export function bouwKennisbasis(): string {
  const tekst = [
    GEDRAG,
    '',
    '---',
    '',
    '# Feiten over EmmaStudio',
    '',
    'Alles hieronder is de bron van waarheid. Staat het er niet, dan bestaat het niet.',
    '',
    bedrijfBlok(),
    prijsBlok(),
    modulesBlok(),
    pakkettenBlok(),
    beginnenBlok(),
    veiligheidBlok(),
    vergelijkBlok(),
    platformFaqBlok(),
    SUPPORT,
    '',
    kennisbankBlok(),
  ].join('\n');

  keurKennisbasis(tekst);
  return tekst;
}
