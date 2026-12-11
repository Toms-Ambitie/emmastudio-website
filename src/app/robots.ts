import type { MetadataRoute } from 'next';

/* robots.txt voor www.emmastudio.nl, de openbare site.

   AI-crawlers en zoekmachines worden hier expliciet toegelaten (besluit Tom,
   11 december 2026): EmmaStudio wil gevonden en geciteerd worden. Inhoudelijk
   was dat al zo, want "User-agent: *  Allow: /" laat iedereen toe; de
   expliciete regels leggen de keuze vast. Let op: een crawler met een eigen
   groep leest de *-groep niet meer, dus wat voor iedereen moet gelden, hoort
   in beide groepen.

   De app (app.emmastudio.nl) en de admin (admin.emmastudio.nl) zijn eigen
   subdomeinen met hun eigen robots.txt; dit bestand geldt daar niet. */

const AI_EN_ZOEKMACHINES = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_EN_ZOEKMACHINES, allow: '/' },
      { userAgent: '*', allow: '/' },
    ],
    sitemap: 'https://www.emmastudio.nl/sitemap.xml',
  };
}
