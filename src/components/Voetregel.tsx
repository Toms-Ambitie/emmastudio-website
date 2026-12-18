import { BEDRIJF } from '@/data/bedrijf';

/**
 * De juridische voetregel (ontwerp versie 2, ronde CALC): op /proforma-loonstrook,
 * /werkgeverslasten-berekenen en /salons, direct boven de gewone Footer en in dezelfde kleur (--petrol-2, de petrol-deep van het ontwerp). Naam, plaats en KvK-nummer
 * komen uit BEDRIJF, de ene bron voor de identiteitsgegevens; het adres staat hier bewust niet
 * (zie src/data/bedrijf.ts). Op de calculatorpagina's staat er ook dat de uitkomst een indicatie is.
 */
export default function Voetregel({ indicatie = false }: { indicatie?: boolean }) {
  return (
    <div className="border-b border-emma-creme/10 bg-[var(--petrol-2)] text-[13.5px] text-emma-creme/70">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 lg:px-10">
        <p>
          {BEDRIJF.handelsnamen[0]} is een handelsnaam van {BEDRIJF.naam}, {BEDRIJF.plaats} · KvK {BEDRIJF.kvk}
          {indicatie ? ' · De uitkomsten zijn een indicatie; je kunt er geen rechten aan ontlenen.' : ''}
        </p>
      </div>
    </div>
  );
}
