import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import VoorwaardenTekst from '@/components/juridisch/VoorwaardenTekst';
import { INGANGSDATUM, NIEUW } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: `Algemene Voorwaarden ${NIEUW.voorwaarden.versie} · Emma`,
  robots: { index: false },
};

/* De aangekondigde versie, te lezen voordat hij geldt. Zonder ingangsdatum bestaat deze pagina niet. */
export default async function AlgemeneVoorwaardenVersie({ params }: { params: Promise<{ versie: string }> }) {
  const { versie } = await params;
  if (!INGANGSDATUM || versie !== NIEUW.voorwaarden.versie) notFound();
  return <VoorwaardenTekst nieuw />;
}
