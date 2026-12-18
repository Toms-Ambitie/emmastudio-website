import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PrivacyTekst from '@/components/juridisch/PrivacyTekst';
import { ingangsdatum, NIEUW } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: `Privacyverklaring ${NIEUW.privacyverklaring.versie} · Emma`,
  robots: { index: false },
};

/* De aangekondigde versie, te lezen voordat hij geldt. Zonder ingangsdatum bestaat deze pagina niet. */
export default async function PrivacyVersie({ params }: { params: Promise<{ versie: string }> }) {
  const { versie } = await params;
  if (!ingangsdatum('privacyverklaring') || versie !== NIEUW.privacyverklaring.versie) notFound();
  return <PrivacyTekst nieuw />;
}
