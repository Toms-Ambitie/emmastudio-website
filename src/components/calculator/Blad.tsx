'use client';

import { useId, useState } from 'react';
import s from './Blad.module.css';

/**
 * DE PROFORMA LOONSTROOK EN DE LOONKOSTEN OP HET SCHERM (ronde CALC4).
 *
 * Het model komt van de edge (`bladen` in het antwoord van proforma-openbaar, gebouwd door packages/proformablad/blad.ts
 * in de app). Dezelfde rijen, dezelfde kolommen en dezelfde tekst als de pdf: hier wordt niets berekend en niets anders
 * genoemd. Het verschil met de pdf zit alleen in de vorm:
 *
 *   * BREED (de uitkomst is 640 px of meer): de volledige tabel, zoals op het vel.
 *   * SMAL (een telefoon): alleen de kolommen met `smal` (bij de loonstrook Omschrijving, Betaling en Inhouding; bij de
 *     loonkosten Omschrijving en Per maand). De rest van een regel staat eronder, open te klappen met de knop in de regel.
 *     Er is dan nooit iets om horizontaal te schuiven.
 *   * DE UITLEG PER REGEL staat onder dezelfde knop (breed een vraagteken).
 *
 * Een schermlezer leest een echte tabel: een kop per kolom (scope col), de omschrijving als kop van de rij (scope row),
 * een groep als kop over de hele breedte. De knop zegt wat hij opent (aria-expanded, aria-controls).
 */

export type BladKolom = {
  sleutel: 'omschrijving' | 'aantal' | 'grondslag' | 'betaling' | 'inhouding' | 'lvl' | 'premies' | 'pct' | 'maand' | 'jaar';
  kop: string[];
  smal: boolean;
};
export type BladRij = { soort: 'groep' | 'regel' | 'sub' | 'leeg' | 'totaal'; cellen: (string | null)[]; uitleg?: string };
export type BladPaar = { label: string; waarde: string };
export type Blad = {
  versie: 5;
  soort: 'loonstrook' | 'loonkosten';
  titel: string;
  etiket: 'PROFORMA';
  sub: string;
  wie: [{ kop: string; naam: string; regels: string[] }, { kop: string; naam: string; regels: string[] }];
  gegevens: BladPaar[];
  kolommen: BladKolom[];
  rijen: BladRij[];
  slot: { titel: string; onder: string | null; bedrag: string };
  blokken: { titel: string; regels: BladPaar[]; tekst?: string }[];
  voet: string;
  voetRechts: string;
};
export type Bladen = { versie: 5; loonstrook: Blad; loonkosten: Blad | null };

/** Grijs op het vel (het ontwerp: .m): aantal, grondslag en percentage. */
const GRIJS = new Set<BladKolom['sleutel']>(['aantal', 'grondslag', 'pct']);

/** Een harde spatie na het euroteken, zodat een bedrag nooit breekt. */
const vast = (t: string) => t.replace(/€ (?=[\d−-])/g, '€ ');

