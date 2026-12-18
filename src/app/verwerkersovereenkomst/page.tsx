import type { Metadata } from 'next';
import VerwerkersovereenkomstTekst from '@/components/juridisch/VerwerkersovereenkomstTekst';
import { nieuweVersieGeldt } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: 'Verwerkersovereenkomst · Emma',
  description: 'De verwerkersovereenkomst van Toms Ambitie voor het Emma-platform, conform artikel 28 AVG.',
  robots: { index: false },
};

/* Per verzoek, zodat de nieuwe versie er op de ingangsdatum zelf staat, zonder nieuwe uitrol. */
export const dynamic = 'force-dynamic';

export default function Verwerkersovereenkomst() {
  return <VerwerkersovereenkomstTekst nieuw={nieuweVersieGeldt('verwerkersovereenkomst')} />;
}
