import Link from 'next/link';
import { headers } from 'next/headers';
import { SIGNUP_URL } from '@/data/modules';
import { calculatorOmgeving, type CalculatorPad } from '@/lib/calculator';
import { calculatorLijst, caoNamen } from '@/lib/calculatorLijst';
import Voetregel from '@/components/Voetregel';
import ModuleFaq from '@/components/ModuleFaq';
import { ORGANISATIE } from '@/lib/schema';
import Calculator from './Calculator';
import { caoBlok } from '@/data/calculatorTitels';
import { WERKGEVER, WERKNEMER, type Vraag } from '@/data/calculatorPaginas';
import { JAAR, PREMIES, VOORBEELD_WERKGEVER, VOORBEELD_WERKNEMER, euro, procent } from '@/data/calculatorVoorbeelden';

/**
 * De pagina rond de calculator (ronde CALC): /proforma-loonstrook en /werkgeverslasten-berekenen.
 *
 * ONTWERP VERSIE 4 (ronde CALC3): boven de rekenhulp alleen een kop en een zin, zodat hij boven de vouw begint.
 *
 * RONDE CALC3-D: onder de rekenhulp een eigen inhoud per pagina (de teksten in src/data/calculatorPaginas.ts, de
 * getallen in src/data/calculatorVoorbeelden.ts), een FAQ met dezelfde vragen in de JSON-LD, en een band die bij de
 * bezoeker past. De lijst van de rekenhulp komt van de server (src/lib/calculatorLijst.ts); daaruit komt ook de zin
 * met de cao's onder "Zo rekenen we", dus die wordt nooit met de hand bijgehouden.
 */

const SITE = 'https://www.emmastudio.nl';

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

const H2 = 'font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink';
const SECTIE = 'px-5 md:px-8 lg:px-10';
const LINK = 'font-medium text-emma-coral-strong underline underline-offset-2';

/** "Je rekent zonder cao, of met een van deze cao's: A, B (voorlopig) en C." Uit de lijst van de rekenhulp. Leeg als de
 *  server de lijst niet had: dan staat de zin er niet, in plaats van een lijst die met de hand is bijgehouden. */
function caoZin(namen: { naam: string; voorlopig: boolean }[], jaar: number): string | null {
  if (!namen.length) return null;
  // Staat bij elke cao Voorlopig, dan een keer na de lijst in plaats van elf keer erachter (CALC3-D, opmerking van de lead).
  const allemaal = namen.length > 1 && namen.every((c) => c.voorlopig);
  const delen = namen.map((c) => (c.voorlopig && !allemaal ? `${c.naam} (voorlopig)` : c.naam));
  const lijst = delen.length === 1 ? delen[0] : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`;
  // Wat Voorlopig betekent, zegt het blok "Per cao" er direct boven al.
  return `Je rekent zonder cao, of met een van deze cao's: ${lijst}.${allemaal ? ` Bij al deze cao's zijn een of meer cijfers voor ${jaar} nog voorlopig.` : ''}`;
}

function jsonLd(pagina: CalculatorPad, naam: string, beschrijving: string, vragen: Vraag[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${SITE}${pagina}#rekenhulp`,
        name: naam,
        url: `${SITE}${pagina}`,
        description: beschrijving,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: 'nl-NL',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
        publisher: ORGANISATIE,
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}${pagina}#faq`,
        mainEntity: vragen.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
}

