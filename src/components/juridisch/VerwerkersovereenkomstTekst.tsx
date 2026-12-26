import Link from 'next/link';
import { BEDRIJF, NUMMERS_KORT } from '@/data/bedrijf';
import { ingangsdatumTekst } from '@/data/juridischeVersies';

const INGANGSDATUM_TEKST = ingangsdatumTekst('verwerkersovereenkomst');
import VersieRegel from './VersieRegel';

/* Verwerkersovereenkomst (AVG art. 28). Staat online in plaats van "op verzoek":
   elke zakelijke klant vraagt erom, en "op verzoek" betekent in de praktijk een
   e-mailwisseling middenin het salesproces.

   De subverwerkerslijst is NIET verzonnen maar afgelezen uit de code van het
   platform: Supabase (database + opslag), Vercel (hosting), Stripe (betalingen),
   Resend (e-mail), GitHub (de wekelijkse back-up, kopie-prod.yml in de app-repo), en de AI-laag in supabase/functions/ai/ die op twee providers
   uitkomt: Anthropic (api.anthropic.com, providers.ts) en Google (Gemini, zie
   models.json). Die laatste twee zijn geen detail: bonnen, facturen en financiele
   overzichten gaan er doorheen. Ze horen dus in de lijst, niet erbuiten. */

/* Versie 1.7 staat er naast 1.6 (geldt sinds 17 december 2026); alleen de stukken achter `nieuw` verschillen. De woorden komen uit
   docs/juridisch van de app-repo en zijn daar op de byte mee te vergelijken (tools/juridisch-website.mjs). */
