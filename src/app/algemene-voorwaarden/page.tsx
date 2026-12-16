import type { Metadata } from 'next';
import VoorwaardenTekst from '@/components/juridisch/VoorwaardenTekst';
import { nieuweVersieGeldt } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: 'Algemene Voorwaarden · Emma',
  description: 'Algemene voorwaarden van Toms Ambitie voor het gebruik van het Emma-platform.',
  robots: { index: false },
};

/* Per verzoek, zodat de nieuwe versie er op de ingangsdatum zelf staat, zonder nieuwe uitrol. */
export const dynamic = 'force-dynamic';

export default function AlgemeneVoorwaarden() {
  return <VoorwaardenTekst nieuw={nieuweVersieGeldt()} />;
}
