'use client';

import { useEffect, useRef, useState } from 'react';
import { CHAT_KLEIN } from '@/components/ChatKnop';

/**
 * De vaste knop onderaan de branchepagina's op een telefoon (ronde CONVERSIE1, punt 5, 2-1-2027).
 *
 * WANNEER HIJ STAAT. Alleen onder 768 px breed, en alleen zolang alle drie gelden:
 *   1. de eerste knop (data-cta="hero") is boven uit beeld geschoven;
 *   2. er staat geen andere aanmeldknop in beeld (elk ander element met data-cta, ook in het menu en de voettekst);
 *   3. de cookiemelding is dicht. CookieYes zet de klasse cky-hide op .cky-consent-container na een keuze; staat de
 *      melding er (nog) niet, dan telt hij als dicht.
 *
 * DE CHATKNOP. Zolang de balk staat, zet deze knop de CSS-variabele --vaste-knop op <html> op zijn hoogte. ChatKnop
 * rekent die op bij zijn afstand tot de onderrand, zodat de chatknop erboven staat en niet eroverheen. Daarnaast
 * begint de chatknop op een telefoon als klein rondje, zoals op de rekenhulp (het event emma:chatklein).
 *
 * Aan de toestemming verandert niets: dit leest alleen de klasse van de melding en laadt niets.
 */
export default function VasteAanmeldknop({ href }: { href: string }) {
  const balk = useRef<HTMLDivElement>(null);
  const [voorbij, setVoorbij] = useState(false);
  const [anderInBeeld, setAnderInBeeld] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(false);
  const zichtbaar = voorbij && !anderInBeeld && !cookieOpen;

  // 1 en 2: de aanmeldknoppen op de pagina.
  useEffect(() => {
    const knoppen = [...document.querySelectorAll<HTMLElement>('[data-cta]')].filter((k) => k.dataset.cta !== 'vast' && k.dataset.cta !== 'kijk-rond');
    const hero = knoppen.find((k) => k.dataset.cta === 'hero');
    const inBeeld = new Set<Element>();
    const kijker = new IntersectionObserver((regels) => {
      for (const r of regels) {
        if (r.isIntersecting) inBeeld.add(r.target); else inBeeld.delete(r.target);
        if (r.target === hero) setVoorbij(!r.isIntersecting && r.boundingClientRect.bottom < 0);
      }
      setAnderInBeeld([...inBeeld].some((k) => k !== hero) || (hero != null && inBeeld.has(hero)));
    });
    knoppen.forEach((k) => kijker.observe(k));
    return () => kijker.disconnect();
  }, []);

  // 3: de cookiemelding.
  useEffect(() => {
    const kijk = () => {
      const c = document.querySelector('.cky-consent-container');
      setCookieOpen(c != null && !c.classList.contains('cky-hide'));
    };
    kijk();
    const mo = new MutationObserver(kijk);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // De chatknop: op een telefoon een rondje, en boven de balk.
  useEffect(() => {
    const smal = window.matchMedia('(max-width: 639px)');
    const zet = () => window.dispatchEvent(new CustomEvent(CHAT_KLEIN, { detail: smal.matches }));
    // Een frame later: ChatKnop hangt na de pagina in layout.tsx en luistert pas als zijn eigen effect gedraaid heeft.
    const frame = requestAnimationFrame(zet);
    smal.addEventListener('change', zet);
    return () => { cancelAnimationFrame(frame); smal.removeEventListener('change', zet); window.dispatchEvent(new CustomEvent(CHAT_KLEIN, { detail: false })); };
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    const h = zichtbaar && balk.current ? balk.current.offsetHeight : 0;
    html.style.setProperty('--vaste-knop', `${h}px`);
    return () => { html.style.removeProperty('--vaste-knop'); };
  }, [zichtbaar]);

  return (
    <div
      ref={balk}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-emma-line bg-emma-creme/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm transition-transform duration-200 md:hidden ${zichtbaar ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
      aria-hidden={zichtbaar ? undefined : true}
    >
      <a
        href={href}
        data-cta="vast"
        tabIndex={zichtbaar ? undefined : -1}
        className="flex min-h-11 w-full items-center justify-center rounded-emma-btn bg-emma-coral-strong px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-emma-coral-deep active:translate-y-px"
      >
        Start 14 dagen gratis
      </a>
    </div>
  );
}
