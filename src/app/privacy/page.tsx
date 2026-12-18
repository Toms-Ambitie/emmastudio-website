import type { Metadata } from 'next';
import PrivacyTekst from '@/components/juridisch/PrivacyTekst';
import { nieuweVersieGeldt } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: 'Privacyverklaring · Emma',
  description: 'Privacyverklaring van Toms Ambitie voor het Emma-platform. Lees hoe wij omgaan met jouw persoonsgegevens.',
  robots: { index: false },
};

/* Per verzoek, zodat de nieuwe versie er op de ingangsdatum zelf staat, zonder nieuwe uitrol. */
export const dynamic = 'force-dynamic';

export default function Privacy() {
  return <PrivacyTekst nieuw={nieuweVersieGeldt('privacyverklaring')} />;
}
