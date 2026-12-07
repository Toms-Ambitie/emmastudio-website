// WEBSEC-bewijs: afgedwongen CSP op de preview. Echte Chromium (headed).
// Telt CSP-overtredingen (securitypolicyviolation + console), CookieYes-banner,
// en wat er na Accepteren/Weigeren laadt. Meet-hits (collect) worden NA waarneming
// afgebroken, zodat de proef niet in de echte GA4/Clarity-cijfers belandt; een
// verzoek dat de CSP tegenhoudt bereikt route() nooit, dus waarneming = CSP liet het door.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/Users/tommulder/emma-scratch/wt-afrond/package.json');
const { chromium } = require('playwright');

const PREVIEW = process.env.BASIS;
// CookieYes draait alleen op het geregistreerde domein. Daarom opent de browser
// https://www.emmastudio.nl, maar elk verzoek naar die host wordt door Playwright
// bij de PREVIEW opgehaald en ongewijzigd (status, koppen incl. CSP, inhoud)
// teruggegeven. Productie wordt voor de HTML niet aangeraakt.
const BASIS = 'https://www.emmastudio.nl';
const SHARE = process.env.SHARE; // alleen uit de omgeving, nooit naar bestand
const UIT = process.env.UIT;
const PAGINAS = process.env.PAGINAS.split(',');
const HIT = /\/(g|j)\/collect|\/collect\b|clarity\.ms\/collect|c\.clarity\.ms\/c\.gif|c\.bing\.com|log\.cookieyes\.com/;

