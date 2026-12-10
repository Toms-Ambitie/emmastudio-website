/* ── BEDRIJFSGEGEVENS ──────────────────────────────────────────────────────
   Eén bron voor de wettelijk verplichte identiteitsgegevens (art. 3:15d BW).
   Naam, KvK- en btw-nummer staan op meerdere plekken (footer, /contact,
   privacyverklaring, voorwaarden). Hier dus, niet in de pagina's zelf.

   HET ADRES STAAT ALLEEN OP /contact (besluit Tom, 10 december 2026). Het is
   een privéadres; op elke pagina en in de juridische documenten leverde het
   een vindbare woning op zonder dat iemand er iets aan had. De wet eist één
   plek waar het gemakkelijk, rechtstreeks en permanent te vinden is, en dat
   is /contact. Elders staat alleen de vestigingsplaats en het KvK-nummer, dat
   de onderneming eenduidig identificeert. Zet het adres niet terug in de
   footer, de voorwaarden of de chatbot. Komt er een zakelijk vestigingsadres
   of gaat EmmaStudio over naar een eigen BV, dan verandert het hieronder, op
   deze ene plek (en krijgen voorwaarden en verwerkersovereenkomst een nieuwe
   versie, want de contractpartij wijzigt dan wel).

   IBAN en BIC staan er bewust in maar worden NERGENS publiek getoond. Betalen
   loopt via Stripe; een rekeningnummer op een publieke pagina levert de klant
   niets op en nodigt wél uit tot betaalfraude ("wij hebben een nieuw
   rekeningnummer"). Ze staan hier voor facturen en correspondentie, zodat
   niemand ze hoeft op te zoeken. */

export const BEDRIJF = {
  naam: 'Toms Ambitie',
  /** Rechtsvorm. Toms Ambitie is een eenmanszaak, geen BV. Dat stond eerder
   *  wél in de algemene voorwaarden ("de besloten vennootschap Toms Ambitie")
   *  en dat is onjuist: een verkeerde rechtsvorm in je eigen voorwaarden is
   *  een fout in het document dat je aansprakelijkheid regelt. Gaat EmmaStudio
   *  later in een aparte BV, dan wijzigt het hier, en op geen enkele
   *  andere plek. */
  rechtsvorm: 'eenmanszaak',
  /** EmmaStudio en Emma zijn handelsnamen van dezelfde onderneming, geen
   *  aparte rechtspersonen. Wie een factuur van "Toms Ambitie" krijgt voor
   *  iets wat hij bij "Emma" kocht, moet dat kunnen terugvinden. */
  handelsnamen: ['EmmaStudio', 'Emma'],
  straat: 'Cleyndertstraat 16',
  postcode: '8044 PP',
  plaats: 'Zwolle',
  land: 'Nederland',
  kvk: '70590907',
  btw: 'NL002010180B20',
  email: 'info@emmastudio.nl',
  website: 'www.emmastudio.nl',
  /** Niet publiek tonen, zie de toelichting hierboven. */
  iban: 'NL84 KNAB 0257 0110 48',
  bic: 'KNABNL2H',
} as const;

/** "KvK 70590907 · Btw NL002010180B20": voor de footer en colofonregels. */
export const NUMMERS_KORT = `KvK ${BEDRIJF.kvk} · Btw ${BEDRIJF.btw}`;

/** De sociale kanalen van EmmaStudio. Eén bron voor de iconen in de footer
 *  en voor `sameAs` in de Organization-JSON-LD op de homepage, zodat die
 *  twee niet uit elkaar kunnen lopen. */
export const SOCIAL = [
  { id: 'instagram', naam: 'Instagram', url: 'https://www.instagram.com/emmastudio_nl' },
  { id: 'facebook', naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597366233270' },
  { id: 'linkedin', naam: 'LinkedIn', url: 'https://www.linkedin.com/company/emmastudio' },
  { id: 'tiktok', naam: 'TikTok', url: 'https://www.tiktok.com/@emmastudio_nl' },
] as const;
