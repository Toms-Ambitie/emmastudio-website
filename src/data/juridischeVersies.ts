/* DE AANGEKONDIGDE JURIDISCHE VERSIES (ronde LOONTEKST, 16 december 2026).

   Zolang INGANGSDATUM null is, is er niets aangekondigd: de website toont de versies die nu gelden en de pagina's met het
   nieuwe versienummer bestaan niet. Op de dag van de aankondigingsmail komt hier de ingangsdatum in te staan (die dag plus
   30 dagen). Vanaf dat moment staat er bij elke tekst een link naar de nieuwe versie, en op de ingangsdatum zelf wisselt
   de website vanzelf. De datum is dezelfde als in docs/juridisch/register.json van de app-repo. */
export const INGANGSDATUM: string | null = '2026-12-17';

/** Alleen de teksten met een nieuwe versie. De voorwaarden blijven 1.7 (ronde JURTEKST2) en staan er dus niet bij. */
export const NIEUW = {
  verwerkersovereenkomst: { versie: '1.6', pad: '/verwerkersovereenkomst' },
  privacyverklaring: { versie: '1.10', pad: '/privacy' },
} as const;

export type JuridischeSoort = keyof typeof NIEUW;

const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const voluit = (iso: string) => { const [j, m, d] = iso.split('-').map(Number); return `${d} ${MAAND[m - 1]} ${j}`; };

/** De ingangsdatum zoals hij in de tekst staat, bijvoorbeeld "1 maart 2027". Leeg zolang er geen datum is. */
export const INGANGSDATUM_TEKST = INGANGSDATUM ? voluit(INGANGSDATUM) : '';

/** Geldt de nieuwe versie vandaag al? Op de Nederlandse kalender, net als in de app. */
export function nieuweVersieGeldt(nu: Date = new Date()): boolean {
  if (!INGANGSDATUM) return false;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(nu) >= INGANGSDATUM;
}
