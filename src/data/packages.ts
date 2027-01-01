import { MODULE_ORDER, MODULE_PRICE } from './modules';

/** Pakketten. Herzien augustus 2026, gelijk met de app en Stripe (prod, live):
 *  de oude indeling (ZZP, Zorg, Salons, Compleet) is vervangen door drie
 *  branchepakketten plus Compleet.
 *
 *  ZZP is vervallen omdat de focus van zzp'ers naar MKB is verschoven. Zorg is
 *  vervallen omdat de cao- en pensioenfondsstructuur daar voorlopig te complex
 *  is voor EmmaLoont, en het geen actieve focusbranche is.
 *
 *  PRIJS. `price` is de prijs zoals die in Stripe staat en is dus leidend: dat
 *  is wat er daadwerkelijk wordt afgerekend. Prijsbesluit 11 december 2026:
 *  Emma voor Salons, Emma voor Horeca en Emma voor Installateurs bevatten alle
 *  zes modules die te koop zijn en kosten elk 69 per maand (`BRANCHEPAKKET_PRIJS`).
 *  De oude regel "pakket = som van de losse modules min 10%" is vervallen:
 *  nergens meer een kortingspercentage. De som van de losse modules
 *  (`packageListPrice`) mag wel als vergelijking naast de pakketprijs staan,
 *  want die losse prijzen zijn echt. Geen doorgestreepte prijs.
 *
 *  `price: null` betekent: nog niet verkoopbaar, toon geen bedrag. Dat geldt
 *  voor Emma Compleet, dat pas een prijs krijgt als alle acht modules gebouwd
 *  zijn. Leid voor Compleet ook geen bedrag af uit de losse modules.
 *
 *  NAAMGEVING. "Emma voor [Branche]", zoals een ondernemer zichzelf noemt:
 *  "Emma voor Salons" (dekt kappers, barbershops en schoonheidssalons), niet
 *  "Emma voor Haarverzorging" of "Emma voor Kapsalons".
 *
 *  KOOPBAARHEID. `purchasable` volgt `plans.purchasable` op Supabase prod,
 *  gemeten 9 december 2026: Salons, Horeca en Installateurs staan daar op
 *  true, Emma Compleet op false. Sinds 1 januari 2027 staat daar ook Emma voor
 *  Ondernemers op true: het pakket voor elk vak zonder eigen branchepakket. Verandert dat, werk het dan HIER bij; de kaarten
 *  en de chatbot lezen dit veld. */
export type Package = {
  name: string;
  /** Maandprijs excl. btw zoals in Stripe. `null` = nog niet verkoopbaar. */
  price: number | null;
  desc: string;
  /** Module-id's zoals in MODULE_ORDER (niet de displaynamen). */
  modules: string[];
  status: string;
  /** Is dit pakket vandaag echt af te nemen (plans.purchasable op prod)? */
  purchasable: boolean;
  /** De eigen pagina van het pakket, als die er is (ronde LANDING). */
  pagina?: string;
};

/** Som van de losse modules in een pakket, per maand. */
export function packageListPrice(modules: string[]): number {
  return modules.reduce((sum, id) => sum + (MODULE_PRICE[id] ?? 0), 0);
}

/** Bedrag in Nederlandse notatie: 69 -> "69", 49.5 -> "49,50". Hele bedragen
 *  zonder decimalen, anders twee decimalen, zodat er nooit "€ 49,5" staat. */
export function formatPrice(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace('.', ',');
}

/** Prijs per maand van elk branchepakket, excl. btw (prijsbesluit 11-12-2026). */
export const BRANCHEPAKKET_PRIJS = 69;

/** De zes modules die te koop zijn, in de volgorde van het prijsbesluit. Elk
 *  branchepakket bevat ze alle zes. */
const ZES_MODULES = ['boekt', 'waakt', 'loont', 'vindt', 'ziet', 'coacht'];

/** Wat de zes modules van een branchepakket los samen kosten, per maand. Mag
 *  als vergelijking naast de pakketprijs; het is geen doorgestreepte prijs. */
export const BRANCHEPAKKET_LOS_SAMEN = packageListPrice(ZES_MODULES);

export const PACKAGES: Package[] = [
  {
    name: 'Emma voor Salons',
    price: BRANCHEPAKKET_PRIJS,
    desc: 'Voor de salon met personeel: kappers, barbershops en schoonheidssalons.',
    modules: ZES_MODULES,
    status: 'Nu te koop',
    purchasable: true,
    pagina: '/salons',
  },
  {
    name: 'Emma voor Horeca',
    price: BRANCHEPAKKET_PRIJS,
    desc: 'Voor de zaak met een team in de keuken en de bediening.',
    modules: ZES_MODULES,
    status: 'Nu te koop',
    purchasable: true,
    pagina: '/horeca',
  },
  {
    name: 'Emma voor Installateurs',
    price: BRANCHEPAKKET_PRIJS,
    desc: 'Voor het installatiebedrijf: zonnepanelen, warmtepompen en thuisbatterijen.',
    modules: ZES_MODULES,
    status: 'Nu te koop',
    purchasable: true,
    pagina: '/installateurs',
  },
  {
    name: 'Emma voor Ondernemers',
    price: BRANCHEPAKKET_PRIJS,
    desc: 'Voor elk ander vak, van garage en fotograaf tot juwelier en kledingwinkel.',
    modules: ZES_MODULES,
    status: 'Nu te koop',
    purchasable: true,
  },
  {
    name: 'Emma Compleet',
    price: null,
    desc: 'Voor wie niets meer wil missen. De prijs volgt zodra alle acht modules er zijn.',
    modules: MODULE_ORDER,
    status: 'In ontwikkeling',
    purchasable: false,
  },
];
