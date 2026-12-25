import type { Metadata } from 'next';
import Image from 'next/image';
import Voetregel from '@/components/Voetregel';
import ModuleFaq from '@/components/ModuleFaq';
import { MODULES, SIGNUP_URL } from '@/data/modules';
import { BRANCHEPAKKET_LOS_SAMEN, BRANCHEPAKKET_PRIJS, formatPrice } from '@/data/packages';
import { FAQ } from '@/data/home';

/**
 * /salons (ronde CALC, herbouwd in CALC3-D): een landingspagina voor advertenties.
 *
 * EEN BOODSCHAP, EEN KNOP. `?boodschap=inzicht|portaal|personeel` kiest de kop, de eerste alinea, de schermafdruk en
 * welk blok vooraan staat; zonder of met een onbekende waarde is het inzicht. Overal dezelfde knop: de aanmelding.
 *
 * NIET IN DE SITEMAP EN NOINDEX: voor verkeer uit een advertentie, niet voor Google.
 *
 * WAT ER WAAR IS (nagekeken 25-12-2026, de tabel staat in .rCALC3-verslag.md, blok CALC3-D):
 *   - Er is GEEN koppeling met boekingssoftware. Omzet komt uit e-Boekhouden.nl of Moneybird, of uit een upload
 *     (WaaktUpload.tsx in de app: "Boekings- of kassasysteem" is een upload van een omzetoverzicht). De oude zin
 *     "Je afspraken staan in je boekingssoftware ... Emma zet ze op één scherm" is weg.
 *   - De kapperscao geldt niet voor elke salon (een schoonheidssalon valt er niet vanzelf onder). Het blok zegt
 *     daarom "volg je de kapperscao, dan ...".
 *   - Prijs en "los samen" uit packages.ts; de vier antwoorden uit de bestaande FAQ's (home.ts en modules.ts), niet
 *     opnieuw geschreven.
 *   - De afdrukken zijn de afdrukken van de modulepagina's (MODULE_SHOT), van demobedrijven.
 */

const SECTIE = 'px-5 md:px-8 lg:px-10';
const KNOP = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px';

const BOODSCHAPPEN = {
  inzicht: {
    kop: 'Je omzet en kosten op één scherm',
    alinea: 'Aan het eind van de maand weten wat er overblijft. Emma zet je omzet en je kosten naast elkaar. Jij doet je werk. Emma de rest.',
    beeld: '/assets/app/waakt.jpg',
    alt: 'Het scherm Resultaten van EmmaWaakt: omzet en winstmarge van de maand naast het doel, bij een demosalon.',
    blok: 'omzet',
  },
  portaal: {
    kop: 'Je team regelt het zelf',
    alinea: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Je medewerkers zien hun eigen gegevens, jij hoeft niets meer door te sturen.',
    beeld: '/assets/app/loont.jpg',
    alt: 'Het scherm Verlof en verzuim van EmmaLoont: twee verlofaanvragen die op je besluit wachten, bij een demosalon.',
    blok: 'team',
  },
  personeel: {
    kop: 'Personeel vinden in je regio',
    alinea: 'Een nieuwe collega nodig? Emma zoekt vakmensen bij jou in de buurt en houdt bij met wie je hebt gesproken.',
    beeld: '/assets/app/vindt.jpg',
    alt: 'Het scherm Personeel werven van EmmaVindt: kandidaten op een bord van nieuw tot match, bij een demobedrijf.',
    blok: 'personeel',
  },
} as const;

type Boodschap = keyof typeof BOODSCHAPPEN;

const BLOKKEN = [
  { id: 'omzet', h: 'Omzet en kosten naast elkaar', p: 'Koppel e-Boekhouden.nl of Moneybird, of upload je omzet- en kostenoverzicht als Excel, pdf of schermafdruk. Emma zet ze op één scherm, met je doel ernaast.' },
  { id: 'team', h: 'Je team op één plek', p: 'Contracten, verlof, verzuim en de loonstroken van je boekhouder op één plek. Volg je de kapperscao, dan staat die ernaast; volg je geen cao, dan werkt het net zo goed.' },
  { id: 'personeel', h: 'Personeel vinden', p: 'Emma zoekt binnen een straal die je zelf instelt naar vakmensen in je regio, uit het openbare KvK-register en openbare teampagina\'s. Iedereen staat op één bord, en voor het eerste bericht schrijft Emma een concept dat jij verstuurt.' },
] as const;

