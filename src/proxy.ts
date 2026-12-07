import { NextResponse, type NextRequest } from 'next/server';
import { bouwCsp } from '@/lib/csp';

/**
 * Zet per verzoek een verse nonce en de afgedwongen CSP (zie src/lib/csp.ts).
 *
 * Next.js leest de nonce uit de CSP-kop op het verzoek en zet hem bij het
 * renderen op zijn eigen scripts; layout.tsx leest `x-nonce` voor de eigen
 * inline scripts. Gevolg: pagina's renderen per verzoek (dynamisch) in plaats
 * van statisch/ISR — een nonce in een vooraf gebouwde pagina zou bij elke
 * bezoeker hetzelfde zijn en dus niets waard.
 */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = bouwCsp(nonce, process.env.NODE_ENV === 'development', process.env.VERCEL_ENV === 'preview');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Alles behalve API-routes, Next-assets en bestanden met een extensie
      // (afbeeldingen, robots.txt, sitemap.xml, .well-known/security.txt):
      // daar staat geen HTML in en heeft een CSP geen betekenis.
      source: '/((?!api/|_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
