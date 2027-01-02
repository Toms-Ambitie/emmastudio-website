import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Voetregel from '@/components/Voetregel';
import ModuleFaq from '@/components/ModuleFaq';
import VasteAanmeldknop from '@/components/VasteAanmeldknop';
import { BRANCHEPAKKET_LOS_SAMEN, BRANCHEPAKKET_PRIJS, PACKAGES, formatPrice } from '@/data/packages';
import { LAUNCHED } from '@/data/modules';
import type { Branchepagina } from '@/data/branchepaginas';
import { OG_IMAGES } from '@/lib/og';
import { ORGANISATIE, SITE } from '@/lib/schema';

/**
 * De opbouw van de branchepagina's /salons, /horeca en /installateurs (ronde LANDING, 26-12-2026).
 *
 * Dit is de markup die tot en met CALC3-D letterlijk in src/app/salons/page.tsx stond, ongewijzigd verplaatst, zodat de
 * drie pagina's 1-op-1 dezelfde opbouw en vormgeving hebben (Claude Design, canvas "EmmaStudio calculator en
 * salonpagina", artboard Salons). Alleen de tekst, de afdrukken en de branchetint van de prijsband verschillen; die
 * komen uit src/data/branchepaginas.ts. Geen nieuwe onderdelen: hero, drie blokken, drie stappen, de alinea over wat je
 * al gebruikt, de prijs met knop, vier vragen (ModuleFaq) en het slot, met Voetregel eronder.
 */

const SECTIE = 'px-5 md:px-8 lg:px-10';
const KNOP = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-emma-btn bg-emma-coral-strong px-7 py-3.5 text-base font-semibold text-white transition-all hover:bg-emma-coral-deep active:translate-y-px';

/** CONVERSIE1 (2-1-2027): de regel onder de eerste knop, op alle drie de pagina's en bij alle boodschappen. */
const PRIJSREGEL = `Je vult je betaalgegevens in, maar betaalt pas vanaf dag 15: €\u00a0${formatPrice(BRANCHEPAKKET_PRIJS)} per maand voor je hele team, exclusief btw. Eerder stoppen kost niets.`;
const KNOP_RUSTIG = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-emma-btn border border-emma-creme/45 px-7 py-3 text-base font-semibold text-emma-creme transition-colors hover:border-emma-creme hover:bg-emma-creme/10';
const AFSCHRIJVEN = 'Je vult je betaalgegevens meteen in. Er wordt pas op dag 15 iets afgeschreven. Zeg je eerder op, dan betaal je niets.';

/**
 * Gestructureerde gegevens (LANDING2): het pakket als SoftwareApplication met één aanbod, en het kruimelpad
 * Home > Pakketten > pakket. Alleen wat de pagina zelf zegt: het bedrag komt uit BRANCHEPAKKET_PRIJS, per maand en
 * exclusief btw. Geen reviews en geen beoordeling. InStock alleen als het pakket echt te koop is (purchasable in
 * packages.ts, volgt plans.purchasable op prod) en de aanmelding open staat; anders PreOrder, zoals op de modulepagina's.
 */
function brancheJsonLd(pagina: Branchepagina) {
  const pakket = PACKAGES.find((p) => p.name === pagina.label);
  if (!pakket) throw new Error(`branchepagina ${pagina.pad}: "${pagina.label}" staat niet in PACKAGES`);
  const url = `${SITE}${pagina.pad}`;
  const koopbaar = pakket.purchasable && LAUNCHED;
  const prijs = BRANCHEPAKKET_PRIJS.toFixed(2);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}#software`,
        name: pagina.label,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'nl-NL',
        description: pagina.beschrijving,
        url,
        offers: {
          '@type': 'Offer',
          price: prijs,
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: prijs,
            priceCurrency: 'EUR',
            valueAddedTaxIncluded: false,
            billingDuration: 'P1M',
            unitText: 'per maand',
          },
          availability: koopbaar ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
          url: koopbaar ? pagina.aanmeldUrl : url,
        },
        publisher: ORGANISATIE,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Pakketten', item: `${SITE}/pakketten` },
          { '@type': 'ListItem', position: 3, name: pagina.label, item: url },
        ],
      },
    ],
  };
}

