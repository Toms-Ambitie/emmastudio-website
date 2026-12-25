import { toestemmingUitCookie } from '@/lib/domeincookies';

/**
 * De vier gebeurtenissen van de calculator (ronde CALC, CALC2, CALC3), in de dataLayer van GTM-PL387HVM.
 *
 *   calculator_start     het eerste veld aangeraakt, één keer per bezoek aan de pagina
 *   calculator_berekend  { calculator_rol, calculator_cao, calculator_medewerkers, calculator_contract: 'vast' | 'flex',
 *                          calculator_voorlopig: 'ja' | 'nee' }   (contract en voorlopig sinds CALC2)
 *   calculator_email     { calculator_rol, calculator_vinkje: 'ja' | 'nee' }
 *   calculator_pdf       { calculator_rol, calculator_document: 'loonstrook' | 'loonkosten', calculator_cao,
 *                          calculator_voorlopig: 'ja' | 'nee' }   (nieuw in CALC2)
 *
 * CALC4: calculator_richting ('bruto' | 'netto') op berekend: vulde de bezoeker het bruto in, of het netto (en zocht de
 * edge het bruto). Ook dit veld moet de marketing manager in GTM als variabele erbij zetten (verslag van CALC4).
 *
 * CALC3: calculator_rol ('werknemer' | 'werkgever') op berekend, pdf en email, en calculator_document op pdf. Bij een
 * werknemer zijn medewerkers en contract de vaste waarden waarmee de edge rekent ('2-5', 'vast'), geen keuze.
 *
 * GTM. De nieuwe velden (CALC2: contract, voorlopig en calculator_pdf; CALC3: calculator_rol en calculator_document) moeten in de container als variabele en trigger erbij;
 * dat doet de marketing manager (beschreven in het verslag van ronde CALC2). Zonder die stap komen ze wel in de
 * dataLayer, maar gaan ze nergens heen.
 *
 * NOOIT een e-mailadres, een naam of een bedrag. De cao gaat mee als sleutel ('geen' of de
 * cao-code), het aantal medewerkers als de klasse uit de chips ('2-5'). Dat is alles.
 *
 * ALLEEN MET TOESTEMMING VOOR ANALYTICS. Zonder die toestemming gaat er niets de dataLayer in,
 * ook geen cookieloze ping van Consent Mode: de bezoeker koos nee. Met toestemming gaat
 * `calculator_advertenties` mee ('ja' of 'nee'), zodat de tag voor Meta in de servercontainer
 * alleen afgaat met toestemming voor advertenties. Consent Mode (ad_storage) blokkeert hem
 * daarnaast al; dit is de tweede slot, op de gebeurtenis zelf.
 */

type Laag = { push: (o: Record<string, unknown>) => void };

export function meet(event: 'calculator_start' | 'calculator_berekend' | 'calculator_email' | 'calculator_pdf', velden: Record<string, string> = {}) {
  if (typeof window === 'undefined') return;
  const t = toestemmingUitCookie();
  if (!t.analytics) return;
  const w = window as unknown as { dataLayer?: Laag };
  w.dataLayer = w.dataLayer ?? ([] as unknown as Laag);
  w.dataLayer.push({ event, ...velden, calculator_advertenties: t.advertenties ? 'ja' : 'nee' });
}
