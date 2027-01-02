import type { Metadata } from 'next';
import BranchePagina, { brancheMetadata } from '@/components/BranchePagina';
import { INSTALLATEURS } from '@/data/branchepaginas';

/**
 * /installateurs (ronde LANDING, 26-12-2026): Emma voor Installateurs. Dezelfde opbouw en vormgeving als /salons, met de
 * branchetint van installateurs in de prijsband. Elke productzin is nagegaan; de bronnen staan in
 * src/data/branchepaginas.ts.
 */

export const metadata: Metadata = brancheMetadata(INSTALLATEURS);

// CONVERSIE1: ?boodschap=team kiest kop, tekst, afdruk en het blok vooraan; zonder of onbekend is het inzicht. De
// canonical blijft de kale URL (brancheMetadata).
export default async function Installateurs({ searchParams }: { searchParams: Promise<{ boodschap?: string | string[] }> }) {
  const ruw = (await searchParams).boodschap;
  const waarde = Array.isArray(ruw) ? ruw[0] : ruw;
  return <BranchePagina pagina={INSTALLATEURS} boodschap={waarde} />;
}
