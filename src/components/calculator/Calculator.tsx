'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SIGNUP_URL } from '@/data/modules';
import { AANTAL_MEDEWERKERS } from '@/lib/calculator';
import { meet } from './meten';
import s from './Calculator.module.css';

/**
 * De openbare calculator (ronde CALC). EEN component voor /proforma-loonstrook en
 * /werkgeverslasten-berekenen, naar calc-ontwerp/Calculator.dc.html.
 *
 * WAT HIJ DOET. Hij vraagt de lijst van de edge proforma-openbaar (alleen cao's waarvan elk cijfer
 * voor het jaar is gecontroleerd, en altijd Geen cao), stuurt de invoer met een Turnstile-token, en
 * toont wat de edge teruggeeft. Hij rekent zelf niets: elk bedrag komt uit de rekenweg van
 * loont-proforma. Er wordt niets bewaard, ook niet in de browser.
 *
 * WAT HIJ NIET DOET. Geen bedrag, naam of adres in de dataLayer (zie meten.ts). Geen cookie, geen
 * localStorage. Het e-mailadres gaat alleen naar de edge, en alleen als iemand op Stuur drukt.
 */

type Trede = { trede: string; label?: string };
type Schaal = { schaal: string; label?: string; treden: Trede[] };
type Cao = { sleutel: string; naam: string; jaar: number; peildatum: string; schalen: Schaal[]; toeslagen: string[] };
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
  bewijs: string;
};

const TOESLAGEN: ReadonlyArray<{ sleutel: string; label: string }> = [
  { sleutel: 'avond', label: 'Avond' },
  { sleutel: 'nacht', label: 'Nacht' },
  { sleutel: 'zondag', label: 'Zondag' },
  { sleutel: 'feestdag', label: 'Feestdag' },
  { sleutel: 'overwerk', label: 'Overwerk' },
];

