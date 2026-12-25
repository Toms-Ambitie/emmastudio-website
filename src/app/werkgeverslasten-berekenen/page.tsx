import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';
import { werkgeverslastenTekst } from '@/data/calculatorTitels';

const SITE = 'https://www.emmastudio.nl';

/* CALC3-D: in Frankfurt, dicht bij de databank achter de rekenhulp (zie src/lib/calculatorLijst.ts). */
export const preferredRegion = 'fra1';
// Titels en teksten hangen aan één schakelaar: EIGEN_CAO_IN_TITEL in src/data/calculatorTitels.ts.
const { titel: TITEL, beschrijving: BESCHRIJVING } = werkgeverslastenTekst();
// De kop en de zin op de pagina komen uit ontwerp versie 4 (CALC3) en hangen niet aan de schakelaar.
const KOP = 'Werkgeverslasten berekenen';
const ZIN = 'Zie wat een medewerker je kost, en geef je medewerker meteen een proforma loonstrook. Gratis en zonder inloggen.';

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
      rol="werkgever"
      h1={KOP}
      intro={ZIN}
      naam={TITEL}
      beschrijving={BESCHRIJVING}
    />
  );
}
