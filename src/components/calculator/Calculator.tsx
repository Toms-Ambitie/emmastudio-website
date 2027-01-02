'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { SIGNUP_URL } from '@/data/modules';
import { AANTAL_MEDEWERKERS, type CalculatorPad } from '@/lib/calculator';
import { meet } from './meten';
import { CHAT_KLEIN } from '@/components/ChatKnop';
import type { CalculatorLijst } from '@/lib/calculatorLijst';
import BladScherm, { type Bladen } from './Blad';
import { NA_UITKOMST_WERKGEVER, caoHulptekst } from '@/data/calculatorTitels';
import s from './Calculator.module.css';

/**
 * De openbare rekenhulp (ronde CALC). EEN component voor /proforma-loonstrook en /werkgeverslasten-berekenen.
 *
 * WAT HIJ DOET. Hij vraagt de lijst van de edge proforma-openbaar (de cao's op de rekenhulp, met Voorlopig waar een
 * cijfer nog het laatst bekende is, en altijd Geen cao), stuurt de invoer met een Turnstile-token, en toont wat de
 * edge teruggeeft. Hij rekent zelf niets: elk bedrag komt uit de rekenweg van loont-proforma, en de indeling van de
 * loonstrook en de loonkosten komt uit `documenten` van de edge (proforma-openbaar/document.ts), dezelfde als op de
 * pdf en in de mail. Er wordt niets bewaard, ook niet in de browser.
 *
 * WAT HIJ NIET DOET. Geen bedrag, naam of adres in de dataLayer (zie meten.ts). Geen cookie, geen localStorage. Het
 * e-mailadres gaat alleen naar de edge, en alleen als iemand op Verstuur drukt.
 *
 * ONTWERP VERSIE 4 (ronde CALC3, calc-ontwerp-v4/Rekenhulp.dc.html). Eerst de keuze voor wie: "Wat houd ik over?"
 * (werknemer) of "Wat kost het mij?" (werkgever). De werknemer krijgt geen vragen over het bedrijf; de edge rekent dan
 * met vast, 2 tot 5 medewerkers en geen sector, en dat verandert het netto niet (toets V2 in de app). Velden als rijen:
 * label, veld, en een vraagteken met de uitleg. De uitkomst als proforma loonstrook, en voor de werkgever ook de
 * loonkosten, met twee knoppen ertussen. Wisselen tussen werknemer en werkgever houdt de invoer en de uitkomst.
 * AFWIJKINGEN VAN HET ONTWERP, MET REDEN (ook in het verslag van CALC3):
 *   - Het vraagteken is 44 bij 44 in plaats van 32 breed: de opdracht vraagt tikdoelen van 44 px.
 *   - De zin onder het mailadres zegt dat we het adres bewaren (dat doen we: calculator_mail_vastleggen), niet alleen
 *     dat we het gebruiken.
 *   - De controle tegen robots is compact als er minder dan 300 px is (op 320 breed past de gewone niet).
 *   - Velden die het ontwerp niet tekent maar die er moeten blijven: Loontabel (Retail Non-Food), alle vijf de
 *     toeslagen, Pensioen zonder cao, en Salaris per 4 weken.
 */

/** CALC2-B: van en tm zijn de leeftijden waarvoor de rij geldt; jeugd is een rij naar leeftijd (jeugdloon). */
type Trede = { trede: string; label?: string; van?: number | null; tm?: number | null; jeugd?: boolean };
type Schaal = { schaal: string; label?: string; gebouw?: string; treden: Trede[] };
/** Een cao met meer dan een loontabel waartussen een werkgever echt kiest (Retail Non-Food: Mode, Wonen, ...). */
type Gebouw = { naam: string; uitleg: string; hoofdregel: boolean; voltijdWeek?: number | null };
type Per = 'maand' | 'uur' | 'vierweken';
type Rol = 'werknemer' | 'werkgever';
type Cao = {
  sleutel: string; naam: string; jaar: number; peildatum: string; schalen: Schaal[]; toeslagen: string[];
  bronnen?: string[]; gecontroleerdOp?: string | null;
  gebouwen?: Gebouw[];
  loon?: { modus: 'schaal' | 'indicatie' | 'eigen' | 'geen'; tabelJaar: number | null; per: Per };
  tijdvak?: 'maand' | 'vierweken';
  voltijdWeek?: number | null;
  vakantiegeldPct?: number | null;
  eindejaarsPct?: number | null;
  pensioenfondsen?: string[];
  voorlopig?: string[];
  /** CALC4: de Whk-sector die bij deze cao hoort, met het citaat uit de Regeling Wfsv (proforma-openbaar/whk.ts). */
  whk?: WhkVoorstel | null;
};
type Sector = { code: string; naam: string; percentage?: number | null };
type WhkVoorstel = {
  eenduidig: boolean; sector: string | null; keuzes: { sector: string; wanneer: string }[]; onderdeel: string; citaat: string;
  bron: { titel: string; url: string };
};
/** De sector die bij de cao hoort, of de eerste keuze als er meer kunnen (het gewone geval staat voorop in whk.ts). */
const sectorVoorstel = (w: WhkVoorstel | null | undefined): string => w?.sector ?? w?.keuzes[0]?.sector ?? '';
type WhkKeuze = { sector: string; naam: string; percentage: number; bedrag: number; wanneer: string; gekozen: boolean };
type WhkPunt = { sector: string; naam: string; percentage: number; bedrag: number };

const JEUGDGRENS = 21;
const pastBij = (t: Trede, l: number) => (t.van == null || l >= t.van) && (t.tm == null || l <= t.tm);
/** DE TREDE VOLGT UIT DE LEEFTIJD (CALC2-B): dezelfde regel als de edge (proforma-openbaar/loontabel.ts). */
function tredenVoorLeeftijd(treden: Trede[], l: number | null): { stand: 'auto' | 'kies' | 'treden'; treden: Trede[] } {
  const gewoon = treden.filter((t) => !t.jeugd);
  if (l == null) return { stand: 'treden', treden: gewoon };
  const jeugd = l < JEUGDGRENS ? treden.filter((t) => t.jeugd && pastBij(t, l)) : [];
  if (jeugd.length === 1) return { stand: 'auto', treden: jeugd };
  if (jeugd.length > 1) return { stand: 'kies', treden: jeugd };
  return { stand: 'treden', treden: gewoon.filter((t) => pastBij(t, l)) };
}
type CaoLoon = { maand: number; uur: number; vierweken: number; tabelJaar: number | null; ondergrens: 'cao' | 'minimumloon' };

// ---- DE DOCUMENTEN VAN DE EDGE (proforma-openbaar/document.ts) -------------------------------------
type Docregel = { naam: string; bedrag: number; af?: true; uitleg?: string; delen?: Docregel[] };
type Groep = { sleutel: 'premies' | 'fondsen' | 'opzij'; titel: string; totaal: number; regels: Docregel[] };
type Feit = { label: string; waarde: string };
type Documenten = {
  versie: 1;
  rol: Rol;
  per: 'maand' | 'vierweken';
  jaar: number;
  feiten: { loonstrook: Feit[]; loonkosten: Feit[] };
  loonstrook: {
    bruto: Docregel; eraf: Docregel[]; totaalEraf: number; erbij: Docregel[]; netto: number; vanElke100: number;
    opbouw: string[]; werkgeverPensioen: number | null;
  };
  loonkosten: {
    bruto: number; groepen: Groep[]; vergoedingen: Docregel[]; lasten: number; perMaand: number; perJaar: number | null; per100: number;
  };
  aannames?: { loonstrook: string[]; loonkosten: string[] };
};
type Uitkomst = {
  cao: { sleutel: string; naam: string };
  jaar: number;
  peildatum: string;
  perMaand: number;
  perJaar: number | null;
  netto: number;
  nietMeegerekend: { post: string; reden: string | null }[];
  aannames: string[];
  indicatie: string;
  minimumloon: string | null;
  bronnen?: string[];
  nagekekenOp?: string | null;
  bewijs: string;
  per?: 'maand' | 'vierweken';
  voorlopig?: { label: string; zinnen: string[] } | null;
  documenten?: Documenten;
  /** CALC4: de loonstrook en de loonkosten als blad, hetzelfde model als de pdf (packages/proformablad in de app). */
  bladen?: Bladen;
  whkKeuzes?: WhkKeuze[] | null;
  whkBereik?: { laag: WhkPunt; hoog: WhkPunt } | null;
  /** CALC4: bij netto naar bruto, wat er gevraagd was en welk bruto de edge vond (proforma-openbaar/netto.ts). */
  richting?: { soort: 'netto'; gevraagd: number; bruto: number | null; netto: number; verschilCent: number; stappen: number; uurloon?: number } | null;
};

const WACHT_CONTROLE = 'Wacht tot de controle tegen robots klaar is.';

const TOESLAGEN: ReadonlyArray<{ sleutel: string; label: string }> = [
  { sleutel: 'avond', label: 'Avonduren' },
  { sleutel: 'nacht', label: 'Nachturen' },
  { sleutel: 'zondag', label: 'Zondaguren' },
  { sleutel: 'feestdag', label: 'Feestdaguren' },
  { sleutel: 'overwerk', label: 'Overuren' },
];

/** Boven deze bedragen vraagt de rekenhulp eerst of het klopt (gelijk aan SALARIS_GRENS in de edge). */
const SALARIS_GRENS: Record<Per, number> = { uur: 150, maand: 25000, vierweken: 23000 };
/** CALC3-D: een harde spatie na het euroteken, zodat een regel nooit tussen het teken en het bedrag breekt. Ook voor de
 *  zinnen van de edge (document.ts schrijft "€ 137,39" met een gewone spatie): `vast(zin)`. */