const euro = (n: number) =>
  `€ ${new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

/** 2027-01-01 naar 01-01-2027: een kalenderdag, zonder tijdzone. */
const dagNl = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
};

/** Een getal uit een veld, of null als het leeg is. Komma of punt als decimaalteken. */
const leesGetal = (v: string): number | null => {
  const t = v.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};

type TurnstileApi = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

export default function Calculator({ edges, sitekey, nonce }: { edges: string; sitekey: string | null; nonce?: string }) {
  const [caos, setCaos] = useState<Cao[] | null>(null);
  const [lijstFout, setLijstFout] = useState<string | null>(null);
  const [cao, setCao] = useState('');
  const [schaal, setSchaal] = useState('');
  const [trede, setTrede] = useState('');
  const [uren, setUren] = useState('');
  const [leeftijd, setLeeftijd] = useState('');
  const [toeslag, setToeslag] = useState<Record<string, string>>({});
  const [team, setTeam] = useState<string | null>(null);
  const [fout, setFout] = useState<{ tekst: string; veld?: string } | null>(null);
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
        setCaos(j.caos as Cao[]);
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
  const gekozen = useMemo(() => caos?.find((c) => c.sleutel === cao) ?? null, [caos, cao]);
  const geenCao = cao === 'geen';
  const schalen = gekozen?.schalen ?? [];
  const treden = schalen.find((x) => x.schaal === schaal)?.treden ?? [];

  const aangeraakt = () => {
    if (gestart.current) return;
    gestart.current = true;
    meet('calculator_start');
  };

  const bereken = async () => {
    setFout(null);
    setRem(null);
    if (!cao) return setFout({ tekst: 'Kies een cao, of Geen cao.', veld: 'cao' });
    if (!geenCao && (!schaal || !trede)) return setFout({ tekst: 'Kies een functie of schaal en een trede.', veld: schaal ? 'trede' : 'schaal' });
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
    if (!team) return setFout({ tekst: 'Kies hoeveel medewerkers je hebt.', veld: 'team' });
    if (!token) return setFout({ tekst: 'Wacht tot de controle tegen robots klaar is.', veld: 'turnstile' });

    setBezig(true);
    try {
      const r = await fetch(`${edges}/proforma-openbaar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          actie: 'bereken', cao, schaal: geenCao ? undefined : schaal, trede: geenCao ? undefined : trede,
          urenPerWeek: u, leeftijd: l, toeslaguren, aantalMedewerkers: team, turnstile: token,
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
      meet('calculator_berekend', { calculator_cao: cao, calculator_medewerkers: team });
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
        body: JSON.stringify({ actie: 'mail', email: adres, vinkje, bewijs: uitkomst.bewijs, turnstile: token }),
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

  const foutBij = (veld: string) => (fout?.veld === veld ? <div className={s.fout} role="alert">{fout.tekst}</div> : null);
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
        <div className={s.kop}>Jouw situatie</div>
        <div>
          <label htmlFor="calc-cao">Cao</label>
          <select
            id="calc-cao"
            value={cao}
            onChange={(e) => {
              setCao(e.target.value);
              setSchaal('');
              setTrede('');
            }}
            aria-invalid={fout?.veld === 'cao'}
          >
            <option value="">{caos ? 'Kies je cao' : lijstFout ? 'Niet te laden' : 'Laden'}</option>
            {(caos ?? []).filter((c) => c.sleutel !== 'geen').map((c) => (
              <option key={c.sleutel} value={c.sleutel}>{c.naam}</option>
            ))}
            {(caos ?? []).filter((c) => c.sleutel === 'geen').map((c) => (
              <option key={c.sleutel} value={c.sleutel}>{c.naam}</option>
            ))}
          </select>
          <div className={s.hulp}>Staat je cao er niet bij? Dan zijn de cijfers voor 2027 nog niet gecontroleerd.</div>
          {lijstFout && <div className={s.fout} role="alert">{lijstFout}</div>}
          {foutBij('cao')}
        </div>
        <div className={s.grid2}>
          <div>
            <label htmlFor="calc-schaal">Functie of schaal</label>
            <select id="calc-schaal" value={schaal} disabled={!cao || geenCao} onChange={(e) => { setSchaal(e.target.value); setTrede(''); }}>
              <option value="">{geenCao ? 'Niet nodig zonder cao' : 'Kies een functie'}</option>
              {schalen.map((x) => <option key={x.schaal} value={x.schaal}>{x.label ?? x.schaal}</option>)}
            </select>
            {foutBij('schaal')}
          </div>
          <div>
            <label htmlFor="calc-trede">Trede of ervaringsjaar</label>
            <select id="calc-trede" value={trede} disabled={!schaal || geenCao} onChange={(e) => setTrede(e.target.value)}>
              <option value="">{geenCao ? 'Niet nodig zonder cao' : 'Kies'}</option>
              {treden.map((x) => <option key={x.trede} value={x.trede}>{x.label ?? x.trede}</option>)}
            </select>
            {foutBij('trede')}
          </div>
          <div>
            <label htmlFor="calc-uren">Uren per week</label>
            <input id="calc-uren" type="number" inputMode="decimal" min={1} max={60} step="0.5" value={uren} onChange={(e) => setUren(e.target.value)} />
            {foutBij('uren')}
          </div>
          <div>
            <label htmlFor="calc-leeftijd">Leeftijd</label>
            <input id="calc-leeftijd" type="number" inputMode="numeric" min={15} max={80} step={1} value={leeftijd} onChange={(e) => setLeeftijd(e.target.value)} />
            {foutBij('leeftijd')}
          </div>
        </div>
        {geenCao && (
          <div className={s.hulp}>Zonder cao rekenen we met het wettelijk minimumloon voor de leeftijd.</div>
        )}
        <details className={s.details}>
          <summary>Toeslaguren per maand (niet verplicht)</summary>
          <div className={s.grid2}>
            {TOESLAGEN.map(({ sleutel, label }) => (
              <div key={sleutel}>
                <label htmlFor={`calc-${sleutel}`}>{label}</label>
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
          </div>
          {foutBij('toeslaguren')}
        </details>
        <fieldset className={s.fieldset}>
          <legend>Hoeveel medewerkers heb je? <span className={s.licht}>Verplicht</span></legend>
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
        {fout?.veld && !['cao', 'schaal', 'trede', 'uren', 'leeftijd', 'toeslaguren', 'team', 'aantalMedewerkers', 'turnstile'].includes(fout.veld) && (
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
            Vul je situatie in en kies Bereken. Je ziet dan wat een medewerker je per maand en per jaar kost, met het jaar en de peildatum erbij.
          </div>
        )}
        {uitkomst && (
          <>
            <div className={s.kaart}>
              <div className={s.kaartkop}>{uitkomst.jaar} · peildatum {dagNl(uitkomst.peildatum)}</div>
              <div>
                <div className={s.zacht}>Werkgeverslasten per maand</div>
                <div className={s.groot}>{euro(uitkomst.perMaand)}</div>
              </div>
              <div className={s.paar}>
                <div>
                  <div className={s.klein}>Per jaar</div>
                  <div className={s.middel}>{uitkomst.perJaar != null ? euro(uitkomst.perJaar) : 'Niet te berekenen'}</div>
                </div>
                <div>
                  <div className={s.klein}>Netto voor je medewerker, indicatie</div>
                  <div className={s.middel}>{euro(uitkomst.netto)}</div>
                </div>
              </div>
              <div className={s.zin}>{uitkomst.indicatie}</div>
              <details className={s.hoe}>
                <summary>Hoe we rekenden</summary>
                <ul>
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
