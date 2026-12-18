/**
 * Content-Security-Policy van www.emmastudio.nl — AFGEDWONGEN (H11, security-
 * hercontrole 6 dec 2026). Tot dan stond alleen `frame-ancestors 'none'` hard en
 * de rest als Report-Only in vercel.json.
 *
 * Scripts: per verzoek een nonce plus 'strict-dynamic' (gezet in src/proxy.ts).
 * - Next.js zet de nonce zelf op zijn framework- en paginascripts; layout.tsx
 *   geeft hem door aan de consent-defaults en aan Analytics.tsx.
 * - 'strict-dynamic' laat scripts toe die een vertrouwd script zelf aanmaakt:
 *   CookieYes (next/script), GTM (door de genoncede gtm-init) en wat GTM na
 *   toestemming laadt (gtag via de servercontainer toekomst.emmastudio.nl,
 *   Clarity). Daardoor hoeft de host-lijst niet elk script-domein te kennen.
 * - De Custom-HTML-tag in GTM (mkt-attributie) is een inline script; GTM geeft
 *   de nonce van zijn eigen <script> door, die Analytics.tsx er op zet.
 * - De host-lijst en 'unsafe-inline' in script-src zijn ALLEEN terugval voor
 *   oude browsers zonder CSP3: een browser die nonces kent negeert
 *   'unsafe-inline', en een die 'strict-dynamic' kent negeert de hosts.
 *
 * Stijlen: 'unsafe-inline' blijft. React-style-attributen, CookieYes en GSAP
 *   zetten inline stijl; een nonce in style-src zou die blokkeren. Stijl-
 *   injectie is veel minder gevaarlijk dan script-injectie.
 *
 * connect-src / img-src: host-lijsten, gemeten op prod (app.csp_melding, 14
 *   dagen tot 7 dec) en in de preview met Playwright. c.bing.com staat erbij
 *   omdat Clarity's pixel op c.clarity.ms daarheen doorverwijst; de melding
 *   noemt dan de oorspronkelijke host (c.clarity.ms), vandaar die meldingen.
 *
 * frame-src: toekomst.emmastudio.nl laadt na toestemming een iframe (de
 *   service-worker-helper van de servercontainer); gemeten in de preview.
 *
 * Advertentieplatforms (10 dec 2026, voor de start van de campagnes): Google Ads,
 *   Meta, Microsoft Advertising (UET), TikTok en LinkedIn laden hun script via GTM,
 *   pas na toestemming voor advertenties (CookieYes + Consent Mode). Dat script
 *   mag dankzij 'strict-dynamic'; hun pixels, beacons en iframes niet. Die hosts
 *   staan in ADVERTENTIE_HOSTS en ADVERTENTIE_FRAMES. analytics.google.com zonder
 *   subdomein en stats.g.doubleclick.net stonden er niet in: GA4 stuurt daar met
 *   Google signals naartoe, en die verzoeken werden geblokkeerd (gemeten op prod).
 *
 * Metricool (11 dec 2026): GTM stuurt na toestemming voor statistiek een bezoek naar
 *   Metricool als afbeelding (tracker.metricool.com/c3po.jpg), zonder extern script en
 *   zonder cookies. Daarom staat alleen die host in IMG_HOSTS.
 *
 * Calculator (ronde CALC, dec 2026): /proforma-loonstrook en /werkgeverslasten-berekenen praten
 *   met de edge proforma-openbaar en /afmelden met mail-afmelden. Productie met prod, previews en
 *   localhost met dev (src/lib/calculator.ts); daarom staat de dev-host alleen buiten productie in
 *   connect-src. Turnstile van Cloudflare laadt zijn script via next/script met de nonce (mag dus
 *   dankzij 'strict-dynamic') en zet een iframe op challenges.cloudflare.com: die host staat in
 *   frame-src en, als terugval, in script-src.
 *
 * Meldingen gaan naar de bestaande meldfunctie csp-melding van de app.
 * Nieuw domein nodig (bijv. een nieuwe tag in GTM die naar een andere host
 * meldt)? Hier toevoegen; zonder dat blokkeert de browser het verzoek.
 */

import { CALC_DEV, CALC_PROD } from './calculator';

const TURNSTILE = 'https://challenges.cloudflare.com';

const REPORT_URI = 'https://rzizzoatvfdzmbwornss.supabase.co/functions/v1/csp-melding';

