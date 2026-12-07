'use client';

import { useEffect } from 'react';
import { ruimDomeincookiesOp } from '@/lib/domeincookies';

/**
 * Ruimt de oude kopieën van `_ga`, `_ga_<stream>` en `emma_toestemming` op
 * .emmastudio.nl op. De regels staan in src/lib/domeincookies.ts.
 *
 * WANNEER. gtag schrijft de nieuwe kopie op www pas nadat CookieYes en GTM
 * geladen zijn, en dat is na dit component. Daarom niet één keer maar op een
 * paar momenten: bij het laden, twee keer kort daarna, na een keuze in de
 * banner, en bij het verlaten van de pagina (`pagehide`), zodat ook wie via de
 * adresbalk naar admin of app gaat de oude kopieën niet meeneemt. De klik op
 * een link naar de app ruimt ook op (AppLinkAttributie.tsx). Elke ronde is
 * onschadelijk als er niets te doen is.
 */
export default function DomeincookiesOpruimen() {
  useEffect(() => {
    ruimDomeincookiesOp();
    const timers = [3000, 10000].map((ms) => window.setTimeout(ruimDomeincookiesOp, ms));
    const naKeuze = () => {
      timers.push(window.setTimeout(ruimDomeincookiesOp, 3000));
    };
    document.addEventListener('cookieyes_consent_update', naKeuze);
    window.addEventListener('pagehide', ruimDomeincookiesOp);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      document.removeEventListener('cookieyes_consent_update', naKeuze);
      window.removeEventListener('pagehide', ruimDomeincookiesOp);
    };
  }, []);

  return null;
}