export default function BladScherm({ blad }: { blad: Blad }) {
  const uid = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const n = blad.kolommen.length;
  const zet = (i: number) => setOpen((o) => {
    const nieuw = new Set(o);
    if (nieuw.has(i)) nieuw.delete(i);
    else nieuw.add(i);
    return nieuw;
  });
  const kopTekst = (k: BladKolom) => k.kop.join(' ');
  /** Elke groep (Bruto, Belasting, ...) een eigen tbody, zodat de kop van de groep voor haar regels geldt (scope rowgroup). */
  const groepen = blad.rijen.reduce<{ van: number; rijen: number[] }[]>((acc, r, i) => {
    if (r.soort === 'groep' || acc.length === 0) acc.push({ van: i, rijen: [] });
    acc[acc.length - 1].rijen.push(i);
    return acc;
  }, []);

  return (
    <article className={`${s.blad} ${blad.soort === 'loonstrook' ? s.strook : s.kosten}`} aria-labelledby={`${uid}-titel`}>
      <header className={s.top}>
        <div className={s.logo} aria-hidden="true">emma<i>.</i></div>
        <div className={s.titelvak}>
          <h3 className={s.titel} id={`${uid}-titel`}>
            {blad.titel}<span className={s.tag}>{blad.etiket}</span>
          </h3>
          <div className={s.sub}>{blad.sub}</div>
        </div>
      </header>

      <div className={s.wie}>
        {blad.wie.map((w) => (
          <div key={w.kop}>
            <div className={s.wieKop}>{w.kop}</div>
            <b>{w.naam}</b>
            {w.regels.map((r) => <div key={r}>{r}</div>)}
          </div>
        ))}
      </div>

      {blad.gegevens.length > 0 && (
        <dl className={s.geg}>
          {blad.gegevens.map((g) => <div key={g.label}><dt>{g.label}</dt><dd>{vast(g.waarde)}</dd></div>)}
        </dl>
      )}

      <table className={s.tabel}>
        <caption className={s.sr}>{blad.titel}, {blad.sub}</caption>
        <thead>
          <tr>
            {blad.kolommen.map((k, i) => (
              <th key={k.sleutel} scope="col" className={`${i === 0 ? s.links : ''} ${k.smal ? '' : s.breed}`}>
                {k.kop.map((d, j) => <span key={j} className={s.kopRegel}>{d}</span>)}
              </th>
            ))}
          </tr>
        </thead>
        {groepen.map((g) => (
        <tbody key={g.van}>
          {g.rijen.map((i) => {
            const r = blad.rijen[i];
            if (r.soort === 'leeg') return <tr key={i} className={s.leeg} aria-hidden="true"><td colSpan={n} /></tr>;
            if (r.soort === 'groep') {
              return <tr key={i} className={s.groep}><th scope="rowgroup" colSpan={n} className={s.links}>{r.cellen[0]}</th></tr>;
            }
            // Wat er op een telefoon onder de regel staat: de cellen van de brede kolommen die een getal hebben. Een subtotaal
            // en het totaal krijgen geen plus (Brutoloon herhaalt alleen zichzelf); hun uitleg blijft onder het vraagteken.
            const somRij = r.soort === 'sub' || r.soort === 'totaal';
            const verborgen = somRij ? [] : blad.kolommen.flatMap((k, j) => (j > 0 && !k.smal && r.cellen[j] != null ? [{ k, w: r.cellen[j]! }] : []));
            const heeftUitleg = !!r.uitleg;
            const knop = heeftUitleg || verborgen.length > 0;
            // Een subtotaal met alleen getallen in de brede kolommen ("Loon waarover je belasting betaalt"): op een telefoon
            // staat dat bedrag over de smalle getalkolommen heen, zodat de regel niet leeg lijkt.
            const smalGetal = blad.kolommen.filter((k, j) => j > 0 && k.smal).length;
            const overSmal = somRij && blad.kolommen.every((k, j) => j === 0 || !k.smal || r.cellen[j] == null)
              ? blad.kolommen.map((k, j) => (j > 0 && !k.smal ? r.cellen[j] : null)).find((c) => c != null) ?? null
              : null;
            const isOpen = open.has(i);
            const meerId = `${uid}-meer-${i}`;
            const klasse = r.soort === 'sub' ? s.subRij : r.soort === 'totaal' ? s.totaal : s.regel;
            return [
              <tr key={i} className={klasse}>
                {blad.kolommen.map((k, j) => {
                  const cel = r.cellen[j];
                  const cls = `${j === 0 ? s.links : ''} ${k.smal ? '' : s.breed} ${GRIJS.has(k.sleutel) ? s.grijs : ''}`;
                  if (j === 0) {
                    return (
                      <th key={k.sleutel} scope="row" className={cls}>
                        <span className={s.omschrijving}>
                          <span>{cel}</span>
                          {knop && (
                            <button type="button" className={`${s.meer} ${heeftUitleg ? '' : s.alleenSmal} ${somRij ? s.alleenVraag : ''}`} aria-expanded={isOpen} aria-controls={meerId}
                              aria-label={heeftUitleg ? `Meer over ${cel}` : `Meer cijfers bij ${cel}`} onClick={() => zet(i)}>
                              <span aria-hidden="true" className={s.vraag}>?</span>
                              <span aria-hidden="true" className={s.plus}>{isOpen ? '−' : '+'}</span>
                            </button>
                          )}
                        </span>
                      </th>
                    );
                  }
                  return <td key={k.sleutel} className={`${cls} ${overSmal != null && k.smal ? s.nietSmal : ''}`}>{cel ?? ''}</td>;
                })}
                {overSmal != null && smalGetal > 0 && <td className={s.overSmal} colSpan={smalGetal}>{overSmal}</td>}
              </tr>,
              knop ? (
                <tr key={`${i}-meer`} className={`${s.meerRij} ${heeftUitleg ? '' : s.alleenSmal}`} id={meerId} hidden={!isOpen}>
                  <td colSpan={n}>
                    {verborgen.length > 0 && (
                      <dl className={s.meerCijfers}>
                        {verborgen.map(({ k, w }) => <div key={k.sleutel}><dt>{kopTekst(k)}</dt><dd>{w}</dd></div>)}
                      </dl>
                    )}
                    {heeftUitleg && <p className={s.uitleg}>{vast(r.uitleg!)}</p>}
                  </td>
                </tr>
              ) : null,
            ];
          })}
        </tbody>
        ))}
      </table>

      <div className={s.slot}>
        <div>
          <div className={s.slotTitel}>{blad.slot.titel}</div>
          {blad.slot.onder && <div className={s.slotOnder}>{vast(blad.slot.onder)}</div>}
        </div>
        <div className={s.slotBedrag}>{vast(blad.slot.bedrag)}</div>
      </div>

      {blad.blokken.length > 0 && (
        <div className={s.blokken}>
          {blad.blokken.map((b) => (
            <section key={b.titel} className={b.tekst && b.regels.length === 0 ? s.blokVol : undefined} aria-label={b.titel}>
              <h4 className={s.blokTitel}>{b.titel}</h4>
              {b.regels.length > 0 && (
                <dl className={s.blokRegels}>
                  {b.regels.map((p) => <div key={p.label}><dt>{vast(p.label)}</dt><dd>{vast(p.waarde)}</dd></div>)}
                </dl>
              )}
              {b.tekst && <p className={s.blokTekst}>{vast(b.tekst)}</p>}
            </section>
          ))}
        </div>
      )}

      <footer className={s.voet}>
        <span>{vast(blad.voet)}</span>
        <span className={s.voetRechts}>{blad.voetRechts}</span>
      </footer>
    </article>
  );
}