function Tabel({ kop, rijen, kolommen, onder, tekst = false }: {
  kop: string; kolommen?: string[]; rijen: { label: string; waarden: string[]; zwaar?: boolean }[]; onder?: React.ReactNode;
  /** Waarden zijn zinnen (de premietabel): links uitgelijnd en afbrekend. Anders bedragen: rechts en op één regel. */
  tekst?: boolean;
}) {
  const cel = tekst ? 'px-3 py-3 text-left sm:px-5' : 'whitespace-nowrap px-3 py-3 text-right em-num sm:px-5';
  return (
    <div className="overflow-x-auto rounded-emma-card border border-emma-line bg-emma-paper">
      <table className="w-full border-collapse text-sm sm:text-[15px]">
        <caption className="sr-only">{kop}</caption>
        {kolommen && (
          <thead>
            <tr className="border-b border-emma-line text-left text-sm text-emma-subtext">
              <th scope="col" className="px-3 py-3 font-medium sm:px-5"><span className="sr-only">Post</span></th>
              {kolommen.map((k) => <th key={k} scope="col" className="px-5 py-3 text-right font-medium">{k}</th>)}
            </tr>
          </thead>
        )}
        <tbody>
          {rijen.map((r) => (
            <tr key={r.label} className={r.zwaar ? 'border-t-2 border-emma-ink font-semibold text-emma-ink' : 'border-t border-emma-line text-emma-ink-2 first:border-t-0'}>
              <th scope="row" className="px-3 py-3 text-left align-top font-[inherit] sm:px-5">{r.label}</th>
              {r.waarden.map((w, i) => <td key={i} className={cel}>{w}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {onder && <div className="border-t border-emma-line px-3 py-4 sm:px-5 text-sm leading-relaxed text-emma-subtext">{onder}</div>}
    </div>
  );
}

export default async function CalculatorPagina({ h1, intro, pagina, rol, naam, beschrijving }: {
  h1: string; intro: string; pagina: CalculatorPad; rol: 'werknemer' | 'werkgever';
  /** Voor de JSON-LD: de naam en de beschrijving van de rekenhulp (de metatitel en -beschrijving). */
  naam: string; beschrijving: string;
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const { edges, sitekey } = calculatorOmgeving();
  const lijst = await calculatorLijst(edges);
  // Het jaar van de lijst (het nieuwste dat de rekenhulp kent), anders het jaar van de voorbeelden.
  const zin = caoZin(caoNamen(lijst), lijst?.jaren.length ? Math.max(...lijst.jaren) : JAAR);
  const werkgever = rol === 'werkgever';
  const vragen = werkgever ? WERKGEVER.vragen : WERKNEMER.vragen;
  const w = VOORBEELD_WERKNEMER;
  const v = VOORBEELD_WERKGEVER;

  return (
    <main id="main-content">
      <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(pagina, naam, beschrijving, vragen)) }} />
      {/* ONTWERP VERSIE 4 (CALC3): een korte kop en een zin, zodat de rekenhulp op 1440 bij 900 boven de vouw begint. */}
      <section className={`${SECTIE} pb-6 pt-24`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5">
          <h1 className="font-display text-[clamp(30px,3.4vw,44px)] font-extrabold leading-[1.08] tracking-[-0.025em] text-emma-ink">{h1}</h1>
          <p className="max-w-[62ch] text-lg leading-normal text-emma-ink-2">{intro}</p>
        </div>
      </section>

      <section className={SECTIE}>
        <div className="mx-auto max-w-7xl">
          <Calculator edges={edges} sitekey={sitekey} nonce={nonce} pagina={pagina} rol={rol} beginLijst={lijst} />
        </div>
      </section>

      {werkgever ? (
        <>
          <section className={`${SECTIE} pt-16`}>
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
              <div className="flex flex-col gap-4">
                <h2 className={H2}>{WERKGEVER.kosten.kop}</h2>
                <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">{WERKGEVER.kosten.tekst}</p>
                <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">
                  Je medewerker kan zelf ook uitrekenen wat er netto overblijft, met de <Link href="/proforma-loonstrook" className={LINK}>proforma loonstrook</Link>.
                </p>
              </div>
              <Tabel
                kop={`Loonkosten bij ${euro(3000, false)} bruto per maand in ${JAAR}`}
                kolommen={['Vast contract', 'Tijdelijk of oproep']}
                rijen={[
                  { label: 'Brutoloon', waarden: [euro(v.vast.brutoloon), euro(v.flex.brutoloon)] },
                  { label: 'WW (AWf)', waarden: [euro(v.vast.awf), euro(v.flex.awf)] },
                  { label: 'WAO/WIA (Aof)', waarden: [euro(v.vast.aof), euro(v.flex.aof)] },
                  { label: 'Kinderopvang (Wko)', waarden: [euro(v.vast.wko), euro(v.flex.wko)] },
                  { label: 'Zorgverzekeringswet (Zvw)', waarden: [euro(v.vast.zvw), euro(v.flex.zvw)] },
                  { label: 'Vakantiegeld 8%', waarden: [euro(v.vast.vakantiegeld), euro(v.flex.vakantiegeld)] },
                  { label: 'Premies over het vakantiegeld', waarden: [euro(v.vast.premiesVakantiegeld), euro(v.flex.premiesVakantiegeld)] },
                  { label: 'Loonkosten per maand', waarden: [euro(v.vast.perMaand), euro(v.flex.perMaand)], zwaar: true },
                  { label: 'Loonkosten per jaar', waarden: [euro(v.vast.perJaar), euro(v.flex.perJaar)] },
                ]}
                onder={`Gerekend voor ${JAAR}: 40 uur per week, 30 jaar, zonder cao, als kleine werkgever.`}
              />
            </div>
          </section>

          <section className={`${SECTIE} pt-16`}>
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
              <div className="flex flex-col gap-4">
                <h2 className={H2}>{WERKGEVER.premies.kop}</h2>
                <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">
                  Deze premies betaal je als werkgever boven op het brutoloon. De rekenhulp rekent met precies deze percentages.
                </p>
              </div>
              <Tabel
                kop={`Werkgeverspremies ${JAAR}`}
                tekst
                rijen={[
                  { label: 'WW (AWf)', waarden: [`${procent(PREMIES.awfLaag)} bij een vast contract op papier, ${procent(PREMIES.awfHoog)} bij tijdelijk of oproep`] },
                  { label: 'WAO/WIA (Aof)', waarden: [`${procent(PREMIES.aofKlein)} voor een kleine werkgever, ${procent(PREMIES.aofGroter)} voor een grotere`] },
                  { label: 'Kinderopvang (Wko)', waarden: [procent(PREMIES.wko)] },
                  { label: 'Zorgverzekeringswet (Zvw)', waarden: [procent(PREMIES.zvw)] },
                  { label: 'Werkhervattingskas (Whk)', waarden: ['Verschilt per sector en bedrijf'] },
                ]}
                onder={<>Klein is een werkgever met een premieloonsom tot en met {euro(PREMIES.kleinTotEnMet, false)} in {PREMIES.peiljaarGrootte}. Bronnen: {PREMIES.bronnen.join('; ')}.</>}
              />
            </div>
          </section>

          <section className={`${SECTIE} pt-16`}>
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              <h2 className={H2}>{WERKGEVER.nietErin.kop}</h2>
              <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">{WERKGEVER.nietErin.tekst}</p>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className={`${SECTIE} pt-16`}>
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              <h2 className={H2}>{WERKNEMER.watIs.kop}</h2>
              <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">{WERKNEMER.watIs.tekst}</p>
              <p className="max-w-[62ch] text-base leading-relaxed text-emma-ink-2">
                Ben je werkgever? Dan zie je met dezelfde rekenhulp wat een medewerker je kost: <Link href="/werkgeverslasten-berekenen" className={LINK}>werkgeverslasten berekenen</Link>.
              </p>
            </div>
          </section>

          <section className={`${SECTIE} pt-16`}>
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
              <h2 className={H2}>Voorbeeld: {euro(w.brutoloon, false)} bruto per maand</h2>
              <Tabel
                kop={`Voorbeeld: ${euro(w.brutoloon, false)} bruto per maand`}
                rijen={[
                  { label: 'Brutoloon', waarden: [euro(w.brutoloon)] },
                  { label: 'Loonheffing', waarden: [`− ${euro(w.loonheffing)}`] },
                  { label: 'Netto per maand', waarden: [euro(w.netto)], zwaar: true },
                ]}
                onder={`Gerekend voor ${JAAR}: 40 uur per week, 30 jaar, met loonheffingskorting, zonder cao en zonder pensioenpremie. Bouw je pensioen op, dan houd je per maand minder over. Vakantiegeld, hier ${euro(w.vakantiegeldPerMaand)} bruto per maand, komt er los bij.`}
              />
            </div>
          </section>
        </>
      )}

      <section className={`${SECTIE} py-16`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <h2 className={H2}>Zo rekenen we</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {BLOKKEN.map((b) => (
              <div key={b.h} className="border-t-2 border-emma-petrol pt-4">
                <h3 className="mb-2 font-display text-lg font-bold text-emma-ink">{b.h}</h3>
                <p className="text-[15px] leading-relaxed text-emma-ink-2">{b.p}</p>
              </div>
            ))}
          </div>
          {zin && <p className="max-w-[80ch] text-[15px] leading-relaxed text-emma-ink-2">{zin}</p>}
        </div>
      </section>

      <section className={`${SECTIE} pb-16`}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <div>
            <h2 className={H2}>Veelgestelde vragen</h2>
            <p className="mt-4 text-base leading-relaxed text-emma-ink-2">Staat je vraag er niet bij? Mail naar <a className={LINK} href="mailto:info@emmastudio.nl">info@emmastudio.nl</a>.</p>
          </div>
          <ModuleFaq items={vragen} />
        </div>
      </section>

      {/* De zijmarge staat buiten de max-breedte, net als bij de secties erboven: zo begint de band op dezelfde lijn. */}
      <section className={`bg-emma-petrol text-emma-creme ${SECTIE}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 py-16">
          <div className="max-w-[56ch]">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">{werkgever ? WERKGEVER.band.kop : WERKNEMER.band.kop}</h2>
            <p className="mt-3 text-base leading-relaxed text-emma-creme/80">{werkgever ? WERKGEVER.band.tekst : WERKNEMER.band.tekst}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {werkgever ? (
                <a data-cta="slot" className="inline-flex min-h-11 items-center justify-center rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px" href={SIGNUP_URL}>
                  Start 14 dagen gratis
                </a>
              ) : (
                <Link className="inline-flex min-h-11 items-center justify-center rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px" href={WERKNEMER.band.knop.href}>
                  {WERKNEMER.band.knop.label}
                </Link>
              )}
              <Link className="inline-flex min-h-11 items-center text-base font-semibold text-emma-creme underline underline-offset-4 hover:text-white" href={werkgever ? WERKGEVER.band.link.href : WERKNEMER.band.link.href}>
                {werkgever ? WERKGEVER.band.link.label : WERKNEMER.band.link.label}
              </Link>
            </div>
            {werkgever && <p className="text-sm text-emma-creme/80">{WERKGEVER.band.klein}</p>}
          </div>
        </div>
      </section>
      <Voetregel indicatie />
    </main>
  );
}
