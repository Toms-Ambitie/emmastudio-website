/* ── DE VOORBEELDEN EN PREMIES OP DE REKENHULPPAGINA'S (ronde CALC3-D) ──────
   Elk getal op /proforma-loonstrook en /werkgeverslasten-berekenen dat niet uit
   de rekenhulp zelf komt, staat hier, met het jaar en de invoer erbij.

   WAAR HET VANDAAN KOMT. De bedragen zijn de uitkomst van de edge
   proforma-openbaar (de rekenhulp zelf) op precies de invoer hieronder. De
   percentages staan in de app-repo in packages/loonheffing/params/2027-premies.json
   (werknemersverzekeringen, zvw, werkgeversgrootte), met de bronnen erbij.

   ZO VEROUDERT HET NIET STIL. `npm run controleer:voorbeelden` legt elk bedrag
   en elk percentage naast de edge (standaard dev) en zakt bij elk verschil. Het
   zakt ook zodra de rekenhulp een nieuwer jaar kent dan JAAR: dan horen deze
   voorbeelden bij het nieuwe jaar. Zie scripts/controleer-voorbeelden.mjs.

   EEN JAAR, EEN PLEK. JAAR staat alleen hier; de titels, de koppen en de
   tabellen lezen het. */

/** Het jaar van de voorbeelden, de premies en de titels. */
export const JAAR = 2027;

/** De invoer van beide voorbeelden, zoals de edge hem krijgt. */
export const VOORBEELD_INVOER = {
  jaar: JAAR,
  cao: 'geen',
  salaris: 3000,
  salarisPer: 'maand',
  urenPerWeek: 40,
  leeftijd: 30,
  loonheffingskorting: true,
  aantalMedewerkers: '2-5',
} as const;

/** "Gerekend voor 2027: 40 uur per week, 30 jaar, ..." */
export const VOORBEELD_WERKNEMER = {
  brutoloon: 3000,
  loonheffing: 372.83,
  netto: 2627.17,
  vakantiegeldPerMaand: 240,
};

/** Twee kolommen: vast contract (lage WW) en tijdelijk of oproep (hoge WW). Kleine werkgever. */
export const VOORBEELD_WERKGEVER = {
  vast: { brutoloon: 3000, awf: 82.2, aof: 200.1, wko: 15, zvw: 188.1, vakantiegeld: 240, premiesVakantiegeld: 38.83, perMaand: 3764.23, perJaar: 45170.76 },
  flex: { brutoloon: 3000, awf: 232.2, aof: 200.1, wko: 15, zvw: 188.1, vakantiegeld: 240, premiesVakantiegeld: 50.83, perMaand: 3926.23, perJaar: 47114.76 },
};

/** De werkgeverspremies van JAAR, in procenten (2.74 = 2,74%). */
export const PREMIES = {
  awfLaag: 2.74,
  awfHoog: 7.74,
  aofKlein: 6.67,
  aofGroter: 8.03,
  wko: 0.5,
  zvw: 6.27,
  /** Klein is een werkgever met een premieloonsom tot en met dit bedrag, in het jaar PEILJAAR_GROOTTE. */
  kleinTotEnMet: 1135000,
  peiljaarGrootte: JAAR - 2,
  bronnen: ['Staatscourant 2026, 42053', 'Staatscourant 2026, 39593', 'Staatscourant 2026, 24832'],
};

/** Hoeveel procent de loonkosten boven het brutoloon liggen bij het vaste contract, naar beneden afgerond. */
export const OPSLAG_PROCENT = Math.floor(((VOORBEELD_WERKGEVER.vast.perMaand - VOORBEELD_WERKGEVER.vast.brutoloon) / VOORBEELD_WERKGEVER.vast.brutoloon) * 100);

/** € 3.000,00 en € 3.000 (zonder centen) in Nederlandse notatie, met een harde spatie: het euroteken blijft bij het bedrag. */
export const euro = (n: number, centen = true) =>
  `€\u00A0${n.toLocaleString('nl-NL', { minimumFractionDigits: centen ? 2 : 0, maximumFractionDigits: centen ? 2 : 0 })}`;
/** 0,50%, 2,74%: altijd twee decimalen, zodat de percentages in een tabel gelijk staan. */
export const procent = (n: number) => `${n.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
