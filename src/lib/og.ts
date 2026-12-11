/** Het deelbeeld van de site (og:image en twitter:image), op één plek.
 *  Gemaakt met tools/og-card (npm run og-card), zonder prijs of datum.
 *
 *  LET OP: een pagina die zelf `openGraph` of `twitter` in zijn metadata zet,
 *  vervangt dat blok van de layout helemaal (Next voegt het niet samen). Zet
 *  daar dus altijd `images: OG_IMAGES` (of `TWITTER_IMAGES`) bij, anders heeft
 *  die pagina geen deelbeeld. */
export const OG_IMAGES = [{ url: '/og-card.png', width: 1200, height: 630 }];
export const TWITTER_IMAGES = ['/og-card.png'];
