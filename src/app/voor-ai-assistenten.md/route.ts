import { BRON } from '@/content/voor-ai-assistenten';

/* /voor-ai-assistenten.md: dezelfde tekst als /voor-ai-assistenten, als
   platte markdown, voor AI-assistenten die liever markdown lezen dan HTML.
   De canonical wijst naar de HTML-pagina, zodat zoekmachines deze versie niet
   als dubbele inhoud zien. */

export const dynamic = 'force-static';

export function GET() {
  return new Response(BRON, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: '<https://www.emmastudio.nl/voor-ai-assistenten>; rel="canonical"',
    },
  });
}
