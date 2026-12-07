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
 * Meldingen gaan naar de bestaande meldfunctie csp-melding van de app.
 * Nieuw domein nodig (bijv. een nieuwe tag in GTM die naar een andere host
 * meldt)? Hier toevoegen; zonder dat blokkeert de browser het verzoek.
 */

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
      ...(isDev ? ["'unsafe-eval'"] : []),
    ].join(' '),
    ['style-src', "'self'", "'unsafe-inline'", ...tb('style')].join(' '),
    ['img-src', "'self'", 'data:', 'blob:', ...IMG_HOSTS, ...tb('img')].join(' '),
    ['font-src', "'self'", ...tb('font')].join(' '),
    ['connect-src', "'self'", ...CONNECT_HOSTS, ...tb('connect')].join(' '),
    ['frame-src', 'https://www.googletagmanager.com', 'https://toekomst.emmastudio.nl', ...tb('frame')].join(' '),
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
