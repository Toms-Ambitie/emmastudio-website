import type { Metadata } from 'next';
import BranchePagina, { brancheMetadata } from '@/components/BranchePagina';
import { HORECA } from '@/data/branchepaginas';

/**
 * /horeca (ronde LANDING, 26-12-2026): Emma voor Horeca. Dezelfde opbouw en vormgeving als /salons, met de branchetint
 * van horeca in de prijsband. Elke productzin is nagegaan; de bronnen staan in src/data/branchepaginas.ts.
 */

export const metadata: Metadata = brancheMetadata(HORECA);

export default function Horeca() {
  return <BranchePagina pagina={HORECA} />;
}
