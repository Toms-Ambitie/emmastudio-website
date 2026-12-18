import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import VerwerkersovereenkomstTekst from '@/components/juridisch/VerwerkersovereenkomstTekst';
import { ingangsdatum, NIEUW } from '@/data/juridischeVersies';

export const metadata: Metadata = {
  title: `Verwerkersovereenkomst ${NIEUW.verwerkersovereenkomst.versie} · Emma`,
  robots: { index: false },
};

/* De aangekondigde versie, te lezen voordat hij geldt. Zonder ingangsdatum bestaat deze pagina niet. */
export default async function VerwerkersovereenkomstVersie({ params }: { params: Promise<{ versie: string }> }) {
  const { versie } = await params;
  if (!ingangsdatum('verwerkersovereenkomst') || versie !== NIEUW.verwerkersovereenkomst.versie) notFound();
  return <VerwerkersovereenkomstTekst nieuw />;
}