const STAPPEN = [
  { h: 'Maak een account', p: 'Met je e-mailadres. Daarna vul je je bedrijf in; Emma zoekt het op bij de KvK. Je vult je betaalgegevens in, en de eerste 14 dagen zijn gratis.' },
  { h: 'Koppel of upload je cijfers', p: 'Koppel e-Boekhouden.nl of Moneybird. Werk je zonder een van die twee, dan upload je je omzet- en kostenoverzicht.' },
  { h: 'Nodig je team uit', p: 'Zet je medewerkers erin en stuur ze een uitnodiging. Ze krijgen een eigen inlog voor hun contract, verlof en declaraties.' },
];

/** Een antwoord uit een bestaande FAQ, of een fout bij de build als de vraag verdwenen is. */
function antwoord(lijst: readonly { q: string; a: string }[], vraag: string): string {
  const a = lijst.find((x) => x.q === vraag)?.a;
  if (!a) throw new Error(`/salons: de vraag "${vraag}" staat niet meer in de FAQ waar het antwoord vandaan komt`);
  return a;
}

const VRAGEN = [
  {
    q: 'Moet ik mijn boekhouder of boekhoudpakket vervangen?',
    a: `${antwoord(FAQ.items, 'Moet ik mijn boekhoudsoftware vervangen?')} ${antwoord(MODULES.boekt.faq, 'Werkt het samen met mijn accountant?').replace(/^Ja\. /, '')}`,
  },
  { q: 'Maakt Emma loonstroken?', a: antwoord(MODULES.loont.faq, 'Vervangt het mijn salarisadministratie?') },
  { q: 'Wat gebeurt er na 14 dagen?', a: antwoord(FAQ.items, 'Wat gebeurt er na die 14 dagen?') },
  { q: 'Zien mijn medewerkers mijn omzet?', a: `Nee. ${antwoord(MODULES.loont.faq, 'Krijgen mijn medewerkers zelf toegang?').replace(/^Als je dat wilt\. /, '')}` },
];

export const metadata: Metadata = {
  title: 'Emma voor Salons',
  description: 'Emma voor Salons: je omzet en kosten op één scherm, je team op één plek en personeel vinden in je regio. 14 dagen gratis.',
  robots: { index: false, follow: true },
};

const PRIJSREGEL = `€ ${formatPrice(BRANCHEPAKKET_PRIJS)} per maand voor je hele team, exclusief btw · 14 dagen gratis · maandelijks opzegbaar`;
const AFSCHRIJVEN = 'Je vult je betaalgegevens meteen in. Er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets.';

