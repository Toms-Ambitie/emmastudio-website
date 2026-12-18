'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Afmelden met één klik (ronde CALC). De link onder elke mail van de calculator en elke uitlegmail
 * van de proef wijst naar /afmelden#<token>. Het token staat achter het hekje, zodat het niet in
 * een serverlog of een meetverzoek terechtkomt: de browser stuurt een fragment nooit mee. Deze
 * pagina leest het, haalt het meteen uit de adresbalk en stuurt het in een POST naar de edge
 * mail-afmelden. Er valt niets te kiezen en er hoeft niemand in te loggen.
 */

type Stand = 'bezig' | 'afgemeld' | 'al_afgemeld' | 'onbekend' | 'fout';

/** Het token naar de edge; de uitkomst als stand. Een token dat niet de vorm heeft, gaat er niet heen. */
async function afmelden(edges: string, token: string): Promise<Stand> {
  if (!/^[0-9a-f]{64}$/.test(token)) return 'onbekend';
  try {
    const r = await fetch(`${edges}/mail-afmelden`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) return 'fout';
    const u = j?.uitkomst;
    return u === 'afgemeld' || u === 'al_afgemeld' ? u : 'onbekend';
  } catch {
    return 'fout';
  }
}

export default function Afmelden({ edges }: { edges: string }) {
  const [stand, setStand] = useState<Stand>('bezig');
  const gedaan = useRef(false);

  useEffect(() => {
    if (gedaan.current) return;
    gedaan.current = true;
    const token = window.location.hash.replace(/^#/, '').trim();
    if (token) history.replaceState(null, '', window.location.pathname);
    void afmelden(edges, token).then(setStand);
  }, [edges]);

  const tekst: Record<Stand, string> = {
    bezig: 'Een moment, we melden je af.',
    afgemeld: 'Je bent afgemeld. We sturen je geen mail meer over de calculator of over je proef.',
    al_afgemeld: 'Je was al afgemeld. We sturen je geen mail meer over de calculator of over je proef.',
    onbekend: 'Deze afmeldlink kennen we niet. Gebruik de link onder de laatste mail die je van ons kreeg, of mail naar info@emmastudio.nl.',
    fout: 'Het afmelden is nu niet gelukt. Probeer het zo opnieuw met dezelfde link, of mail naar info@emmastudio.nl.',
  };

  return (
    <p className="max-w-[60ch] text-lg leading-relaxed text-emma-ink-2" role="status" aria-live="polite">
      {tekst[stand]}
    </p>
  );
}
