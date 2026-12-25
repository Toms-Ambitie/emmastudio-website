import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';
import { proformaTekst } from '@/data/calculatorTitels';

const SITE = 'https://www.emmastudio.nl';

/* CALC3-D: in Frankfurt, dicht bij de databank achter de rekenhulp (zie src/lib/calculatorLijst.ts). */
export const preferredRegion = 'fra1';
// Titels en teksten hangen aan één schakelaar: EIGEN_CAO_IN_TITEL in src/data/calculatorTitels.ts.
const { titel: TITEL, beschrijving: BESCHRIJVING } = proformaTekst();
// De kop en de zin op de pagina komen uit ontwerp versie 4 (CALC3) en hangen niet aan de schakelaar.
const KOP = 'Proforma loonstrook berekenen';
const ZIN = 'Zie wat je netto overhoudt, en wat er van je bruto salaris af gaat. Gratis en zonder inloggen.';

export const metadata: Metadata = {
  title: TITEL,
  description: BESCHRIJVING,
  alternates: { canonical: `${SITE}/proforma-loonstrook` },
  openGraph: { type: 'website', url: `${SITE}/proforma-loonstrook`, title: TITEL, description: BESCHRIJVING, images: OG_IMAGES },
};

export default function ProformaLoonstrook() {
  return (
    <CalculatorPagina
      pagina="/proforma-loonstrook"
      rol="werknemer"
      h1={KOP}
      intro={ZIN}
      naam={TITEL}
      beschrijving={BESCHRIJVING}
    />
  );
}
