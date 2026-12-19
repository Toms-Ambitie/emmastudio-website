import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';
import { werkgeverslastenTekst } from '@/data/calculatorTitels';

const SITE = 'https://www.emmastudio.nl';
// Titels en teksten hangen aan één schakelaar: EIGEN_CAO_IN_TITEL in src/data/calculatorTitels.ts.
const { titel: TITEL, beschrijving: BESCHRIJVING, intro: INTRO } = werkgeverslastenTekst();

export const metadata: Metadata = {
  title: TITEL,
  description: BESCHRIJVING,
  alternates: { canonical: `${SITE}/werkgeverslasten-berekenen` },
  openGraph: { type: 'website', url: `${SITE}/werkgeverslasten-berekenen`, title: TITEL, description: BESCHRIJVING, images: OG_IMAGES },
};

export default function WerkgeverslastenBerekenen() {
  return (
    <CalculatorPagina
      pagina="/werkgeverslasten-berekenen"
      h1={TITEL}
      intro={INTRO}
      sub="De uitkomst is een indicatie, geen loonstrook en geen advies. Emma maakt geen loonstroken. Bij elke uitkomst staan het jaar en de peildatum."
    />
  );
}
