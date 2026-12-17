import type { Metadata } from 'next';
import VoorwaardenTekst from '@/components/juridisch/VoorwaardenTekst';

export const metadata: Metadata = {
  title: 'Algemene Voorwaarden · Emma',
  description: 'Algemene voorwaarden van Toms Ambitie voor het gebruik van het Emma-platform.',
  robots: { index: false },
};

export default function AlgemeneVoorwaarden() {
  return <VoorwaardenTekst />;
}