export default function VerwerkersovereenkomstTekst({ nieuw = false }: { nieuw?: boolean }) {
  return (
    <main id="main-content" className="lightpage" data-page="legal">
      <div className="wrap">
        <div className="legal">
          <div className="legal__content">

            <div className="legal__kicker">
              <Link href="/" className="legal__back">← Terug naar emmastudio.nl</Link>
              <VersieRegel soort="verwerkersovereenkomst" nieuw={nieuw} />
            </div>

            <h1>Verwerkersovereenkomst</h1>
            {nieuw ? (
              <p className="legal__meta">Toms Ambitie · Versie 1.7 · Ingangsdatum: {INGANGSDATUM_TEKST}</p>
            ) : (
              <p className="legal__meta">Toms Ambitie · Versie 1.6 · Ingangsdatum: 17 december 2026</p>
            )}

            <p>
              Werk je met Emma, dan voer je gegevens in over je klanten en je medewerkers. Dat maakt
              jou de verwerkingsverantwoordelijke en ons de verwerker. De AVG schrijft voor dat we
              daar afspraken over vastleggen. Dat doen we hier, als onderdeel van de{' '}
              <Link href="/algemene-voorwaarden">Algemene Voorwaarden</Link>. Je accepteert deze
              overeenkomst bij het aanmelden, samen met die voorwaarden, met een vinkje. Emma legt
              vast welke versie je hebt geaccepteerd en wanneer. Die vastlegging zie je terug in de
              app onder Instellingen, bij Overeenkomsten.
            </p>

            <h2>Artikel 1. Partijen en rollen</h2>
            <p>
              1.1 <b>Verwerker:</b> de {BEDRIJF.rechtsvorm} {BEDRIJF.naam}, gevestigd in {BEDRIJF.plaats}, KvK{' '}
              {BEDRIJF.kvk}, handelend onder de naam EmmaStudio.
            </p>
            <p>
              1.2 <b>Verwerkingsverantwoordelijke:</b> de Klant, zijnde de onderneming die een
              abonnement op Emma heeft en persoonsgegevens invoert in het platform.
            </p>
            <p>1.3 Voor gegevens die wij voor onszelf verwerken (jouw accountgegevens, facturatie, het gebruik van de website en de kopie voor productontwikkeling uit artikel 10.5 van de Algemene Voorwaarden) zijn wij zélf verwerkingsverantwoordelijke. Daarvoor geldt onze <Link href="/privacy">Privacyverklaring</Link>, niet deze overeenkomst.</p>

            <h2>Artikel 2. Onderwerp, aard en duur</h2>
            <p>
              2.1 Wij verwerken persoonsgegevens uitsluitend om het Emma-platform aan jou te kunnen
              leveren: het bijhouden van je administratie, je personeelszaken, je klantcontact en de
              analyses en adviezen die daaruit volgen, afhankelijk van de modules die je afneemt.
            </p>
            <p>
              2.2 Deze overeenkomst geldt zolang je een account bij Emma hebt en eindigt zodra de
              abonnementsovereenkomst eindigt, met inachtneming van artikel 9.
            </p>

            <h2>Artikel 3. Categorieën gegevens en betrokkenen</h2>
            <div className="legal__tabel">
              <table>
                <thead>
                  <tr><th>Betrokkenen</th><th>Gegevens</th><th>Bij welke module</th></tr>
                </thead>
                <tbody>
                  <tr><td>Jouw medewerkers, ook na hun vertrek</td><td>Naam, adres, contactgegevens, geboortedatum, BSN, bankrekeningnummer, contractgegevens, salaris, verlof, verzuim, declaraties, en de loonstroken en jaaropgaven die je in Emma zet.</td><td>EmmaLoont</td></tr>
                  <tr>
                    <td>{nieuw ? 'Jouw klanten, leveranciers en andere relaties' : 'Jouw klanten en relaties'}</td>
                    <td>{nieuw ? 'Naam, adres, contactgegevens, factuur- en betaalgegevens, ook als Emma die uit je boekhoudpakket haalt.' : 'Naam, adres, contactgegevens, factuur- en betaalgegevens.'}</td>
                    <td>EmmaBoekt</td>
                  </tr>
                  <tr>
                    <td>Zakelijke contacten en kandidaten</td>
                    <td>Bedrijfsnaam, openbaar beschikbare contactgegevens en locatie.</td>
                    <td>EmmaVindt</td>
                  </tr>
                  <tr>
                    <td>Jouw gebruikers</td>
                    <td>E-mailadres, rol en handelingen in het systeem (auditlog).</td>
                    <td>Platform</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              3.1 Verwerk je via Emma bijzondere persoonsgegevens (bij verzuimregistratie kan dat
              gebeuren), dan blijf jij verantwoordelijk voor de rechtmatigheid daarvan. Emma vraagt
              bewust niet naar de aard of oorzaak van verzuim.
            </p>
            <p>3.2 Op een loonstrook of jaaropgave staat vaak het BSN van je medewerker, en soms een regel waaruit ziekte of lidmaatschap van een vakbond blijkt. Je zet zo&apos;n document in Emma om het te bewaren en aan die medewerker te geven. Alleen jij als eigenaar en de medewerker zelf kunnen het openen. Een beheerder kan dat niet. Emma legt vast wie een document wanneer opende.</p>
            <p>3.3 Gaat een medewerker uit dienst, dan kan die tot en met 31 december van het jaar daarna de eigen loondocumenten en het eigen contract lezen. Daarna niet meer.</p>

            <h2>Artikel 4. Instructies</h2>
            <p>
              4.1 Wij verwerken persoonsgegevens uitsluitend op jouw instructie. Het gebruik van het
              platform door jou en je gebruikers geldt als die instructie.
            </p>
            <p>4.2 Wij verwerken jouw gegevens niet voor eigen doeleinden. De enige uitzondering is de kopie voor productontwikkeling uit artikel 10.5 van de Algemene Voorwaarden. Daarvoor zijn wij zelf verantwoordelijk en geldt deze overeenkomst niet. Wij verkopen jouw gegevens niet, delen ze niet met andere klanten, en gebruiken ze niet om AI-modellen te trainen.</p>
            <p>
              4.3 Zijn wij van mening dat een instructie in strijd is met de AVG, dan melden wij dat
              bij jou voordat wij die instructie uitvoeren.
            </p>

            <h2>Artikel 5. Geheimhouding</h2>
            <p>
              5.1 Iedereen die bij ons toegang heeft tot jouw gegevens is tot geheimhouding
              verplicht. Toegang wordt alleen gegeven voor zover die nodig is voor onderhoud,
              ondersteuning of het oplossen van een storing.
            </p>

            <h2>Artikel 6. Beveiliging</h2>
            <p>6.1 Wij treffen passende technische en organisatorische maatregelen, waaronder:</p>
            <ul>
              <li>versleutelde verbindingen (TLS) en versleutelde opslag;</li>
              <li>scheiding van klantgegevens op databaseniveau, afgedwongen door de database zelf en niet alleen door de applicatie (row level security per tenant);</li>
              <li>toegang op basis van rollen, waarbij een medewerker van jouw bedrijf alleen zijn eigen gegevens ziet;</li>
              <li>een auditlog van handelingen in het systeem;</li>
              <li>dagelijkse back-ups van de database;</li>
              {nieuw && (
                <li>elke week een extra back-up van de database en de bestanden, buiten onze databaseleverancier, versleuteld met een sleutel die alleen wij hebben;</li>
              )}
              <li>loondocumenten staan in een afgesloten opslag. Een link om er een te openen werkt zestig seconden, en elke keer openen wordt vastgelegd;</li>
              <li>de eigenaar opent loondocumenten alleen na inloggen met een tweede stap.</li>
            </ul>
            <p>
              6.2 Wij beoordelen deze maatregelen periodiek en passen ze aan wanneer de stand van de
              techniek of het risico daarom vraagt.
            </p>

            <h2>Artikel 7. Subverwerkers</h2>
            <p>
              7.1 Je geeft ons toestemming om de hieronder genoemde subverwerkers in te schakelen.
              Met elk van hen hebben wij afspraken die niet minder streng zijn dan deze overeenkomst.
            </p>
            <div className="legal__tabel">
              <table>
                <thead>
                  <tr><th>Subverwerker</th><th>Waarvoor</th><th>Locatie</th></tr>
                </thead>
                <tbody>
                  <tr><td>Supabase</td><td>Database en bestandsopslag van het platform</td><td>Europese Unie (Frankfurt)</td></tr>
                  <tr><td>Vercel</td><td>Hosting van de applicatie en de website</td><td>Verenigde Staten (SCC&apos;s)</td></tr>
                  {nieuw && (
                    <tr><td>GitHub</td><td>De wekelijkse extra back-up van de database en de bestanden. Een tijdelijke server van GitHub maakt de back-up, versleutelt hem daar en verwijdert daarna de onversleutelde versie. GitHub bewaart alleen de versleutelde back-up, ten hoogste 90 dagen</td><td>Verenigde Staten (EU-VS Data Privacy Framework en SCC&apos;s)</td></tr>
                  )}
                  <tr><td>Stripe</td><td>Verwerking van abonnementsbetalingen</td><td>Verenigde Staten (SCC&apos;s)</td></tr>
                  <tr><td>Resend</td><td>Verzending van e-mail, waaronder facturen en berichten dat er iets klaarstaat</td><td>Verenigde Staten (SCC&apos;s)</td></tr>
                  <tr><td>Anthropic</td><td>Analyse en opstellen van tekst: grootboeksuggesties, wekelijkse adviezen, de antwoorden van Vraag Emma, offerteteksten, vacatureteksten en conceptberichten aan kandidaten, het lezen van openbare teampagina&apos;s bij het zoeken naar kandidaten, het koppelen van diensten aan die van concurrenten, het samenvatten van reviews en advies over prijs en positie, en gespreksaanzetten, samenvattingen en patronen bij coaching</td><td>Verenigde Staten (SCC&apos;s)</td></tr>
                  <tr><td>Google</td><td>Uitlezen van bonnen, facturen, financiële overzichten, overzichten van medewerkers en de loonregels van loondocumenten (OCR en tekstherkenning), en het uitlezen van prijzen op openbare websites van concurrenten en op je eigen website</td><td>Verenigde Staten (SCC&apos;s)</td></tr>
                </tbody>
              </table>
            </div>
            <p>7.2 <b>Over de AI-partijen.</b> Bonnen, facturen en financiële overzichten die je uploadt, gaan langs Google om uitgelezen te worden. Voor een voorstel voor de grootboekrekening gaat de uitgelezen tekst daarna langs Anthropic. Van een loonstrook of jaaropgave sturen wij nooit het document zelf. Wij maken er eerst zelf tekst van; een scan lezen wij in jouw eigen browser. Alleen regels over loon gaan naar Google, zonder naam, BSN, rekeningnummer, adres en geboortedatum. Regels over ziekte, arbeidsongeschiktheid of een vakbond filteren wij op trefwoorden; die sturen wij niet mee en lezen wij niet uit. Een regel die alleen met een code is afgedrukt, herkent het filter niet. Wij nemen de diensten van Anthropic en Google uitsluitend af onder zakelijke voorwaarden die het gebruik van jouw gegevens voor het trainen van modellen uitsluiten. Emma stuurt per taak alleen wat daarvoor nodig is, en niets gebeurt automatisch: Emma stelt voor, jij bevestigt. Wij gebruiken jouw gegevens zelf nooit om AI-modellen te trainen. De kopie uit artikel 10.5 van de Algemene Voorwaarden gebruiken wij alleen om de loonberekening in Emma te bouwen en te controleren.</p>
            <p>
              7.3 Willen wij een subverwerker toevoegen of vervangen, dan melden wij dat minimaal 30
              dagen van tevoren per e-mail. Maak je bezwaar en komen we er niet uit, dan mag je het
              abonnement kosteloos opzeggen tegen de datum van de wijziging.
            </p>
            {nieuw ? (
              <p>7.4 Koppel je Emma aan een boekhoudpakket, zoals e-Boekhouden.nl of Moneybird, dan is die partij geen subverwerker van ons. Je hebt daar een eigen relatie mee; wij wisselen alleen gegevens uit op jouw instructie. Emma haalt uit je pakket op wat ze nodig heeft, zoals je relaties, facturen, openstaande posten, grootboekrekeningen en je omzet en kosten, en bewaart dat in het platform. Emma boekt in je pakket alleen wat jij bevestigt. Verbreek je de koppeling, dan haalt Emma niets meer op.</p>
            ) : (
              <p>7.4 Koppel je Emma aan een boekhoudpakket, zoals e-Boekhouden.nl, dan is die partij geen subverwerker van ons. Je hebt daar een eigen relatie mee; wij wisselen alleen gegevens uit op jouw instructie.</p>
            )}

            <h2>Artikel 8. Rechten van betrokkenen en datalekken</h2>
            <p>
              8.1 Krijg je een verzoek van een betrokkene (inzage, correctie, verwijdering,
              overdracht), dan helpen wij je dat af te handelen. Veel daarvan kun je zelf in het
              platform: gegevens zijn in te zien, aan te passen en te exporteren.
            </p>
            <p>
              8.2 Richt een betrokkene zich rechtstreeks tot ons, dan verwijzen wij hem naar jou en
              stellen wij je daarvan op de hoogte.
            </p>
            <p>
              8.3 Ontdekken wij een inbreuk in verband met persoonsgegevens die jouw gegevens raakt,
              dan melden wij dat <b>zonder onredelijke vertraging en uiterlijk binnen 24 uur</b> na
              ontdekking bij jou, met wat we op dat moment weten: wat er is gebeurd, welke gegevens
              en betrokkenen het raakt, wat de vermoedelijke gevolgen zijn en wat wij doen. De
              melding bij de Autoriteit Persoonsgegevens doe jij, als verwerkingsverantwoordelijke.
            </p>
            <p>
              8.4 Wij helpen je desgevraagd bij een gegevensbeschermingseffectbeoordeling (DPIA) en
              bij een voorafgaande raadpleging van de toezichthouder.
            </p>

            <h2>Artikel 9. Teruggave en verwijdering</h2>
            <p>
              9.1 Bij het einde van de overeenkomst kun je je gegevens exporteren. Wij bewaren ze
              daarna conform de bewaartermijnen in de <Link href="/privacy">Privacyverklaring</Link>
              {' '}en verwijderen ze na afloop daarvan, tenzij wij ze wettelijk moeten bewaren.
            </p>
            <p>9.2 Wil je dat we eerder verwijderen, dan doen we dat op jouw schriftelijke verzoek, behalve waar een wettelijke bewaarplicht die op ons rust dat verhindert.</p>
            <p>9.3 Eindigt de overeenkomst, dan verwijderen wij de loondocumenten binnen 30 dagen: de bestanden, de gegevens die wij eruit overnamen, en de lijst van wie ze opende. Wij mailen je vooraf de dag. Je haalt ze voor die dag op met een export. Een export die je zelf maakte, blijft daarna nog hooguit 30 dagen in de exportopslag staan en wordt dan ook verwijderd. Wil je dat wij de loondocumenten langer bewaren, dan vraag je dat ons voor die dag schriftelijk, met de reden en de einddatum.</p>
            <p>9.4 Is tijdens de overeenkomst de bewaartermijn van loondocumenten voorbij, of is een medewerker twee jaar uit dienst en staan er nog ziekmeldingen, dan vragen wij jou of die gegevens weg mogen. Wij herinneren je daar twee keer aan, steeds na 30 dagen. Krijgen wij 30 dagen na de tweede herinnering geen antwoord, dan verwijderen wij ze. Dat is een vaste instructie van jou aan ons. Je kunt ze langer laten staan met een reden uit onze lijst en een einddatum. De termijnen staan in de Privacyverklaring.</p>
            {nieuw && (
              <p>9.5 Wat wij verwijderen, kan nog een tijd in een back-up staan. De dagelijkse back-ups van de database bewaren wij 7 dagen, de wekelijkse versleutelde back-up ten hoogste 90 dagen. Daarna is het ook daar weg. Wij gebruiken een back-up alleen om gegevens te herstellen na een storing of verlies. Zetten wij een back-up terug, dan verwijderen wij opnieuw wat al verwijderd was.</p>
            )}

            <h2>Artikel 10. Controle</h2>
            <p>
              10.1 Je mag één keer per jaar controleren of wij ons aan deze overeenkomst houden. Wij
              beantwoorden je vragen en leveren de informatie die we hebben.
            </p>
            <p>
              10.2 Wil je een audit door een onafhankelijke derde, dan werken wij daaraan mee. De
              kosten daarvan zijn voor jou, tenzij uit de audit blijkt dat wij in gebreke zijn.
            </p>

            <h2>Artikel 11. Aansprakelijkheid en toepasselijk recht</h2>
            <p>
              11.1 Op deze overeenkomst is Nederlands recht van toepassing. De
              aansprakelijkheidsbepalingen uit de{' '}
              <Link href="/algemene-voorwaarden">Algemene Voorwaarden</Link> zijn van
              overeenkomstige toepassing.
            </p>
            <p>
              11.2 Wijkt deze overeenkomst af van de Algemene Voorwaarden waar het de verwerking van
              persoonsgegevens betreft, dan gaat deze overeenkomst voor.
            </p>

            <h2>Artikel 12. Vragen</h2>
            <p>
              Heb je een eigen verwerkersovereenkomst die je liever gebruikt, of vragen over deze?
              Mail naar <a href={`mailto:${BEDRIJF.email}`}>{BEDRIJF.email}</a>. We kijken er serieus
              naar.
            </p>

            <h2>Versiegeschiedenis</h2>
            <ul>
              <li><b>Versie 1.0</b>, 9 augustus 2026.</li>
              <li><b>Versie 1.1</b>, 27 september 2026: hoe je deze overeenkomst accepteert staat er nu goed in, en de gedachtestreepjes zijn eruit.</li>
              <li><b>Versie 1.2</b>, 1 december 2026: het scoren van kandidaten is eruit. Emma berekent sinds 9 oktober 2026 geen score meer voor kandidaten.</li>
              <li><b>Versie 1.3</b>, 10 december 2026: in artikel 1.1 staat de vestigingsplaats in plaats van het volledige adres. Inhoudelijk is er niets gewijzigd: de verwerker blijft Toms Ambitie, KvK {BEDRIJF.kvk}. Het volledige adres staat op <Link href="/contact">/contact</Link>.</li>
              <li><b>Versie 1.4</b>, 16 december 2026: loonstroken en jaaropgaven van je boekhouder staan erin (artikel 3, 6, 7 en 9). Resend verstuurt geen loonstroken meer. In artikel 9.2 staat nu dat het om een bewaarplicht van ons gaat, niet van jou.</li>
              <li><b>Versie 1.5</b>, 16 december 2026: de kopie van loonstroken om Emma te verbeteren valt buiten deze overeenkomst; daarvoor zijn wij zelf verantwoordelijk (artikel 1.3, 4.2 en 7.2). In artikel 7.1 staat nu ook dat Anthropic de antwoorden van Vraag Emma opstelt.</li>
              <li><b>Versie 1.6</b>, 17 december 2026: in artikel 7.1 staat nu bij Anthropic en Google elke taak waarvoor Emma ze inzet, ook bij werving, concurrenten en coaching, en dat Google overzichten van medewerkers en de prijzen op je eigen website uitleest. In artikel 7.2 staat nu dat Google bonnen en facturen uitleest. Er komt geen nieuwe subverwerker bij.</li>
              {nieuw && (
                <li><b>Versie 1.7</b>, {INGANGSDATUM_TEKST}: GitHub staat nu in artikel 7.1. Daar staat onze wekelijkse extra back-up; die liep al sinds september 2026, maar GitHub ontbrak in de lijst. Hoe lang iets in een back-up blijft staan, staat in artikel 9.5. In artikel 3 en 7.4 staat nu wat Emma uit je boekhoudpakket haalt.</li>
              )}
            </ul>

            <p style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid var(--line)', fontSize: '13px', color: 'var(--ink-soft)' }}>
              {BEDRIJF.naam} · {NUMMERS_KORT} · <Link href="/privacy">Privacyverklaring</Link> · <Link href="/cookiebeleid">Cookiebeleid</Link>
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}
