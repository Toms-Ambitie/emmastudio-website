/* ── DE INHOUD ONDER DE REKENHULP (ronde CALC3-D) ───────────────────────────
   Per pagina de koppen, de alinea's en de vragen. De pagina en de JSON-LD
   (FAQPage) lezen allebei deze lijsten, zodat ze nooit uit elkaar lopen.

   ELKE ZIN IS NAGEKEKEN tegen de rekenhulp (proforma-openbaar in de app-repo),
   de rekenkern (packages/loonheffing) en de privacyverklaring; de tabel staat in
   .rCALC3-verslag.md, blok CALC3-D. Getallen komen uit calculatorVoorbeelden.ts. */
import { MODULE_PRICE } from './modules';
import { JAAR, OPSLAG_PROCENT, PREMIES, VOORBEELD_WERKGEVER, euro, procent } from './calculatorVoorbeelden';

export type Vraag = { q: string; a: string };

const vast = VOORBEELD_WERKGEVER.vast;
/** De prijs van EmmaLoont, uit MODULE_PRICE. */
const EMMALOONT_PRIJS = MODULE_PRICE.loont;

export const WERKNEMER = {
  watIs: {
    kop: 'Wat is een proforma loonstrook?',
    tekst:
      'Een proforma loonstrook, of pro forma loonstrook, is een voorbeeldberekening van je loon. Je ziet wat er van je bruto salaris af gaat en wat je netto ongeveer overhoudt. Handig bij een sollicitatie, als je meer of minder uren gaat werken, of om je eigen loonstrook beter te begrijpen. Het is geen officiële loonstrook: die krijg je van je werkgever.',
  },
  vragen: [
    { q: 'Is een proforma loonstrook een officiële loonstrook?', a: 'Nee. Het is een voorbeeldberekening. Je officiële loonstrook krijg je van je werkgever.' },
    { q: 'Kan ik hem gebruiken voor een hypotheek of een huurwoning?', a: 'Nee. Het is geen bewijs van inkomen, en dat staat ook op de pdf. Een geldverstrekker of verhuurder vraagt om je echte loonstroken of een werkgeversverklaring.' },
    { q: 'Waarom staat er op mijn echte loonstrook een ander bedrag?', a: 'Je werkgever kan met andere gegevens rekenen, zoals een eigen pensioenregeling, een toeslag, een auto van de zaak of een bijzondere beloning. Ook telt bij de loonheffing mee of je de loonheffingskorting laat toepassen.' },
    { q: 'Kan ik uitrekenen welk bruto salaris bij een netto bedrag hoort?', a: 'Ja. Kies bij het salaris Netto en vul in wat je wilt overhouden. De rekenhulp zoekt het bruto salaris waarbij je precies dat netto overhoudt. Rekent je cao met een uurloon, dan lukt dat niet altijd op de cent; dan zie je hoeveel het scheelt. Onder het cao-loon of het minimumloon kan het bruto niet, en dan zegt de rekenhulp dat.' },
    { q: 'Wat is loonheffingskorting?', a: 'Een korting op de belasting die je werkgever inhoudt. Heb je meer dan een baan of uitkering, dan laat je hem meestal maar bij een ervan toepassen.' },
    { q: 'Zit mijn vakantiegeld in het netto bedrag?', a: 'Nee. Vakantiegeld bouw je apart op. Je ziet onder de uitkomst hoeveel dat per maand is. Over de uitbetaling gaat nog belasting af.' },
    { q: 'Wat betekent Voorlopig?', a: `Van een deel van de cijfers voor ${JAAR} is de nieuwe versie nog niet bekend, bijvoorbeeld een loontabel of een pensioenpremie. Dan rekenen we met het laatst bekende cijfer en zeggen we welk.` },
    { q: 'Bewaren jullie wat ik invul?', a: 'Nee. Alleen je e-mailadres, als je vraagt om de berekening te mailen. Dat verwijderen we binnen 30 dagen, tenzij je als werkgever kiest voor af en toe een mail van ons.' },
  ] as Vraag[],
  band: {
    kop: 'Heb je zelf een team?',
    tekst: 'Reken uit wat een medewerker je kost, en geef je medewerker meteen een proforma loonstrook.',
    knop: { label: 'Bereken je werkgeverslasten', href: '/werkgeverslasten-berekenen' },
    link: { label: 'Bekijk EmmaLoont', href: '/modules/loont' },
  },
};

