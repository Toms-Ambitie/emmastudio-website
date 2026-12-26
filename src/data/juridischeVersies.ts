/* DE AANGEKONDIGDE JURIDISCHE VERSIES (ronde LOONTEKST, 16 december 2026; per soort sinds ronde CALC, 18 december 2026).

   Per soort de nieuwste versie met haar ingangsdatum. Zolang die datum null is, is er niets aangekondigd: de website toont de
   versie die nu geldt en de pagina met het nieuwe versienummer bestaat niet. Vanaf de datum staat er bij de tekst een link
   naar de nieuwe versie, en op de ingangsdatum zelf wisselt de website vanzelf. De datum is dezelfde als in
   docs/juridisch/register.json van de app-repo.

   WAAROM PER SOORT (ronde CALC). Een soort kan een nieuwe versie krijgen zonder de andere. De datum is gelijk aan
   `node tools/juridisch1/versie-maken.mjs --datum <die dag>` in de app-repo.

   CONCEPTDATUM, ALLEEN BUITEN PRODUCTIE. Om de websitetekst op de byte naast het concept te leggen voordat Tom de datum kiest
   (tools/juridisch-website.mjs --concept <datum> --basis <lokale site>), leest een lokale of preview-build de datum uit
   JURIDISCH_CONCEPTDATUM. Op productie telt alleen de constante hieronder. */

/** De verwerkersovereenkomst 1.7 en de privacyverklaring 1.13: 27 december 2026 (opdracht van Tom op 26-12-2026, ronde JURTEKST4).
 *  Tot die dag gelden 1.6 en 1.12, met een link naar de nieuwe versie. Dezelfde datum als in docs/juridisch/register.json van de app-repo. */
const JURTEKST4: string | null = '2026-12-27';

function conceptDatum(): string | null {
  if (process.env.VERCEL_ENV === 'production') return null;
  const d = process.env.JURIDISCH_CONCEPTDATUM ?? '';
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

export const NIEUW = {
  verwerkersovereenkomst: { versie: '1.7', pad: '/verwerkersovereenkomst', ingangsdatum: (): string | null => JURTEKST4 ?? conceptDatum() },
  privacyverklaring: { versie: '1.13', pad: '/privacy', ingangsdatum: (): string | null => JURTEKST4 ?? conceptDatum() },
} as const;

export type JuridischeSoort = keyof typeof NIEUW;

const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const voluit = (iso: string) => { const [j, m, d] = iso.split('-').map(Number); return `${d} ${MAAND[m - 1]} ${j}`; };

/** De ingangsdatum van de nieuwe versie van `soort`, of null als er niets is aangekondigd. */
export function ingangsdatum(soort: JuridischeSoort): string | null {
  return NIEUW[soort].ingangsdatum();
}

/** De ingangsdatum zoals hij in de tekst staat, bijvoorbeeld "1 maart 2027". Leeg zolang er geen datum is. */
export function ingangsdatumTekst(soort: JuridischeSoort): string {
  const d = ingangsdatum(soort);
  return d ? voluit(d) : '';
}

/** Geldt de nieuwe versie van `soort` vandaag al? Op de Nederlandse kalender, net als in de app. */
export function nieuweVersieGeldt(soort: JuridischeSoort, nu: Date = new Date()): boolean {
  const d = ingangsdatum(soort);
  if (!d) return false;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(nu) >= d;
}
