import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { MODULE_ORDER, MODULE_STATUS, APP_URL, SIGNUP_URL, LAUNCHED } from '@/data/modules';
import { BEDRIJF, SOCIAL } from '@/data/bedrijf';

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* Iconen van de sociale kanalen, inline zodat er geen externe icon-CDN nodig
   is. Getekend volgens de huisstijl (CLAUDE.md §7): lijn van 1.5px, ronde
   uiteinden, geen vulling, één kleur via currentColor. */
const SOCIAL_ICOON: Record<(typeof SOCIAL)[number]['id'], ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  tiktok: (
    <>
      <path d="M15 2v13.5a5 5 0 1 1-5-5" />
      <path d="M15 2a6 6 0 0 0 6 6" />
    </>
  ),
};

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__grid">
          <div className="foot__brand">
            <Image src="/logo-light.svg" alt="emma." width={88} height={26} />
            <p>De vriendelijke schil om je boekhouding, en straks om de rest van je onderneming. Voor ondernemers met een klein team in Nederland.</p>
            <ul className="foot__social">
              {SOCIAL.map(s => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener" aria-label={`EmmaStudio op ${s.naam} (opent in een nieuw venster)`}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                      {SOCIAL_ICOON[s.id]}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="foot__col">
            <h2>Modules</h2>
            {/* Vaste spaties in het statuslabel: "In ontwikkeling" past op mobiel
                niet meer achter de modulenaam en brak dan na "In". Zo breekt de
                regel vóór het label en blijft het label heel. */}
            {MODULE_ORDER.map(id => (
              <Link key={id} href={`/modules/${id}`}>
                Emma{cap(id)}{MODULE_STATUS[id].live ? '' : ` · ${MODULE_STATUS[id].when.replace(/ /g, ' ')}`}
              </Link>
            ))}
          </div>
          <div className="foot__col">
            <h2>Op de site</h2>
            <Link href="/#hoe">Hoe het werkt</Link>
            <Link href="/#prijs">Prijs</Link>
            <Link href="/pakketten">Pakketten</Link>
            {/* LANDING2: de drie pakketpagina's, direct onder Pakketten. */}
            <Link href="/salons">Emma voor Salons</Link>
            <Link href="/horeca">Emma voor Horeca</Link>
            <Link href="/installateurs">Emma voor Installateurs</Link>
            <Link href="/vergelijk">Vergelijk</Link>
            <Link href="/veiligheid">Veiligheid</Link>
            <Link href="/kennisbank">Kennisbank</Link>
            {/* CALC3-D: de twee gratis rekenhulpen */}
            <Link href="/proforma-loonstrook">Proforma loonstrook</Link>
            {/* Zacht afbreekstreepje: als één woord maakte "Werkgeverslasten" de kolom op 320 breed te breed (scrollWidth 335). */}
            <Link href="/werkgeverslasten-berekenen">{'Werkgevers\u00ADlasten'}</Link>
          </div>
          <div className="foot__col">
            <h2>Emma</h2>
            <a href={APP_URL}>Inloggen</a>
            {LAUNCHED ? <a href={SIGNUP_URL} data-cta="voettekst">Start 14 dagen gratis</a> : <Link href="/#wachtlijst">Houd me op de hoogte</Link>}
            <Link href="/contact">Contact</Link>
            <Link href="/over">Over EmmaStudio</Link>
            <Link href="/algemene-voorwaarden">Algemene voorwaarden</Link>
            <Link href="/privacy">Privacyverklaring</Link>
            <Link href="/cookiebeleid">Cookiebeleid</Link>
            <Link href="/verwerkersovereenkomst">Verwerkersovereenkomst</Link>
          </div>
        </div>
        {/* KvK- en btw-nummer staan hier, het adres bewust niet: dat is een
            privéadres en staat alleen op /contact (art. 3:15d BW eist één
            vindbare plek, niet elke pagina). Zie src/data/bedrijf.ts.
            Bankgegevens staan er ook bewust NIET bij. */}
        <div className="foot__bot">
          <span className="mono">KVK {BEDRIJF.kvk} · BTW {BEDRIJF.btw}</span>
          <Link href="/voor-ai-assistenten" className="mono foot__klein">Voor AI-assistenten</Link>
        </div>
        <div className="foot__bot">
          <span className="mono">WWW.EMMASTUDIO.NL</span>
          <span className="mono">© 2026 · Jij doet je werk. Emma de rest.</span>
        </div>
      </div>
    </footer>
  );
}