export default function BranchePagina({ pagina, boodschap }: { pagina: Branchepagina; boodschap?: string }) {
  const k = boodschap && boodschap in pagina.boodschappen ? boodschap : pagina.standaard;
  const b = pagina.boodschappen[k];
  // De boodschap vooraan, de andere blokken erachter in de vaste volgorde.
  const blokken = [...pagina.blokken.filter((x) => x.id === b.blok), ...pagina.blokken.filter((x) => x.id !== b.blok)];
  const aanmelden = pagina.aanmeldUrl;
  const rondkijken = pagina.rondkijken.length > 0;

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(brancheJsonLd(pagina)) }} />
      {/* 1 · HERO. Kop en knop boven de vouw op 1440x900 en 390x844; de afdruk naast de tekst, op een telefoon eronder. */}
      <section className={`bg-emma-petrol text-emma-creme ${SECTIE}`}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 pb-16 pt-24 md:pt-28 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:pb-20">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <span className="h-[7px] w-[7px] rounded-full bg-emma-coral" aria-hidden="true" />
              <span className="em-label text-emma-creme/80">{pagina.label}</span>
            </div>
            <h1 className="max-w-[16ch] font-display text-[clamp(34px,5vw,60px)] font-extrabold leading-[1.02] tracking-[-.035em]">{b.kop}</h1>
            <p className="max-w-[46ch] text-[clamp(17px,1.6vw,20px)] leading-relaxed">{b.alinea}</p>
            <div className="mt-1 flex flex-col items-start gap-3">
              <a className={KNOP} href={aanmelden} data-cta="hero">Start 14 dagen gratis</a>
              <span className="max-w-[46ch] text-[13.5px] leading-relaxed text-emma-creme/80">{PRIJSREGEL}</span>
              {/* CONVERSIE1, punt 4: rustig, geen coral; schuift naar het blok met de schermen. Geen formulier. */}
              {rondkijken && <a className={KNOP_RUSTIG} href="#kijk-rond" data-cta="kijk-rond">Kijk eerst rond</a>}
            </div>
          </div>
          <figure className="min-w-0">
            {/* CONVERSIE1, punt 5: op een telefoon een afdruk op telefoonbreedte als die er is; de desktop blijft gelijk. */}
            {b.beeldTelefoon && (
              <div className="mx-auto max-w-[340px] overflow-hidden rounded-emma-card border border-emma-creme/15 bg-emma-paper shadow-emma-pop md:hidden">
                <Image src={b.beeldTelefoon.src} alt={b.beeldTelefoon.alt} width={b.beeldTelefoon.breedte} height={b.beeldTelefoon.hoogte} priority sizes="340px" className="h-auto w-full" />
              </div>
            )}
            <div className={`overflow-hidden rounded-emma-card border border-emma-creme/15 bg-emma-paper shadow-emma-pop ${b.beeldTelefoon ? 'max-md:hidden' : ''}`}>
              <div className="relative aspect-[1568/707] w-full">
                <Image src={b.beeld} alt={b.alt} fill priority sizes="(max-width: 1024px) 92vw, 52vw" className="object-cover object-left-top" />
              </div>
            </div>
            <figcaption className="mt-3 text-[13px] text-emma-creme/75">Echt scherm uit EmmaStudio, met voorbeeldgegevens van een demobedrijf.</figcaption>
          </figure>
        </div>
      </section>

      {/* 1b · BEWIJS (CONVERSIE1, punt 6): direct onder het eerste blok. Geen quote en geen foto. */}
      <section className={`${SECTIE} pt-14 md:pt-16`}>
        <div className="mx-auto max-w-7xl">
          <div className="max-w-[68ch] rounded-emma-card border border-emma-line bg-emma-paper p-6 shadow-emma-card md:p-8">
            <h2 className="font-display text-[24px] font-bold tracking-[-0.02em] text-emma-ink md:text-[28px]">{pagina.bewijs.kop}</h2>
            <p className="mt-3 text-base leading-relaxed text-emma-ink-2">{pagina.bewijs.tekst}</p>
          </div>
        </div>
      </section>

      {/* 1c · KIJK EERST ROND (CONVERSIE1, punt 4): vier echte schermen op telefoonbreedte, met een veeg op een telefoon
           en naast elkaar op een groter scherm. Alleen schermafdrukken; staat er niets in de data, dan is het blok weg. */}
      {rondkijken && (
        <section id="kijk-rond" className={`${SECTIE} scroll-mt-24 pt-16`} aria-labelledby="kijk-rond-kop">
          <div className="mx-auto max-w-7xl">
            <h2 id="kijk-rond-kop" className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Kijk eerst rond</h2>
            <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-emma-ink-2">Dit zijn echte schermen uit EmmaStudio, met voorbeeldgegevens van een demobedrijf.</p>
            <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0" role="list">
              {pagina.rondkijken.map((x) => (
                <li key={x.titel} className="w-[78%] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none">
                  <figure>
                    <div className="overflow-hidden rounded-emma-card border border-emma-line bg-emma-paper shadow-emma-card">
                      <Image src={x.src} alt={x.alt} width={x.breedte} height={x.hoogte} sizes="(max-width: 768px) 78vw, 24vw" className="h-auto w-full" />
                    </div>
                    <figcaption className="mt-3">
                      <span className="block font-display text-lg font-bold text-emma-ink">{x.titel}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-emma-ink-2">{x.zin}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <a className={KNOP} href={aanmelden} data-cta="rondkijken">Start 14 dagen gratis</a>
            </div>
          </div>
        </section>
      )}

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
          {/* Naar het kennisbankartikel over deze branche (ronde LANDING); dat artikel linkt terug. */}
          <p className="mt-8 text-[15.5px] leading-relaxed text-emma-ink-2">
            Meer lezen: <Link href={pagina.verderLezen.href} className="font-medium text-emma-coral-strong underline underline-offset-2">{pagina.verderLezen.tekst}</Link>
          </p>
        </div>
      </section>

      {/* 3 · ZO BEGIN JE */}
      <section className={`border-y border-emma-line bg-emma-paper ${SECTIE} py-20`}>
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Zo begin je</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {pagina.stappen.map((s, i) => (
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
            {pagina.pastHet}
          </p>
        </div>
      </section>

      {/* 5 · PRIJS MET KNOP. De achtergrond is de branchetint (brandbook v2.1, p. 13). */}
      <section className={`${pagina.prijsband} ${SECTIE}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-6 py-14">
          <div className="flex max-w-[60ch] flex-col gap-2">
            <div className="font-display text-[34px] font-extrabold tracking-[-.03em] text-emma-ink">
              € {formatPrice(BRANCHEPAKKET_PRIJS)}{' '}
              <span className={`font-body text-[15px] font-normal tracking-normal ${pagina.prijsbandSubtekst}`}>per maand, exclusief btw</span>
            </div>
            <p className="text-[15.5px] leading-relaxed text-emma-ink-2">
              Alle zes modules, voor je hele team. Los kosten ze samen € {formatPrice(BRANCHEPAKKET_LOS_SAMEN)}.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2">
            <a className={KNOP} href={aanmelden} data-cta="prijs">Start 14 dagen gratis</a>
            <p className="max-w-[44ch] text-sm leading-relaxed text-emma-ink-2">{AFSCHRIJVEN}</p>
          </div>
        </div>
      </section>

      {/* 6 · VIER VRAGEN */}
      <section className={`${SECTIE} py-20`}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <h2 className="font-display text-[28px] font-bold tracking-[-0.02em] text-emma-ink">Vragen</h2>
          <ModuleFaq items={pagina.vragen} />
        </div>
      </section>

      {/* 7 · SLOT */}
      <section className={`bg-emma-petrol text-emma-creme ${SECTIE}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 py-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">Jij doet je werk. Emma de rest.</h2>
          <a className={KNOP} href={aanmelden} data-cta="slot">Start 14 dagen gratis</a>
        </div>
      </section>
      <Voetregel />
      <VasteAanmeldknop href={aanmelden} />
    </main>
  );
}

/** Title, description, canonical en robots van een branchepagina. De canonical is altijd de kale URL, zodat
 *  ?boodschap= en utm-parameters niet als aparte pagina tellen (ronde LANDING). */
export function brancheMetadata(pagina: Branchepagina): Metadata {
  const url = `https://www.emmastudio.nl${pagina.pad}`;
  return {
    title: pagina.titel,
    description: pagina.beschrijving,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: 'website', url, title: pagina.titel, description: pagina.beschrijving, images: OG_IMAGES },
  };
}
