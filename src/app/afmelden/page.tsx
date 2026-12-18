import type { Metadata } from 'next';
import { calculatorOmgeving } from '@/lib/calculator';
import Afmelden from './Afmelden';

export const metadata: Metadata = {
  title: 'Afmelden',
  description: 'Afmelden voor mail van EmmaStudio.',
  robots: { index: false, follow: false },
};

export default function AfmeldenPagina() {
  const { edges } = calculatorOmgeving();
  return (
    <main id="main-content">
      <section className="px-5 pb-24 pt-28 md:px-8 md:pt-36 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <h1 className="font-display text-4xl font-bold tracking-tight text-emma-ink md:text-5xl">Afmelden</h1>
          <Afmelden edges={edges} />
        </div>
      </section>
    </main>
  );
}
