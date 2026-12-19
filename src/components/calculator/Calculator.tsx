'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SIGNUP_URL } from '@/data/modules';
import { AANTAL_MEDEWERKERS, type CalculatorPad } from '@/lib/calculator';
import { meet } from './meten';
import { caoHulptekst } from '@/data/calculatorTitels';
import s from './Calculator.module.css';

/**
 * De openbare calculator (ronde CALC). EEN component voor /proforma-loonstrook en
 * /werkgeverslasten-berekenen, naar calc-ontwerp/Calculator.dc.html.
 *
 * WAT HIJ DOET. Hij vraagt de lijst van de edge proforma-openbaar (de cao's die op de calculator
 * staan, met Voorlopig waar een cijfer nog het laatst bekende is, en altijd Geen cao), stuurt de invoer met een Turnstile-token, en
 * toont wat de edge teruggeeft. Hij rekent zelf niets: elk bedrag komt uit de rekenweg van
 * loont-proforma. Er wordt niets bewaard, ook niet in de browser.
 *
 * WAT HIJ NIET DOET. Geen bedrag, naam of adres in de dataLayer (zie meten.ts). Geen cookie, geen
 * localStorage. Het e-mailadres gaat alleen naar de edge, en alleen als iemand op Stuur drukt.
 *
 * ONTWERP VERSIE 3 (ronde CALC2, calc-ontwerp-v3/Calculator.dc.html). Het brutosalaris per maand, uur of 4 weken,
 * bij een cao vooraf ingevuld met het cao-loon (de edge rekent het uit, actie caoloon); hoger mag, lager niet.
 * Contract, vakantiegeld, eindejaarsuitkering, pensioen, sector en onbelaste reiskosten. De uitkomst met netto
 * en bruto naast elkaar, de loonkosten in petrol, het label Voorlopig uit de berekening zelf, en Download als pdf.
 * AFWIJKINGEN VAN HET ONTWERP, MET REDEN:
 *   - Bij Schilders (759) staan de bedragen per 4 weken: Bpf Schilders maakt de pensioenuren alleen per 4 weken
 *     bekend, en met een maand weigert de rekenweg (in de app net zo).
 *   - Bij het pensioen van een cao noemen we het fonds, niet de percentages: die verschillen per onderdeel en per
 *     leeftijd, en staan per regel in de specificatie.
 *   - De hulptekst onder de cao-keuze volgt de lijst: staat er een cao op, dan de zin van het ontwerp.
 */

/** CALC2-B: van en tm zijn de leeftijden waarvoor de rij geldt; jeugd is een rij naar leeftijd (jeugdloon). */
type Trede = { trede: string; label?: string; van?: number | null; tm?: number | null; jeugd?: boolean };
type Schaal = { schaal: string; label?: string; gebouw?: string; treden: Trede[] };
/** Een cao met meer dan een loontabel waartussen een werkgever echt kiest (Retail Non-Food: Mode, Wonen, ...). */
type Gebouw = { naam: string; uitleg: string; hoofdregel: boolean; voltijdWeek?: number | null };
type Per = 'maand' | 'uur' | 'vierweken';
type Cao = {
  sleutel: string; naam: string; jaar: number; peildatum: string; schalen: Schaal[]; toeslagen: string[];
  bronnen?: string[]; gecontroleerdOp?: string | null;
  gebouwen?: Gebouw[];
  // CALC2
  loon?: { modus: 'schaal' | 'indicatie' | 'eigen' | 'geen'; tabelJaar: number | null; per: Per };
  tijdvak?: 'maand' | 'vierweken';
  voltijdWeek?: number | null;
  vakantiegeldPct?: number | null;
  eindejaarsPct?: number | null;
  pensioenfondsen?: string[];
  voorlopig?: string[];
};
type Sector = { code: string; naam: string };

/**
 * DE TREDE VOLGT UIT DE LEEFTIJD (CALC2-B). Dezelfde regel als de edge (proforma-openbaar/loontabel.ts,
 * `tredenVoorLeeftijd`), die hem ook afdwingt: een jeugdrij staat nooit in het tredeveld; onder de 21 met precies een
 * rij voor die leeftijd kiest de calculator die zelf; een rij met een leeftijdsband ("21 jaar en ouder, 1e jaar") staat
 * er alleen als de leeftijd erin valt.
 */
const JEUGDGRENS = 21;
const pastBij = (t: Trede, l: number) => (t.van == null || l >= t.van) && (t.tm == null || l <= t.tm);
function tredenVoorLeeftijd(treden: Trede[], l: number | null): { stand: 'auto' | 'kies' | 'treden'; treden: Trede[] } {
  const gewoon = treden.filter((t) => !t.jeugd);
  if (l == null) return { stand: 'treden', treden: gewoon };
  const jeugd = l < JEUGDGRENS ? treden.filter((t) => t.jeugd && pastBij(t, l)) : [];
  if (jeugd.length === 1) return { stand: 'auto', treden: jeugd };
  if (jeugd.length > 1) return { stand: 'kies', treden: jeugd };
  return { stand: 'treden', treden: gewoon.filter((t) => pastBij(t, l)) };
}
/** Het cao-loon (of het minimumloon) in de drie eenheden van het salarisveld, van de edge (actie caoloon). */
type CaoLoon = { maand: number; uur: number; vierweken: number; tabelJaar: number | null; ondergrens: 'cao' | 'minimumloon' };
/** Een regel van de specificatie, zoals de edge hem geeft: bedrag null betekent niet meegerekend. */
type Specregel = { omschrijving: string; bedrag: number | null; af?: true; tekst?: string };
type Specificatie = { medewerker: Specregel[]; netto: number; werkgever: Specregel[]; werkgeverslasten: number };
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
  specificatie?: Specificatie;
  bronnen?: string[];
  nagekekenOp?: string | null;
  bewijs: string;
  // CALC2
  bruto?: number;
  per?: 'maand' | 'vierweken';
  contract?: 'vast' | 'flex';
  voorlopig?: { label: string; zinnen: string[] } | null;
};

