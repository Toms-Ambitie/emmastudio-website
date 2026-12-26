import type { Metadata } from 'next';
import BranchePagina, { brancheMetadata } from '@/components/BranchePagina';
import { SALONS } from '@/data/branchepaginas';

/**
 * /salons (ronde CALC, herbouwd in CALC3-D): de branchepagina voor salons.
 *
 * EEN BOODSCHAP, EEN KNOP. `?boodschap=inzicht|portaal|personeel` kiest de kop, de eerste alinea, de schermafdruk en
 * welk blok vooraan staat; zonder of met een onbekende waarde is het inzicht. Overal dezelfde knop: de aanmelding. Op
 * die varianten lopen Meta-advertenties; ze blijven werken.
 *
 * INDEXEERBAAR SINDS RONDE LANDING (26-12-2026): was noindex en niet in de sitemap. Nu met een eigen title en
 * description, in de sitemap, en met een canonical naar de kale URL, zodat ?boodschap= en utm-parameters niet als
 * aparte pagina tellen. Opbouw en tekst: src/components/BranchePagina.tsx en src/data/branchepaginas.ts, gedeeld met
 * /horeca en /installateurs.
 *
 * WAT ER WAAR IS (nagekeken 25-12-2026, de tabel staat in .rCALC3-verslag.md, blok CALC3-D): zie branchepaginas.ts.
 */

export const metadata: Metadata = brancheMetadata(SALONS);

export default async function Salons({ searchParams }: { searchParams: Promise<{ boodschap?: string | string[] }> }) {
  const ruw = (await searchParams).boodschap;
  const waarde = Array.isArray(ruw) ? ruw[0] : ruw;
  return <BranchePagina pagina={SALONS} boodschap={waarde} />;
}