const HARDE_SPATIE = '\u00A0';
const vast = (t: string) => t.replace(/€ (?=[\d−-])/g, `€${HARDE_SPATIE}`);
const euro = (n: number) =>
  `€${HARDE_SPATIE}${new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
const procent = (v: string) => `${v.trim() || '0'}%`;
/** Een percentage van de edge: 2,12%, 0,335%. */
const pctNl = (p: number) => `${new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(p)}%`;

/** 2027-01-01 naar 01-01-2027: een kalenderdag, zonder tijdzone. */
const dagNl = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
};

/** Een getal uit een veld, of null als het leeg is. Komma of punt als decimaalteken; "2.256,00" mag ook. */
const leesGetal = (v: string): number | null => {
  const r = v.trim().replace(/\s/g, '').replace(/^€/, '').replace(/%$/, '');
  const t = r.includes(',') ? r.replace(/\./g, '').replace(',', '.') : r;
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};

type TurnstileApi = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

/** Een bedrag voor een invoerveld: 2256,00 (zonder duizendtal, zodat het veld het zelf weer leest). */
const veldBedrag = (n: number) => n.toFixed(2).replace('.', ',');
const PER_LABEL: Record<Per, string> = { maand: 'per maand', uur: 'per uur', vierweken: 'per 4 weken' };

const CONTRACTEN: ReadonlyArray<{ waarde: 'vast' | 'flex'; label: string }> = [
  { waarde: 'vast', label: 'Vast' },
  { waarde: 'flex', label: 'Tijdelijk' },
];

/** Bij elke fout van de edge het veld waar hij bij hoort: daar springt de focus heen. */
const VELD_ID: Record<string, string> = {
  rol: 'calc-wie-werknemer', jaar: 'calc-jaar', cao: 'calc-cao', gebouw: 'calc-gebouw', schaal: 'calc-schaal', trede: 'calc-trede', salaris: 'calc-salaris',
  uren: 'calc-uren', leeftijd: 'calc-leeftijd', loonheffingskorting: 'calc-lhk-ja', vakantiegeldPct: 'calc-vg', eindejaarsPct: 'calc-ejl',
  pensioen: 'calc-pensioen', pensioenWerkgeverPct: 'calc-pwg', pensioenWerknemerPct: 'calc-pwn', sector: 'calc-sector', whkPercentage: 'calc-whk', toeslaguren: 'calc-avond',
  reiskosten: 'calc-reis', team: 'calc-team', aantalMedewerkers: 'calc-team', contract: 'calc-contract-vast', turnstile: 'calc-turnstile',
};
/** Velden die in een ingeklapt blok staan: bij een fout gaat het blok open. */
const IN_VAKANTIE = ['vakantiegeldPct', 'eindejaarsPct'];
const IN_TOESLAG = ['toeslaguren', 'reiskosten'];

const BEDRIJFSVELDEN = ['contract', 'team', 'aantalMedewerkers', 'sector', 'whkPercentage'];

/** "Vakantiegeld: je bouwt ..." met het deel voor de dubbele punt vet, zoals op de pdf. */
const metKop = (ruw: string): ReactNode => {
  const zin = vast(ruw);
  const i = zin.indexOf(': ');
  return i > 0 ? <><b>{zin.slice(0, i + 1)}</b>{zin.slice(i + 1)}</> : zin;
};

/** "Voorlopig · loontabel en pensioenpremie van 2026" wordt "Loontabel en pensioenpremie van 2026. De cijfers voor 2027 zijn
 *  nog niet bekend." Dezelfde regel als voorlopigKort in proforma-openbaar/pdf-v4.ts van de app (de pdf en de mail). */
function voorlopigKort(label: string | undefined | null, jaar: number): string | null {
  if (!label) return null;
  const deel = label.replace(/^Voorlopig\s*·\s*/, '').trim();
  if (!deel) return null;
  return `${deel[0].toUpperCase()}${deel.slice(1)}. De cijfers voor ${jaar} zijn nog niet bekend.`;
}

/** Een smal scherm, op de grens van sm in Tailwind. */
const SMAL = '(max-width: 639.98px)';
const abonneerSmal = (op: () => void) => { const m = window.matchMedia(SMAL); m.addEventListener('change', op); return () => m.removeEventListener('change', op); };
const isSmal = () => window.matchMedia(SMAL).matches;

/** De eerste letter groot: "trede 1" wordt "Trede 1", "loongroep 1" wordt "Loongroep 1" (CALC3-B). */
const hoofdletter = (t: string) => (t ? `${t[0].toUpperCase()}${t.slice(1)}` : t);

/** Jaren uit de lijst, nieuwste eerst. */
const jarenVan = (j: { jaren?: unknown; caos: Cao[] }): number[] =>
  (Array.isArray(j.jaren) && j.jaren.length ? (j.jaren as number[]) : [...new Set(j.caos.map((c) => c.jaar))]).slice().sort((a, b) => b - a);

export default function Calculator({ edges, sitekey, nonce, pagina, rol: startRol, beginLijst }: {
  edges: string; sitekey: string | null; nonce?: string; pagina: CalculatorPad; rol: Rol;
  /** De lijst, op de server opgehaald (CALC3-D, src/lib/calculatorLijst.ts). Null: dan haalt de browser hem op. */
  beginLijst?: CalculatorLijst | null;
}) {
  const begin = beginLijst ? { caos: beginLijst.caos as Cao[], jaren: jarenVan({ jaren: beginLijst.jaren, caos: beginLijst.caos as Cao[] }) } : null;
  const [rol, setRol] = useState<Rol>(startRol);
  const werkgever = rol === 'werkgever';
  const [caos, setCaos] = useState<Cao[] | null>(begin?.caos ?? null);
  const [jaren, setJaren] = useState<number[]>(begin?.jaren ?? []);
  const [jaar, setJaar] = useState(begin?.jaren[0] != null ? String(begin.jaren[0]) : '');
  const [lhk, setLhk] = useState<'ja' | 'nee'>('ja');
  const [lijstFout, setLijstFout] = useState<string | null>(null);
  const [cao, setCao] = useState('');
  const [gebouw, setGebouw] = useState('');
  const [schaal, setSchaal] = useState('');
  const [trede, setTrede] = useState('');
  const [uren, setUren] = useState('');
  const [leeftijd, setLeeftijd] = useState('');
  const [toeslag, setToeslag] = useState<Record<string, string>>({});
  const [team, setTeam] = useState('2-5');
  const [sectoren, setSectoren] = useState<Record<string, Sector[]>>((beginLijst?.sectoren as Record<string, Sector[]> | undefined) ?? {});
  const [per, setPer] = useState<Per>('maand');
  /** CALC4: vult de bezoeker het bruto of het netto in? Bij netto zoekt de edge het bruto. */
  const [richting, setRichting] = useState<'bruto' | 'netto'>('bruto');
  const [salaris, setSalaris] = useState('');
  /** Heeft de bezoeker het salaris zelf getypt? Dan vullen we het niet meer voor. */
  const [salarisZelf, setSalarisZelf] = useState(false);
  const [loonAntwoord, setLoonAntwoord] = useState<{ sleutel: string; loon: CaoLoon } | null>(null);
  const [contract, setContract] = useState<'vast' | 'flex'>('vast');
  const [vg, setVg] = useState('8');
  const [ejl, setEjl] = useState('0');
  /** Paste de bezoeker vakantiegeld of eindejaarsuitkering zelf aan? Dan volgen ze de cao niet meer (CALC3-C). */
  const [vgZelf, setVgZelf] = useState(false);
  const [ejlZelf, setEjlZelf] = useState(false);
  const [pensioen, setPensioen] = useState<'geen' | 'eigen'>('geen');
  const [pWg, setPWg] = useState('');
  const [pWn, setPWn] = useState('');
  const [sector, setSector] = useState('');
  /** Koos de bezoeker de sector zelf? Dan vullen we hem bij een andere cao niet meer voor (CALC4). */
  const [sectorZelf, setSectorZelf] = useState(false);
  /** De uitleg en de andere sectoren onder het veld Sector: pas open als de bezoeker erom vraagt. */
  const [sectorOpen, setSectorOpen] = useState(false);
  /** Het eigen Whk-percentage uit de beschikking, leeg als er met de sector wordt gerekend (CALC4). */
  const [whkPct, setWhkPct] = useState('');
  const [reis, setReis] = useState('');
  const [vakantieOpen, setVakantieOpen] = useState(false);
  const [toeslagOpen, setToeslagOpen] = useState(false);
  /** Welk vraagteken open staat; er staat er altijd hooguit een open. */
  const [hulp, setHulp] = useState<string | null>(null);
  const [pdfBezig, setPdfBezig] = useState<string | null>(null);
  const [pdfFout, setPdfFout] = useState<string | null>(null);
  const [fout, setFout] = useState<{ tekst: string; veld?: string; bevestig?: string } | null>(null);
  const [bevestigd, setBevestigd] = useState<string | null>(null);
  const [rem, setRem] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const [uitkomst, setUitkomst] = useState<Uitkomst | null>(null);
  const [tab, setTab] = useState<'kosten' | 'loonstrook'>('kosten');

  const [email, setEmail] = useState('');
  const [vinkje, setVinkje] = useState(false);
  const [mailBezig, setMailBezig] = useState(false);
  const [mailFout, setMailFout] = useState<string | null>(null);
  const [mailGoed, setMailGoed] = useState(false);

  const [token, setToken] = useState<string | null>(null);
  const turnstileVak = useRef<HTMLDivElement | null>(null);
  const turnstileId = useRef<string | null>(null);
  const [turnstileKlaar, setTurnstileKlaar] = useState(false);
  // CONVERSIE1 (2-1-2027): het script van de controle tegen robots laadt pas als de bezoeker het formulier aanraakt of
  // het vak van de controle in de buurt van het scherm komt. Dat script haalt bij Cloudflare ruim 1,4 MB op en
  // vertraagde zo de eerste weergave van de pagina op een telefoon. Aan de controle zelf verandert niets, en ook niet
  // aan de toestemming: Turnstile laadde al los van de cookiekeuze en doet dat nog steeds, alleen later.
  const [turnstileLaden, setTurnstileLaden] = useState(false);
  const laadControle = useCallback(() => setTurnstileLaden(true), []);
  const gestart = useRef(false);
  const uitkomstKop = useRef<HTMLHeadingElement | null>(null);
  /** Na een geslaagde berekening de uitkomst in beeld brengen en de kop voorlezen. */
  const naarUitkomst = useRef(false);
  const uid = useId();

  // ---- de lijst ----------------------------------------------------------------------------------
  // Had de server hem al (beginLijst), dan vraagt de browser niets. Anders zoals voorheen.
  const lijstVanServer = begin != null;
  useEffect(() => {
    if (lijstVanServer) return;
    let weg = false;
    fetch(`${edges}/proforma-openbaar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ actie: 'lijst' }),
    })
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (weg) return;
        if (!r.ok || !Array.isArray(j?.caos)) throw new Error('lijst');
        const lijst = j.caos as Cao[];
        const js = jarenVan({ jaren: j.jaren, caos: lijst });
        setCaos(lijst);
        setJaren(js);
        if (j.sectoren && typeof j.sectoren === 'object') setSectoren(j.sectoren as Record<string, Sector[]>);
        setJaar((v) => v || (js[0] != null ? String(js[0]) : ''));
      })
      .catch(() => {
        if (!weg) setLijstFout('De lijst met cao\'s is nu niet te laden. Probeer het later opnieuw.');
      });
    return () => {
      weg = true;
    };
  }, [edges, lijstVanServer]);

  // ---- Turnstile -----------------------------------------------------------------------------------
  const zetTurnstile = useCallback(() => {
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (!ts || !turnstileVak.current || !sitekey || turnstileId.current) return;
    turnstileId.current = ts.render(turnstileVak.current, {
      sitekey,
      language: 'nl',
      // Op een smal scherm (320 breed) past het gewone vak van 300 px niet: dan het compacte.
      size: turnstileVak.current.clientWidth < 300 ? 'compact' : 'normal',
      callback: (t: string) => {
        setToken(t);
        // De melding "wacht tot de controle klaar is" klopt vanaf hier niet meer: weg ermee.
        setFout((f) => (f?.veld === 'turnstile' ? null : f));
        setMailFout((f) => (f === WACHT_CONTROLE ? null : f));
      },
      'expired-callback': () => setToken(null),
      'error-callback': () => setToken(null),
    });
  }, [sitekey]);

  useEffect(() => {
    if (turnstileKlaar) zetTurnstile();
  }, [turnstileKlaar, zetTurnstile]);

  useEffect(() => {
    if (turnstileLaden || !sitekey) return;
    const vak = turnstileVak.current;
    if (!vak || typeof IntersectionObserver === 'undefined') { setTurnstileLaden(true); return; }
    const kijker = new IntersectionObserver((regels) => {
      if (regels.some((r) => r.isIntersecting)) setTurnstileLaden(true);
    }, { rootMargin: '600px 0px' });
    kijker.observe(vak);
    return () => kijker.disconnect();
  }, [turnstileLaden, sitekey]);

  useEffect(() => () => {
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (ts && turnstileId.current) ts.remove(turnstileId.current);
  }, []);

  /** Een token is eenmalig: na elk gebruik een nieuwe vragen. */
  const nieuwToken = () => {
    setToken(null);
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (ts && turnstileId.current) ts.reset(turnstileId.current);
  };

  // ---- invoer ------------------------------------------------------------------------------------
  const vanJaar = useMemo(() => (caos ?? []).filter((c) => String(c.jaar) === jaar), [caos, jaar]);
  const gekozen = useMemo(() => vanJaar.find((c) => c.sleutel === cao) ?? null, [vanJaar, cao]);
  const geenCao = cao === 'geen';
  const gebouwen = gekozen?.gebouwen ?? [];
  const metGebouw = gebouwen.length > 1;
  const gekozenGebouw = metGebouw ? gebouwen.find((g) => g.naam === gebouw) ?? null : null;
  const voltijd = gekozenGebouw?.voltijdWeek ?? gekozen?.voltijdWeek ?? null;
  const schalen = (gekozen?.schalen ?? []).filter((x) => !metGebouw || x.gebouw === gebouw);
  const treden = schalen.find((x) => x.schaal === schaal)?.treden ?? [];
  const vierWeken = gekozen?.tijdvak === 'vierweken';
  const voorlopigCao = (gekozen?.voorlopig?.length ?? 0) > 0 || (gekozen?.loon != null && gekozen.loon.modus !== 'schaal' && gekozen.loon.modus !== 'geen');

  /* WAT DE BEZOEKER ZELF INVULDE, BLIJFT STAAN (CALC3-C). In versie 4 is het salaris het eerste veld: wie van boven
     naar beneden invult, kiest de cao pas daarna. Een andere cao (of een ander jaar, dat kiesCao('') roept) wist dus
     nooit een getypt salaris, een aangepast vakantiegeld of eindejaarspercentage, of de pensioenkeuze bij geen cao.
     Alleen wat wij voorvulden volgt de cao: het cao-loon in het salarisveld (zolang salarisZelf onwaar is) en het
     vakantiegeld en de eindejaarsuitkering van de cao (zolang vgZelf en ejlZelf onwaar zijn). De eenheid (per maand,
     uur, 4 weken) blijft ook staan; die geldt bij elke cao, de edge rekent een salaris per 4 weken om (toets C1).
     Ligt een getypt salaris onder het nieuwe cao-loon, dan zegt Bereken dat, met de zin op het veld; er wordt niets
     stil vervangen. */
  const kiesCao = (sleutel: string) => {
    setCao(sleutel);
    setSchaal('');
    setTrede('');
    const c = vanJaar.find((x) => x.sleutel === sleutel);
    setGebouw((c?.gebouwen ?? []).find((g) => g.hoofdregel)?.naam ?? c?.gebouwen?.[0]?.naam ?? '');
    if (!vgZelf) setVg(String(c?.vakantiegeldPct ?? 8).replace('.', ','));
    if (!ejlZelf) setEjl(String(c?.eindejaarsPct ?? 0).replace('.', ','));
    // DE WHK-SECTOR VOORINVULLEN (CALC4): de sector van de cao, en kan de cao in meer sectoren vallen, dan de eerste keuze
    // van whk.ts: het gewone geval (een garage, een schildersbedrijf). De zin onder het veld zegt dat en laat hem wijzigen.
    if (!sectorZelf) setSector(sectorVoorstel(c?.whk));
  };

  // HET CAO-LOON VOORINVULLEN (CALC2): de edge rekent het loon op de tabel (of het minimumloon) in drie eenheden.
  const uGetal = leesGetal(uren);
  const lGetal = leesGetal(leeftijd);
  const lGeldig = lGetal != null && Number.isInteger(lGetal) && lGetal >= 15 && lGetal <= 80 ? lGetal : null;
  const tredeStand = tredenVoorLeeftijd(treden, lGeldig);
  const metJeugd = treden.some((t) => t.jeugd);
  const tredeKeuze = tredeStand.stand === 'auto' ? tredeStand.treden[0].trede : tredeStand.treden.some((t) => t.trede === trede) ? trede : '';
  /** Een zin die vast onder het tredeveld moet staan: het veld kiest dan zelf, of er is iets te kiezen. */
  const tredeZin = tredeStand.stand === 'auto'
    ? `Bij ${lGeldig} jaar geldt het jeugdloon van deze functie: de rij ${tredeStand.treden[0].label ?? tredeStand.treden[0].trede}. Die kiezen we vanzelf bij de leeftijd. Betaal je meer, vul dan het salaris in.`
    : tredeStand.stand === 'kies'
      ? 'Voor deze leeftijd kent de cao meer dan een rij. Kies de rij die past.'
      : metJeugd && lGeldig == null
        ? 'Jonger dan 21? Vul de leeftijd in: het jeugdloon volgt daaruit.'
        : null;
  const loonSleutel = cao && (geenCao || (schaal && tredeKeuze)) && uGetal != null && !Number.isNaN(uGetal) && uGetal >= 1 && uGetal <= 60
    && lGeldig != null
    ? JSON.stringify([cao, geenCao ? null : schaal, geenCao ? null : tredeKeuze, uGetal, lGeldig]) : null;
  const caoLoon = loonAntwoord && loonAntwoord.sleutel === loonSleutel ? loonAntwoord.loon : null;
  useEffect(() => {
    if (!loonSleutel) return;
    const [c, sc, tr, u, l] = JSON.parse(loonSleutel) as [string, string | null, string | null, number, number];
    let weg = false;
    const t = setTimeout(() => {
      fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ actie: 'caoloon', cao: c, schaal: sc ?? undefined, trede: tr ?? undefined, urenPerWeek: u, leeftijd: l }),
      })
        .then(async (r) => {
          const j = await r.json().catch(() => null);
          if (weg || !r.ok || typeof j?.maand !== 'number') return;
          setLoonAntwoord({ sleutel: loonSleutel, loon: { maand: j.maand, uur: j.uur, vierweken: j.vierweken, tabelJaar: j.tabelJaar ?? null,
            ondergrens: j.ondergrens === 'minimumloon' ? 'minimumloon' : 'cao' } });
        })
        .catch(() => undefined);
    }, 350);
    return () => { weg = true; clearTimeout(t); };
  }, [edges, loonSleutel]);

  const salarisWaarde = richting === 'netto' ? salaris : salarisZelf ? salaris : caoLoon ? veldBedrag(caoLoon[per]) : '';
  /** Netto geldt per betaalperiode van de cao: per maand, of per 4 weken. */
  const nettoPer: Per = vierWeken ? 'vierweken' : 'maand';
  /** De uitleg bij het salaris: de zin van het ontwerp, en wat de ondergrens nu is. */
  const salarisUitleg = richting === 'netto' ? [
    `Wat er netto op de rekening moet komen, ${PER_LABEL[nettoPer]}. We zoeken het brutoloon dat daarbij hoort, met dezelfde berekening als de rest van de rekenhulp.`,
    geenCao ? 'Lager dan het minimumloon kan het brutoloon niet: dan zeggen we dat.' : 'Lager dan het cao-loon kan het brutoloon niet: dan zeggen we dat.',
  ].join(' ') : [
    geenCao
      ? 'Het bedrag in je contract, voordat er iets af gaat.'
      : 'Het bedrag in je contract, voordat er iets af gaat. Laat je het leeg, dan rekenen we met het loon uit de cao.',
    !caoLoon
      ? (geenCao ? 'Niet lager dan het minimumloon voor de leeftijd. Vul eerst uren en leeftijd in.' : 'Kies functie, trede, uren en leeftijd: dan vullen we het cao-loon in.')
      : geenCao || caoLoon.ondergrens === 'minimumloon'
        ? `Niet lager dan het minimumloon voor de leeftijd: ${euro(caoLoon[per])} ${PER_LABEL[per]}.${geenCao ? '' : ' Dat ligt hier hoger dan het cao-loon.'}`
        : `Cao-loon voor deze schaal en trede: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Hoger mag, lager niet.`,
    'Reken je met een uurloon? Kies dan per uur.',
  ].join(' ');

  const aangeraakt = () => {
    if (gestart.current) return;
    gestart.current = true;
    meet('calculator_start');
  };

  // EEN FOUT SPRINGT NAAR HET VELD: het blok staat open zolang er een fout in staat, en de focus gaat naar het veld.
  const vakantieZichtbaar = vakantieOpen || IN_VAKANTIE.includes(fout?.veld ?? '');
  const toeslagZichtbaar = toeslagOpen || IN_TOESLAG.includes(fout?.veld ?? '');
  useEffect(() => {
    if (!fout?.veld) return;
    const id = VELD_ID[fout.veld];
    const t = setTimeout(() => {
      const el = id ? document.getElementById(id) : null;
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }, 30);
    return () => clearTimeout(t);
  }, [fout]);

  // DE UITKOMST KOMT IN BEELD en de kop wordt voorgelezen (de sectie is aria-live, en de kop krijgt de focus).
  useEffect(() => {
    if (!naarUitkomst.current || !uitkomst) return;
    naarUitkomst.current = false;
    const k = uitkomstKop.current;
    if (k) {
      k.focus({ preventScroll: true });
      k.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }, [uitkomst]);

  // CALC3-B · EEN OUDE UITKOMST BIJ NIEUWE INVOER. De invoer waarmee de uitkomst is berekend, als vingerafdruk. Wijkt
  // de invoer van nu af, dan staat er een rustige regel boven het vel en blijven de downloads en de mail dicht tot er
  // opnieuw is gerekend. Zet de bezoeker de oude waarde terug, dan is de afdruk weer gelijk en gaat de regel weg.
  // De vragen over het bedrijf tellen alleen bij een werkgeversuitkomst die als werkgever bekeken wordt: het netto
  // hangt er niet van af (toets V2 in de app).
  const vingerBasis = JSON.stringify([jaar, cao, gebouw, schaal, tredeKeuze, uren.trim(), leeftijd.trim(), lhk,
    TOESLAGEN.map(({ sleutel }) => (toeslag[sleutel] ?? '').trim()), richting === 'netto' ? ['netto', salaris.trim()] : salarisZelf ? [salaris.trim(), per] : '', vg.trim(), ejl.trim(),
    pensioen, pWg.trim(), pWn.trim(), reis.trim()]);
  // Het salaris telt alleen als de bezoeker het zelf invulde. Het cao-loon in het veld volgt uit de velden hierboven
  // en komt soms pas binnen nadat er gerekend is; telde het mee, dan stond de regel er zonder dat er iets veranderde.
  const vingerBedrijf = JSON.stringify([contract, team, sector, whkPct.trim()]);
  const [gerekend, setGerekend] = useState<{ basis: string; bedrijf: string } | null>(null);

  const bereken = async (bevestiging: string | null = bevestigd) => {
    setFout(null);
    setRem(null);
    if (!jaar) return setFout({ tekst: 'Kies een jaar.', veld: 'jaar' });
    if (!cao) return setFout({ tekst: 'Kies een cao, of Geen cao.', veld: 'cao' });
    if (!geenCao && (!schaal || !tredeKeuze)) return setFout({ tekst: 'Kies een functie of schaal en een trede.', veld: schaal ? 'trede' : 'schaal' });
    const u = leesGetal(uren);
    if (u == null || Number.isNaN(u) || u < 1 || u > 60) return setFout({ tekst: 'Vul de uren per week in, van 1 tot en met 60.', veld: 'uren' });
    const l = leesGetal(leeftijd);
    if (l == null || Number.isNaN(l) || !Number.isInteger(l) || l < 15 || l > 80) {
      return setFout({ tekst: 'Vul een leeftijd in, van 15 tot en met 80 jaar.', veld: 'leeftijd' });
    }
    const toeslaguren: Record<string, number> = {};
    for (const { sleutel } of TOESLAGEN) {
      const w = leesGetal(toeslag[sleutel] ?? '');
      if (w == null) continue;
      if (Number.isNaN(w) || w < 0 || w > 300) return setFout({ tekst: 'Vul de toeslaguren per maand in, van 0 tot en met 300.', veld: 'toeslaguren' });
      if (w > 0) toeslaguren[sleutel] = w;
    }
    const sal = leesGetal(salarisWaarde);
    const netto = richting === 'netto';
    if (netto && (sal == null || Number.isNaN(sal) || sal <= 0 || sal > 100000)) return setFout({ tekst: 'Vul het netto bedrag in dat je wilt overhouden.', veld: 'salaris' });
    if (!netto && sal != null && (Number.isNaN(sal) || sal <= 0 || sal > 100000)) return setFout({ tekst: 'Vul een brutosalaris in, of laat het veld leeg voor het cao-loon.', veld: 'salaris' });
    if (!netto && sal != null && caoLoon && sal < caoLoon[per] - 0.004) {
      return setFout({ veld: 'salaris', tekst: geenCao || caoLoon.ondergrens === 'minimumloon'
        ? `Dit salaris ligt onder het wettelijk minimumloon voor deze leeftijd en deze uren: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Lager mag niet.`
        : `Dit salaris ligt onder het cao-loon voor deze functie en trede: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Lager mag niet volgens de cao; hoger mag wel.` });
    }
    const boven = !netto && sal != null && sal > SALARIS_GRENS[per];
    if (boven && bevestiging !== `${sal}|${per}`) {
      return setFout({ veld: 'salaris', bevestig: `${sal}|${per}`, tekst: per === 'uur'
        ? `Is dit een bedrag per maand? Kies dan per maand. Klopt ${euro(sal)} per uur, bevestig het dan.`
        : `Klopt dit bedrag? ${euro(sal)} ${PER_LABEL[per]} is hoger dan we hier verwachten. Bevestig het, of pas het aan.` });
    }
    const pct = (v: string, veld: string, naam: string) => {
      const w = leesGetal(v);
      if (w == null) return { w: null };
      const max = veld.startsWith('pensioen') ? 40 : 30;
      if (Number.isNaN(w) || w < 0 || w > max) return { fout: { tekst: `Vul ${naam} in, van 0 tot en met ${max} procent.`, veld } };
      return { w };
    };
    const vgP = pct(vg, 'vakantiegeldPct', 'een vakantiegeld');
    if (vgP.fout) return setFout(vgP.fout);
    const ejlP = pct(ejl, 'eindejaarsPct', 'een eindejaarsuitkering');
    if (ejlP.fout) return setFout(ejlP.fout);
    const wgP = pct(pWg, 'pensioenWerkgeverPct', 'het werkgeversdeel');
    if (wgP.fout) return setFout(wgP.fout);
    const wnP = pct(pWn, 'pensioenWerknemerPct', 'het werknemersdeel');
    if (wnP.fout) return setFout(wnP.fout);
    if (geenCao && pensioen === 'eigen' && wgP.w == null && wnP.w == null) {
      return setFout({ tekst: 'Vul bij een eigen pensioenregeling het werkgeversdeel of het werknemersdeel in.', veld: 'pensioenWerkgeverPct' });
    }
    const reisW = leesGetal(reis);
    if (reisW != null && (Number.isNaN(reisW) || reisW < 0 || reisW > 5000)) return setFout({ tekst: 'Vul de reiskostenvergoeding per maand in, van 0 tot en met 5.000 euro.', veld: 'reiskosten' });
    // Dezelfde grenzen als de edge (proforma-openbaar/invoer.ts): van 0,01 tot en met 20 procent.
    const whkW = werkgever ? leesGetal(whkPct) : null;
    if (whkW != null && (Number.isNaN(whkW) || whkW < 0.01 || whkW > 20)) return setFout({ tekst: 'Vul het Whk-percentage uit je beschikking in, of laat het leeg.', veld: 'whkPercentage' });
    if (!token) return setFout({ tekst: WACHT_CONTROLE, veld: 'turnstile' });

    // Een werknemer krijgt de vragen over het bedrijf niet; de edge rekent dan met vast, 2 tot 5 en geen sector
    // (WERKNEMER_VAST in proforma-openbaar/document.ts), en zet dat zelf ook.
    const bedrijf = werkgever
      ? { contract, aantalMedewerkers: team, sector: sector || null, whkPercentage: whkW }
      : { contract: 'vast', aantalMedewerkers: '2-5', sector: null, whkPercentage: null };
    setBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          actie: 'bereken', rol, jaar: Number(jaar), cao, schaal: geenCao ? undefined : schaal, trede: geenCao ? undefined : tredeKeuze,
          urenPerWeek: u, leeftijd: l, loonheffingskorting: lhk === 'ja', toeslaguren, turnstile: token,
          ...(netto
            ? { richting: 'netto', netto: sal, salaris: null, salarisPer: nettoPer }
            : { salaris: sal != null && !(caoLoon && Math.abs(sal - caoLoon[per]) < 0.005) ? sal : null, salarisPer: per, ...(boven ? { salarisBevestigd: true } : {}) }),
          vakantiegeldPct: vgP.w, eindejaarsPct: ejlP.w, pensioen: geenCao ? pensioen : 'geen',
          pensioenWerkgeverPct: geenCao && pensioen === 'eigen' ? wgP.w : null, pensioenWerknemerPct: geenCao && pensioen === 'eigen' ? wnP.w : null,
          reiskosten: reisW && reisW > 0 ? reisW : null, ...bedrijf,
        }),
      });
      const j = await r.json().catch(() => null);
      if (r.status === 429 && j?.rem) {
        setRem(typeof j.fout === 'string' ? j.fout : 'Je hebt er vandaag genoeg gerekend, maak een gratis account.');
        return;
      }
      // Een edge van voor CALC4 weigert het veld netto met "De calculator kent dit veld niet."
      if (netto && r.status === 400 && typeof j?.fout === 'string' && /kent dit veld niet/.test(j.fout)) {
        setFout({ tekst: 'Rekenen vanaf het netto kan op dit moment niet. Kies Bruto, of probeer het later opnieuw.' });
        return;
      }
      if (!r.ok || !j || typeof j.perMaand !== 'number' || j.documenten?.versie !== 1) {
        setFout({ tekst: typeof j?.fout === 'string' ? j.fout : 'Er ging iets mis aan onze kant. Probeer het later opnieuw.', veld: j?.veld });
        return;
      }
      // Een edge van voor CALC4 kent het netto niet en rekent dan met het cao-loon. Dat bedrag tonen we niet als het
      // antwoord op een netto: de website mag eerder uit dan de edge (zie de uitrolvolgorde in .rCALC4-verslag.md).
      if (netto && j.richting?.soort !== 'netto') {
        setFout({ tekst: 'Rekenen vanaf het netto kan op dit moment niet. Kies Bruto, of probeer het later opnieuw.' });
        return;
      }
      naarUitkomst.current = true;
      setUitkomst(j as Uitkomst);
      setGerekend({ basis: vingerBasis, bedrijf: vingerBedrijf });
      setTab('kosten');
      setMailGoed(false);
      setMailFout(null);
      setPdfFout(null);
      // Nooit een bedrag, leeftijd of salaris. De rol sinds CALC3.
      meet('calculator_berekend', { calculator_rol: rol, calculator_cao: cao, calculator_medewerkers: bedrijf.aantalMedewerkers,
        calculator_contract: bedrijf.contract, calculator_voorlopig: (j as Uitkomst).voorlopig ? 'ja' : 'nee', calculator_richting: richting });
    } catch {
      setFout({ tekst: 'De rekenhulp is nu niet te bereiken. Probeer het later opnieuw.' });
    } finally {
      setBezig(false);
      nieuwToken();
    }
  };

  const docs = uitkomst?.documenten ?? null;
  /** Een werkgever ziet loonkosten alleen bij een berekening met de vragen over het bedrijf. */
  const moetOpnieuw = werkgever && docs != null && docs.rol === 'werknemer';

  /* De chatknop wordt een rondje zolang er een uitkomst staat (zie ChatKnop.tsx). */
  const heeftUitkomst = docs != null;
  // CALC3-D: op een smal scherm (onder sm, 640 px) vanaf het begin: daar lag de knop met tekst over het vraagteken bij
  // Loonheffingskorting terwijl iemand invulde.
  const smal = useSyncExternalStore(abonneerSmal, isSmal, () => false);
  const klein = heeftUitkomst || smal;
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(CHAT_KLEIN, { detail: klein }));
  }, [klein]);
  useEffect(() => () => { window.dispatchEvent(new CustomEvent(CHAT_KLEIN, { detail: false })); }, []);
  const toonLoonstrook = docs != null && !moetOpnieuw && (!werkgever || tab === 'loonstrook');
  const toonKosten = docs != null && werkgever && !moetOpnieuw && tab === 'kosten';
  const perTekst = docs?.per === 'vierweken' ? 'per 4 weken' : 'per maand';
  const veranderd = docs != null && gerekend != null && (gerekend.basis !== vingerBasis
    || (werkgever && docs.rol === 'werkgever' && gerekend.bedrijf !== vingerBedrijf));

  const stuur = async () => {
    setMailFout(null);
    setMailGoed(false);
    if (!uitkomst || moetOpnieuw || veranderd) return;
    const adres = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(adres)) {
      setMailFout('Vul een geldig e-mailadres in.');
      document.getElementById('calc-mail')?.focus();
      return;
    }
    if (!token) return setMailFout(WACHT_CONTROLE);
    setMailBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Het vinkje staat alleen bij de werkgever; bij een werknemer zet de edge het ook zelf op nee.
        body: JSON.stringify({ actie: 'mail', rol, email: adres, vinkje: werkgever && vinkje, bewijs: uitkomst.bewijs, turnstile: token, pagina }),
      });
      const j = await r.json().catch(() => null);
      if (r.status === 429 && j?.rem) {
        setRem(typeof j.fout === 'string' ? j.fout : 'Je hebt er vandaag genoeg gerekend, maak een gratis account.');
        return;
      }
      if (!r.ok || j?.verstuurd !== true) {
        setMailFout(typeof j?.fout === 'string' ? j.fout : 'De mail kon nu niet worden verstuurd. Probeer het later opnieuw.');
        return;
      }
      setMailGoed(true);
      meet('calculator_email', { calculator_rol: rol, calculator_vinkje: werkgever && vinkje ? 'ja' : 'nee' });
    } catch {
      setMailFout('De mail kon nu niet worden verstuurd. Probeer het later opnieuw.');
    } finally {
      setMailBezig(false);
      nieuwToken();
    }
  };

  /** Download: de edge maakt de pdf uit het bewijs van deze berekening; dezelfde bedragen, geen persoonsgegevens. */
  const downloadPdf = async (document_: 'loonstrook' | 'loonkosten') => {
    if (!uitkomst || veranderd) return;
    setPdfFout(null);
    setPdfBezig(document_);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ actie: 'pdf', bewijs: uitkomst.bewijs, document: document_ }),
      });
      if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('application/pdf')) {
        const j = await r.json().catch(() => null);
        if (r.status === 429 && j?.rem) setRem(typeof j.fout === 'string' ? j.fout : 'Je hebt er vandaag genoeg gerekend, maak een gratis account.');
        else setPdfFout(typeof j?.fout === 'string' ? j.fout : 'De pdf kon nu niet worden gemaakt. Probeer het later opnieuw.');
        return;
      }
      const standaard = document_ === 'loonstrook' ? `proforma-loonstrook-${uitkomst.jaar}.pdf` : `loonkosten-${uitkomst.jaar}.pdf`;
      const naam = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') ?? '')?.[1] ?? standaard;
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = naam;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      meet('calculator_pdf', { calculator_rol: rol, calculator_document: document_, calculator_cao: uitkomst.cao.sleutel,
        calculator_voorlopig: uitkomst.voorlopig ? 'ja' : 'nee' });
    } catch {
      setPdfFout('De pdf kon nu niet worden gemaakt. Probeer het later opnieuw.');
    } finally {
      setPdfBezig(null);
    }
  };

  // ---- de bouwstenen van het formulier -------------------------------------------------------------
  const foutTekst = (veld: string) => (fout?.veld === veld ? (
    <div className={s.fout} role="alert" id={`${uid}-fout-${veld}`}>
      {vast(fout.tekst)}
      {fout.bevestig && (
        <div className={s.knoppen}>
          <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => { const k = fout.bevestig!; setBevestigd(k); void bereken(k); }}>
            Ja, dit bedrag klopt
          </button>
        </div>
      )}
    </div>
  ) : null);

  /**
   * Een rij: label links, veld in het midden, rechts een vraagteken dat de uitleg opent (aria-expanded,
   * aria-controls). Onder het veld staat alleen een fout of een zin die er echt moet staan.
   */
  const rij = (o: { id: string; label: string; veld: ReactNode; uitleg?: string | null; zin?: ReactNode; fouten?: string[]; groep?: boolean }) => {
    const hulpId = `${uid}-uitleg-${o.id}`;
    const open = hulp === o.id;
    return (
      <div className={s.rij} key={o.id}>
        {o.groep ? <div className={s.lb} id={`${uid}-lb-${o.id}`}>{o.label}</div> : <label htmlFor={o.id} className={s.lb}>{o.label}</label>}
        <div className={s.v}>{o.veld}</div>
        {o.uitleg ? (
          <button type="button" className={s.q} aria-label={`Uitleg bij ${o.label}`} aria-expanded={open} aria-controls={hulpId}
            onClick={() => setHulp(open ? null : o.id)}>
            <span aria-hidden="true">?</span>
          </button>
        ) : <span className={s.qLeeg} aria-hidden="true" />}
        {o.uitleg && <div className={s.uit} id={hulpId} hidden={!open}>{o.uitleg}</div>}
        {(o.zin || (o.fouten ?? [o.id.replace(/^calc-/, '')]).some((v) => fout?.veld === v)) && (
          <div className={s.onderVeld}>
            {o.zin && <div className={s.zinOnder}>{o.zin}</div>}
            {(o.fouten ?? []).map((v) => <div key={v}>{foutTekst(v)}</div>)}
          </div>
        )}
      </div>
    );
  };
  const invalid = (veld: string) => (fout?.veld === veld ? { 'aria-invalid': true as const, 'aria-describedby': `${uid}-fout-${veld}` } : {});
  const dicht = !sitekey;

  const toeslagSamen = (() => {
    const uurSom = TOESLAGEN.reduce((a, { sleutel }) => { const w = leesGetal(toeslag[sleutel] ?? ''); return a + (w && w > 0 ? w : 0); }, 0);
    const r = leesGetal(reis);
    const delen = [uurSom > 0 ? `${String(uurSom).replace('.', ',')} uur` : null, r && r > 0 ? euro(r) : null].filter(Boolean);
    return delen.length ? delen.join(' · ') : 'geen';
  })();
  const ejlTekst = (leesGetal(ejl) ?? 0) > 0 ? procent(ejl) : 'geen';

  const wisselRol = (r: Rol) => {
    if (r === rol) return;
    setRol(r);
    setHulp(null);
    setMailFout(null);
    setMailGoed(false);
    setPdfFout(null);
    setTab('kosten');
    if (fout?.veld && BEDRIJFSVELDEN.includes(fout.veld)) setFout(null);
  };

  // ---- de vellen -------------------------------------------------------------------------------------
  const velKop = (titel: string, feiten: Feit[], kop: boolean) => (
    <div className={s.velKop}>
      <div className={s.velTitel}>
        <div>
          <h2 className={s.h2} ref={kop ? uitkomstKop : undefined} tabIndex={kop ? -1 : undefined}>{titel}</h2>
          <div className={s.velSub}>{docs!.jaar} · {perTekst} · peildatum {dagNl(uitkomst!.peildatum)}</div>
        </div>
        <span className={s.tag}>PROFORMA</span>
      </div>
      <dl className={s.feit}>
        {feiten.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{hoofdletter(f.waarde)}</dd></div>)}
      </dl>
    </div>
  );
  const regel = (r: Docregel, af = false) => (
    <div className={s.reg} key={r.naam}>
      <span className={s.n}>{r.naam}</span>
      <span className={s.b}>{af || r.af ? `− ${euro(r.bedrag)}` : euro(r.bedrag)}</span>
      {r.uitleg && <span className={s.t}>{vast(r.uitleg)}</span>}
      {(r.delen?.length ?? 0) > 1 && (
        <div className={s.delen}>
          {r.delen!.map((d) => (
            <div className={s.sub} key={d.naam}>
              <span>{d.naam}{d.uitleg ? <span className={s.subUitleg}>{vast(d.uitleg)}</span> : null}</span>
              <span>{euro(d.bedrag)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
  // CALC3-B: op het vel alleen de korte zin die de pdf en de mail ook hebben (voorlopigKort in pdf-v4.ts van de app).
  // De volledige zinnen staan onder "Hoe we rekenen en onze bronnen", onder het kopje Voorlopig.
  const voorlopigZin = voorlopigKort(uitkomst?.voorlopig?.label, docs?.jaar ?? Number(jaar));
  const voorlopigRegel = voorlopigZin ? (
    <div className={s.voorlopig}><span className={s.vl}>Voorlopig</span> {voorlopigZin}</div>
  ) : null;

  const loonstrookVel = docs && (
    <div className={s.vel}>
      {velKop('Proforma loonstrook', docs.feiten.loonstrook, false)}
      <div className={s.velLijf}>
        {regel(docs.loonstrook.bruto)}
        <h3 className={s.gt}>Wat eraf gaat</h3>
        {docs.loonstrook.eraf.map((r) => regel(r, true))}
        {docs.loonstrook.erbij.length > 0 && (
          <>
            <h3 className={s.gt}>Wat erbij komt</h3>
            {docs.loonstrook.erbij.map((r) => regel(r))}
          </>
        )}
        <div className={s.blok}>
          <div>
            <div className={s.blokKop}>Netto {perTekst}</div>
            <div className={s.blokOnder}>Wat je overhoudt, als indicatie</div>
          </div>
          <div className={s.groot}>{euro(docs.loonstrook.netto)}</div>
        </div>
        <div className={s.balk}>
          <div className={s.balkLijn} aria-hidden="true">
            <span style={{ width: `${Math.max(0, Math.min(100, docs.loonstrook.vanElke100))}%` }} className={s.balkNetto} />
            <span className={s.balkRest} />
          </div>
          <div className={s.balkZin}>Van elke €{HARDE_SPATIE}100 bruto houd je <b>{euro(docs.loonstrook.vanElke100)}</b> over.</div>
        </div>
        {docs.loonstrook.opbouw.length > 0 && (
          <div className={s.opbouw}>{docs.loonstrook.opbouw.map((z) => <p key={z}>{metKop(z)}</p>)}</div>
        )}
        {voorlopigRegel}
      </div>
    </div>
  );

  const nietMee = (uitkomst?.nietMeegerekend ?? []).filter((n) => toonKosten || !/werkhervattingskas/i.test(n.post));
  const kostenVel = docs && (
    <div className={s.vel}>
      {velKop('Loonkosten', docs.feiten.loonkosten, false)}
      <div className={s.velLijf}>
        {regel({ naam: 'Brutoloon', bedrag: docs.loonkosten.bruto, uitleg: 'Wat je met je medewerker afspreekt.' })}
        <h3 className={s.gt}>Wat er voor jou bij komt</h3>
        {docs.loonkosten.groepen.map((g) => (
          <div key={g.sleutel}>
            <div className={s.reg}><span className={s.n}>{g.titel}</span><span className={s.b}>{euro(g.totaal)}</span></div>
            <div className={s.delen}>
              {g.regels.map((r) => <div className={s.sub} key={r.naam}><span>{r.naam}</span><span>{r.af ? `− ${euro(r.bedrag)}` : euro(r.bedrag)}</span></div>)}
            </div>
          </div>
        ))}
        {docs.loonkosten.vergoedingen.length > 0 && (
          <div>
            <div className={s.reg}><span className={s.n}>Vergoedingen zonder belasting</span>
              <span className={s.b}>{euro(docs.loonkosten.vergoedingen.reduce((a, r) => a + Math.round(r.bedrag * 100), 0) / 100)}</span></div>
            <div className={s.delen}>
              {docs.loonkosten.vergoedingen.map((r) => <div className={s.sub} key={r.naam}><span>{r.naam}</span><span>{euro(r.bedrag)}</span></div>)}
            </div>
          </div>
        )}
        <div className={s.blok}>
          <div>
            <div className={s.blokKop}>Loonkosten {perTekst}</div>
            <div className={s.blokOnder}>{docs.loonkosten.perJaar != null ? `Per jaar ${euro(docs.loonkosten.perJaar)}` : 'Per jaar niet te berekenen'}</div>
          </div>
          <div className={s.groot}>{euro(docs.loonkosten.perMaand)}</div>
        </div>
        <p className={s.zinKosten}>
          Elke €{HARDE_SPATIE}100 bruto kost je <b>{euro(docs.loonkosten.per100)}</b>. Je medewerker houdt {euro(docs.loonstrook.netto)} netto over.
        </p>
        {nietMee.map((n) => (
          <p className={s.klein} key={n.post}><b>Niet meegerekend:</b> {n.post}.{n.reden ? ` ${vast(n.reden)}` : ''}</p>
        ))}
        {voorlopigRegel}
      </div>
    </div>
  );

  // ---- DE WHK-SECTOR BIJ DE CAO (CALC4) ------------------------------------------------------------------
  const whk = gekozen?.whk ?? null;
  const sectorNaam = (code: string) => (sectoren[jaar] ?? []).find((x) => x.code === code)?.naam ?? null;
  const voorstel = sectorVoorstel(whk);
  const metNaam = (code: string) => `sector ${code}${sectorNaam(code) ? `, ${sectorNaam(code)}` : ''}`;
  const sectorZin: ReactNode = whkPct.trim() !== '' ? 'Je rekent met je eigen Whk-percentage; de sector telt dan niet voor de Whk.'
    : whk && voorstel ? (
      <>
        {sector === voorstel
          ? (whk.eenduidig ? 'Deze sector hoort bij je cao.' : 'Dit is de gewone sector bij deze cao.')
          : `Bij deze cao is ${metNaam(voorstel)} gebruikelijk.`}{' '}
        <button type="button" className={s.tekstknop} aria-expanded={sectorOpen} onClick={() => setSectorOpen(!sectorOpen)}>{sectorOpen ? 'Sluiten' : whk.eenduidig ? 'Waarom?' : 'Klopt dat niet?'}</button>
        {sectorOpen && (
          <span className={s.sectorUitleg}>
            {whk.keuzes.length > 0 && (
              <span className={s.keuzes} role="group" aria-label="Sector bij deze cao">
                {whk.keuzes.map((k) => (
                  <button key={k.sector} type="button" className={s.keuze} aria-pressed={sector === k.sector} onClick={() => { setSector(k.sector); setSectorZelf(k.sector !== voorstel); }}>
                    <b>Sector {k.sector}{sectorNaam(k.sector) ? `, ${sectorNaam(k.sector)}` : ''}</b><span>{vast(k.wanneer)}</span>
                  </button>
                ))}
              </span>
            )}
            <span>Je beschikking van de Belastingdienst beslist. Staat daar een andere sector, kies dan die.</span>
            <span>Bron: <a className={s.bronLink} href={whk.bron.url} target="_blank" rel="noopener noreferrer">{whk.bron.titel}</a>, {whk.onderdeel}.</span>
            {sector !== voorstel && <button type="button" className={s.tekstknop} onClick={() => { setSector(voorstel); setSectorZelf(false); }}>Terug naar sector {voorstel}</button>}
          </span>
        )}
      </>
    ) : cao && !sector ? 'Kies de sector van je beschikking. Zonder sector rekenen we de Whk niet mee; na Bereken zie je wat die kan kosten.'
      : null;

  /** Na het rekenen: wat de regel Whk bij elke sector is die bij de cao kan horen, of de bandbreedte zonder sector. */
  const whkNa = uitkomst && werkgever && !moetOpnieuw && docs?.rol === 'werkgever' ? (
    (uitkomst.whkKeuzes?.length ?? 0) > 0 && !uitkomst.whkKeuzes!.some((k) => k.gekozen) ? (
      <div className={s.whkNa}>
        <h3 className={s.whkKop}>Whk bij je sector</h3>
        <p>Je koos geen sector, dus de Whk is niet meegerekend. Bij deze cao komt er per maand bij:</p>
        <ul>
          {uitkomst.whkKeuzes!.map((k) => (
            <li key={k.sector}><span>Sector {k.sector}, {k.naam} ({pctNl(k.percentage)})</span><b>{euro(k.bedrag)}</b></li>
          ))}
        </ul>
        <p className={s.whkOnder}>Je beschikking van de Belastingdienst zegt welke sector geldt. Kies hem bij Je bedrijf en reken opnieuw.</p>
      </div>
    ) : uitkomst.whkBereik ? (
      <div className={s.whkNa}>
        <h3 className={s.whkKop}>Whk bij je sector</h3>
        <p>
          Je koos geen sector, dus de premie voor de Werkhervattingskas is niet meegerekend. Die is per maand tussen {euro(uitkomst.whkBereik.laag.bedrag)} (sector {uitkomst.whkBereik.laag.sector}, {uitkomst.whkBereik.laag.naam}, {pctNl(uitkomst.whkBereik.laag.percentage)}) en {euro(uitkomst.whkBereik.hoog.bedrag)} (sector {uitkomst.whkBereik.hoog.sector}, {uitkomst.whkBereik.hoog.naam}, {pctNl(uitkomst.whkBereik.hoog.percentage)}).
        </p>
        <p className={s.whkOnder}>Kies bij Je bedrijf de sector van je beschikking en reken opnieuw.</p>
      </div>
    ) : null
  ) : null;

  const centenTekst = (c: number) => `${Math.abs(c) < 100 ? `${Math.abs(c)} cent` : euro(Math.abs(c) / 100)} ${c > 0 ? 'meer' : 'minder'}`;
  // ---- EERST HET ANTWOORD (CALC4): netto of loonkosten groot bovenaan, dan het document --------------------------
  const bladen = uitkomst?.bladen?.versie === 5 ? uitkomst.bladen : null;
  const gezocht = uitkomst?.richting?.soort === 'netto' ? uitkomst.richting : null;
  const gezochtZin = gezocht && docs ? (
    <p className={s.antwoordZoek}>
      Voor {euro(gezocht.gevraagd)} netto {perTekst} is het brutoloon <b>{euro(docs.loonstrook.bruto.bedrag)}</b>
      {gezocht.uurloon != null ? <>, met een uurloon van <b>{euro(gezocht.uurloon)}</b></> : null}
      {gezocht.verschilCent === 0 ? '.' : gezocht.uurloon != null
        ? `. Deze cao rekent met een uurloon, en een cent per uur scheelt meer dan een cent netto. Daarom is het netto ${euro(gezocht.netto)}, ${centenTekst(gezocht.verschilCent)} dan je vroeg.`
        : `. Op de cent komt het niet uit: het netto is dan ${euro(gezocht.netto)}.`}
    </p>
  ) : null;
  const antwoord = docs && !moetOpnieuw ? (
    <div className={s.antwoord}>
      {gezochtZin}
      {werkgever ? (
        <>
          <h2 className={s.antwoordKop} ref={uitkomstKop} tabIndex={-1}>Loonkosten {perTekst}</h2>
          <div className={s.antwoordBedrag}>{euro(docs.loonkosten.perMaand)}</div>
          <p className={s.antwoordOnder}>
            {docs.loonkosten.perJaar != null ? <>Per jaar <b>{euro(docs.loonkosten.perJaar)}</b>. </> : null}
            Je medewerker houdt <b>{euro(docs.loonstrook.netto)}</b> netto over, van {euro(docs.loonstrook.bruto.bedrag)} bruto.
          </p>
        </>
      ) : (
        <>
          <h2 className={s.antwoordKop} ref={uitkomstKop} tabIndex={-1}>Netto {perTekst}</h2>
          <div className={s.antwoordBedrag}>{euro(docs.loonstrook.netto)}</div>
          <p className={s.antwoordOnder}>
            Van {euro(docs.loonstrook.bruto.bedrag)} bruto. Van elke €{HARDE_SPATIE}100 bruto houd je <b>{euro(docs.loonstrook.vanElke100)}</b> over.
          </p>
        </>
      )}
    </div>
  ) : null;
  const tabs = (
    <div className={s.tabs} role="group" aria-label="Kies het document">
      {([['kosten', 'Jouw loonkosten'], ['loonstrook', 'Loonstrook medewerker']] as const).map(([id, label]) => (
        <button key={id} type="button" className={s.tab} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
      ))}
    </div>
  );

  const aannames = docs?.aannames ? (werkgever && !moetOpnieuw ? docs.aannames.loonkosten : docs.aannames.loonstrook) : (uitkomst?.aannames ?? []);
  // CALC3-B: zonder vinkje verwijdert de app het adres binnen 30 dagen (calculator_mail.verwijderen_na, privacyverklaring
  // 1.11); met het vinkje blijft het tot afmelden, en dan staat er de zin over de mail af en toe.
  const privacy = werkgever && vinkje
    ? <>We bewaren je e-mailadres alleen als je het invult, met je keuze voor het vinkje. Afmelden kan altijd, met de link onder elke mail. Lees de <Link href="/privacy">privacyverklaring</Link>.</>
    : <>We sturen je de berekening en verwijderen je adres binnen 30 dagen. Lees de <Link href="/privacy">privacyverklaring</Link>.</>;

  return (
    <div className={s.wrap}>
      {sitekey && turnstileLaden && (
        <Script
          id="turnstile"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          nonce={nonce}
          onReady={() => setTurnstileKlaar(true)}
        />
      )}
      <form className={s.form} noValidate onSubmit={(e) => { e.preventDefault(); void bereken(); }} onFocusCapture={() => { laadControle(); aangeraakt(); }} onPointerDownCapture={laadControle}>
        <div className={s.wie} role="group" aria-label="Voor wie reken je?">
          {([['werknemer', 'Wat houd ik over?', 'Voor werknemers'], ['werkgever', 'Wat kost het mij?', 'Voor werkgevers']] as const).map(([r, kop, sub]) => (
            <button key={r} id={`calc-wie-${r}`} type="button" aria-pressed={rol === r} onClick={() => { aangeraakt(); wisselRol(r); }}>
              <b>{kop}</b><span>{sub}</span>
            </button>
          ))}
        </div>

        <div className={s.eerste}>
          {rij({
            id: 'calc-salaris', label: richting === 'netto' ? 'Netto salaris' : 'Bruto salaris', uitleg: salarisUitleg, fouten: ['salaris'],
            zin: vierWeken ? 'Deze cao rekenen we per 4 weken: zo maakt het pensioenfonds de uren bekend.' : null,
            veld: (
              <div className={s.stapel}>
                <div className={s.chips} role="group" aria-label="Vul je het bruto of het netto in?">
                  {(['bruto', 'netto'] as const).map((w) => (
                    <button key={w} id={`calc-richting-${w}`} type="button" className={s.chip} aria-pressed={richting === w}
                      onClick={() => { if (w === richting) return; setRichting(w); setSalaris(''); setSalarisZelf(false); }}>
                      {w === 'bruto' ? 'Bruto' : 'Netto'}
                    </button>
                  ))}
                </div>
                <div className={s.duo}>
                  <div className={s.euro}>
                    <span aria-hidden="true">€</span>
                    <input id="calc-salaris" type="text" inputMode="decimal" value={salarisWaarde}
                      placeholder={richting === 'netto' ? 'bijv. 2200,00' : caoLoon ? veldBedrag(caoLoon[per]) : ''}
                      onChange={(e) => { setSalaris(e.target.value); setSalarisZelf(e.target.value.trim() !== ''); }} {...invalid('salaris')} />
                  </div>
                  {richting === 'netto' ? (
                    <select aria-label="Netto per" value={nettoPer} disabled>
                      <option value={nettoPer}>{PER_LABEL[nettoPer]}</option>
                    </select>
                  ) : (
                    <select aria-label="Salaris per" value={per} onChange={(e) => setPer(e.target.value as Per)}>
                      <option value="maand">per maand</option>
                      <option value="uur">per uur</option>
                      <option value="vierweken">per 4 weken</option>
                    </select>
                  )}
                </div>
              </div>
            ),
          })}
          {rij({
            id: 'calc-uren', label: 'Uren per week', fouten: ['uren'],
            uitleg: `De uren in het contract.${voltijd ? ` Voltijd is ${metGebouw ? 'bij deze loontabel' : 'bij deze cao'} ${String(voltijd).replace('.', ',')} uur.` : ''}`,
            veld: <input id="calc-uren" type="text" inputMode="decimal" placeholder="bijv. 32" value={uren} onChange={(e) => setUren(e.target.value)} {...invalid('uren')} />,
          })}
          {rij({
            id: 'calc-leeftijd', label: 'Leeftijd', fouten: ['leeftijd'], uitleg: 'Telt mee voor jeugdloon, minimumloon en pensioen.',
            veld: <input id="calc-leeftijd" type="text" inputMode="numeric" placeholder="bijv. 28" value={leeftijd} onChange={(e) => setLeeftijd(e.target.value)} {...invalid('leeftijd')} />,
          })}
          {rij({
            id: 'calc-lhk', label: 'Loonheffingskorting', groep: true, fouten: ['loonheffingskorting'],
            uitleg: 'Korting op de belasting. Kies ja bij je hoofdbaan. Heb je twee banen, dan geldt de korting maar bij een van de twee.',
            veld: (
              <div className={s.chips} role="group" aria-labelledby={`${uid}-lb-calc-lhk`}>
                {(['ja', 'nee'] as const).map((w) => (
                  <button key={w} id={`calc-lhk-${w}`} type="button" className={s.chip} aria-pressed={lhk === w} onClick={() => setLhk(w)}>
                    {w === 'ja' ? 'Ja' : 'Nee'}
                  </button>
                ))}
              </div>
            ),
          })}
          {rij({
            id: 'calc-jaar', label: 'Jaar', fouten: ['jaar'], uitleg: 'De belasting en premies van dit jaar.',
            veld: (
              <select id="calc-jaar" value={jaar} onChange={(e) => { setJaar(e.target.value); kiesCao(''); }} {...invalid('jaar')}>
                {jaren.length === 0 && <option value="">{lijstFout ? 'Niet te laden' : 'Laden'}</option>}
                {jaren.map((j) => <option key={j} value={String(j)}>{j}</option>)}
              </select>
            ),
          })}
        </div>

        <div className={s.sectie}>
          <h2 className={s.sectieKop}>Cao en functie</h2>
          {rij({
            id: 'calc-cao', label: 'Cao', fouten: ['cao'],
            uitleg: [
              'Staat vaak in het contract. Weet je het niet, kies dan Geen cao: we rekenen dan zonder pensioenpremie.',
              vanJaar.some((c) => c.sleutel !== 'geen') ? null : caoHulptekst(),
              gekozen && !geenCao && voorlopigCao
                ? (gekozen.loon && gekozen.loon.modus !== 'schaal' && gekozen.loon.tabelJaar
                  ? `Voorlopig: de loontabel van deze cao voor ${gekozen.jaar} is nog niet gepubliceerd. We rekenen met de laatst bekende loontabel (${gekozen.loon.tabelJaar}) en met de premies en belastingen van ${gekozen.jaar}. Zodra de nieuwe tabel er is, verdwijnt dit label.`
                  : `Voorlopig: nog niet elk cijfer van deze cao voor ${gekozen.jaar} is gepubliceerd. Waar dat zo is, rekenen we met het laatst bekende cijfer en met de premies en belastingen van ${gekozen.jaar}. Bij de uitkomst staat welk onderdeel.`)
                : null,
            ].filter(Boolean).join(' '),
            zin: lijstFout ? <span className={s.fout} role="alert">{lijstFout}</span> : null,
            veld: (
              <select id="calc-cao" value={cao} onChange={(e) => kiesCao(e.target.value)} {...invalid('cao')}>
                <option value="">{caos ? 'Kies je cao' : lijstFout ? 'Niet te laden' : 'Laden'}</option>
                {vanJaar.filter((c) => c.sleutel !== 'geen').map((c) => (
                  <option key={c.sleutel} value={c.sleutel}>
                    {c.naam}{(c.voorlopig?.length ?? 0) > 0 || (c.loon && c.loon.modus !== 'schaal') ? ' · voorlopig' : ''}
                  </option>
                ))}
                {vanJaar.filter((c) => c.sleutel === 'geen').map((c) => <option key={c.sleutel} value={c.sleutel}>Geen cao of weet ik niet</option>)}
              </select>
            ),
          })}
          {!geenCao && metGebouw && rij({
            id: 'calc-gebouw', label: 'Loontabel', fouten: ['gebouw'],
            uitleg: gekozenGebouw?.uitleg ?? 'Deze cao heeft meer dan een loontabel. Kies die van je bedrijf.',
            veld: (
              <select id="calc-gebouw" value={gebouw} onChange={(e) => { setGebouw(e.target.value); setSchaal(''); setTrede(''); }}>
                {gebouwen.map((g) => <option key={g.naam} value={g.naam}>{hoofdletter(g.naam)}</option>)}
              </select>
            ),
          })}
          {!geenCao && rij({
            id: 'calc-schaal', label: 'Functie', fouten: ['schaal'], uitleg: 'De functie of schaal uit de cao.',
            veld: (
              <select id="calc-schaal" value={schaal} disabled={!cao} onChange={(e) => { setSchaal(e.target.value); setTrede(''); }} {...invalid('schaal')}>
                <option value="">{cao ? 'Kies een functie' : 'Kies eerst een cao'}</option>
                {schalen.map((x) => <option key={x.schaal} value={x.schaal}>{hoofdletter(x.label ?? x.schaal)}</option>)}
              </select>
            ),
          })}
          {!geenCao && rij({
            id: 'calc-trede', label: 'Trede', fouten: ['trede'], uitleg: 'Meestal het aantal jaren ervaring in de functie.', zin: tredeZin,
            veld: (
              <select id="calc-trede" value={tredeKeuze} disabled={!schaal || tredeStand.stand === 'auto'} onChange={(e) => setTrede(e.target.value)} {...invalid('trede')}>
                {tredeStand.stand !== 'auto' && <option value="">{schaal ? 'Kies' : 'Kies eerst een functie'}</option>}
                {tredeStand.treden.map((x) => <option key={x.trede} value={x.trede}>{hoofdletter(x.label ?? x.trede)}{x.jeugd ? ' (jeugdloon)' : ''}</option>)}
              </select>
            ),
          })}
          {geenCao && rij({
            id: 'calc-pensioen', label: 'Pensioen', fouten: ['pensioenWerkgeverPct', 'pensioenWerknemerPct'],
            uitleg: 'Zonder cao rekenen we zonder pensioenpremie. Een verplicht bedrijfstakpensioenfonds hangt aan je branche en niet aan een cao. Valt je bedrijf onder zo\'n fonds, of is er een eigen regeling, kies dan Eigen regeling en vul de premies in, in procenten van het brutoloon.',
            veld: (
              <div className={s.stapel}>
                <select id="calc-pensioen" value={pensioen} onChange={(e) => setPensioen(e.target.value === 'eigen' ? 'eigen' : 'geen')}>
                  <option value="geen">Geen pensioenregeling</option>
                  <option value="eigen">Eigen regeling</option>
                </select>
                {pensioen === 'eigen' && (
                  <div className={s.twee}>
                    <label className={s.pctVeld}>Werkgever
                      <span className={s.pct}><input id="calc-pwg" type="text" inputMode="decimal" value={pWg} onChange={(e) => setPWg(e.target.value)} {...invalid('pensioenWerkgeverPct')} /><span>%</span></span>
                    </label>
                    <label className={s.pctVeld}>Werknemer
                      <span className={s.pct}><input id="calc-pwn" type="text" inputMode="decimal" value={pWn} onChange={(e) => setPWn(e.target.value)} {...invalid('pensioenWerknemerPct')} /><span>%</span></span>
                    </label>
                  </div>
                )}
              </div>
            ),
          })}
        </div>

        {werkgever && (
          <div className={s.sectie}>
            <h2 className={s.sectieKop}>Je bedrijf</h2>
            {rij({
              id: 'calc-contract', label: 'Contract', groep: true, fouten: ['contract'],
              uitleg: 'Vast en op papier: lage WW-premie. Tijdelijk, oproep of nuluren: hoge WW-premie.',
              veld: (
                <div className={s.chips} role="group" aria-labelledby={`${uid}-lb-calc-contract`}>
                  {CONTRACTEN.map((c) => (
                    <button key={c.waarde} id={`calc-contract-${c.waarde}`} type="button" className={s.chip} aria-pressed={contract === c.waarde} onClick={() => setContract(c.waarde)}>
                      {c.label}
                    </button>
                  ))}
                </div>
              ),
            })}
            {rij({
              id: 'calc-team', label: 'Medewerkers', fouten: ['team', 'aantalMedewerkers'],
              uitleg: 'Bepaalt of je de premie voor een kleine of een grote werkgever betaalt.',
              veld: (
                <select id="calc-team" value={team} onChange={(e) => setTeam(e.target.value)} {...invalid('aantalMedewerkers')}>
                  {[...AANTAL_MEDEWERKERS].sort((a, b) => (a.waarde === '2-5' ? -1 : b.waarde === '2-5' ? 1 : 0)).map((o) => (
                    <option key={o.waarde} value={o.waarde}>{o.label}</option>
                  ))}
                </select>
              ),
            })}
            {rij({
              id: 'calc-sector', label: 'Sector', fouten: ['sector'],
              uitleg: 'Staat op je beschikking van de Belastingdienst. Daarmee rekenen we de premie voor ziekte en arbeidsongeschiktheid mee (Whk).',
              zin: sectorZin,
              veld: (
                <select id="calc-sector" value={sector} onChange={(e) => { setSector(e.target.value); setSectorZelf(true); }} {...invalid('sector')}>
                  <option value="">Weet ik niet</option>
                  {(sectoren[jaar] ?? []).map((x) => <option key={x.code} value={x.code}>{x.code} · {x.naam}</option>)}
                </select>
              ),
            })}
            {(team === 'meer-dan-20' || whkPct.trim() !== '' || fout?.veld === 'whkPercentage') && rij({
              id: 'calc-whk', label: 'Eigen Whk-percentage', fouten: ['whkPercentage'],
              uitleg: 'Een middelgrote of grote werkgever krijgt van de Belastingdienst een eigen percentage voor de Whk, op de beschikking. Vul het in, dan rekenen we daarmee in plaats van met de sector. Laat het leeg als je het niet weet.',
              veld: <span className={s.pct}><input id="calc-whk" type="text" inputMode="decimal" placeholder="leeg" value={whkPct} onChange={(e) => setWhkPct(e.target.value)} {...invalid('whkPercentage')} /><span>%</span></span>,
            })}
          </div>
        )}

        <details className={s.inklap} open={vakantieZichtbaar} onToggle={(e) => setVakantieOpen((e.target as HTMLDetailsElement).open)}>
          <summary>Vakantiegeld en eindejaarsuitkering <em>{procent(vg)} · {ejlTekst}</em></summary>
          {rij({
            id: 'calc-vg', label: 'Vakantiegeld', fouten: ['vakantiegeldPct'], uitleg: 'Minimaal 8 procent volgens de wet. Je cao kan hoger zijn.',
            veld: <span className={s.pct}><input id="calc-vg" type="text" inputMode="decimal" value={vg} onChange={(e) => { setVg(e.target.value); setVgZelf(e.target.value.trim() !== ''); }} {...invalid('vakantiegeldPct')} /><span>%</span></span>,
          })}
          {rij({
            id: 'calc-ejl', label: 'Eindejaarsuitkering', fouten: ['eindejaarsPct'], uitleg: 'Of een dertiende maand. Alleen als dat is afgesproken.',
            veld: <span className={s.pct}><input id="calc-ejl" type="text" inputMode="decimal" value={ejl} onChange={(e) => { setEjl(e.target.value); setEjlZelf(e.target.value.trim() !== ''); }} {...invalid('eindejaarsPct')} /><span>%</span></span>,
          })}
        </details>

        <details className={s.inklap} open={toeslagZichtbaar} onToggle={(e) => setToeslagOpen((e.target as HTMLDetailsElement).open)}>
          <summary>Toeslagen en reiskosten <em>{toeslagSamen}</em></summary>
          {TOESLAGEN.map(({ sleutel, label }, n) => rij({
            id: `calc-${sleutel}`, label, fouten: n === TOESLAGEN.length - 1 ? ['toeslaguren'] : [],
            uitleg: n === 0 ? 'Uren per maand. De toeslag zelf komt uit de cao. Zo ook voor nacht, zondag, feestdag en overwerk.' : null,
            veld: (
              <input id={`calc-${sleutel}`} type="text" inputMode="decimal" placeholder="0" value={toeslag[sleutel] ?? ''}
                onChange={(e) => setToeslag((t) => ({ ...t, [sleutel]: e.target.value }))} {...(n === 0 ? invalid('toeslaguren') : {})} />
            ),
          }))}
          {rij({
            id: 'calc-reis', label: 'Reiskosten', fouten: ['reiskosten'], uitleg: 'Onbelaste vergoeding per maand.',
            veld: (
              <div className={s.euro}>
                <span aria-hidden="true">€</span>
                <input id="calc-reis" type="text" inputMode="decimal" placeholder="0,00" value={reis} onChange={(e) => setReis(e.target.value)} {...invalid('reiskosten')} />
              </div>
            ),
          })}
        </details>

        <div className={s.onder}>
          <div ref={turnstileVak} id="calc-turnstile" tabIndex={-1} className={s.turnstile} role="group" aria-label="Controle tegen robots" />
          <button type="submit" className={`${s.knop} ${s.primair}`} disabled={bezig || dicht}>
            {bezig ? 'Bezig met rekenen' : 'Bereken'}
          </button>
        </div>
        {foutTekst('turnstile')}
        {fout && (!fout.veld || !VELD_ID[fout.veld]) && <div className={s.fout} role="alert">{vast(fout.tekst)}</div>}
        {dicht && <div className={s.zinOnder}>De rekenhulp is hier nog niet open: de controle tegen robots is nog niet ingesteld.</div>}
      </form>

      <section className={s.uitkomst} aria-live="polite" aria-label="Uitkomst">
        {rem && (
          <div className={s.rem} role="alert">
            <span>{rem}</span>
            <a className={`${s.knop} ${s.primair}`} href={SIGNUP_URL} data-cta="rekenhulp-uitkomst">Start 14 dagen gratis</a>
          </div>
        )}
        {!docs && !rem && (
          <div className={s.leeg}>
            {werkgever
              ? 'Vul de velden in en kies Bereken. Je ziet dan je loonkosten per maand en per jaar, en de proforma loonstrook voor je medewerker. Beide kun je als pdf downloaden.'
              : 'Vul de velden in en kies Bereken. Je ziet dan je proforma loonstrook: wat er van je bruto salaris af gaat en wat je netto overhoudt. Die kun je als pdf downloaden.'}
          </div>
        )}
        {moetOpnieuw && (
          <div className={s.opnieuw} role="status">
            <h2 className={s.h2}>Reken opnieuw voor je loonkosten</h2>
            <p>
              Deze berekening is voor een werknemer, zonder de vragen over je bedrijf. Vul bij Je bedrijf het contract, je
              medewerkers en je sector in, en kies opnieuw Bereken. Je ziet dan je loonkosten en de proforma loonstrook.
            </p>
          </div>
        )}
        {veranderd && !moetOpnieuw && (
          <p className={s.veranderd} role="status">Je hebt iets veranderd. Kies Bereken voor de nieuwe uitkomst.</p>
        )}
        {antwoord}
        {whkNa}
        {docs && werkgever && !moetOpnieuw && tabs}
        {toonKosten && (bladen?.loonkosten ? <BladScherm blad={bladen.loonkosten} /> : kostenVel)}
        {toonLoonstrook && (bladen ? <BladScherm blad={bladen.loonstrook} /> : loonstrookVel)}

        {docs && !moetOpnieuw && (
          <div className={s.actie}>
            <div className={s.knoppen}>
              {werkgever ? (
                <>
                  <button type="button" className={`${s.knop} ${s.primair}`} onClick={() => void downloadPdf('loonkosten')} disabled={pdfBezig != null || veranderd}>
                    {pdfBezig === 'loonkosten' ? 'Bezig met de pdf' : 'Download loonkosten'}
                  </button>
                  <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => void downloadPdf('loonstrook')} disabled={pdfBezig != null || veranderd}>
                    {pdfBezig === 'loonstrook' ? 'Bezig met de pdf' : 'Download loonstrook medewerker'}
                  </button>
                </>
              ) : (
                <button type="button" className={`${s.knop} ${s.primair}`} onClick={() => void downloadPdf('loonstrook')} disabled={pdfBezig != null || veranderd}>
                  {pdfBezig === 'loonstrook' ? 'Bezig met de pdf' : 'Download proforma loonstrook'}
                </button>
              )}
            </div>
            {pdfFout && <div className={s.fout} role="alert">{pdfFout}</div>}
            <div className={s.mail}>
              <label htmlFor="calc-mail" className={s.mailKop}>Liever in je mail?</label>
              <div className={s.mailZin}>
                {werkgever
                  ? 'Je krijgt twee pdf\'s in de bijlage: de loonkosten voor jou, en de proforma loonstrook die je aan je medewerker kunt geven.'
                  : 'Je krijgt de proforma loonstrook als pdf in de bijlage.'}
              </div>
              <div className={s.mailrij}>
                <input id="calc-mail" type="email" autoComplete="email" placeholder="naam@voorbeeld.nl" value={email} onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={mailFout ? true : undefined} />
                <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => void stuur()} disabled={mailBezig || bezig || veranderd}>
                  {mailBezig ? 'Bezig met versturen' : 'Verstuur'}
                </button>
              </div>
              {werkgever && (
                <label className={s.vinkje}>
                  <input type="checkbox" checked={vinkje} onChange={(e) => setVinkje(e.target.checked)} />
                  Stuur me af en toe een mail over inzicht in omzet, kosten en personeel.
                </label>
              )}
              <div className={s.privacy}>{privacy}</div>
              {mailFout && <div className={s.fout} role="alert">{mailFout}</div>}
              {mailGoed && <div className={s.goed} role="status">De mail is verstuurd. Kijk in je inbox.</div>}
            </div>
            {/* CONVERSIE1: alleen bij de werkgever, onder het mailblok, in dezelfde kaart. De werknemer ziet dit niet. */}
            {werkgever && (
              <div className={s.verder}>
                <h3 className={s.verderKop}>{NA_UITKOMST_WERKGEVER.kop}</h3>
                <p>{NA_UITKOMST_WERKGEVER.tekst}</p>
                <a className={`${s.knop} ${s.primair}`} href={SIGNUP_URL} data-cta="rekenhulp-uitkomst">{NA_UITKOMST_WERKGEVER.knop}</a>
                <p className={s.verderOnder}>{NA_UITKOMST_WERKGEVER.onderKnop}</p>
                <Link href="/modules/loont">{NA_UITKOMST_WERKGEVER.link}</Link>
              </div>
            )}
          </div>
        )}

        <p className={s.slot}>Een proforma is een voorbeeldberekening. Het is geen officiële loonstrook en geen advies.</p>
        {uitkomst && (
          <details className={s.hoe}>
            <summary>Hoe we rekenen en onze bronnen{uitkomst.nagekekenOp ? <em>nagekeken op {dagNl(uitkomst.nagekekenOp)}</em> : null}</summary>
            {(uitkomst.voorlopig?.zinnen?.length ?? 0) > 0 && (
              <>
                <h3 className={s.hoeKop}>Voorlopig</h3>
                <ul>{uitkomst.voorlopig!.zinnen.map((z) => <li key={z}>{vast(z)}</li>)}</ul>
                <h3 className={s.hoeKop}>Aannames</h3>
              </>
            )}
            <ul>
              {aannames.map((a) => <li key={a}>{vast(a)}</li>)}
              {uitkomst.minimumloon && <li>{uitkomst.minimumloon}</li>}
              {nietMee.map((n) => <li key={n.post}>Niet meegerekend: {n.post}.{n.reden ? ` ${vast(n.reden)}` : ''}</li>)}
            </ul>
            {(uitkomst.bronnen?.length ?? 0) > 0 && <p className={s.bronnen}><b>Bronnen.</b> {uitkomst.bronnen!.join(' ')}</p>}
            <p className={s.bronnen}>{uitkomst.indicatie}</p>
          </details>
        )}
      </section>
    </div>
  );
}
