import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';

const SITE = 'https://www.emmastudio.nl';
const TITEL = 'Werkgeverslasten berekenen met je eigen cao';
const BESCHRIJVING =
  'Wat kost een medewerker je bovenop het brutoloon? Reken je werkgeverslasten uit met je eigen cao, per maand en per jaar. Gratis en zonder inloggen.';

export const metadata: Metadata = {
  title: TITEL,
  description: BESCHRIJVING,
  alternates: { canonical: `${SITE}/werkgeverslasten-berekenen` },
  openGraph: { type: 'website', url: `${SITE}/werkgeverslasten-berekenen`, title: TITEL, description: BESCHRIJVING, images: OG_IMAGES },
};

export default function WerkgeverslastenBerekenen() {
  return (
    <CalculatorPagina
      h1={TITEL}
      intro="Wat kost een medewerker je echt, bovenop het brutoloon? Reken je werkgeverslasten uit met je eigen cao: premies, pensioen, vakantiegeld en reserveringen, per maand en per jaar."
      sub="De uitkomst is een indicatie, geen loonstrook en geen advies. Emma maakt geen loonstroken. Bij elke uitkomst staan het jaar en de peildatum."
    />
  );
}
