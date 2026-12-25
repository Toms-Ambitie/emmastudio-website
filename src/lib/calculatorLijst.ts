import { unstable_cache } from 'next/cache';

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
 * REGIO. De twee pagina's draaien in fra1 (`preferredRegion` in hun page.tsx). In iad1, de standaard van Vercel, draaide
 * de edge van Supabase in de VS, ver van de databank in Frankfurt, en de lijst doet veel kleine databankvragen: daar
 * haalde hij de tijdgrens nooit (gemeten 25-12-2026 in de preview: x-vercel-id fra1::iad1, 5,3 s, geen lijst).
 *
 * NOOIT HANGEN. Een korte tijdgrens (TIJDGRENS_MS). Lukt het niet, of is het antwoord niet zoals verwacht, dan komt er
 * null terug en laadt de browser de lijst zoals voorheen. Een fout wordt niet bewaard: unstable_cache bewaart alleen
 * wat de functie teruggeeft, en bij een fout gooit die.
 */
export type CalculatorLijst = { jaren: number[]; caos: unknown[]; sectoren: Record<string, unknown> };

const TIJDGRENS_MS = 4000;
/** Hooguit een uur oud. */
export const LIJST_CACHE_SECONDEN = 3600;

async function haal(edges: string): Promise<CalculatorLijst> {
  const r = await fetch(`${edges}/proforma-openbaar`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ actie: 'lijst' }),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIJDGRENS_MS),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || !Array.isArray(j.caos) || j.caos.length === 0) throw new Error('lijst niet te lezen');
  const jaren = Array.isArray(j.jaren) && j.jaren.length ? (j.jaren as number[]) : [];
  return { jaren, caos: j.caos as unknown[], sectoren: j.sectoren && typeof j.sectoren === 'object' ? j.sectoren : {} };
}

const bewaard = unstable_cache(haal, ['calculator-lijst-v1'], { revalidate: LIJST_CACHE_SECONDEN });

/** Na een mislukte poging slaat deze instantie de server een poos over, zodat niet elke bezoeker op de tijdgrens wacht. */
const OVERSLAAN_MS = 5 * 60 * 1000;
let overslaanTot = 0;

/** De lijst voor deze omgeving, of null: dan haalt de browser hem op. */
export async function calculatorLijst(edges: string): Promise<CalculatorLijst | null> {
  if (Date.now() < overslaanTot) return null;
  try {
    return await bewaard(edges);
  } catch (e) {
    overslaanTot = Date.now() + OVERSLAAN_MS;
    // Geen bedrag en geen persoon: alleen waarom het niet lukte, zodat het in de logboeken van Vercel te zien is.
    console.warn(`calculator-lijst: van de server niet gelukt, de browser haalt hem (${e instanceof Error ? e.name : 'fout'})`);
    return null;
  }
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
