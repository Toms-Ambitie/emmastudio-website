// CALC3-D · Legt de voorbeelden en premies van src/data/calculatorVoorbeelden.ts naast de rekenhulp zelf (de edge
// proforma-openbaar). Zakt bij elk verschil, en zodra de rekenhulp een nieuwer jaar kent dan JAAR.
//
//   npm run controleer:voorbeelden                 tegen dev (standaard)
//   EDGE=http://localhost:8000/ npm run controleer:voorbeelden   tegen een lokale edge
//
// Vier berekeningen (werknemer, vast, tijdelijk, grotere werkgever): die tellen mee voor de rem van 20 per uur per
// adres. Draai het dus niet in een lus. Nooit tegen prod: daar staat geen testsleutel voor Turnstile.
import { JAAR, OPSLAG_PROCENT, PREMIES, VOORBEELD_INVOER, VOORBEELD_WERKGEVER, VOORBEELD_WERKNEMER } from '../src/data/calculatorVoorbeelden.ts';

const EDGE = process.env.EDGE ?? 'https://smjcqjgvjzzhljslrzbb.supabase.co/functions/v1/proforma-openbaar';
if (/rzizzoatvfdzmbwornss/.test(EDGE)) { console.error('Niet tegen prod.'); process.exit(2); }

const fouten = [];
const gelijk = (wat, wij, edge) => { if (Math.round(wij * 100) !== Math.round(edge * 100)) fouten.push(`${wat}: hier ${wij}, de rekenhulp ${edge}`); };
const post = async (b) => {
  const r = await fetch(EDGE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
  const j = await r.json().catch(() => null);
  if (r.status !== 200) throw new Error(`${b.actie} gaf ${r.status}: ${j?.fout ?? ''}`);
  return j;
};
const reken = (extra) => post({ actie: 'bereken', ...VOORBEELD_INVOER, toeslaguren: {}, turnstile: 'XXXX.DUMMY.TOKEN.XXXX', ...extra });
const regel = (u, naam) => {
  for (const g of u.documenten.loonkosten.groepen) for (const r of g.regels) if (r.naam.startsWith(naam)) return r.bedrag;
  throw new Error(`geen regel "${naam}"`);
};

const lijst = await post({ actie: 'lijst' });
const nieuwste = Math.max(...lijst.jaren);
if (!lijst.jaren.includes(JAAR)) fouten.push(`de rekenhulp kent ${JAAR} niet (jaren: ${lijst.jaren.join(', ')})`);
if (nieuwste > JAAR) fouten.push(`de rekenhulp kent ${nieuwste}: werk JAAR en de voorbeelden bij naar dat jaar`);

const wn = await reken({ rol: 'werknemer', contract: 'vast' });
gelijk('werknemer brutoloon', VOORBEELD_WERKNEMER.brutoloon, wn.documenten.loonstrook.bruto.bedrag);
gelijk('werknemer loonheffing', VOORBEELD_WERKNEMER.loonheffing, wn.documenten.loonstrook.eraf.find((r) => r.naam === 'Loonheffing')?.bedrag ?? NaN);
gelijk('werknemer netto', VOORBEELD_WERKNEMER.netto, wn.documenten.loonstrook.netto);
if (wn.documenten.loonstrook.eraf.length !== 1) fouten.push(`werknemer: er gaat meer af dan de loonheffing (${wn.documenten.loonstrook.eraf.map((r) => r.naam).join(', ')})`);
if (!wn.documenten.loonstrook.opbouw.some((z) => z.includes(`€ ${VOORBEELD_WERKNEMER.vakantiegeldPerMaand.toFixed(2).replace('.', ',')}`))) fouten.push('werknemer: het vakantiegeld per maand');

for (const soort of ['vast', 'flex']) {
  const u = await reken({ rol: 'werkgever', contract: soort });
  const wij = VOORBEELD_WERKGEVER[soort];
  gelijk(`${soort} brutoloon`, wij.brutoloon, u.bruto);
  gelijk(`${soort} WW (AWf)`, wij.awf, regel(u, 'WW (AWf)'));
  gelijk(`${soort} WAO/WIA (Aof)`, wij.aof, regel(u, 'WAO/WIA (Aof)'));
  gelijk(`${soort} Kinderopvang (Wko)`, wij.wko, regel(u, 'Kinderopvang (Wko)'));
  gelijk(`${soort} Zvw`, wij.zvw, regel(u, 'Zorgverzekeringswet (Zvw)'));
  gelijk(`${soort} vakantiegeld`, wij.vakantiegeld, regel(u, 'Vakantiegeld'));
  gelijk(`${soort} premies over het vakantiegeld`, wij.premiesVakantiegeld, regel(u, 'Premies over het vakantiegeld'));
  gelijk(`${soort} per maand`, wij.perMaand, u.perMaand);
  gelijk(`${soort} per jaar`, wij.perJaar, u.perJaar);
  // De percentages volgen uit de bedragen: premie / brutoloon.
  const pct = (naam) => Math.round((regel(u, naam) / u.bruto) * 10000) / 100;
  gelijk(`AWf ${soort === 'vast' ? 'laag' : 'hoog'}`, soort === 'vast' ? PREMIES.awfLaag : PREMIES.awfHoog, pct('WW (AWf)'));
  if (soort === 'vast') {
    gelijk('Aof klein', PREMIES.aofKlein, pct('WAO/WIA (Aof)'));
    gelijk('Wko', PREMIES.wko, pct('Kinderopvang (Wko)'));
    gelijk('Zvw', PREMIES.zvw, pct('Zorgverzekeringswet (Zvw)'));
    const grens = /boven € ([\d.]+)/.exec(u.aannames.join(' '))?.[1];
    if (grens == null || Number(grens.replace(/\./g, '')) !== PREMIES.kleinTotEnMet) fouten.push(`de grens van een kleine werkgever: hier ${PREMIES.kleinTotEnMet}, de rekenhulp ${grens}`);
    if (!u.aannames.join(' ').includes(`premieloonsom van ${PREMIES.peiljaarGrootte}`)) fouten.push(`het peiljaar van de grootte (${PREMIES.peiljaarGrootte})`);
    const opslag = Math.floor(((u.perMaand - u.bruto) / u.bruto) * 100);
    if (opslag !== OPSLAG_PROCENT) fouten.push(`de opslag: hier ${OPSLAG_PROCENT} procent, de rekenhulp ${opslag}`);
  }
}
const groot = await reken({ rol: 'werkgever', contract: 'vast', aantalMedewerkers: 'meer-dan-20' });
gelijk('Aof groter', PREMIES.aofGroter, Math.round((regel(groot, 'WAO/WIA (Aof)') / groot.bruto) * 10000) / 100);

if (fouten.length) {
  console.error(`ZAKT: ${fouten.length} verschil(len) met de rekenhulp (${EDGE})`);
  for (const f of fouten) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`GROEN: elk voorbeeld en elk percentage van ${JAAR} is gelijk aan de rekenhulp (${EDGE}); de rekenhulp kent geen nieuwer jaar.`);
