/* DE AANGEKONDIGDE JURIDISCHE VERSIES (ronde LOONTEKST, 16 december 2026; per soort sinds ronde CALC, 18 december 2026).

   Per soort de nieuwste versie met haar ingangsdatum. Zolang die datum null is, is er niets aangekondigd: de website toont de
   versie die nu geldt en de pagina met het nieuwe versienummer bestaat niet. Vanaf de datum staat er bij de tekst een link
   naar de nieuwe versie, en op de ingangsdatum zelf wisselt de website vanzelf. De datum is dezelfde als in
   docs/juridisch/register.json van de app-repo.

   WAAROM PER SOORT (ronde CALC). De verwerkersovereenkomst 1.6 geldt sinds 17 december 2026; de privacyverklaring 1.11 krijgt
   haar eigen datum, de dag van de uitrol naar prod. Tom vult PRIVACY_1_11 in op die dag, gelijk met
   `node tools/juridisch1/versie-maken.mjs --datum <die dag>` in de app-repo.

   CONCEPTDATUM, ALLEEN BUITEN PRODUCTIE. Om de websitetekst op de byte naast het concept te leggen voordat Tom de datum kiest
   (tools/juridisch-website.mjs --concept <datum> --basis <lokale site>), leest een lokale of preview-build de datum uit
   JURIDISCH_CONCEPTDATUM. Op productie telt alleen de constante hieronder. */

/** De privacyverklaring 1.11 geldt sinds 19 december 2026 (go van Tom, 19-12; ronde CALC-P). */

/** De ingangsdatum van de privacyverklaring 1.12: 26 december 2026 (akkoord van Tom op 25-12-2026, ronde CALC3-D). Tot die dag
 *  geldt 1.11 en staat er een link naar /privacy/1.12. Dezelfde datum als in docs/juridisch/register.json van de app-repo. */
const PRIVACY_1_12: string | null = '2026-12-26';

function conceptDatum(): string | null {
  if (process.env.VERCEL_ENV === 'production') return null;
  const d = process.env.JURIDISCH_CONCEPTDATUM ?? '';
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

export const NIEUW = {
  verwerkersovereenkomst: { versie: '1.6', pad: '/verwerkersovereenkomst', ingangsdatum: (): string | null => '2026-12-17' },
  privacyverklaring: { versie: '1.12', pad: '/privacy', ingangsdatum: (): string | null => PRIVACY_1_12 ?? conceptDatum() },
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
