/**
 * Cookies van de website blijven op de website.
 *
 * WAT ER WAS (securityaudit A13, gemeten op 7 december 2026). De Google-cookies
 * `_ga` en `_ga_<stream>` en onze eigen `emma_toestemming` stonden op het
 * hoofddomein .emmastudio.nl. Daarmee reisden ze bij elk verzoek mee naar
 * admin.emmastudio.nl en app.emmastudio.nl. Sinds deze wijziging:
 *
 *   - `_ga` en `_ga_<stream>` komen op www.emmastudio.nl zelf, door
 *     `gtag('set', {cookie_domain: 'none'})` in de consentregel van layout.tsx.
 *   - `emma_toestemming` wordt niet meer geschreven. Hij bestond alleen om de
 *     app de keuze te laten lezen; die keuze gaat nu als parameter mee op de
 *     knop naar de app (AppLinkAttributie.tsx).
 *
 * WAT DIT BESTAND DOET. Het haalt de oude kopieën van .emmastudio.nl weg, die
 * anders nog tot dertien maanden blijven meereizen. Met een vaste regel per
 * cookie, zodat het niet uitmaakt wanneer het draait:
 *
 *   emma_toestemming  altijd weg; niemand schrijft hem nog.
 *   _ga, _ga_<stream> weg zodra er naast de oude kopie ook een nieuwe op www
 *                     staat (de naam komt dan twee keer voor in
 *                     document.cookie). gtag neemt bij het schrijven van de
 *                     nieuwe kopie de client_id van de oude over (gemeten), dus
 *                     er gaat niets verloren. Ook weg als er geen toestemming
 *                     voor statistieken is: dan hoort hij er niet te staan.
 *
 * Staat er alleen één `_ga` en is er wel toestemming, dan blijft hij staan: het
 * kan de oude zijn die gtag nog moet overnemen, en wissen zou de bezoeker een
 * nieuwe client_id geven. De volgende ronde ruimt hem op.
 *
 * NIET HIER: `FPID` en `FPLC` (gezet door de servercontainer op
 * toekomst.emmastudio.nl; FPID is httpOnly en dus niet vanuit JavaScript te
 * wissen) en `_clck`/`_clsk` van Microsoft Clarity (dat script kent geen
 * domeininstelling). Die gaan via de instellingen van die diensten.
 *
 * Alleen op www.emmastudio.nl en het kale domein; op een preview of localhost
 * bestaat .emmastudio.nl niet en doet dit niets.
 */

const HOOFDDOMEIN = 'emmastudio.nl';
const OUDE_EIGEN_COOKIE = 'emma_toestemming';

export type Toestemming = { analytics: boolean; advertenties: boolean };

/** Alle cookies als [naam, waarde], in de volgorde van document.cookie. */
function cookies(): Array<[string, string]> {
  return document.cookie
    .split(';')
    .map((stuk) => {
      const is = stuk.indexOf('=');
      return is > 0 ? ([stuk.slice(0, is).trim(), stuk.slice(is + 1).trim()] as [string, string]) : null;
    })
    .filter((paar): paar is [string, string] => paar !== null);
}

/** De ruwe waarde van `cookieyes-consent`, gedecodeerd, of null. */
function cookieYesWaarde(): string | null {
  const paar = cookies().find(([naam]) => naam === 'cookieyes-consent');
  if (!paar) return null;
  try {
    return decodeURIComponent(paar[1]);
  } catch {
    return null;
  }
}

function heeft(waarde: string, sleutel: string, stand: string): boolean {
  return new RegExp(`(?:^|,)\\s*${sleutel}:${stand}\\s*(?:,|$)`).test(waarde);
}

/**
 * De toestemming zoals CookieYes hem in zijn cookie heeft gezet. Ontbreekt de
 * cookie of staat een categorie niet op `yes`, dan is het geen toestemming.
 */
export function toestemmingUitCookie(): Toestemming {
  const waarde = cookieYesWaarde();
  if (!waarde) return { analytics: false, advertenties: false };
  return { analytics: heeft(waarde, 'analytics', 'yes'), advertenties: heeft(waarde, 'advertisement', 'yes') };
}

/**
 * De keuze in dezelfde vorm als de vroegere cookie `emma_toestemming`:
 * `analytics:yes,advertisement:no`. Null als de bezoeker nog niet koos
 * (CookieYes zet `action:yes` pas na een keuze, gemeten 7 december 2026).
 */
export function toestemmingVoorDeApp(): string | null {
  const waarde = cookieYesWaarde();
  if (!waarde || !heeft(waarde, 'action', 'yes')) return null;
  const t = toestemmingUitCookie();
  const jn = (ja: boolean) => (ja ? 'yes' : 'no');
  return `analytics:${jn(t.analytics)},advertisement:${jn(t.advertenties)}`;
}

/**
 * De sessie-ID uit de `_ga_<stream>`-cookie, in beide vormen die Google
 * gebruikt (GS1 en GS2). Dezelfde lezing als lib/gacookie.ts in de app. Staan
 * er meerdere streams, dan is niet te zeggen welke de goede is en gaat er
 * niets mee. Een onbekende vorm levert ook niets op: geen sessie is beter dan
 * een verzonnen sessie.
 */
export function gaSessieId(): string | null {
  const kandidaten = cookies().filter(([naam]) => naam.startsWith('_ga_'));
  if (new Set(kandidaten.map(([naam]) => naam)).size !== 1) return null;
  // Bij een oude en een nieuwe kopie naast elkaar is de laatste de nieuwe.
  const waarde = kandidaten[kandidaten.length - 1][1];
  const nieuw = /^GS2\.\d+\.s(\d+)(?:[$.]|$)/.exec(waarde);
  if (nieuw) return nieuw[1];
  const oud = /^GS1\.\d+\.(\d+)(?:\.|$)/.exec(waarde);
  return oud ? oud[1] : null;
}

function opHoofddomein(): boolean {
  const host = window.location.hostname;
  return host === HOOFDDOMEIN || host.endsWith(`.${HOOFDDOMEIN}`);
}

function wisOpHoofddomein(naam: string) {
  document.cookie = `${naam}=; Domain=.${HOOFDDOMEIN}; Path=/; Max-Age=0; SameSite=Lax; Secure`;
}

/** Haalt de oude kopieën van .emmastudio.nl weg volgens de regels in de kop. */
export function ruimDomeincookiesOp() {
  try {
    if (!opHoofddomein()) return;
    const alle = cookies();
    const aantal = new Map<string, number>();
    for (const [naam] of alle) aantal.set(naam, (aantal.get(naam) ?? 0) + 1);

    if (aantal.has(OUDE_EIGEN_COOKIE)) wisOpHoofddomein(OUDE_EIGEN_COOKIE);

    const statistiek = toestemmingUitCookie().analytics;
    for (const [naam, n] of aantal) {
      if (naam !== '_ga' && !naam.startsWith('_ga_')) continue;
      if (n >= 2 || !statistiek) wisOpHoofddomein(naam);
    }
  } catch {
    // geen document.cookie te lezen of te schrijven: niets aan de hand
  }
}
