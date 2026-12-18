import type { Metadata } from 'next';
import Image from 'next/image';
import Voetregel from '@/components/Voetregel';
import { SIGNUP_URL } from '@/data/modules';
import { BRANCHEPAKKET_PRIJS, formatPrice } from '@/data/packages';

/**
 * /salons (ronde CALC): een landingspagina voor advertenties, naar calc-ontwerp/Salons.dc.html.
 *
 * EEN BOODSCHAP, EEN KNOP. `?boodschap=inzicht|portaal|personeel` kiest de kop en de eerste alinea;
 * zonder of met een onbekende waarde is het inzicht. De teksten staan letterlijk zoals in de
 * renderVals van het ontwerp.
 *
 * NIET IN DE SITEMAP EN NOINDEX: de pagina is voor verkeer uit een advertentie, niet voor Google,
 * en drie varianten van dezelfde pagina zouden elkaar beconcurreren.
 *
 * WAT ER WAAR IS, GEMETEN VOOR HET BOUWEN (18-12-2026):
 *   - Emma voor Salons kost BRANCHEPAKKET_PRIJS per maand, exclusief btw, en bevat alle zes modules
 *     die te koop zijn (src/data/packages.ts, prijsbesluit 11-12-2026, purchasable op prod).
 *   - De knop gaat naar de aanmelding (SIGNUP_URL). Daar maak je een account; het abonnement en de
 *     proef van 14 dagen kies je daarna in de app. De aanmelding kent geen pakketkeuze in het adres,
 *     dus de knop belooft niet dat Salons al gekozen staat.
 *   - "Maandelijks opzegbaar" staat ook op /over en op de modulepagina's.
 */

const TEKSTEN = {
  inzicht: [
    'Je omzet en kosten op één scherm',
    'Aan het eind van de maand weten wat er overblijft. Emma zet je omzet en kosten naast elkaar, uit je eigen boekhoudpakket. Jij doet je werk. Emma de rest.',
  ],
  portaal: [
    'Je team regelt het zelf',
    'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Je medewerkers zien hun eigen gegevens, jij hoeft niets meer door te sturen.',
  ],
  personeel: [
    'Personeel vinden in je regio',
    'Een nieuwe collega nodig? Emma zoekt vakmensen bij jou in de buurt en houdt bij met wie je hebt gesproken.',
  ],
} as const;

type Boodschap = keyof typeof TEKSTEN;

export const metadata: Metadata = {
  title: 'Emma voor Salons',
  description: 'Emma voor Salons: je omzet en kosten op één scherm, je team op één plek en personeel vinden in je regio. 14 dagen gratis.',
  robots: { index: false, follow: true },
};

const BLOKKEN = [
  { h: 'Omzet en kosten naast elkaar', p: 'Je afspraken staan in je boekingssoftware, je kosten in je boekhouding. Emma zet ze op één scherm.' },
  { h: 'Je team op één plek', p: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder. Met je eigen cao ernaast.' },
  { h: 'Personeel vinden', p: 'Vakmensen bij jou in de buurt, en bijhouden met wie je hebt gesproken.' },
];

export default async function Salons({ searchParams }: { searchParams: Promise<{ boodschap?: string | string[] }> }) {
  const ruw = (await searchParams).boodschap;
  const waarde = Array.isArray(ruw) ? ruw[0] : ruw;
  const k: Boodschap = waarde && waarde in TEKSTEN ? (waarde as Boodschap) : 'inzicht';
  const [kop, alinea] = TEKSTEN[k];

  return (
    <main id="main-content">
      <section className="relative flex min-h-[620px] items-center overflow-hidden">
        <Image src="/assets/organized-desk.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(100deg, rgba(10,47,42,.86) 0%, rgba(10,47,42,.7) 45%, rgba(10,47,42,.3) 100%)' }}
          aria-hidden="true"
        />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-[22px] px-5 pb-24 pt-32 text-emma-creme md:px-8 md:pt-36 lg:px-10">
          <div className="flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] rounded-full bg-emma-coral" aria-hidden="true" />
            <span className="em-label text-emma-creme/75">Emma voor Salons</span>
          </div>
          <h1 className="max-w-[16ch] font-display text-[clamp(38px,5.6vw,68px)] font-extrabold leading-none tracking-[-.035em]">{kop}</h1>
          <p className="max-w-[46ch] text-[clamp(18px,1.8vw,21px)] leading-relaxed">{alinea}</p>
          <div className="mt-2 flex flex-wrap items-center gap-[18px]">
            <a
              className="inline-flex items-center justify-center gap-2 rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px"
              href={SIGNUP_URL}
            >
              Start 14 dagen gratis
            </a>
            <span className="font-mono text-[12.5px] text-emma-creme/75">14 dagen gratis · daarna maandelijks opzegbaar</span>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 md:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-3">
          {BLOKKEN.map((b) => (
            <div key={b.h} className="border-t-2 border-emma-coral pt-[18px]">
              <h2 className="mb-2 font-display text-[21px] font-bold text-emma-ink">{b.h}</h2>
              <p className="text-[15.5px] leading-relaxed text-emma-ink-2">{b.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#F4EADB]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-10 gap-y-[18px] px-5 py-14 md:px-8 lg:px-10">
          <div className="font-display text-[34px] font-extrabold tracking-[-.03em] text-emma-ink">
            € {formatPrice(BRANCHEPAKKET_PRIJS)}{' '}
            <span className="font-body text-[15px] font-normal tracking-normal text-emma-subtext">per maand, exclusief btw</span>
          </div>
          <p className="max-w-[60ch] text-[15.5px] leading-relaxed text-emma-ink-2">
            Emma voor Salons: alle zes modules, voor je hele team. Veertien dagen gratis, daarna maandelijks opzegbaar.
          </p>
        </div>
      </section>
      <Voetregel />
    </main>
  );
}
