import { headers } from 'next/headers';
import { SIGNUP_URL } from '@/data/modules';
import { calculatorOmgeving } from '@/lib/calculator';
import Calculator from './Calculator';

/**
 * De pagina rond de calculator (ronde CALC): /proforma-loonstrook en /werkgeverslasten-berekenen,
 * naar calc-ontwerp/Main.dc.html en Werkgeverslasten.dc.html. Alleen de kop, de eerste alinea en
 * de titel verschillen; de calculator is voor beide dezelfde.
 *
 * AFWIJKING VAN HET ONTWERP, MET REDEN. De kop en de voet van het ontwerp zijn een schets; hier
 * staan de echte Nav en Footer uit layout.tsx, zoals op elke pagina van de site.
 */

const BLOKKEN = [
  {
    h: 'Wat je ziet',
    p: 'Bruto loon uit de loontabel van je cao, de premies en reserveringen die jij als werkgever betaalt, en wat je medewerker ongeveer netto krijgt.',
  },
  {
    h: 'Met je eigen cao',
    p: "Alleen cao's waarvan de cijfers voor 2027 zijn nagekeken tegen de officiële bronnen staan in de lijst. Werk je zonder cao, kies dan Geen cao.",
  },
  {
    h: 'Wat we bewaren',
    p: 'Niets van wat je invult. Alleen je e-mailadres, als je wilt dat we de berekening sturen.',
  },
];

export default async function CalculatorPagina({ h1, intro, sub }: { h1: string; intro: string; sub: string }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const { edges, sitekey } = calculatorOmgeving();
  return (
    <main id="main-content">
      <section className="px-5 pb-8 pt-28 md:px-8 md:pt-36 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emma-coral" aria-hidden="true" />
            <span className="em-label text-emma-subtext">Gratis rekenhulp · zonder inloggen</span>
          </div>
          <h1 className="max-w-[18ch] font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-emma-ink md:text-5xl lg:text-6xl">{h1}</h1>
          <p className="max-w-[60ch] text-lg leading-relaxed text-emma-ink-2 md:text-[19px]">{intro}</p>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-emma-subtext">{sub}</p>
        </div>
      </section>

      <section className="px-5 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <Calculator edges={edges} sitekey={sitekey} nonce={nonce} />
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-[72px] lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {BLOKKEN.map((b) => (
            <div key={b.h} className="border-t-2 border-emma-coral pt-[18px]">
              <h2 className="mb-2 font-display text-xl font-bold text-emma-ink">{b.h}</h2>
              <p className="text-[15px] leading-relaxed text-emma-ink-2">{b.p}</p>
            </div>
          ))}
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
    </main>
  );
}
