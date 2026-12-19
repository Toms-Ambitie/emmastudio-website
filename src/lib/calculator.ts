/**
 * De openbare calculator (ronde CALC): met welke omgeving de website praat.
 *
 * WAAROM OP DE SERVER. De pagina's renderen per verzoek (de nonce, zie src/proxy.ts), dus
 * VERCEL_ENV is hier te lezen zonder dat er iets in de bundel hoeft. Productie praat met prod,
 * elke preview en localhost met dev. Een preview mag nooit prod raken: daar staan de rem en de
 * mail naar echte adressen.
 *
 * TURNSTILE. Buiten productie de officiële testsleutel van Cloudflare (slaagt altijd, zichtbaar).
 * Op productie de echte sleutel uit TURNSTILE_SITEKEY; die zet Tom in Vercel. Ontbreekt hij op
 * productie, dan staat de calculator dicht met een zin, in plaats van met de testsleutel te
 * draaien (die laat elke robot door).
 */

/** Prod: hetzelfde project als REPORT_URI in src/lib/csp.ts. */
export const CALC_PROD = 'https://rzizzoatvfdzmbwornss.supabase.co';
/** Dev: de previews en localhost. */
export const CALC_DEV = 'https://smjcqjgvjzzhljslrzbb.supabase.co';
const TURNSTILE_TEST = '1x00000000000000000000AA';

export type CalculatorOmgeving = {
  /** Basis van de edges, zonder slash op het eind. */
  edges: string;
  /** Sitesleutel van Turnstile, of null: dan staat de calculator dicht. */
  sitekey: string | null;
};

export function calculatorOmgeving(): CalculatorOmgeving {
  const productie = process.env.VERCEL_ENV === 'production';
  const basis = productie ? CALC_PROD : CALC_DEV;
  const sitekey = productie ? (process.env.TURNSTILE_SITEKEY || null) : TURNSTILE_TEST;
  return { edges: `${basis}/functions/v1`, sitekey };
}

/**
 * De twee pagina's met de calculator (ronde CALC-NA). Het pad gaat mee met de mail, zodat de knop "Reken opnieuw"
 * terugwijst naar de pagina waar de berekening is gemaakt. De edge neemt alleen deze twee aan
 * (CALCULATOR_PAGINAS in packages/mail/calculator.ts van de app), anders de standaard.
 */
export type CalculatorPad = '/proforma-loonstrook' | '/werkgeverslasten-berekenen';

/** De keuzes bij "Hoeveel medewerkers heb je?", met de waarde die de edge kent. */
export const AANTAL_MEDEWERKERS: ReadonlyArray<{ label: string; waarde: string }> = [
  { label: 'Geen', waarde: 'geen' },
  { label: '1', waarde: '1' },
  { label: '2 tot 5', waarde: '2-5' },
  { label: '6 tot 10', waarde: '6-10' },
  { label: '11 tot 20', waarde: '11-20' },
  { label: 'Meer dan 20', waarde: 'meer-dan-20' },
];
