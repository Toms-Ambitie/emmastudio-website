import { toestemmingUitCookie } from '@/lib/domeincookies';

/**
 * De drie gebeurtenissen van de calculator (ronde CALC), in de dataLayer van GTM-PL387HVM.
 *
 *   calculator_start     het eerste veld aangeraakt, één keer per bezoek aan de pagina
 *   calculator_berekend  { calculator_cao, calculator_medewerkers }
 *   calculator_email     { calculator_vinkje: 'ja' | 'nee' }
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

export function meet(event: 'calculator_start' | 'calculator_berekend' | 'calculator_email', velden: Record<string, string> = {}) {
  if (typeof window === 'undefined') return;
  const t = toestemmingUitCookie();
  if (!t.analytics) return;
  const w = window as unknown as { dataLayer?: Laag };
  w.dataLayer = w.dataLayer ?? ([] as unknown as Laag);
  w.dataLayer.push({ event, ...velden, calculator_advertenties: t.advertenties ? 'ja' : 'nee' });
}
