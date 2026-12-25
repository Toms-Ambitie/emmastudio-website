/* ── DE TWEE GRATIS REKENHULPEN (ronde CALC3-D) ──────────────────────────────
   Eén tekst voor de chat (kennis/index.ts), /voor-ai-assistenten (en .md) en
   /llms.txt, zodat ze hetzelfde zeggen over wat de rekenhulpen wel en niet doen.
   Elke zin volgt uit de rekenhulp zelf (proforma-openbaar in de app-repo) en uit
   de privacyverklaring. Geen cao-namen: welke cao's op de lijst staan, verschilt
   per moment en staat op de pagina zelf, uit dezelfde lijst als de rekenhulp. */

const SITE = 'https://www.emmastudio.nl';

export const REKENHULPEN = [
  {
    naam: 'Proforma loonstrook',
    pad: '/proforma-loonstrook',
    kort: 'gratis rekenhulp voor een werknemer: wat er van je bruto salaris af gaat en wat je netto overhoudt, met een pdf',
    tekst:
      'Voor een werknemer. Je vult je bruto salaris of je cao met functie en trede in, je uren en je leeftijd, en ziet wat er van je bruto salaris af gaat en wat je netto ongeveer overhoudt. Je krijgt een proforma loonstrook als pdf, ook per mail als je dat vraagt.',
  },
  {
    naam: 'Werkgeverslasten berekenen',
    pad: '/werkgeverslasten-berekenen',
    kort: 'gratis rekenhulp voor een werkgever: wat een medewerker kost per maand en per jaar, met twee pdf\'s',
    tekst:
      'Voor een werkgever. Je ziet wat een medewerker kost per maand en per jaar: het brutoloon, de werkgeverspremies van het jaar, vakantiegeld en, bij een cao, pensioen en cao-fondsen. Je krijgt twee pdf\'s: de loonkosten voor jezelf en een proforma loonstrook voor je medewerker.',
  },
] as const;

/** Wat de rekenhulpen niet zijn en wat er met je gegevens gebeurt. */
export const REKENHULPEN_GRENZEN =
  'Allebei zonder account en zonder inloggen. De uitkomst is een indicatie: geen officiële loonstrook, geen bewijs van inkomen, geen advies en geen loonadministratie. De loonstroken en de loonaangifte maakt een boekhouder of salarisverwerker. Wat je invult, wordt niet bewaard; alleen je e-mailadres als je vraagt om de berekening te mailen, en dat wordt binnen 30 dagen verwijderd, tenzij je als werkgever kiest voor af en toe een mail van EmmaStudio. Van een deel van de cijfers voor het nieuwe jaar is soms de nieuwe versie nog niet bekend; dan staat er Voorlopig bij, met welk cijfer is gebruikt.';

/** Het hoofdstuk als markdown, met kop. */
export function rekenhulpenMarkdown(kop = '## Gratis rekenhulpen'): string {
  return [
    kop,
    '',
    'Op de website staan twee gratis rekenhulpen:',
    '',
    ...REKENHULPEN.map((r) => `- **${r.naam}** (${SITE}${r.pad}): ${r.tekst}`),
    '',
    REKENHULPEN_GRENZEN,
    '',
  ].join('\n');
}
