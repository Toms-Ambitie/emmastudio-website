import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';
import { proformaTekst } from '@/data/calculatorTitels';

const SITE = 'https://www.emmastudio.nl';
// Titels en teksten hangen aan één schakelaar: EIGEN_CAO_IN_TITEL in src/data/calculatorTitels.ts.
const { titel: TITEL, beschrijving: BESCHRIJVING, intro: INTRO } = proformaTekst();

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
      h1={TITEL}
      intro={INTRO}
      sub="De uitkomst is een indicatie, geen loonstrook. Emma maakt geen loonstroken. Bij elke uitkomst staan het jaar en de peildatum."
    />
  );
}
