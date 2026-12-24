import { headers } from 'next/headers';
import { SIGNUP_URL } from '@/data/modules';
import { calculatorOmgeving, type CalculatorPad } from '@/lib/calculator';
import Voetregel from '@/components/Voetregel';
import Calculator from './Calculator';
import { caoBlok } from '@/data/calculatorTitels';

/**
 * De pagina rond de calculator (ronde CALC): /proforma-loonstrook en /werkgeverslasten-berekenen,
 * naar calc-ontwerp/Main.dc.html en Werkgeverslasten.dc.html. Alleen de kop, de eerste alinea en
 * de titel verschillen; de calculator is voor beide dezelfde.
 *
 * AFWIJKING VAN HET ONTWERP, MET REDEN. De kop en de voet van het ontwerp zijn een schets; hier
 * staan de echte Nav en Footer uit layout.tsx, zoals op elke pagina van de site. De voetregel van
 * het ontwerp (handelsnaam, KvK, indicatie) staat er als eigen band direct boven (Voetregel).
 *
 * ONTWERP VERSIE 2 (18-12-2026): kleinere kop, de calculator direct onder de inleiding, en een blok
 * Zo rekenen we met een petrol rand.
 *
 * ONTWERP VERSIE 4 (ronde CALC3, calc-ontwerp-v4/PaginaWerknemer.dc.html en PaginaWerkgever.dc.html): alleen de kop
 * en een zin boven de rekenhulp. De pagina geeft mee voor wie de rekenhulp begint: /proforma-loonstrook op werknemer,
 * /werkgeverslasten-berekenen op werkgever. De kop is een vaste tekst en hangt niet aan EIGEN_CAO_IN_TITEL: in een kop
 * staat nergens "met je eigen cao". De metatitel en de beschrijving volgen de schakelaar wel, als voorheen.
 */

const BLOKKEN = [
  {
    h: 'Officiële tabellen',
    p: 'De loonheffing komt uit de loonbelastingtabellen van de Belastingdienst voor het gekozen jaar. De premies werknemersverzekeringen en de werkgeversheffing Zvw uit de percentages van dat jaar.',
  },
  caoBlok(),
  {
    h: 'Niets bewaard',
    p: 'Wat je invult, bewaren we niet. Alleen je e-mailadres, als je vraagt om de berekening te sturen.',
  },
];

export default async function CalculatorPagina({ h1, intro, pagina, rol }: { h1: string; intro: string; pagina: CalculatorPad; rol: 'werknemer' | 'werkgever' }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const { edges, sitekey } = calculatorOmgeving();
  return (
    <main id="main-content">
      {/* ONTWERP VERSIE 4 (CALC3): een korte kop en een zin, zodat de rekenhulp op 1440 bij 900 boven de vouw begint. */}
      <section className="px-5 pb-6 pt-24 md:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5">
          <h1 className="font-display text-[clamp(30px,3.4vw,44px)] font-extrabold leading-[1.08] tracking-[-0.025em] text-emma-ink">{h1}</h1>
          <p className="max-w-[62ch] text-lg leading-normal text-emma-ink-2">{intro}</p>
        </div>
      </section>

      <section className="px-5 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <Calculator edges={edges} sitekey={sitekey} nonce={nonce} pagina={pagina} rol={rol} />
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Zo rekenen we</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {BLOKKEN.map((b) => (
              <div key={b.h} className="border-t-2 border-emma-petrol pt-4">
                <h3 className="mb-2 font-display text-lg font-bold text-emma-ink">{b.h}</h3>
                <p className="text-[15px] leading-relaxed text-emma-ink-2">{b.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emma-petrol text-emma-creme">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-16 md:px-8 lg:px-10">
          <div className="max-w-[56ch]">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">
              Jij doet je werk. <span className="text-emma-coral">Emma de rest.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-emma-creme/75">
              Online bedrijfssoftware voor ondernemers met een team. Omzet en kosten naast elkaar, je personeel op één plek.
            </p>
          </div>
          <a
            className="group inline-flex items-center justify-center gap-2 rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px"
            href={SIGNUP_URL}
          >
            Start 14 dagen gratis
          </a>
        </div>
      </section>
      <Voetregel indicatie />
    </main>
  );
}
