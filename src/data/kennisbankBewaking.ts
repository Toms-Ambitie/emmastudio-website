import { MODULE_PRICE, MODULE_PRIJS_VANAF } from './modules';
import { BRANCHEPAKKET_PRIJS, BRANCHEPAKKET_LOS_SAMEN } from './packages';

/** Prijsbewaking voor de kennisbank.
 *
 *  De artikelen staan als Markdown in content/kennisbank/ en noemen bedragen als
 *  gewone tekst ("EmmaLoont kost €24 per maand"). Deze controle legt elk bedrag
 *  naast de prijsbron (MODULE_PRICE in modules.ts, BRANCHEPAKKET_PRIJS en
 *  BRANCHEPAKKET_LOS_SAMEN in packages.ts). Klopt een bedrag niet, dan gooit hij
 *  een fout en stopt de build. Verandert er ooit een prijs, dan wijst de build je
 *  dus precies de artikelen aan die je moet bijwerken.
 *
 *  Hoe een bedrag aan een product wordt gekoppeld: per zin. Noemt de zin een
 *  module of pakket, dan moet elk bedrag in die zin een prijs zijn van een van de
 *  genoemde producten. Noemt de zin geen product maar wel "per maand" (zoals
 *  "€19 per maand, 14 dagen gratis"), dan telt de zin ervoor mee. Een bedrag
 *  zonder product in de buurt (een rekenvoorbeeld als "€ 300.000 omzet") wordt
 *  niet gecontroleerd. Een module of pakket in ontwikkeling mag geen bedrag
 *  krijgen. "Korting" en "je bespaart" komen nergens voor (besluit 11-12-2026). */

type Product = { naam: string; patroon: RegExp; bedragen: (zin: string) => number[] | null };

const MODULE_NAMEN: Record<string, string> = {
  boekt: 'EmmaBoekt', waakt: 'EmmaWaakt', loont: 'EmmaLoont', vindt: 'EmmaVindt',
  coacht: 'EmmaCoacht', ziet: 'EmmaZiet', schrijft: 'EmmaSchrijft', promoot: 'EmmaPromoot',
};

const modulePrijzen = Object.values(MODULE_PRICE).filter((p): p is number => p !== null);

const PRODUCTEN: Product[] = [
  ...Object.entries(MODULE_NAMEN).map(([id, naam]) => ({
    naam,
    patroon: new RegExp(`\\b${naam}\\b`, 'g'),
    // null = in ontwikkeling: geen enkel bedrag toegestaan.
    bedragen: () => (MODULE_PRICE[id] === null ? null : [MODULE_PRICE[id] as number]),
  })),
  { naam: 'Emma Compleet', patroon: /\bEmma Compleet\b/g, bedragen: () => null },
  {
    naam: 'losse modules', patroon: /\blosse modules?\b|\bper module\b/gi,
    bedragen: () => [MODULE_PRIJS_VANAF, ...modulePrijzen],
  },
  {
    naam: 'branchepakket',
    patroon: /\bEmma voor (Salons|Horeca|Installateurs)\b|\bpakket\b|\balle zes modules\b/gi,
    bedragen: zin => (/\blos(se)?\b/i.test(zin) ? [BRANCHEPAKKET_PRIJS, BRANCHEPAKKET_LOS_SAMEN] : [BRANCHEPAKKET_PRIJS]),
  },
  { naam: 'los samen', patroon: /\blos samen\b|\bsamen los\b/gi, bedragen: () => [BRANCHEPAKKET_LOS_SAMEN] },
];

const GETALWOORDEN: Record<string, number> = {
  negen: 9, twaalf: 12, negentien: 19, vierentwintig: 24, negenenveertig: 49,
  negenenzestig: 69, zevenenzeventig: 77, achtennegentig: 98, honderdtwee: 102,
};

type Bedrag = { waarde: number; tekst: string; positie: number };

function bedragenIn(zin: string): Bedrag[] {
  const uit: Bedrag[] = [];
  for (const m of zin.matchAll(/€\s?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}|-))?/g)) {
    const heel = Number(m[1].replace(/\./g, ''));
    const centen = m[2] && m[2] !== '-' ? Number(m[2].padEnd(2, '0')) / 100 : 0;
    uit.push({ waarde: heel + centen, tekst: m[0], positie: m.index ?? 0 });
  }
  const woorden = Object.keys(GETALWOORDEN).join('|');
  for (const m of zin.matchAll(new RegExp(`\\b(${woorden})\\s+euro\\b`, 'gi'))) {
    uit.push({ waarde: GETALWOORDEN[m[1].toLowerCase()], tekst: m[0], positie: m.index ?? 0 });
  }
  return uit;
}

function productenIn(zin: string) {
  const uit: { product: Product; positie: number }[] = [];
  for (const product of PRODUCTEN) {
    for (const m of zin.matchAll(product.patroon)) uit.push({ product, positie: m.index ?? 0 });
  }
  return uit;
}

const schoon = (html: string) => html.replace(/<[^>]+>/g, '');
// Splitsen na . ? ! ; gevolgd door een spatie. "€ 300.000" blijft heel.
const zinnen = (tekst: string) => tekst.split(/(?<=[.?!;])\s+/);

type ArtikelTekst = { slug: string; title: string; dek: string; seoTitle?: string; body: { t: string; v?: string | string[] }[] };

export function controleerBedragen(artikelen: ArtikelTekst[]): string[] {
  const problemen: string[] = [];
  for (const a of artikelen) {
    const eenheden = [a.title, a.dek, a.seoTitle ?? '', ...a.body.flatMap(b => (Array.isArray(b.v) ? b.v : b.v ? [b.v] : []))];
    for (const eenheid of eenheden) {
      const lijst = zinnen(schoon(eenheid));
      lijst.forEach((zin, i) => {
        const melding = (tekst: string) => problemen.push(`  content/kennisbank/${a.slug}.md: ${tekst}\n    "${zin.trim()}"`);
        if (/\bkorting\b|\bje bespaart\b/i.test(zin)) melding('"korting" en "je bespaart" komen nergens op de site voor.');
        const bedragen = bedragenIn(zin);
        if (bedragen.length === 0) return;
        let producten = productenIn(zin);
        let context = zin;
        if (producten.length === 0 && /per maand|p\/mnd|\/mnd/i.test(zin) && i > 0) {
          context = lijst[i - 1];
          producten = productenIn(context).map(p => ({ ...p, positie: -1 }));
        }
        if (producten.length === 0) return;
        const toegestaan = new Set(producten.flatMap(p => p.product.bedragen(context) ?? []));
        for (const bedrag of bedragen) {
          const dichtstbij = [...producten].sort((x, y) => Math.abs(x.positie - bedrag.positie) - Math.abs(y.positie - bedrag.positie))[0];
          if (dichtstbij.product.bedragen(context) === null) {
            melding(`${dichtstbij.product.naam} is in ontwikkeling en heeft geen prijs, maar hier staat ${bedrag.tekst}.`);
          } else if (!toegestaan.has(bedrag.waarde)) {
            const namen = [...new Set(producten.map(p => p.product.naam))].join(', ');
            melding(`${bedrag.tekst} klopt niet met de prijsbron voor ${namen} (toegestaan: ${[...toegestaan].map(b => '€' + b).join(', ')}).`);
          }
        }
      });
    }
  }
  return problemen;
}