export const WERKGEVER = {
  kosten: {
    kop: `Wat kost een medewerker in ${JAAR}?`,
    tekst: `Bij ${euro(vast.brutoloon, false)} bruto per maand kost een medewerker je in ${JAAR} ongeveer ${euro(Math.round(vast.perMaand), false)} per maand: ruim ${OPSLAG_PROCENT} procent meer dan het brutoloon. Dat is met een vast contract, als kleine werkgever en met 8 procent vakantiegeld. Pensioen, cao-fondsen en de premie Werkhervattingskas komen daar nog bij; die verschillen per cao en per bedrijf.`,
  },
  premies: { kop: `Werkgeverspremies ${JAAR}` },
  nietErin: {
    kop: 'Wat zit er niet in?',
    tekst:
      'Kosten die niets met de loonadministratie te maken hebben, tellen we niet mee: een verzuimverzekering, opleiding, werkkleding, een werkplek, en vervanging als iemand ziek is. Reken dus op meer dan het bedrag hierboven.',
  },
  vragen: [
    { q: 'Hoeveel procent komt er boven op het brutoloon?', a: `Bij ${euro(vast.brutoloon, false)} bruto per maand is het ruim ${OPSLAG_PROCENT} procent: ongeveer ${euro(Math.round(vast.perMaand), false)} per maand in ${JAAR}. Dat is met een vast contract, als kleine werkgever en met 8 procent vakantiegeld. Pensioen, cao-fondsen en de premie Werkhervattingskas komen daar nog bij.` },
    { q: 'Waarom is een tijdelijk contract duurder?', a: `Voor een tijdelijk contract of oproepkracht geldt de hoge WW-premie. In ${JAAR} is dat ${procent(PREMIES.awfHoog).replace('%', ' procent')}, tegen ${procent(PREMIES.awfLaag).replace('%', ' procent')} bij een vast contract dat op papier staat. Voor een bbl-leerling en voor een jongere onder 21 die hooguit 52 uur per maand werkt, geldt ook bij een tijdelijk contract de lage premie; die uitzonderingen rekent de rekenhulp niet mee.` },
    { q: 'Wat is de premie Werkhervattingskas?', a: 'Een werkgeverspremie voor de kosten van werknemers die ziek of arbeidsongeschikt zijn. Het percentage verschilt per sector en per bedrijf. Volgt de sector uit je cao, dan vult de rekenhulp hem in, met de regel uit de wet erbij; je kunt hem wijzigen. Past je cao bij meer sectoren, of reken je zonder cao, dan kies je zelf en zie je wat de keuze scheelt. Heb je de beschikking van de Belastingdienst, vul dan je eigen percentage in.' },
    { q: 'Welk bruto loon hoort bij het netto dat mijn medewerker wil?', a: 'Kies bij het salaris Netto en vul het netto in. De rekenhulp zoekt het brutoloon waarbij je medewerker precies dat netto overhoudt, en laat de loonkosten daarbij zien. Rekent de cao met een uurloon, dan lukt dat niet altijd op de cent; dan zie je hoeveel het scheelt.' },
    { q: 'Wat kost een gewerkt uur?', a: 'Onder de loonkosten staat een schatting: de loonkosten van een jaar gedeeld door de uren die je medewerker echt werkt, dus zonder vakantie, de vrije uren uit de cao en de feestdagen op werkdagen. Ziekte en scholing zitten er niet in. Daarom heet het een schatting.' },
    { q: 'Moet ik vakantiegeld opzij zetten?', a: 'Dat is verstandig. Je bouwt per maand een bedrag op dat je meestal in mei of juni uitbetaalt. Daarom tellen we het mee in de loonkosten.' },
    { q: 'Kan ik deze berekening aan mijn medewerker geven?', a: 'Ja. Je krijgt twee pdf\'s: de loonkosten voor jou, en een proforma loonstrook met wat je medewerker netto overhoudt. Daarop staan je premies en lasten niet.' },
    { q: 'Is dit een loonadministratie?', a: 'Nee. Het is een indicatie. De loonstroken en de loonaangifte maakt je boekhouder of salarisverwerker.' },
  ] as Vraag[],
  band: {
    kop: 'Van berekening naar contract',
    tekst: `In EmmaLoont reken je het loon door voordat iemand begint, bewaar je de berekening en leg je het contract vast, met je cao ernaast als die is ingelezen.${EMMALOONT_PRIJS != null ? ` ${euro(EMMALOONT_PRIJS, false)} per maand, exclusief btw.` : ''}`,
    klein: 'Je vult je betaalgegevens meteen in. Er wordt pas op dag 15 iets afgeschreven.',
    link: { label: 'Bekijk EmmaLoont', href: '/modules/loont' },
  },
};
