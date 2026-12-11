import Link from 'next/link';
import type { ReactNode } from 'react';

/* ── KLEINE MARKDOWN-LEZER ──────────────────────────────────────────────
   Voor de pagina's die uit één markdowntekst komen (nu /voor-ai-assistenten).
   Bewust geen bibliotheek: de site heeft er geen, en deze teksten gebruiken
   maar een handvol vormen. Ondersteund:
     frontmatter (--- sleutel: waarde ---), #, ## en ### koppen, alinea's,
     lijsten met "- " en "1. ", citaten met "> ", tabellen met | … |,
     **vet**, [tekst](url) en kale https-adressen.
   Wat hier niet staat, wordt als gewone tekst getoond, niet stil weggelaten. */

export type Blok =
  | { t: 'h1' | 'h2' | 'h3'; tekst: string }
  | { t: 'p' | 'quote'; regels: string[] }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'table'; kop: string[]; rijen: string[][] };

export function splitsFrontmatter(md: string): { meta: Record<string, string>; body: string } {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: md };
  const meta: Record<string, string> = {};
  for (const regel of m[1].split('\n')) {
    const i = regel.indexOf(':');
    if (i < 0) continue;
    meta[regel.slice(0, i).trim()] = regel.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: md.slice(m[0].length) };
}

const cellen = (regel: string) => regel.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

export function parseMarkdown(body: string): Blok[] {
  const regels = body.split('\n');
  const regels_ = regels;
  const blokken: Blok[] = [];
  let i = 0;
  while (i < regels.length) {
    const r = regels[i];
    if (!r.trim()) { i++; continue; }
    if (r.startsWith('# ')) { blokken.push({ t: 'h1', tekst: r.slice(2).trim() }); i++; continue; }
    if (r.startsWith('## ')) { blokken.push({ t: 'h2', tekst: r.slice(3).trim() }); i++; continue; }
    if (r.startsWith('### ')) { blokken.push({ t: 'h3', tekst: r.slice(4).trim() }); i++; continue; }
    if (r.startsWith('> ')) {
      const regels: string[] = [];
      while (i < regels_.length && regels_[i].startsWith('> ')) regels.push(regels_[i++].slice(2));
      blokken.push({ t: 'quote', regels });
      continue;
    }
    if (/^\d+\. /.test(r)) {
      const items: string[] = [];
      while (i < regels_.length && /^\d+\. /.test(regels_[i])) items.push(regels_[i++].replace(/^\d+\. /, ''));
      blokken.push({ t: 'ol', items });
      continue;
    }
    if (r.startsWith('|')) {
      const kop = cellen(r);
      i += 2; // kopregel en scheidingsregel |---|
      const rijen: string[][] = [];
      while (i < regels.length && regels[i].startsWith('|')) rijen.push(cellen(regels[i++]));
      blokken.push({ t: 'table', kop, rijen });
      continue;
    }
    if (r.startsWith('- ')) {
      const items: string[] = [];
      while (i < regels.length && regels[i].startsWith('- ')) items.push(regels[i++].slice(2));
      blokken.push({ t: 'ul', items });
      continue;
    }
    // Alinea: tot een lege regel, een kop, een lijst of een tabel.
    const alinea: string[] = [];
    while (i < regels.length && regels[i].trim() && !/^(#|- |\||> |\d+\. )/.test(regels[i])) alinea.push(regels[i++]);
    blokken.push({ t: 'p', regels: alinea });
  }
  return blokken;
}

/** Tekst zonder opmaak: voor gestructureerde gegevens. */
export function platteTekst(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
}

/** Vraag-en-antwoord: een alinea die begint met een regel die helemaal vet is. */
export function vraagEnAntwoord(b: Blok): { vraag: string; antwoord: string } | null {
  if (b.t !== 'p' || b.regels.length < 2) return null;
  const m = b.regels[0].match(/^\*\*([^*]+)\*\*$/);
  return m ? { vraag: m[1], antwoord: platteTekst(b.regels.slice(1).join(' ')) } : null;
}

/** Ankernaam voor een kop: "Wat EmmaStudio niet doet" → "wat-emmastudio-niet-doet". */
export function anker(tekst: string): string {
  return platteTekst(tekst).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Blokken van één ##-hoofdstuk, zonder de kop zelf. */
export function hoofdstuk(blokken: Blok[], titel: string): Blok[] {
  const start = blokken.findIndex(b => b.t === 'h2' && b.tekst === titel);
  if (start < 0) return [];
  const eind = blokken.findIndex((b, j) => j > start && b.t === 'h2');
  return blokken.slice(start + 1, eind < 0 ? undefined : eind);
}

const EIGEN_SITE = /^https:\/\/www\.emmastudio\.nl(\/.*)?$/;

function Koppeling({ href, children }: { href: string; children: ReactNode }) {
  const eigen = href.match(EIGEN_SITE);
  // Links naar de eigen site worden relatief, zodat ze op een preview ook
  // op de preview blijven. In de .md-versie blijven ze absoluut.
  if (eigen) return <Link href={eigen[1] || '/'}>{children}</Link>;
  return <a href={href}>{children}</a>;
}

export function Inline({ tekst }: { tekst: string }) {
  const delen: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|(https:\/\/[^\s)]+[^\s).,;:])/g;
  let laatste = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(tekst))) {
    if (m.index > laatste) delen.push(tekst.slice(laatste, m.index));
    if (m[1] !== undefined) delen.push(<b key={n++}><Inline tekst={m[1]} /></b>);
    else if (m[2] !== undefined) delen.push(<Koppeling key={n++} href={m[3]}>{m[2]}</Koppeling>);
    else delen.push(<Koppeling key={n++} href={m[4]}>{m[4]}</Koppeling>);
    laatste = re.lastIndex;
  }
  if (laatste < tekst.length) delen.push(tekst.slice(laatste));
  return <>{delen}</>;
}