const SCRIPT_HOSTS_TERUGVAL = [
  'https://www.googletagmanager.com',
  'https://toekomst.emmastudio.nl',
  'https://cdn-cookieyes.com',
  'https://www.clarity.ms',
  'https://scripts.clarity.ms',
];

const IMG_HOSTS = [
  'https://www.googletagmanager.com',
  'https://toekomst.emmastudio.nl',
  'https://*.google-analytics.com',
  'https://cdn-cookieyes.com',
  'https://*.clarity.ms',
  'https://c.bing.com',
  'https://api.taggrs.io',
  // Metricool (11 dec 2026): bezoekpixel c3po.jpg, via GTM na toestemming voor statistiek.
  'https://tracker.metricool.com',
];

const CONNECT_HOSTS = [
  'https://www.googletagmanager.com',
  'https://toekomst.emmastudio.nl',
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://cdn-cookieyes.com',
  'https://log.cookieyes.com',
  'https://*.clarity.ms',
  'https://c.bing.com',
  'https://api.taggrs.io',
];

// Pixels en beacons van GA4 (Google signals) en de advertentieplatforms. Alleen
// actief na toestemming voor advertenties; zie de kop van dit bestand.
const ADVERTENTIE_HOSTS = [
  'https://analytics.google.com',
  'https://stats.g.doubleclick.net',
  'https://*.doubleclick.net',
  'https://www.google.com',
  'https://www.google.nl',
  'https://www.googleadservices.com',
  'https://pagead2.googlesyndication.com',
  'https://www.facebook.com',
  'https://connect.facebook.net',
  'https://bat.bing.com',
  'https://bat.bing.net',
  'https://analytics.tiktok.com',
  'https://analytics-ipv6.tiktokw.us',
  'https://px.ads.linkedin.com',
  'https://www.linkedin.com',
];

// Terugval voor browsers zonder 'strict-dynamic' (CSP2): de scripts zelf.
const ADVERTENTIE_SCRIPTS_TERUGVAL = [
  'https://connect.facebook.net',
  'https://bat.bing.com',
  'https://analytics.tiktok.com',
  'https://snap.licdn.com',
  'https://www.googleadservices.com',
  TURNSTILE,
];

// Iframes die Google Ads (remarketing/conversie) en Meta na toestemming plaatsen.
const ADVERTENTIE_FRAMES = ['https://td.doubleclick.net', 'https://www.facebook.com'];

// Alleen op Vercel-previews (VERCEL_ENV=preview): de Vercel-toolbar (commentaar,
// deelknop) laadt een iframe en verbindingen van vercel.live. Productie krijgt
// deze bronnen nooit; daar staat VERCEL_ENV op 'production'.
const VERCEL_TOOLBAR = {
  frame: ['https://vercel.live'],
  connect: ['https://vercel.live', 'wss://ws-us3.pusher.com'],
  img: ['https://vercel.live', 'https://vercel.com'],
  font: ['https://vercel.live', 'https://assets.vercel.com'],
  style: ['https://vercel.live'],
};

export function bouwCsp(nonce: string, isDev = false, isPreview = false): string {
  const tb = (soort: keyof typeof VERCEL_TOOLBAR) => (isPreview ? VERCEL_TOOLBAR[soort] : []);
  const richtlijnen: string[] = [
    "default-src 'self'",
    [
      'script-src',
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      "'self'",
      "'unsafe-inline'",
      ...SCRIPT_HOSTS_TERUGVAL,
      ...ADVERTENTIE_SCRIPTS_TERUGVAL,
      ...(isDev ? ["'unsafe-eval'"] : []),
    ].join(' '),
    ['style-src', "'self'", "'unsafe-inline'", ...tb('style')].join(' '),
    ['img-src', "'self'", 'data:', 'blob:', ...IMG_HOSTS, ...ADVERTENTIE_HOSTS, ...tb('img')].join(' '),
    ['font-src', "'self'", ...tb('font')].join(' '),
    ['connect-src', "'self'", ...CONNECT_HOSTS, ...ADVERTENTIE_HOSTS, CALC_PROD, ...(process.env.VERCEL_ENV !== 'production' ? [CALC_DEV] : []), ...tb('connect')].join(' '),
    ['frame-src', 'https://www.googletagmanager.com', 'https://toekomst.emmastudio.nl', ...ADVERTENTIE_FRAMES, TURNSTILE, ...tb('frame')].join(' '),
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
    `report-uri ${REPORT_URI}`,
  ];
  return richtlijnen.join('; ');
}
