import { MODULE_PRICE } from './modules';
import { JAAR } from './calculatorVoorbeelden';

/* ── CALCULATOR: BELOVEN WE "MET JE EIGEN CAO"? ─────────────────────────────
   Eén schakelaar voor de titels en teksten van /proforma-loonstrook en
   /werkgeverslasten-berekenen (ronde CALC-P, 19 december 2026, opdracht van
   de marketing manager met akkoord van Tom).

   WAAROM UIT. Een cao staat op de lijst van de calculator als
   `calculator_cao.zichtbaar` in de app-databank aan staat. Is een cijfer voor
   dat jaar nog niet gepubliceerd, dan rekent de calculator met het laatst
   bekende en staat er Voorlopig bij, met onderdeel en bron (ronde CALC2). Zolang er geen cao op
   staat, belooft geen titel, h1, metatitel, metabeschrijving, Open Graph of
   inleiding dat je met je eigen cao kunt rekenen. Onder de cao-keuze staat dan
   CAO_VOLGEN.

   WIE ZET HEM AAN, EN WANNEER. De marketing manager, zodra de eerste
   focus-cao (Kappers, Horeca of Technisch installatiebedrijf) zichtbaar is op
   www.emmastudio.nl. Dat is deze ene regel op `true`; dan gelden weer de
   oorspronkelijke titels "… met je eigen cao" en de oude hulptekst onder de
   cao-keuze. Niets anders hoeft mee. */

/** Aan: de titels en teksten beloven "met je eigen cao". Nu uit: alleen Geen cao staat op de lijst. */
export const EIGEN_CAO_IN_TITEL: boolean = false;

/** De vaste zin onder de cao-keuze zolang de schakelaar uit staat. */
export const CAO_VOLGEN = "Cao's volgen. Tot die tijd reken je hier zonder cao.";

/** De hulptekst onder de cao-keuze zodra de schakelaar aan staat. */
export const CAO_NIET_ERBIJ = 'Staat je cao er niet bij? Dan rekent de calculator er nog niet mee. Kies dan Geen cao.';

type PaginaTekst = { titel: string; beschrijving: string; intro: string };

const PROFORMA: Record<'aan' | 'uit', PaginaTekst> = {
  aan: {
    titel: `Proforma loonstrook berekenen ${JAAR} met je eigen cao`,
    beschrijving: `Bereken gratis je proforma loonstrook voor ${JAAR}, met je eigen cao. Zie wat er van je bruto salaris af gaat en wat je netto overhoudt. Zonder inloggen, met pdf.`,
    intro:
      'Zoek je een proforma loonstrook, of een pro forma loonstrook, om te zien wat een medewerker kost? Reken het hier uit met je eigen cao. Je ziet de werkgeverslasten per maand en per jaar, en een indicatie van het netto.',
  },
  uit: {
    titel: `Proforma loonstrook berekenen ${JAAR}`,
    beschrijving: `Bereken gratis je proforma loonstrook voor ${JAAR}. Zie wat er van je bruto salaris af gaat en wat je netto overhoudt. Zonder inloggen, met pdf.`,
    intro:
      'Zoek je een proforma loonstrook, of een pro forma loonstrook, om te zien wat een medewerker kost? Reken het hier uit. Je ziet de werkgeverslasten per maand en per jaar, en een indicatie van het netto.',
  },
};

const WERKGEVERSLASTEN: Record<'aan' | 'uit', PaginaTekst> = {
  aan: {
    titel: `Werkgeverslasten berekenen ${JAAR} met je eigen cao`,
    beschrijving: `Wat kost een medewerker in ${JAAR}? Bereken gratis je werkgeverslasten met je eigen cao, per maand en per jaar, met de premies van ${JAAR} en een proforma loonstrook als pdf.`,
    intro:
      'Wat kost een medewerker je echt, bovenop het brutoloon? Reken je werkgeverslasten uit met je eigen cao: premies, pensioen, vakantiegeld en reserveringen, per maand en per jaar.',
  },
  uit: {
    titel: `Werkgeverslasten berekenen ${JAAR}`,
    beschrijving: `Wat kost een medewerker in ${JAAR}? Bereken gratis je werkgeverslasten per maand en per jaar, met de premies van ${JAAR} en een proforma loonstrook als pdf.`,
    intro:
      'Wat kost een medewerker je echt, bovenop het brutoloon? Reken je werkgeverslasten uit: premies, vakantiegeld en reserveringen, per maand en per jaar.',
  },
};

const stand = (): 'aan' | 'uit' => (EIGEN_CAO_IN_TITEL ? 'aan' : 'uit');

export const proformaTekst = (): PaginaTekst => PROFORMA[stand()];
export const werkgeverslastenTekst = (): PaginaTekst => WERKGEVERSLASTEN[stand()];

/** De hulptekst onder de cao-keuze in de calculator. */
export const caoHulptekst = (): string => (EIGEN_CAO_IN_TITEL ? CAO_NIET_ERBIJ : CAO_VOLGEN);

/** Het blok over de cao onder "Zo rekenen we". */
export const caoBlok = (): { h: string; p: string } =>
  EIGEN_CAO_IN_TITEL
    ? {
        h: 'Je eigen cao',
        p: 'Loontabel, pensioenpremie en fondsen per cao, uit de cao-tekst en de opgaven van de fondsen. Staat er Voorlopig bij, dan rekenen we met de laatst bekende cijfers en zeggen we welke. Bij elke uitkomst staan de bronnen en de datum waarop we ze nakeken.',
      }
    : {
        h: 'Per cao',
        p: 'Loontabel, pensioenpremie en fondsen per cao, uit de cao-tekst en de opgaven van de fondsen. Staat er Voorlopig bij, dan rekenen we met de laatst bekende cijfers en zeggen we welke. Bij elke uitkomst staan de bronnen en de datum waarop we ze nakeken.',
      };

/** CONVERSIE1 (2-1-2027): het blok in de uitkomst van de rekenhulp, alleen bij de werkgever, onder het mailblok. Was
 *  de regel "Wil je dit bewaren en meteen een contract maken? Dat kan in EmmaLoont." Letterlijk uit de opdracht van
 *  Tom; het bedrag komt uit MODULE_PRICE. Nagegaan in de app (2-1-2027): de Proforma onder Administratie rekent uit wat
 *  iemand kost en netto overhoudt en is te bewaren (Proforma.tsx, tabel loont_proforma, /personeel/proforma/bewaard);
 *  het contract leg je vast met "Cao ... ernaast" als er een cao is (ContractModal.tsx). Direct onder het blok staat
 *  op de pagina dat een proforma een voorbeeldberekening is. */
export const NA_UITKOMST_WERKGEVER = {
  kop: 'Ga je deze medewerker aannemen?',
  tekst: 'In EmmaLoont reken je het loon door, bewaar je de berekening en leg je het contract vast, met je cao ernaast als die is ingelezen.',
  knop: 'Start 14 dagen gratis',
  onderKnop: `Je vult je betaalgegevens in. Vanaf dag 15 is het €\u00a0${MODULE_PRICE.loont} per maand, exclusief btw. Eerder stoppen kost niets.`,
  link: 'Bekijk EmmaLoont',
} as const;
