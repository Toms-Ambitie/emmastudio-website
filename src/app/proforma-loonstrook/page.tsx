import type { Metadata } from 'next';
import CalculatorPagina from '@/components/calculator/CalculatorPagina';
import { OG_IMAGES } from '@/lib/og';

const SITE = 'https://www.emmastudio.nl';
const TITEL = 'Proforma loonstrook berekenen met je eigen cao';
const BESCHRIJVING =
  'Reken een proforma loonstrook, of pro forma loonstrook, uit met je eigen cao: werkgeverslasten per maand en per jaar en een indicatie van het netto. Gratis en zonder inloggen.';

export const metadata: Metadata = {
  title: TITEL,
  description: BESCHRIJVING,
  alternates: { canonical: `${SITE}/proforma-loonstrook` },
  openGraph: { type: 'website', url: `${SITE}/proforma-loonstrook`, title: TITEL, description: BESCHRIJVING, images: OG_IMAGES },
};

export default function ProformaLoonstrook() {
  return (
    <CalculatorPagina
      h1={TITEL}
      intro="Zoek je een proforma loonstrook, of een pro forma loonstrook, om te zien wat een medewerker kost? Reken het hier uit met je eigen cao. Je ziet de werkgeverslasten per maand en per jaar, en een indicatie van het netto."
      sub="De uitkomst is een indicatie, geen loonstrook. Emma maakt geen loonstroken. Bij elke uitkomst staan het jaar en de peildatum."
    />
  );
}
