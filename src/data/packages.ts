import { MODULE_ORDER, MODULE_PRICE } from './modules';

/** Pakketten. Herzien 11 december 2026 (besluit Tom, ronde PRIJS27): de drie
 *  branchepakketten bevatten elk alle zes live modules (Boekt, Waakt, Loont,
 *  Vindt, Ziet, Coacht) en kosten elk €69 per maand. Los kosten die zes samen
 *  €98; het pakket scheelt €29. Het pakket is het hoofdproduct, losse modules
 *  zijn de instap.
 *
 *  PRIJS. `price` is de prijs zoals die in Stripe staat en is dus leidend: dat
 *  is wat er daadwerkelijk wordt afgerekend. Hij wordt bewust NIET als formule
 *  uit de losse prijzen uitgerekend. Wijzigt iemand later een moduleprijs, dan
 *  zou de site een bedrag tonen dat Stripe niet in rekening brengt. Het
 *  verschil met los wordt wel afgeleid (zie `packageSaving`), in euro's, zodat
 *  die claim nooit los kan lopen van de getallen die ernaast staan. Er komt
 *  geen percentage en geen doorgestreepte prijs op de site: "los €98, in het
 *  pakket €69" mag, omdat die losse prijzen echt gevraagd worden.
 *
 *  CLAIM OVER WANNEER HET PAKKET GOEDKOPER IS. Vijf of zes modules los kosten
 *  altijd meer dan €69 (de goedkoopste vijf samen €74). Vier modules los kosten
 *  €55 tot €74, dus "vanaf vier modules" klopt niet altijd en staat nergens.
 *
 *  `price: null` betekent: nog niet verkoopbaar, toon geen bedrag. Dat geldt
 *  voor Emma Compleet, dat pas een prijs krijgt als alle acht modules gebouwd
 *  zijn.
 *
 *  NAAMGEVING. "Emma voor [Branche]", zoals een ondernemer zichzelf noemt:
 *  "Emma voor Salons" (dekt kappers, barbershops en schoonheidssalons), niet
 *  "Emma voor Haarverzorging" of "Emma voor Kapsalons".
 *
 *  KOOPBAARHEID. `purchasable` volgt `plans.purchasable` op Supabase prod,
 *  gemeten 9 december 2026: Salons, Horeca en Installateurs staan daar op
 *  true, Emma Compleet op false. Verandert dat, werk het dan HIER bij; de kaarten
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
};

/** Som van de losse modules in een pakket, per maand. */
export function packageListPrice(modules: string[]): number {
  return modules.reduce((sum, id) => sum + (MODULE_PRICE[id] ?? 0), 0);
}

/** Wat het pakket per maand scheelt tegenover dezelfde modules los, in euro's.
 *  Afgeleid, nooit los onderhouden. Null als er geen prijs is. */
export function packageSaving(pkg: Package): number | null {
  if (pkg.price === null) return null;
  const list = packageListPrice(pkg.modules);
  if (!list) return null;
  return list - pkg.price;
}

/** Bedrag in Nederlandse notatie: hele bedragen zonder decimalen (69 -> "69"),
 *  andere met twee (12.5 -> "12,50"), zodat er nooit "€ 12,5" staat. */
export function formatPrice(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace('.', ',');
}

/** De zes modules die vandaag live zijn en in elk branchepakket zitten. */
const ZES = ['boekt', 'waakt', 'loont', 'vindt', 'ziet', 'coacht'];

export const PACKAGES: Package[] = [
  {
    name: 'Emma voor Salons',
    price: 69,
    desc: 'Voor de salon met personeel: kappers, barbershops en schoonheidssalons.',
    modules: ZES,
    status: 'Nu te koop',
    purchasable: true,
  },
  {
    name: 'Emma voor Horeca',
    price: 69,
    desc: 'Voor de zaak met een team in de keuken en de bediening.',
    modules: ZES,
    status: 'Nu te koop',
    purchasable: true,
  },
  {
    name: 'Emma voor Installateurs',
    price: 69,
    desc: 'Voor het installatiebedrijf: zonnepanelen, warmtepompen en thuisbatterijen.',
    modules: ZES,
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