/** Rendert blokken binnen de bestaande .legal-opmaak. */
export function Markdown({ blokken }: { blokken: Blok[] }) {
  return (
    <>
      {blokken.map((b, k) => {
        switch (b.t) {
          case 'h1': return <h1 key={k}><Inline tekst={b.tekst} /></h1>;
          case 'h2': return <h2 key={k} id={anker(b.tekst)}><Inline tekst={b.tekst} /></h2>;
          case 'h3': return <h3 key={k} id={anker(b.tekst)}><Inline tekst={b.tekst} /></h3>;
          case 'ol': return <ol key={k}>{b.items.map((it, j) => <li key={j}><Inline tekst={it} /></li>)}</ol>;
          case 'quote':
            return (
              <figure key={k} className="aip__citaat">
                <blockquote><Inline tekst={b.regels[0]} /></blockquote>
                {b.regels.length > 1 && <figcaption><Inline tekst={b.regels.slice(1).join(' ')} /></figcaption>}
              </figure>
            );
          case 'ul': return <ul key={k}>{b.items.map((it, j) => <li key={j}><Inline tekst={it} /></li>)}</ul>;
          case 'table':
            return (
              <div key={k} className="legal__tabel">
                <table>
                  <thead><tr>{b.kop.map((c, j) => <th key={j}><Inline tekst={c} /></th>)}</tr></thead>
                  <tbody>
                    {b.rijen.map((rij, j) => (
                      <tr key={j}>{rij.map((c, l) => <td key={l}><Inline tekst={c} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'p':
            // Regels binnen een alinea op een eigen regel, zoals vraag en antwoord in de FAQ.
            return (
              <p key={k}>
                {b.regels.map((r, j) => <span key={j}>{j > 0 && <br />}<Inline tekst={r} /></span>)}
              </p>
            );
        }
      })}
    </>
  );
}
