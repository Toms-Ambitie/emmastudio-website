import Link from 'next/link';
import { ingangsdatum, ingangsdatumTekst, NIEUW, nieuweVersieGeldt, type JuridischeSoort } from '@/data/juridischeVersies';

/* Staat in de navigatie boven de tekst, dus niet in de juridische tekst zelf: die blijft op de byte gelijk aan de app. */
export default function VersieRegel({ soort, nieuw }: { soort: JuridischeSoort; nieuw: boolean }) {
  if (!ingangsdatum(soort) || nieuweVersieGeldt(soort)) return null;
  const INGANGSDATUM_TEKST = ingangsdatumTekst(soort);
  const { versie, pad } = NIEUW[soort];
  return (
    <p className="legal__versie">
      {nieuw
        ? <>Deze versie geldt vanaf {INGANGSDATUM_TEKST}. <Link href={pad}>Lees de versie die nu geldt</Link></>
        : <>Vanaf {INGANGSDATUM_TEKST} geldt een nieuwe versie. <Link href={`${pad}/${versie}`}>Lees versie {versie}</Link></>}
    </p>
  );
}