const TOESLAGEN: ReadonlyArray<{ sleutel: string; label: string }> = [
  { sleutel: 'avond', label: 'Avond' },
  { sleutel: 'nacht', label: 'Nacht' },
  { sleutel: 'zondag', label: 'Zondag' },
  { sleutel: 'feestdag', label: 'Feestdag' },
  { sleutel: 'overwerk', label: 'Overwerk' },
];

/** Boven deze bedragen vraagt de calculator eerst of het klopt (gelijk aan SALARIS_GRENS in de edge). */
const SALARIS_GRENS: Record<Per, number> = { uur: 150, maand: 25000, vierweken: 23000 };
const euro = (n: number) =>
  `€ ${new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

/** 2027-01-01 naar 01-01-2027: een kalenderdag, zonder tijdzone. */
const dagNl = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
};

/** Een getal uit een veld, of null als het leeg is. Komma of punt als decimaalteken; "2.256,00" mag ook. */
const leesGetal = (v: string): number | null => {
  const r = v.trim().replace(/\s/g, '');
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

/** Een bedrag in de specificatie: een inhouding met een minteken, een niet meegerekende post als tekst. */
/** Een bedrag voor een invoerveld: 2256,00 (zonder duizendtal, zodat het veld het zelf weer leest). */
const veldBedrag = (n: number) => n.toFixed(2).replace('.', ',');

const PER_LABEL: Record<Per, string> = { maand: 'per maand', uur: 'per uur', vierweken: 'per 4 weken' };

const CONTRACTEN: ReadonlyArray<{ waarde: 'vast' | 'flex'; label: string }> = [
  { waarde: 'vast', label: 'Vast' },
  { waarde: 'flex', label: 'Tijdelijk of oproep' },
];

/** De velden met een eigen foutregel; een fout op een ander veld staat onder de knop. */
const VELDEN_MET_FOUT = ['jaar', 'cao', 'schaal', 'trede', 'salaris', 'uren', 'leeftijd', 'loonheffingskorting', 'vakantiegeldPct', 'eindejaarsPct',
  'pensioenWerkgeverPct', 'pensioenWerknemerPct', 'sector', 'toeslaguren', 'reiskosten', 'team', 'aantalMedewerkers', 'turnstile'];

const specBedrag = (r: Specregel) => (r.bedrag == null ? (r.tekst ?? '') : r.af ? `− ${euro(r.bedrag)}` : euro(r.bedrag));

export default function Calculator({ edges, sitekey, nonce, pagina }: { edges: string; sitekey: string | null; nonce?: string; pagina: CalculatorPad }) {
  const [caos, setCaos] = useState<Cao[] | null>(null);
  const [jaren, setJaren] = useState<number[]>([]);
  const [jaar, setJaar] = useState('');
  const [lhk, setLhk] = useState<'ja' | 'nee'>('ja');
  const [lijstFout, setLijstFout] = useState<string | null>(null);
  const [cao, setCao] = useState('');
  const [gebouw, setGebouw] = useState('');
  const [schaal, setSchaal] = useState('');
  const [trede, setTrede] = useState('');
  const [uren, setUren] = useState('');
  const [leeftijd, setLeeftijd] = useState('');
  const [toeslag, setToeslag] = useState<Record<string, string>>({});
  const [team, setTeam] = useState<string | null>(null);
  // CALC2
  const [sectoren, setSectoren] = useState<Record<string, Sector[]>>({});
  const [per, setPer] = useState<Per>('maand');
  const [salaris, setSalaris] = useState('');
  /** Heeft de bezoeker het salaris zelf getypt? Dan vullen we het niet meer voor. */
  const [salarisZelf, setSalarisZelf] = useState(false);
  /** Het antwoord van de edge, met de invoer waarvoor het gold: een oud antwoord telt niet. */
  const [loonAntwoord, setLoonAntwoord] = useState<{ sleutel: string; loon: CaoLoon } | null>(null);
  const [contract, setContract] = useState<'vast' | 'flex'>('vast');
  const [vg, setVg] = useState('8');
  const [ejl, setEjl] = useState('0');
  const [pensioen, setPensioen] = useState<'geen' | 'eigen'>('geen');
  const [pWg, setPWg] = useState('');
  const [pWn, setPWn] = useState('');
  const [sector, setSector] = useState('');
  const [reis, setReis] = useState('');
  const [pdfBezig, setPdfBezig] = useState(false);
  const [pdfFout, setPdfFout] = useState<string | null>(null);
  /** bevestig: de sleutel (bedrag|periode) die de knop "Ja, dit bedrag klopt" bevestigt. */
  const [fout, setFout] = useState<{ tekst: string; veld?: string; bevestig?: string } | null>(null);
  const [bevestigd, setBevestigd] = useState<string | null>(null);
  const [rem, setRem] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const [uitkomst, setUitkomst] = useState<Uitkomst | null>(null);

  const [email, setEmail] = useState('');
  const [vinkje, setVinkje] = useState(false);
  const [mailBezig, setMailBezig] = useState(false);
  const [mailFout, setMailFout] = useState<string | null>(null);
  const [mailGoed, setMailGoed] = useState(false);

  const [token, setToken] = useState<string | null>(null);
  const turnstileVak = useRef<HTMLDivElement | null>(null);
  const turnstileId = useRef<string | null>(null);
  const [turnstileKlaar, setTurnstileKlaar] = useState(false);
  const gestart = useRef(false);

  // ---- de lijst ----------------------------------------------------------------------------------
  useEffect(() => {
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
        const js: number[] = Array.isArray(j.jaren) && j.jaren.length
          ? (j.jaren as number[])
          : [...new Set(lijst.map((c) => c.jaar))];
        js.sort((a, b) => b - a);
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
  }, [edges]);

  // ---- Turnstile -----------------------------------------------------------------------------------
  const zetTurnstile = useCallback(() => {
    const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (!ts || !turnstileVak.current || !sitekey || turnstileId.current) return;
    turnstileId.current = ts.render(turnstileVak.current, {
      sitekey,
      language: 'nl',
      callback: (t: string) => setToken(t),
      'expired-callback': () => setToken(null),
      'error-callback': () => setToken(null),
    });
  }, [sitekey]);

  useEffect(() => {
    if (turnstileKlaar) zetTurnstile();
  }, [turnstileKlaar, zetTurnstile]);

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
  /** Alleen de cao's van het gekozen jaar. Is een cijfer nog niet gepubliceerd, dan staat er Voorlopig bij. */
  const vanJaar = useMemo(() => (caos ?? []).filter((c) => String(c.jaar) === jaar), [caos, jaar]);
  const gekozen = useMemo(() => vanJaar.find((c) => c.sleutel === cao) ?? null, [vanJaar, cao]);
  const geenCao = cao === 'geen';
  const gebouwen = gekozen?.gebouwen ?? [];
  const metGebouw = gebouwen.length > 1;
  const gekozenGebouw = metGebouw ? gebouwen.find((g) => g.naam === gebouw) ?? null : null;
  /** De werkweek waarmee het cao-loon is omgerekend: die van de gekozen loontabel (Wonen 37), anders die van de cao. */
  const voltijd = gekozenGebouw?.voltijdWeek ?? gekozen?.voltijdWeek ?? null;
  const schalen = (gekozen?.schalen ?? []).filter((x) => !metGebouw || x.gebouw === gebouw);
  const treden = schalen.find((x) => x.schaal === schaal)?.treden ?? [];

  const vierWeken = gekozen?.tijdvak === 'vierweken';
  const voorlopigCao = (gekozen?.voorlopig?.length ?? 0) > 0 || (gekozen?.loon != null && gekozen.loon.modus !== 'schaal' && gekozen.loon.modus !== 'geen');

  /** Een andere cao: de voorinvulling van die cao (vakantiegeld, eindejaarsuitkering, de eenheid van het loon). */
  const kiesCao = (sleutel: string) => {
    setCao(sleutel);
    setSchaal('');
    setTrede('');
    setSalaris('');
    setSalarisZelf(false);
    const c = vanJaar.find((x) => x.sleutel === sleutel);
    setGebouw((c?.gebouwen ?? []).find((g) => g.hoofdregel)?.naam ?? c?.gebouwen?.[0]?.naam ?? '');
    setVg(String(c?.vakantiegeldPct ?? 8).replace('.', ','));
    setEjl(String(c?.eindejaarsPct ?? 0).replace('.', ','));
    // "Salaris per" blijft wat de bezoeker had (DEV STAAT 4): een andere cao zet het nooit stil om.
    if (sleutel !== 'geen') setPensioen('geen');
  };

  // HET CAO-LOON VOORINVULLEN. Zodra cao, schaal, trede, uren en leeftijd er zijn, vraagt de calculator de edge wat
  // het loon op de tabel is (of het minimumloon), in de drie eenheden. Rekenen doet de edge, met de rekenweg.
  const uGetal = leesGetal(uren);
  const lGetal = leesGetal(leeftijd);
  const lGeldig = lGetal != null && Number.isInteger(lGetal) && lGetal >= 15 && lGetal <= 80 ? lGetal : null;
  const tredeStand = tredenVoorLeeftijd(treden, lGeldig);
  const metJeugd = treden.some((t) => t.jeugd);
  /** De trede die meegaat: de jeugdrij die de leeftijd kiest, of de gekozen trede als die bij de leeftijd past. */
  const tredeKeuze = tredeStand.stand === 'auto' ? tredeStand.treden[0].trede : tredeStand.treden.some((t) => t.trede === trede) ? trede : '';
  const tredeHulp = tredeStand.stand === 'auto'
    ? `Bij ${lGeldig} jaar geldt het jeugdloon van deze functie: de rij ${tredeStand.treden[0].label ?? tredeStand.treden[0].trede}. Die kiezen we vanzelf bij de leeftijd. Betaal je meer, vul dan het salaris in.`
    : tredeStand.stand === 'kies'
      ? 'Voor deze leeftijd kent de cao meer dan een rij. Kies de rij die past.'
      : metJeugd && lGeldig == null
        ? 'Jonger dan 21? Vul de leeftijd in: het jeugdloon volgt daaruit.'
        : null;
  const loonSleutel = cao && (geenCao || (schaal && tredeKeuze)) && uGetal != null && !Number.isNaN(uGetal) && uGetal >= 1 && uGetal <= 60
    && lGetal != null && Number.isInteger(lGetal) && lGetal >= 15 && lGetal <= 80
    ? JSON.stringify([cao, geenCao ? null : schaal, geenCao ? null : tredeKeuze, uGetal, lGetal]) : null;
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

  // Zolang de bezoeker het salaris niet zelf typte, staat het cao-loon erin, in de gekozen eenheid.
  const salarisWaarde = salarisZelf ? salaris : caoLoon ? veldBedrag(caoLoon[per]) : '';

  const salarisHulp = !caoLoon
    ? (geenCao ? 'Niet lager dan het minimumloon voor de leeftijd. Vul eerst uren en leeftijd in. Reken je met een uurloon? Kies dan Uur bij Salaris per.' : 'Kies functie, trede, uren en leeftijd: dan vullen we het cao-loon in.')
    : geenCao || caoLoon.ondergrens === 'minimumloon'
      ? `Niet lager dan het minimumloon voor de leeftijd: ${euro(caoLoon[per])} ${PER_LABEL[per]}.${geenCao ? (per === 'uur' ? '' : ' Reken je met een uurloon? Kies dan Uur bij Salaris per.') : ' Dat ligt hier hoger dan het cao-loon.'}`
      : `Cao-loon voor deze schaal en trede: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Hoger mag, lager niet.`;

  const aangeraakt = () => {
    if (gestart.current) return;
    gestart.current = true;
    meet('calculator_start');
  };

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
    if (sal != null && (Number.isNaN(sal) || sal <= 0 || sal > 100000)) return setFout({ tekst: 'Vul een brutosalaris in, of laat het veld leeg voor het cao-loon.', veld: 'salaris' });
    if (sal != null && caoLoon && sal < caoLoon[per] - 0.004) {
      return setFout({ veld: 'salaris', tekst: geenCao || caoLoon.ondergrens === 'minimumloon'
        ? `Dit salaris ligt onder het wettelijk minimumloon voor deze leeftijd en deze uren: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Lager mag niet.`
        : `Dit salaris ligt onder het cao-loon voor deze functie en trede: ${euro(caoLoon[per])} ${PER_LABEL[per]}. Lager mag niet volgens de cao; hoger mag wel.` });
    }
    // EEN BEDRAG DAT NIET BIJ DE PERIODE PAST (DEV STAAT 4): eerst bevestigen, dan rekenen. Dezelfde grenzen en
    // zinnen als de edge (SALARIS_GRENS in proforma-openbaar/invoer.ts), die zonder bevestiging ook weigert.
    const boven = sal != null && sal > SALARIS_GRENS[per];
    if (boven && bevestiging !== `${sal}|${per}`) {
      return setFout({ veld: 'salaris', bevestig: `${sal}|${per}`, tekst: per === 'uur'
        ? `Is dit een bedrag per maand? Kies dan Maand bij Salaris per. Klopt ${euro(sal)} per uur, bevestig het dan.`
        : `Klopt dit bedrag? ${euro(sal)} ${PER_LABEL[per]} is hoger dan we hier verwachten. Bevestig het, of pas het aan.` });
    }
    const pct = (v: string, veld: string, naam: string) => {
      const w = leesGetal(v);
      if (w == null) return { w: null };
      if (Number.isNaN(w) || w < 0 || w > (veld.startsWith('pensioen') ? 40 : 30)) return { fout: { tekst: `Vul ${naam} in, van 0 tot en met ${veld.startsWith('pensioen') ? 40 : 30} procent.`, veld } };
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
    if (!team) return setFout({ tekst: 'Kies hoeveel medewerkers je hebt.', veld: 'team' });
    if (!token) return setFout({ tekst: 'Wacht tot de controle tegen robots klaar is.', veld: 'turnstile' });

    setBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          actie: 'bereken', jaar: Number(jaar), cao, schaal: geenCao ? undefined : schaal, trede: geenCao ? undefined : tredeKeuze,
          urenPerWeek: u, leeftijd: l, loonheffingskorting: lhk === 'ja', toeslaguren, aantalMedewerkers: team, turnstile: token,
          // CALC2. Het salaris alleen als het afwijkt van het cao-loon; leeg is het cao-loon.
          salaris: sal != null && !(caoLoon && Math.abs(sal - caoLoon[per]) < 0.005) ? sal : null, salarisPer: per, ...(boven ? { salarisBevestigd: true } : {}), contract,
          vakantiegeldPct: vgP.w, eindejaarsPct: ejlP.w, pensioen: geenCao ? pensioen : 'geen',
          pensioenWerkgeverPct: geenCao && pensioen === 'eigen' ? wgP.w : null, pensioenWerknemerPct: geenCao && pensioen === 'eigen' ? wnP.w : null,
          sector: sector || null, reiskosten: reisW && reisW > 0 ? reisW : null,
        }),
      });
      const j = await r.json().catch(() => null);
      if (r.status === 429 && j?.rem) {
        setRem(typeof j.fout === 'string' ? j.fout : 'Je hebt er vandaag genoeg gerekend, maak een gratis account.');
        return;
      }
      if (!r.ok || !j || typeof j.perMaand !== 'number') {
        setFout({ tekst: typeof j?.fout === 'string' ? j.fout : 'Er ging iets mis aan onze kant. Probeer het later opnieuw.', veld: j?.veld });
        return;
      }
      setUitkomst(j as Uitkomst);
      setMailGoed(false);
      setMailFout(null);
      // CALC2: ook het contract en of er een voorlopig cijfer in zat. Nooit een bedrag of salaris.
      meet('calculator_berekend', { calculator_cao: cao, calculator_medewerkers: team, calculator_contract: contract,
        calculator_voorlopig: (j as Uitkomst).voorlopig ? 'ja' : 'nee' });
    } catch {
      setFout({ tekst: 'De calculator is nu niet te bereiken. Probeer het later opnieuw.' });
    } finally {
      setBezig(false);
      nieuwToken();
    }
  };

  const stuur = async () => {
    setMailFout(null);
    setMailGoed(false);
    if (!uitkomst) return;
    const adres = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(adres)) return setMailFout('Vul een geldig e-mailadres in.');
    if (!token) return setMailFout('Wacht tot de controle tegen robots klaar is.');
    setMailBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // CALC-NA: het pad van deze pagina, voor de knop Reken opnieuw in de mail.
        body: JSON.stringify({ actie: 'mail', email: adres, vinkje, bewijs: uitkomst.bewijs, turnstile: token, pagina }),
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
      meet('calculator_email', { calculator_vinkje: vinkje ? 'ja' : 'nee' });
    } catch {
      setMailFout('De mail kon nu niet worden verstuurd. Probeer het later opnieuw.');
    } finally {
      setMailBezig(false);
      nieuwToken();
    }
  };

  /** Download als pdf: de edge maakt hem uit het bewijs van deze berekening; dezelfde bedragen, geen persoonsgegevens. */
  const downloadPdf = async () => {
    if (!uitkomst) return;
    setPdfFout(null);
    setPdfBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ actie: 'pdf', bewijs: uitkomst.bewijs }),
      });
      if (!r.ok || !(r.headers.get('content-type') ?? '').startsWith('application/pdf')) {
        const j = await r.json().catch(() => null);
        if (r.status === 429 && j?.rem) setRem(typeof j.fout === 'string' ? j.fout : 'Je hebt er vandaag genoeg gerekend, maak een gratis account.');
        else setPdfFout(typeof j?.fout === 'string' ? j.fout : 'De pdf kon nu niet worden gemaakt. Probeer het later opnieuw.');
        return;
      }
      const naam = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') ?? '')?.[1] ?? 'proforma-loonstrook.pdf';
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = naam;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      meet('calculator_pdf', { calculator_cao: uitkomst.cao.sleutel, calculator_voorlopig: uitkomst.voorlopig ? 'ja' : 'nee' });
    } catch {
      setPdfFout('De pdf kon nu niet worden gemaakt. Probeer het later opnieuw.');
    } finally {
      setPdfBezig(false);
    }
  };

  const foutBij = (veld: string) => (fout?.veld === veld ? (
    <div className={s.fout} role="alert">
      {fout.tekst}
      {fout.bevestig && (
        <div className={s.knoppen}>
          <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => { const k = fout.bevestig!; setBevestigd(k); void bereken(k); }}>
            Ja, dit bedrag klopt
          </button>
        </div>
      )}
    </div>
  ) : null);
  const dicht = !sitekey;

  return (
    <div className={s.wrap}>
      {sitekey && (
        <Script
          id="turnstile"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          nonce={nonce}
          onReady={() => setTurnstileKlaar(true)}
        />
      )}
      <form
        className={s.form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void bereken();
        }}
        onFocusCapture={aangeraakt}
      >
        <div className={s.kopRij}>
          <h2 className={s.h2}>Loonkostenberekening</h2>
          <span className={s.verplicht}>Velden met * zijn verplicht</span>
        </div>
        <div className={s.sec}>1 · Jaar en cao</div>
        <div className={s.grid2}>
          <div>
            <label htmlFor="calc-jaar">Jaar *</label>
            <select
              id="calc-jaar"
              value={jaar}
              onChange={(e) => { setJaar(e.target.value); kiesCao(''); }}
              aria-invalid={fout?.veld === 'jaar'}
            >
              {jaren.length === 0 && <option value="">{lijstFout ? 'Niet te laden' : 'Laden'}</option>}
              {jaren.map((j) => <option key={j} value={String(j)}>{j}</option>)}
            </select>
            <div className={s.hulp}>Staat er Voorlopig bij, dan rekenen we met de laatst bekende cijfers en zeggen we welke.</div>
            {foutBij('jaar')}
          </div>
          <div>
            <label htmlFor="calc-cao">Cao *</label>
            <select id="calc-cao" value={cao} onChange={(e) => kiesCao(e.target.value)} aria-invalid={fout?.veld === 'cao'}>
              <option value="">{caos ? 'Kies je cao' : lijstFout ? 'Niet te laden' : 'Laden'}</option>
              {vanJaar.filter((c) => c.sleutel !== 'geen').map((c) => (
                <option key={c.sleutel} value={c.sleutel}>
                  {c.naam} ({c.sleutel}){(c.voorlopig?.length ?? 0) > 0 || (c.loon && c.loon.modus !== 'schaal') ? ' · voorlopig' : ''}
                </option>
              ))}
              {vanJaar.filter((c) => c.sleutel === 'geen').map((c) => (
                <option key={c.sleutel} value={c.sleutel}>{c.naam}</option>
              ))}
            </select>
            <div className={s.hulp}>
              {vanJaar.some((c) => c.sleutel !== 'geen') ? 'Kies je eigen cao. Staat hij er niet bij, kies dan Geen cao.' : caoHulptekst()}
            </div>
            {lijstFout && <div className={s.fout} role="alert">{lijstFout}</div>}
            {foutBij('cao')}
          </div>
          {!geenCao && (
            <>
              {metGebouw && (
                <div>
                  <label htmlFor="calc-gebouw">Loontabel *</label>
                  <select id="calc-gebouw" value={gebouw} onChange={(e) => { setGebouw(e.target.value); setSchaal(''); setTrede(''); }}>
                    {gebouwen.map((g) => <option key={g.naam} value={g.naam}>{g.naam}</option>)}
                  </select>
                  <div className={s.hulp}>{gekozenGebouw?.uitleg ?? 'Deze cao heeft meer dan een loontabel. Kies die van je bedrijf.'}</div>
                </div>
              )}
              <div>
                <label htmlFor="calc-schaal">Functie of schaal *</label>
                <select id="calc-schaal" value={schaal} disabled={!cao} onChange={(e) => { setSchaal(e.target.value); setTrede(''); }}>
                  <option value="">Kies een functie</option>
                  {schalen.map((x) => <option key={x.schaal} value={x.schaal}>{x.label ?? x.schaal}</option>)}
                </select>
                {foutBij('schaal')}
              </div>
              <div>
                <label htmlFor="calc-trede">Trede of ervaringsjaar *</label>
                <select id="calc-trede" value={tredeKeuze} disabled={!schaal || tredeStand.stand === 'auto'} onChange={(e) => setTrede(e.target.value)}>
                  {tredeStand.stand !== 'auto' && <option value="">Kies</option>}
                  {tredeStand.treden.map((x) => <option key={x.trede} value={x.trede}>{x.label ?? x.trede}{x.jeugd ? ' (jeugdloon)' : ''}</option>)}
                </select>
                {tredeHulp && <div className={s.hulp}>{tredeHulp}</div>}
                {foutBij('trede')}
              </div>
            </>
          )}
        </div>
        {gekozen && !geenCao && voorlopigCao && (
          <div className={s.note}>
            <span className={s.vl}>Voorlopig</span>
            <br />
            {gekozen.loon && gekozen.loon.modus !== 'schaal' && gekozen.loon.tabelJaar
              ? `De loontabel van deze cao voor ${gekozen.jaar} is nog niet gepubliceerd. We rekenen met de laatst bekende loontabel (${gekozen.loon.tabelJaar}) en met de premies en belastingen van ${gekozen.jaar}, zoals Emma dat ook in de app doet. Zodra de nieuwe tabel er is, verdwijnt dit label.`
              : `Nog niet elk cijfer van deze cao voor ${gekozen.jaar} is gepubliceerd. Waar dat zo is, rekenen we met het laatst bekende cijfer en met de premies en belastingen van ${gekozen.jaar}, zoals Emma dat ook in de app doet. Bij de uitkomst staat welk onderdeel. Zodra het nieuwe cijfer er is, verdwijnt dit label.`}
          </div>
        )}
        {geenCao && (
          <div className={s.hulp}>
            Zonder cao rekenen we met het wettelijk minimumloon voor de leeftijd, en zonder pensioenpremie. Een verplicht
            bedrijfstakpensioenfonds hangt aan je branche en niet aan een cao. Valt je bedrijf onder zo&apos;n fonds, of heb je
            zelf een pensioenregeling, dan komt die premie erbij.
          </div>
        )}

        <div className={s.sec}>2 · Salaris en uren</div>
        <div className={s.grid2}>
          <div>
            <label htmlFor="calc-per">Salaris per *</label>
            <select id="calc-per" value={per} onChange={(e) => setPer(e.target.value as Per)}>
              <option value="maand">Maand</option>
              <option value="uur">Uur</option>
              <option value="vierweken">4 weken</option>
            </select>
            {vierWeken && <div className={s.hulp}>Deze cao rekenen we per 4 weken: zo maakt het pensioenfonds de uren bekend.</div>}
          </div>
          <div>
            <label htmlFor="calc-salaris">Bruto salaris *</label>
            <div className={s.euro}>
              <span aria-hidden="true">€</span>
              <input
                id="calc-salaris"
                type="text"
                inputMode="decimal"
                value={salarisWaarde}
                placeholder={caoLoon ? veldBedrag(caoLoon[per]) : ''}
                onChange={(e) => { setSalaris(e.target.value); setSalarisZelf(e.target.value.trim() !== ''); }}
                aria-invalid={fout?.veld === 'salaris'}
              />
            </div>
            <div className={s.hulp}>{salarisHulp}</div>
            {foutBij('salaris')}
          </div>
          <div>
            <label htmlFor="calc-uren">Uren per week *</label>
            <input id="calc-uren" type="number" inputMode="decimal" min={1} max={60} step="0.5" placeholder="bijv. 24" value={uren} onChange={(e) => setUren(e.target.value)} />
            <div className={s.hulp}>Volgens het contract.{voltijd ? ` Voltijd is ${metGebouw ? 'bij deze loontabel' : 'bij deze cao'} ${String(voltijd).replace('.', ',')} uur.` : ''}</div>
            {foutBij('uren')}
          </div>
          <div>
            <label htmlFor="calc-leeftijd">Leeftijd *</label>
            <input id="calc-leeftijd" type="number" inputMode="numeric" min={15} max={80} step={1} placeholder="bijv. 28" value={leeftijd} onChange={(e) => setLeeftijd(e.target.value)} />
            <div className={s.hulp}>Telt mee bij jeugdlonen, minimumloon en pensioen.</div>
            {foutBij('leeftijd')}
          </div>
          <div>
            <label htmlFor="calc-lhk">Loonheffingskorting *</label>
            <select id="calc-lhk" value={lhk} onChange={(e) => setLhk(e.target.value === 'nee' ? 'nee' : 'ja')}>
              <option value="ja">Ja, toepassen</option>
              <option value="nee">Nee</option>
            </select>
            <div className={s.hulp}>Meestal ja, bij de hoofdbaan.</div>
            {foutBij('loonheffingskorting')}
          </div>
        </div>

        <div className={s.sec}>3 · Contract en premies</div>
        <fieldset className={s.fieldset}>
          <legend>Soort contract *</legend>
          <div className={s.chips}>
            {CONTRACTEN.map((c) => (
              <button key={c.waarde} type="button" className={s.chip} aria-pressed={contract === c.waarde} onClick={() => { aangeraakt(); setContract(c.waarde); }}>
                {c.label}
              </button>
            ))}
          </div>
          <div className={s.hulp}>Vast en schriftelijk: lage WW-premie. Tijdelijk, oproep of nulurencontract: hoge WW-premie.</div>
        </fieldset>
        <div className={s.grid2}>
          <div>
            <label htmlFor="calc-vg">Vakantiegeld</label>
            <div className={s.pct}>
              <input id="calc-vg" type="text" inputMode="decimal" value={vg} onChange={(e) => setVg(e.target.value)} aria-invalid={fout?.veld === 'vakantiegeldPct'} />
              <span>%</span>
            </div>
            <div className={s.hulp}>
              {gekozen && !geenCao ? `Volgens de cao: ${String(gekozen.vakantiegeldPct ?? 8).replace('.', ',')}%.` : 'Wettelijk minimaal 8%.'}
            </div>
            {foutBij('vakantiegeldPct')}
          </div>
          <div>
            <label htmlFor="calc-ejl">Eindejaarsuitkering of 13e maand</label>
            <div className={s.pct}>
              <input id="calc-ejl" type="text" inputMode="decimal" value={ejl} onChange={(e) => setEjl(e.target.value)} aria-invalid={fout?.veld === 'eindejaarsPct'} />
              <span>%</span>
            </div>
            <div className={s.hulp}>
              {gekozen && !geenCao
                ? (gekozen.eindejaarsPct ? `Volgens de cao: ${String(gekozen.eindejaarsPct).replace('.', ',')}%.` : 'Volgens de cao: geen.')
                : 'Alleen als je dat hebt afgesproken.'}
            </div>
            {foutBij('eindejaarsPct')}
          </div>
        </div>
        <div>
          <label htmlFor={geenCao ? 'calc-pensioen' : undefined}>Pensioen</label>
          {!geenCao && (
            <div className={s.tekst}>
              {gekozen?.pensioenfondsen?.length
                ? `Volgens de cao: ${gekozen.pensioenfondsen.join(' en ')}. Dat rekenen we vanzelf mee, met de premies van het fonds.`
                : 'Volgens de cao. Dat rekenen we vanzelf mee.'}
            </div>
          )}
          {geenCao && (
            <>
              <div className={s.grid2}>
                <select id="calc-pensioen" value={pensioen} onChange={(e) => setPensioen(e.target.value === 'eigen' ? 'eigen' : 'geen')}>
                  <option value="geen">Geen pensioenregeling</option>
                  <option value="eigen">Eigen regeling</option>
                </select>
                {pensioen === 'eigen' && (
                  <div className={s.twee}>
                    <input type="text" inputMode="decimal" aria-label="Werkgeversdeel in procenten" placeholder="werkgever %" value={pWg} onChange={(e) => setPWg(e.target.value)} />
                    <input type="text" inputMode="decimal" aria-label="Werknemersdeel in procenten" placeholder="werknemer %" value={pWn} onChange={(e) => setPWn(e.target.value)} />
                  </div>
                )}
              </div>
              <div className={s.hulp}>Een verplicht bedrijfstakpensioenfonds hangt aan je branche en niet aan een cao. Valt je bedrijf onder zo&apos;n fonds, kies dan Eigen regeling en vul die premies in, over het brutoloon.</div>
              {foutBij('pensioenWerkgeverPct')}
              {foutBij('pensioenWerknemerPct')}
            </>
          )}
        </div>
        <div className={s.grid2}>
          <div>
            <label htmlFor="calc-sector">Sector (voor de Werkhervattingskas)</label>
            <select id="calc-sector" value={sector} onChange={(e) => setSector(e.target.value)}>
              <option value="">Weet ik niet, niet meerekenen</option>
              {(sectoren[jaar] ?? []).map((x) => <option key={x.code} value={x.code}>{x.code} · {x.naam}</option>)}
            </select>
            <div className={s.hulp}>Staat op je beschikking van de Belastingdienst. Met je sector rekenen we de sectorpremie mee.</div>
            {foutBij('sector')}
          </div>
        </div>

        <details className={s.details}>
          <summary>4 · Toeslagen en vergoedingen (niet verplicht)</summary>
          <div className={s.grid3}>
            {TOESLAGEN.map(({ sleutel, label }) => (
              <div key={sleutel}>
                <label htmlFor={`calc-${sleutel}`}>{label} uren</label>
                <input
                  id={`calc-${sleutel}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={300}
                  value={toeslag[sleutel] ?? ''}
                  placeholder="0"
                  onChange={(e) => setToeslag((t) => ({ ...t, [sleutel]: e.target.value }))}
                />
              </div>
            ))}
            <div>
              <label htmlFor="calc-reis">Reiskosten onbelast</label>
              <div className={s.euro}>
                <span aria-hidden="true">€</span>
                <input id="calc-reis" type="text" inputMode="decimal" placeholder="0" value={reis} onChange={(e) => setReis(e.target.value)} />
              </div>
            </div>
          </div>
          <div className={s.hulp}>
            Uren per maand. De toeslagpercentages komen uit de cao. Reiskosten per maand, alleen als de vergoeding onbelast mag
            zijn, bijvoorbeeld voor woon-werkverkeer binnen de vrije kilometervergoeding van de Belastingdienst.
          </div>
          {foutBij('toeslaguren')}
          {foutBij('reiskosten')}
        </details>
        {/* Een legend staat altijd bovenaan zijn fieldset; het sectielabel staat er daarom voor. */}
        <div className={s.sec}>5 · Je bedrijf</div>
        <fieldset className={s.fieldset}>
          <legend>Hoeveel medewerkers heb je? *</legend>
          <div className={s.chips}>
            {AANTAL_MEDEWERKERS.map((o) => (
              <button
                key={o.waarde}
                type="button"
                className={s.chip}
                aria-pressed={team === o.waarde}
                onClick={() => { aangeraakt(); setTeam(o.waarde); }}
              >
                {o.label}
              </button>
            ))}
          </div>
          <div className={s.hulp}>Bepaalt of je de WAO/WIA-premie voor een kleine of een grote werkgever betaalt.</div>
          {foutBij('team')}
          {foutBij('aantalMedewerkers')}
        </fieldset>
        <div className={s.onder}>
          <div ref={turnstileVak} className={s.turnstile} aria-label="Controle tegen robots" />
          <button type="submit" className={`${s.knop} ${s.primair}`} disabled={bezig || dicht}>
            {bezig ? 'Bezig met rekenen' : 'Bereken'}
          </button>
        </div>
        {foutBij('turnstile')}
        {fout && !fout.veld && <div className={s.fout} role="alert">{fout.tekst}</div>}
        {fout?.veld && !VELDEN_MET_FOUT.includes(fout.veld) && (
          <div className={s.fout} role="alert">{fout.tekst}</div>
        )}
        {dicht && <div className={s.hulp}>De calculator is hier nog niet open: de controle tegen robots is nog niet ingesteld.</div>}
      </form>

      <section className={s.uitkomst} aria-live="polite">
        {rem && (
          <div className={s.rem} role="alert">
            <span>{rem}</span>
            <a className={`${s.knop} ${s.primair}`} href={SIGNUP_URL}>Start 14 dagen gratis</a>
          </div>
        )}
        {!uitkomst && !rem && (
          <div className={s.leeg}>
            Vul de velden in en kies Bereken. Je ziet dan een specificatie per maand: wat je medewerker bruto en netto krijgt, je werkgeverslasten en de loonkosten per maand en per jaar, met de bronnen erbij. Die kun je als pdf downloaden.
          </div>
        )}
        {uitkomst && (
          <>
            <div className={s.kaart}>
              <div className={s.kopRij}>
                <h2 className={s.h2}>Specificatie {uitkomst.per === 'vierweken' ? 'per 4 weken' : 'per maand'}</h2>
                <span className={s.kaartkop}>{uitkomst.jaar} · peildatum {dagNl(uitkomst.peildatum)}</span>
              </div>
              {uitkomst.voorlopig && <div className={s.vlRij}><span className={s.vl}>{uitkomst.voorlopig.label}</span></div>}
              {uitkomst.specificatie && (
                <table className={s.sp}>
                  <tbody>
                    <tr><th colSpan={2} scope="colgroup">Medewerker</th></tr>
                    {uitkomst.specificatie.medewerker.map((r, n) => (
                      <tr key={`m${n}`}><td>{r.omschrijving}</td><td>{specBedrag(r)}</td></tr>
                    ))}
                    <tr className={s.totaal}><td>Netto, indicatie</td><td>{euro(uitkomst.specificatie.netto)}</td></tr>
                    <tr><th colSpan={2} scope="colgroup">Werkgeverslasten</th></tr>
                    {uitkomst.specificatie.werkgever.map((r, n) => (
                      <tr key={`w${n}`}><td>{r.omschrijving}</td><td>{specBedrag(r)}</td></tr>
                    ))}
                    <tr className={s.totaal}><td>Werkgeverslasten</td><td>{euro(uitkomst.specificatie.werkgeverslasten)}</td></tr>
                  </tbody>
                </table>
              )}
              <div className={s.medewerker}>
                <div>
                  <div className={s.klein2}>Voor de medewerker: netto {uitkomst.per === 'vierweken' ? 'per 4 weken' : 'per maand'}</div>
                  <div className={`${s.groot} ${s.petrolTekst}`}>{euro(uitkomst.netto)}</div>
                </div>
                <div>
                  <div className={s.klein2}>Bruto {uitkomst.per === 'vierweken' ? 'per 4 weken' : 'per maand'}</div>
                  <div className={s.groot}>{uitkomst.bruto != null ? euro(uitkomst.bruto) : ''}</div>
                </div>
              </div>
              <div className={s.loonkosten}>
                <div>
                  <div className={s.klein}>Voor jou als werkgever: loonkosten {uitkomst.per === 'vierweken' ? 'per 4 weken' : 'per maand'}</div>
                  <div className={s.groot}>{euro(uitkomst.perMaand)}</div>
                </div>
                <div>
                  <div className={s.klein}>Loonkosten per jaar</div>
                  <div className={s.groot}>{uitkomst.perJaar != null ? euro(uitkomst.perJaar) : 'Niet te berekenen'}</div>
                </div>
              </div>
              <div className={s.knoppen}>
                <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => void downloadPdf()} disabled={pdfBezig}>
                  {pdfBezig ? 'Bezig met de pdf' : 'Download als pdf'}
                </button>
              </div>
              {pdfFout && <div className={s.fout} role="alert">{pdfFout}</div>}
              <p className={s.zin}>{uitkomst.indicatie}</p>
              {(uitkomst.bronnen?.length || uitkomst.nagekekenOp) && (
                <div className={s.bronnen}>
                  <b>Bronnen.</b> {(uitkomst.bronnen ?? []).join(' ')}
                  {uitkomst.nagekekenOp ? ` Laatst nagekeken op ${dagNl(uitkomst.nagekekenOp)}.` : ''}
                </div>
              )}
              <details className={s.hoe}>
                <summary>Hoe we rekenden</summary>
                <ul>
                  {(uitkomst.voorlopig?.zinnen ?? []).map((z) => <li key={z}>{z}</li>)}
                  {uitkomst.aannames.map((a) => <li key={a}>{a}</li>)}
                  {uitkomst.minimumloon && <li>{uitkomst.minimumloon}</li>}
                  {uitkomst.nietMeegerekend.map((n) => (
                    <li key={n.post}>Niet meegerekend: {n.post}.{n.reden ? ` ${n.reden}` : ''}</li>
                  ))}
                </ul>
              </details>
            </div>
            <div className={s.mail}>
              <label htmlFor="calc-mail" className={s.veldnaam} style={{ margin: 0 }}>
                Wil je deze berekening per mail? <span className={s.licht}>Niet verplicht</span>
              </label>
              <div className={s.mailrij}>
                <input id="calc-mail" type="email" autoComplete="email" placeholder="jij@jouwzaak.nl" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button type="button" className={`${s.knop} ${s.secundair}`} onClick={() => void stuur()} disabled={mailBezig}>
                  {mailBezig ? 'Bezig met versturen' : 'Stuur de berekening'}
                </button>
              </div>
              <label className={s.vinkje}>
                <input type="checkbox" checked={vinkje} onChange={(e) => setVinkje(e.target.checked)} />
                Stuur me af en toe een mail over inzicht in omzet, kosten en personeel.
              </label>
              <div className={s.privacy}>
                We bewaren je e-mailadres alleen als je het invult, met je keuze voor het vinkje. Afmelden kan altijd, met de link onder elke mail. Lees de <Link href="/privacy">privacyverklaring</Link>.
              </div>
              {mailFout && <div className={s.fout} role="alert">{mailFout}</div>}
              {mailGoed && <div className={s.goed}>De berekening is verstuurd. Kijk in je mail.</div>}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
