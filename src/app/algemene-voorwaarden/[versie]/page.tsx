import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import VoorwaardenTekst from '@/components/juridisch/VoorwaardenTekst';

/* Er is geen nieuwe versie van de voorwaarden aangekondigd. Versie 1.7 geldt en houdt haar eigen adres. */
const VERSIE = '1.7';

export const metadata: Metadata = {
  title: `Algemene Voorwaarden ${VERSIE} · Emma`,
  robots: { index: false },
};

export default async function AlgemeneVoorwaardenVersie({ params }: { params: Promise<{ versie: string }> }) {
  const { versie } = await params;
  if (versie !== VERSIE) notFound();
  return <VoorwaardenTekst />;
}
