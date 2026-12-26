import type { Metadata } from 'next';
import BranchePagina, { brancheMetadata } from '@/components/BranchePagina';
import { INSTALLATEURS } from '@/data/branchepaginas';

/**
 * /installateurs (ronde LANDING, 26-12-2026): Emma voor Installateurs. Dezelfde opbouw en vormgeving als /salons, met de
 * branchetint van installateurs in de prijsband. Elke productzin is nagegaan; de bronnen staan in
 * src/data/branchepaginas.ts.
 */

export const metadata: Metadata = brancheMetadata(INSTALLATEURS);

export default function Installateurs() {
  return <BranchePagina pagina={INSTALLATEURS} />;
}