const browser = await chromium.launch({ headless: false });
const resultaten = [];
for (const breedte of [1280, 393]) {
  for (const pad of PAGINAS) {
    for (const keuze of ['accept', 'reject']) {
      const context = await browser.newContext({
        viewport: { width: breedte, height: breedte === 393 ? 852 : 800 },
        isMobile: breedte === 393, hasTouch: breedte === 393, serviceWorkers: 'block',
      });
      // deelcookie zetten (redirect zet _vercel_jwt), daarna pas meten
      const p0 = await context.newPage();
      await p0.goto(`${PREVIEW}/robots.txt?_vercel_share=${SHARE}`);
      await p0.close();
      await context.clearCookies({ name: /^(?!_vercel_jwt).*/ });

      let fase = 'voor';
      const verzoeken = { voor: [], na: [] };
      const afgebroken = [];
      const gcs = { voor: [], na: [] };
      const vanPreview = [];
      await context.route('**/*', async (route) => {
        const u = new URL(route.request().url());
        if (u.hostname === 'www.emmastudio.nl') {
          // Eigen Cookie-kop: die van www.emmastudio.nl (CookieYes-keuze) plus de
          // deelcookie van de preview, anders stuurt Vercel het verzoek naar SSO.
          const h = { ...route.request().headers() };
          const jwt = (await context.cookies(PREVIEW)).filter((c) => c.name.startsWith('_vercel')).map((c) => `${c.name}=${c.value}`);
          h.cookie = [h.cookie, ...jwt].filter(Boolean).join('; ');
          const resp = await route.fetch({ url: PREVIEW + u.pathname + u.search, headers: h, maxRedirects: 0 });
          vanPreview.push(u.pathname);
          return route.fulfill({ response: resp });
        }
        if (/collect/.test(u.pathname)) gcs[fase].push(u.searchParams.get('gcs'));
        verzoeken[fase].push(u.hostname + u.pathname);
        if (HIT.test(u.hostname + u.pathname)) { afgebroken.push(u.hostname + u.pathname); return route.abort(); }
        return route.continue();
      });
      await context.addInitScript(() => {
        window.__cspOvertredingen = [];
        document.addEventListener('securitypolicyviolation', (e) => {
          window.__cspOvertredingen.push({ richtlijn: e.effectiveDirective, geblokt: (e.blockedURI || '').slice(0, 80), bron: (e.sourceFile || '').slice(0, 80), regel: e.lineNumber });
        });
      });
      const page = await context.newPage();
      const cspConsole = [];
      const consoleFouten = [];
      page.on('console', (m) => {
        const t = m.text();
        if (/Content Security Policy|Content-Security-Policy/i.test(t)) cspConsole.push(t.slice(0, 300));
        else if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(t)) consoleFouten.push(t.slice(0, 200));
      });
      page.on('pageerror', (e) => consoleFouten.push('pageerror: ' + String(e).slice(0, 200)));
      await page.goto(BASIS + pad, { waitUntil: 'load' });
      const knop = keuze === 'accept' ? '.cky-btn-accept' : '.cky-btn-reject';
      let banner = true;
      try { await page.locator('.cky-consent-container').first().waitFor({ state: 'visible', timeout: 15000 }); } catch { banner = false; }
      await page.waitForTimeout(1500);
      const naam = `${pad === '/' ? 'home' : pad.replace(/^\//, '').replace(/\//g, '-')}-${breedte}`;
      if (keuze === 'accept') await page.screenshot({ path: `${UIT}/${naam}-banner.png` });
      fase = 'na';
      if (banner) await page.locator(knop).first().click();
      await page.waitForTimeout(7000);
      if (keuze === 'accept' && breedte === 1280) await page.screenshot({ path: `${UIT}/${naam}-na-accepteren.png` });
      if (keuze === 'accept' && breedte === 393) await page.screenshot({ path: `${UIT}/${naam}-na-accepteren.png` });
      const staat = await page.evaluate(() => ({
        overtredingen: window.__cspOvertredingen,
        mktTag: window.__emmaMkt === 1,
        clarityObject: typeof window.clarity === 'function',
        gtmObject: !!(window.google_tag_manager && window.google_tag_manager['GTM-PL387HVM']),
      }));
      const alle = [...verzoeken.voor, ...verzoeken.na];
      const r = {
        pad, breedte, keuze, banner,
        cspOvertredingen: staat.overtredingen.length + cspConsole.length,
        overtredingDetail: staat.overtredingen, cspConsole,
        consoleFouten,
        gtmGeladen: alle.some((x) => x === 'www.googletagmanager.com/gtm.js'),
        gtmObject: staat.gtmObject,
        gtmCustomHtmlMetNonce: staat.mktTag,
        clarityGeladen: verzoeken.na.some((x) => /^(www|scripts)\.clarity\.ms\//.test(x)),
        clarityObject: staat.clarityObject,
        ga4Hit: alle.filter((x) => /^toekomst\.emmastudio\.nl\/.*collect/.test(x) || /google-analytics\.com\/g\/collect/.test(x)),
        toekomstPaden: [...new Set(alle.filter((x) => x.startsWith('toekomst.')))],
        derdeHosts: [...new Set(alle.map((x) => x.split('/')[0]))].filter((h) => !h.includes('vercel.app')).sort(),
        afgebroken: [...new Set(afgebroken)],
        gcsVoorKlik: gcs.voor, gcsNaKlik: gcs.na,
        hitsVoor: verzoeken.voor.filter((x) => /collect/.test(x)).length,
        hitsNa: verzoeken.na.filter((x) => /collect/.test(x)).length,
        clarityVoor: verzoeken.voor.some((x) => /clarity\.ms/.test(x)),
        gtmVoorKlik: verzoeken.voor.includes('www.googletagmanager.com/gtm.js'),
        aantalVanPreview: vanPreview.length,
      };
      resultaten.push(r);
      console.error(`${pad} ${breedte} ${keuze}: csp=${r.cspOvertredingen} banner=${r.banner} gtm=${r.gtmGeladen} clarity=${r.clarityGeladen} ga4 voor/na=${r.hitsVoor}/${r.hitsNa} gcs=${[...new Set(r.gcsVoorKlik)]}/${[...new Set(r.gcsNaKlik)]} mkt=${r.gtmCustomHtmlMetNonce} fouten=${consoleFouten.length}`);
      await context.close();
    }
  }
}
await browser.close();
fs.writeFileSync(`${UIT}/bewijs.json`, JSON.stringify(resultaten, null, 2));
