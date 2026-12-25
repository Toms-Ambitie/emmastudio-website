import { unstable_cache } from 'next/cache';
import { after } from 'next/server';

/**
 * DE LIJST VAN DE REKENHULP OP DE SERVER (ronde CALC3-D).
 *
 * Waarom: de rekenhulp vroeg de lijst (actie lijst van proforma-openbaar) pas in de browser op. Bij een koude edge
 * stond er dan meer dan vijf seconden "Laden" in Jaar en Cao. Nu haalt de server hem op en geeft hem als beginwaarde
 * mee; de browser vraagt hem alleen nog als de server niets had.
 *
 * DE REM. De actie lijst telt niet mee voor de rem van 20 per uur per adres: de edge roept calculator_poging_tellen
 * alleen bij bereken, pdf en mail (proforma-openbaar/index.ts). Het adres van Vercel kan dus niet geblokkeerd raken.
 * Met de cache gaat er hooguit een verzoek per uur per omgeving en per servergebied heen.
 *
 * OMGEVING. `edges` komt uit calculatorOmgeving(): productie leest prod, een preview en localhost dev.
 *
 * REGIO. De functies van de site draaien in iad1 (de projectinstelling van Vercel). Dan draait ook de edge van Supabase
 * in de VS, ver van de databank in Frankfurt, en de lijst doet veel kleine databankvragen: gemeten 25-12-2026 in de
 * preview haalde hij 4 s nooit. Daarom wacht de pagina niet op de edge. `preferredRegion = 'fra1'` werkt niet: Next 16
 * geeft op Vercel alleen 'auto', 'global' en 'home' door. De regio van het hele project verzetten is een keuze voor Tom.
 * De kop x-region laat de edge zelf in Frankfurt draaien: gemeten op prod 25-12-2026 vanuit de VS 2,4 tot 3,0 s in plaats
 * van 11 s (een koude start daar duurde 38 s).
 *
 * NOOIT HANGEN. De pagina wacht hooguit WACHT_MS op de cache (zie calculatorLijst hieronder). Lukt het ophalen niet, of
 * is het antwoord niet zoals verwacht, dan laadt de browser de lijst zoals voorheen. Een fout wordt niet bewaard:
 * unstable_cache bewaart alleen wat de functie teruggeeft, en bij een fout gooit die.
 */
export type CalculatorLijst = { jaren: number[]; caos: unknown[]; sectoren: Record<string, unknown> };

/** Zo lang mag het ophalen zelf duren; het gebeurt op de achtergrond, dus niemand wacht erop. */
const TIJDGRENS_MS = 55000;
/** Zo lang wacht de pagina op de cache. Daarna gaat de pagina zonder lijst de deur uit en haalt de browser hem. */
const WACHT_MS = 300;
/** Hooguit een uur oud. */
export const LIJST_CACHE_SECONDEN = 3600;

async function haal(edges: string): Promise<CalculatorLijst> {
  const t0 = Date.now();
  const r = await fetch(`${edges}/proforma-openbaar`, {
    method: 'POST',
    // De databank staat in Frankfurt. Zonder deze kop draait de edge naast de server van Vercel, in de VS (zie REGIO).
    headers: { 'content-type': 'application/json', 'x-region': 'eu-central-1' },
    body: JSON.stringify({ actie: 'lijst' }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIJDGRENS_MS),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || !Array.isArray(j.caos) || j.caos.length === 0) throw new Error('lijst niet te lezen');
  const jaren = Array.isArray(j.jaren) && j.jaren.length ? (j.jaren as number[]) : [];
  console.info(`calculator-lijst: opgehaald in ${Date.now() - t0} ms, ${j.caos.length} cao's`);
  return { jaren, caos: j.caos as unknown[], sectoren: j.sectoren && typeof j.sectoren === 'object' ? j.sectoren : {} };
}

const bewaard = unstable_cache(haal, ['calculator-lijst-v1'], { revalidate: LIJST_CACHE_SECONDEN });

/** Na een mislukte poging slaat deze instantie de server een poos over, zodat er geen pogingen opstapelen. */
const OVERSLAAN_MS = 5 * 60 * 1000;
let overslaanTot = 0;
const TE_LAAT = Symbol('te laat');

/**
 * De lijst voor deze omgeving, of null: dan haalt de browser hem op.
 *
 * NOOIT WACHTEN OP DE EDGE. Staat de lijst in de cache, dan is hij er binnen een paar milliseconden. Zo niet, dan gaat de
 * pagina na WACHT_MS zonder lijst de deur uit, en vult de server de cache op de achtergrond (`after`), zodat de volgende
 * bezoeker hem wel meteen heeft. Na het vullen ververst unstable_cache hem eens per uur op de achtergrond.
 */
export async function calculatorLijst(edges: string): Promise<CalculatorLijst | null> {
  if (Date.now() < overslaanTot) return null;
  const bezig = bewaard(edges).catch((e: unknown) => {
    overslaanTot = Date.now() + OVERSLAAN_MS;
    // Geen bedrag en geen persoon: alleen waarom het niet lukte, zodat het in de logboeken van Vercel te zien is.
    console.warn(`calculator-lijst: van de server niet gelukt, de browser haalt hem (${e instanceof Error ? e.name : 'fout'})`);
    return null;
  });
  const r = await Promise.race([bezig, new Promise<typeof TE_LAAT>((ok) => setTimeout(() => ok(TE_LAAT), WACHT_MS))]);
  if (r === TE_LAAT) {
    after(async () => { await bezig; });
    return null;
  }
  return r;
}

/** De namen van de cao's op de lijst, in de volgorde van de lijst, met "voorlopig" erbij waar dat geldt. Zonder "Geen cao". */
export function caoNamen(lijst: CalculatorLijst | null): { naam: string; voorlopig: boolean }[] {
  if (!lijst) return [];
  return (lijst.caos as { sleutel?: string; naam?: string; voorlopig?: unknown[]; loon?: { modus?: string } }[])
    .filter((c) => c.sleutel && c.sleutel !== 'geen' && typeof c.naam === 'string')
    .map((c) => ({
      naam: c.naam as string,
      // Dezelfde regel als " · voorlopig" in de keuzelijst van Calculator.tsx: een voorlopig onderdeel, of een loon
      // dat niet uit een loontabel komt.
      voorlopig: (c.voorlopig?.length ?? 0) > 0 || (c.loon != null && c.loon.modus !== 'schaal'),
    }));
}
