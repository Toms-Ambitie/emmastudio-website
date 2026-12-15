/** Loonbewaking: EmmaLoont maakt geen loonstroken (besluit Tom, 15 december 2026).
 *
 *  De site, de kennisbank en de chatbot mogen niet beloven dat Emma loonstroken
 *  maakt, het loon uitrekent of loonkosten boekt. Deze patronen draaien bij elke
 *  build over alle zichtbare tekst (codesporenBewaking.ts), over elk gepubliceerd
 *  artikel (articles.ts) en over de kennisbasis van de chatbot, ook in de
 *  chatroute zelf (kennis/index.ts). Een treffer laat de build vallen.
 *
 *  ONTKENNEN MAG. "Emma maakt geen loonstroken" en "de loonstroken blijven bij je
 *  boekhouder" moeten juist te schrijven zijn. Daarom zoeken de eerste twee
 *  patronen een werkwoord met direct daarachter de loonstrook of het loon, zonder
 *  "geen" ertussen. De twee laatste woorden hebben geen eerlijke zin waarin ze
 *  nodig zijn: schrijf "loon uitrekenen" en "loonkosten boeken".
 *
 *  Wordt het maken van loonstroken ooit weer aangezet, haal deze bewaking dan weg
 *  in dezelfde commit als de nieuwe teksten. */
export const LOON_MAG_NIET: { naam: string; patroon: RegExp }[] = [
  { naam: 'loonstroken maken als belofte',
    patroon: /\b(maakt?|draait?|verstuurt?|berekent?|bereidt) (je |jouw |de |een |hun |alle |nette )*loonstro(ok|ken)\b|\bloonstro(ok|ken) die kloppen\b/i },
  { naam: 'het loon rekenen als belofte',
    patroon: /\bEmma(Loont|Studio)? (be)?rekent (je |het |hun )?loon\b|\bdoet je loonadministratie\b|\bzonder loonbureau\b/i },
  { naam: 'de loonrun of loonronde', patroon: /\bloon(run|ronde)s?\b/i },
  { naam: 'de loonjournaalpost', patroon: /journaalpost/i },
];

/** Alle treffers met wat tekst eromheen, zodat je ziet om welke zin het gaat. */
export function loonbeloften(tekst: string): string[] {
  const uit: string[] = [];
  for (const { naam, patroon } of LOON_MAG_NIET) {
    for (const m of tekst.matchAll(new RegExp(patroon.source, patroon.flags + 'g'))) {
      const i = m.index ?? 0;
      uit.push(`${naam}: "...${tekst.slice(Math.max(0, i - 45), i + m[0].length + 45).replace(/\s+/g, ' ')}..."`);
    }
  }
  return uit;
}