export default async function Salons({ searchParams }: { searchParams: Promise<{ boodschap?: string | string[] }> }) {
  const ruw = (await searchParams).boodschap;
  const waarde = Array.isArray(ruw) ? ruw[0] : ruw;
  const k: Boodschap = waarde && waarde in BOODSCHAPPEN ? (waarde as Boodschap) : 'inzicht';
  const b = BOODSCHAPPEN[k];
  // De boodschap van de advertentie vooraan, de andere twee erachter in de vaste volgorde.
  const blokken = [...BLOKKEN.filter((x) => x.id === b.blok), ...BLOKKEN.filter((x) => x.id !== b.blok)];

  return (
    <main id="main-content">
      {/* 1 · HERO. Kop en knop boven de vouw op 1440x900 en 390x844; de afdruk naast de tekst, op een telefoon eronder. */}
      <section className={`bg-emma-petrol text-emma-creme ${SECTIE}`}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 pb-16 pt-24 md:pt-28 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:pb-20">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <span className="h-[7px] w-[7px] rounded-full bg-emma-coral" aria-hidden="true" />
              <span className="em-label text-emma-creme/80">Emma voor Salons</span>
            </div>
            <h1 className="max-w-[16ch] font-display text-[clamp(34px,5vw,60px)] font-extrabold leading-[1.02] tracking-[-.035em]">{b.kop}</h1>
            <p className="max-w-[46ch] text-[clamp(17px,1.6vw,20px)] leading-relaxed">{b.alinea}</p>
            <div className="mt-1 flex flex-col items-start gap-3">
              <a className={KNOP} href={SIGNUP_URL}>Start 14 dagen gratis</a>
              <span className="text-[13.5px] leading-relaxed text-emma-creme/80">{PRIJSREGEL}</span>
            </div>
          </div>
          <figure className="min-w-0">
            <div className="overflow-hidden rounded-emma-card border border-emma-creme/15 bg-emma-paper shadow-emma-pop">
              <div className="relative aspect-[1568/707] w-full">
                <Image src={b.beeld} alt={b.alt} fill priority sizes="(max-width: 1024px) 92vw, 52vw" className="object-cover object-left-top" />
              </div>
            </div>
            <figcaption className="mt-3 text-[13px] text-emma-creme/75">Echt scherm uit EmmaStudio, met voorbeeldgegevens van een demobedrijf.</figcaption>
          </figure>
        </div>
      </section>

      {/* 2 · WAT JE ERMEE DOET */}
      <section className={`${SECTIE} py-20`}>
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Wat je ermee doet</h2>
          <div className="mt-8 grid gap-7 md:grid-cols-3">
            {blokken.map((x) => (
              <div key={x.id} className="border-t-2 border-emma-petrol pt-[18px]">
                <h3 className="mb-2 font-display text-[21px] font-bold text-emma-ink">{x.h}</h3>
                <p className="text-[15.5px] leading-relaxed text-emma-ink-2">{x.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 · ZO BEGIN JE */}
      <section className={`border-y border-emma-line bg-emma-paper ${SECTIE} py-20`}>
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Zo begin je</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STAPPEN.map((s, i) => (
              <li key={s.h} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emma-petrol font-display text-base font-bold text-emma-creme" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-emma-ink">{s.h}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-emma-ink-2">{s.p}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4 · PAST HET BIJ WAT JE AL GEBRUIKT? */}
      <section className={`${SECTIE} py-20`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Past het bij wat je al gebruikt?</h2>
          <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">
            Emma koppelt met e-Boekhouden.nl en Moneybird. Een rechtstreekse koppeling met je boekingssoftware is er nog niet. Je uploadt je omzetoverzicht, en Emma leest het bedrag en de periode eruit. Jij controleert.
          </p>
        </div>
      </section>

      {/* 5 · PRIJS MET KNOP */}
      <section className={`bg-[#F4EADB] ${SECTIE}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-6 py-14">
          <div className="flex max-w-[60ch] flex-col gap-2">
            <div className="font-display text-[34px] font-extrabold tracking-[-.03em] text-emma-ink">
              € {formatPrice(BRANCHEPAKKET_PRIJS)}{' '}
              <span className="font-body text-[15px] font-normal tracking-normal text-emma-subtext">per maand, exclusief btw</span>
            </div>
            <p className="text-[15.5px] leading-relaxed text-emma-ink-2">
              Alle zes modules, voor je hele team. Los kosten ze samen € {formatPrice(BRANCHEPAKKET_LOS_SAMEN)}.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2">
            <a className={KNOP} href={SIGNUP_URL}>Start 14 dagen gratis</a>
            <p className="max-w-[44ch] text-sm leading-relaxed text-emma-ink-2">{AFSCHRIJVEN}</p>
          </div>
        </div>
      </section>

      {/* 6 · VIER VRAGEN */}
      <section className={`${SECTIE} py-20`}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Vragen</h2>
          <ModuleFaq items={VRAGEN} />
        </div>
      </section>

      {/* 7 · SLOT */}
      <section className={`bg-emma-petrol text-emma-creme ${SECTIE}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 py-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">Jij doet je werk. Emma de rest.</h2>
          <a className={KNOP} href={SIGNUP_URL}>Start 14 dagen gratis</a>
        </div>
      </section>
      <Voetregel />
    </main>
  );
}
