import Link from 'next/link';
import { BEDRIJF, NUMMERS_KORT } from '@/data/bedrijf';
import { INGANGSDATUM_TEKST } from '@/data/juridischeVersies';
import VersieRegel from './VersieRegel';

/* Versie 1.7 staat er naast de versie die nu geldt; alleen de stukken achter `nieuw` verschillen. De woorden komen uit
   docs/juridisch van de app-repo en zijn daar op de byte mee te vergelijken (tools/juridisch-website.mjs). */
export default function VoorwaardenTekst({ nieuw = false }: { nieuw?: boolean }) {
  return (
    <main id="main-content" className="lightpage" data-page="legal">
      <div className="wrap">
        <div className="legal">
          <div className="legal__content">

            <div className="legal__kicker">
              <Link href="/" className="legal__back">← Terug naar emmastudio.nl</Link>
              <VersieRegel soort="voorwaarden" nieuw={nieuw} />
            </div>

            <h1>Algemene Voorwaarden</h1>
            {nieuw ? (
              <>
                <p className="legal__meta">Toms Ambitie · Versie 1.7 · Ingangsdatum: {INGANGSDATUM_TEKST}</p>
              </>
            ) : (
              <>
                <p className="legal__meta">Toms Ambitie · Versie 1.6 · Ingangsdatum: 16 december 2026</p>
              </>
            )}

            <h2>Artikel 1. Definities</h2>
            <p>In deze voorwaarden wordt verstaan onder:</p>
            <ul>
              <li><b>Emma:</b> het softwareplatform dat door Toms Ambitie wordt aangeboden via emmastudio.nl, inclusief alle bijbehorende modules en diensten.</li>
              <li><b>Toms Ambitie:</b> de {BEDRIJF.rechtsvorm} Toms Ambitie, gevestigd in {BEDRIJF.plaats}, ingeschreven in het handelsregister van de Kamer van Koophandel onder nummer {BEDRIJF.kvk}, btw-identificatienummer {BEDRIJF.btw}.</li>
              <li><b>Klant:</b> de natuurlijke persoon die handelt in de uitoefening van een beroep of bedrijf, of de rechtspersoon, die een abonnement afsluit op Emma.</li>
              <li><b>Module:</b> een afzonderlijk onderdeel van Emma, zoals EmmaBoekt, EmmaWaakt, EmmaLoont, EmmaVindt, EmmaCoacht, EmmaZiet, EmmaSchrijft of EmmaPromoot.</li>
              <li><b>Overeenkomst:</b> de abonnementsovereenkomst tussen Toms Ambitie en de Klant.</li>
              <li><b>Gebruiker:</b> een medewerker of andere persoon die namens de Klant gebruik maakt van Emma.</li>
              <li><b>Loondocument:</b> een loonstrook of jaaropgave die de Klant van zijn boekhouder of salarisverwerker heeft gekregen en in Emma zet.</li>
            </ul>

            <h2>Artikel 2. Toepasselijkheid</h2>
            <p>2.1 Deze algemene voorwaarden zijn van toepassing op alle aanbiedingen, overeenkomsten en leveringen van Toms Ambitie aan de Klant.</p>
            <p>2.2 Afwijkingen van deze voorwaarden zijn alleen geldig indien schriftelijk overeengekomen tussen Toms Ambitie en de Klant.</p>
            <p>2.3 De toepasselijkheid van eventuele inkoop- of andere voorwaarden van de Klant wordt uitdrukkelijk van de hand gewezen.</p>

            <h2>Artikel 3. Account en toegang</h2>
            <p>3.1 Om gebruik te kunnen maken van Emma dient de Klant een account aan te maken via app.emmastudio.nl/signup.</p>
            <p>3.2 De Klant is verantwoordelijk voor het geheimhouden van zijn inloggegevens en is aansprakelijk voor alle handelingen die via zijn account worden verricht.</p>
            <p>3.3 De Klant stelt Toms Ambitie onverwijld op de hoogte indien hij een vermoeden heeft van ongeautoriseerd gebruik van zijn account.</p>
            <p>3.4 Toms Ambitie behoudt zich het recht voor een account tijdelijk of permanent op te schorten bij schending van deze voorwaarden.</p>
            <p>3.5 Bij het aanmaken van het account accepteert de Klant deze voorwaarden en de <Link href="/verwerkersovereenkomst">verwerkersovereenkomst</Link>. Toms Ambitie legt vast welke versie de Klant heeft geaccepteerd en op welk moment.</p>

            <h2>Artikel 4. Abonnement en betaling</h2>
            <p>4.1 Het abonnement bestaat uit de door de Klant geselecteerde modules. De actuele prijzen per module staan vermeld op emmastudio.nl/modules en emmastudio.nl/pakketten.</p>
            <p>4.2 Betaling vindt maandelijks vooruit plaats.</p>
            <p>4.3 (vervallen)</p>
            <p>4.4 Alle prijzen zijn exclusief omzetbelasting (btw).</p>
            <p>4.5 Betaling geschiedt via de door Toms Ambitie aangeboden betaalmethoden. Bij niet-tijdige betaling is de Klant van rechtswege in verzuim en is Toms Ambitie gerechtigd de toegang tot Emma op te schorten totdat de volledige betaling is ontvangen.</p>
            <p>4.6 Toms Ambitie behoudt zich het recht voor de prijzen aan te passen. Prijswijzigingen worden minimaal 30 dagen van tevoren per e-mail aan de Klant medegedeeld.</p>

            <h2>Artikel 5. Gratis proefperiode</h2>
            <p>5.1 Nieuwe Klanten hebben recht op een gratis proefperiode van 14 dagen.</p>
            <p>5.2 Bij het starten van de proefperiode voegt de Klant een betaalmiddel toe. Tijdens de proefperiode wordt er niets in rekening gebracht.</p>
            <p>5.3 Aan het einde van de proefperiode gaat het abonnement automatisch over in een betaald abonnement, tegen de op dat moment geldende prijs. Zegt de Klant op vóór het einde van de proefperiode, dan wordt er niets in rekening gebracht en eindigt de toegang tot de modules aan het einde van de proefperiode.</p>
            <p>5.4 Opzeggen doet de Klant in de app, bij Abonnement.</p>
            <p>5.5 Tijdens de proefperiode zijn alle door de Klant geselecteerde modules volledig beschikbaar.</p>
            <p>5.6 Kan een betaling niet worden uitgevoerd, dan geldt artikel 4.5. De opgeslagen gegevens van de Klant blijven bewaard conform de bewaartermijnen in de <Link href="/privacy">Privacyverklaring</Link>, zodat de Klant later kan hervatten zonder gegevensverlies.</p>

            <h2>Artikel 6. Duur en opzegging</h2>
            <p>6.1 Het abonnement wordt aangegaan per maand en wordt na afloop automatisch verlengd.</p>
            <p>6.2 De Klant kan het abonnement op elk moment opzeggen via de accountinstellingen. De opzegging gaat in aan het einde van de lopende betaalperiode.</p>
            <p>6.3 Toms Ambitie kan het abonnement opzeggen met inachtneming van een opzegtermijn van 30 dagen, tenzij sprake is van een zwaarwegende reden zoals schending van deze voorwaarden of niet-betaling.</p>
            <p>6.4 Bij opzegging worden de gegevens van de Klant conform de Privacyverklaring bewaard en na de bewaartermijn verwijderd. Loondocumenten verwijdert Toms Ambitie binnen 30 dagen na het einde van de overeenkomst, tenzij de Klant voor die tijd schriftelijk om langer bewaren vraagt. Toms Ambitie mailt de Klant vooraf de dag van verwijderen. De Klant haalt de Loondocumenten voor die dag op met een export.</p>
            <p>6.5 Is tijdens de overeenkomst een bewaartermijn van Loondocumenten of van ziekmeldingen van een ex-medewerker voorbij, dan vraagt Toms Ambitie de Klant of die gegevens weg mogen. Na twee herinneringen zonder antwoord verwijdert Toms Ambitie ze. De termijnen staan in de Privacyverklaring.</p>

            <h2>Artikel 7. Gebruik van de dienst</h2>
            <p>7.1 De Klant gebruikt Emma uitsluitend voor wettige doeleinden en in overeenstemming met deze voorwaarden.</p>
            <p>7.2 Het is de Klant niet toegestaan Emma te gebruiken voor handelingen die in strijd zijn met de wet, de openbare orde of de goede zeden.</p>
            <p>7.3 Het is de Klant niet toegestaan Emma te reverse-engineeren, te kopiëren, aan te passen of de broncode te extraheren.</p>
            <p>7.4 De Klant mag Emma niet doorverkopen of ter beschikking stellen aan derden, tenzij Toms Ambitie hier schriftelijk toestemming voor heeft gegeven.</p>
            <p>7.5 Emma maakt geen loonstroken en geen jaaropgaven. De Klant zet een Loondocument in Emma en bevestigt bij welke medewerker en welke periode het hoort. Vanaf dat moment kan die medewerker het lezen. De Klant controleert dat het document bij de juiste medewerker staat.</p>
            <p>7.6 Emma neemt gegevens van een Loondocument over en toont waar ze staan. Emma rekent die gegevens niet na. Het document zelf is leidend.</p>

            <h2>Artikel 8. Intellectueel eigendom</h2>
            <p>8.1 Alle intellectuele eigendomsrechten op Emma, inclusief de software, het ontwerp, de documentatie en alle daarmee samenhangende materialen, berusten bij Toms Ambitie of diens licentiegevers.</p>
            <p>8.2 De Klant verkrijgt een beperkt, niet-exclusief en niet-overdraagbaar gebruiksrecht voor de duur van het abonnement.</p>
            {nieuw ? (
              <>
                <p>8.3 Gegevens die de Klant invoert in Emma blijven te allen tijde eigendom van de Klant. Toms Ambitie verwerkt deze gegevens uitsluitend op instructie van de Klant. De enige uitzondering is de kopie uit artikel 10.5.</p>
              </>
            ) : (
              <>
                <p>8.3 Gegevens die de Klant invoert in Emma blijven te allen tijde eigendom van de Klant. Toms Ambitie verwerkt deze gegevens uitsluitend op instructie van de Klant.</p>
              </>
            )}

            <h2>Artikel 9. Beschikbaarheid en onderhoud</h2>
            <p>9.1 Toms Ambitie streeft naar een beschikbaarheid van Emma van minimaal 99,5% per maand, berekend op jaarbasis, exclusief gepland onderhoud.</p>
            <p>9.2 Gepland onderhoud wordt zoveel mogelijk buiten Nederlandse kantooruren uitgevoerd en minimaal 24 uur van tevoren via de website of per e-mail aangekondigd.</p>
            <p>9.3 Bij onvoorziene storingen doet Toms Ambitie zijn uiterste best om de dienst zo spoedig mogelijk te herstellen.</p>

            <h2>Artikel 10. Gegevensverwerking</h2>
            {nieuw ? (
              <>
                <p>10.1 Toms Ambitie verwerkt persoonsgegevens van de Klant en diens medewerkers als verwerker in de zin van de Algemene Verordening Gegevensbescherming (AVG). De enige uitzondering is de kopie uit artikel 10.5.</p>
              </>
            ) : (
              <>
                <p>10.1 Toms Ambitie verwerkt persoonsgegevens van de Klant en diens medewerkers als verwerker in de zin van de Algemene Verordening Gegevensbescherming (AVG).</p>
              </>
            )}
            <p>10.2 De Klant is de verwerkingsverantwoordelijke voor de persoonsgegevens die hij invoert in Emma en is verantwoordelijk voor de rechtmatigheid van die verwerking.</p>
            <p>10.3 De <Link href="/verwerkersovereenkomst">verwerkersovereenkomst</Link> maakt integraal onderdeel uit van deze overeenkomst en wordt door de Klant bij het aanmaken van het account samen met deze voorwaarden geaccepteerd.</p>
            <p>10.4 Voor meer informatie over de verwerking van persoonsgegevens verwijzen wij naar onze <Link href="/privacy">Privacyverklaring</Link> en het <Link href="/cookiebeleid">Cookiebeleid</Link>.</p>
            {nieuw && (
              <>
                <p>10.5 Toms Ambitie bewaart van Loondocumenten een kopie van de looncomponenten, om de loonberekening in Emma te bouwen en te controleren. In de kopie staan geen naam, BSN, rekeningnummer, adres, geboortedatum of bedrijfsgegevens. Alleen looncomponenten van een vaste lijst worden overgenomen; regels over ziekte, arbeidsongeschiktheid of een vakbond staan niet op die lijst. Voor deze kopie is Toms Ambitie zelf verwerkingsverantwoordelijke. De Klant stemt in met deze verstrekking en kan haar op elk moment uitzetten in de instellingen; Toms Ambitie verwijdert de kopieën van de Klant dan. Toms Ambitie informeert de medewerkers van de Klant rechtstreeks en geeft hun de mogelijkheid bezwaar te maken. Toms Ambitie verstrekt de kopie niet aan derden en bewaart haar ten hoogste 24 maanden.</p>
              </>
            )}

            <h2>Artikel 11. Aansprakelijkheid</h2>
            <p>11.1 De totale aansprakelijkheid van Toms Ambitie is beperkt tot directe schade en bedraagt maximaal het bedrag dat de Klant in de drie kalendermaanden voorafgaand aan de schadeveroorzakende gebeurtenis aan abonnementskosten heeft betaald.</p>
            <p>11.2 Toms Ambitie is in geen geval aansprakelijk voor indirecte schade, gevolgschade, gederfde winst, gemiste besparingen of schade door bedrijfsstagnatie.</p>
            <p>11.3 De aansprakelijkheidsbeperkingen in dit artikel gelden niet in geval van opzet of bewuste roekeloosheid van Toms Ambitie.</p>

            <h2>Artikel 12. Overmacht</h2>
            <p>Toms Ambitie is niet gehouden tot nakoming van enige verplichting indien sprake is van overmacht, waaronder begrepen storingen bij hostingproviders, DDoS-aanvallen, internetstoringen en overheidsmaatregelen.</p>

            <h2>Artikel 13. Wijzigingen</h2>
            <p>13.1 Toms Ambitie behoudt zich het recht voor deze algemene voorwaarden te wijzigen. De Klant wordt minimaal 30 dagen voor de inwerkingtreding per e-mail geïnformeerd.</p>
            <p>13.2 Indien de Klant niet akkoord gaat met de wijzigingen, heeft hij het recht het abonnement op te zeggen vóór de datum van inwerkingtreding van de gewijzigde voorwaarden.</p>

            <h2>Artikel 14. Toepasselijk recht en geschillenbeslechting</h2>
            <p>14.1 Op deze overeenkomst is uitsluitend Nederlands recht van toepassing.</p>
            <p>14.2 Geschillen zullen bij voorkeur in goed overleg worden opgelost.</p>
            <p>14.3 Indien partijen er niet in slagen een geschil in onderling overleg op te lossen, is de bevoegde rechter in het arrondissement Overijssel (locatie Zwolle) exclusief bevoegd.</p>

            <h2>Artikel 15. Contact</h2>
            <p>Vragen over deze algemene voorwaarden? Neem contact op via <Link href="/contact">emmastudio.nl/contact</Link> of mail naar <a href="mailto:info@emmastudio.nl">info@emmastudio.nl</a>.</p>
            <p>
              <b>{BEDRIJF.naam}</b> ({BEDRIJF.rechtsvorm}), handelend onder de naam EmmaStudio, {BEDRIJF.plaats}<br />
              KvK: {BEDRIJF.kvk}<br />
              Btw-identificatienummer: {BEDRIJF.btw}<br />
              E-mail: <a href={`mailto:${BEDRIJF.email}`}>{BEDRIJF.email}</a>
            </p>

            <h2>Versiegeschiedenis</h2>
            <ul>
              <li><b>Versie 1.1</b>, 9 augustus 2026.</li>
              <li><b>Versie 1.2</b>, 27 september 2026: het accepteren van deze voorwaarden en de verwerkersovereenkomst bij het aanmaken van het account staat nu in artikel 3.5 en 10.3, en de gedachtestreepjes zijn eruit.</li>
              <li><b>Versie 1.3</b>, 28 september 2026: artikel 5 is aangepast omdat bij het starten van de proefperiode wel een betaalmiddel wordt gevraagd en de proefperiode automatisch overgaat in een betaald abonnement.</li>
              <li><b>Versie 1.4</b>, 10 december 2026: in artikel 1 en 15 staat de vestigingsplaats in plaats van het volledige adres, en de zin over handelsnamen in artikel 1 is eruit. Inhoudelijk is er niets gewijzigd: je contractpartij blijft Toms Ambitie, KvK {BEDRIJF.kvk}. Het volledige adres staat op <Link href="/contact">/contact</Link>.</li>
              <li><b>Versie 1.5</b>, 12 december 2026: betalen gaat per maand. Jaarlijkse betaling en de korting daarbij zijn vervallen (artikel 4.2, 4.3 en 6.1), en artikel 4.1 noemt ook emmastudio.nl/pakketten.</li>
              <li><b>Versie 1.6</b>, 16 december 2026: je kunt loonstroken en jaaropgaven van je boekhouder in Emma bewaren en met je medewerker delen (artikel 1, 7.5 en 7.6). In artikel 6.4 en 6.5 staat wanneer wij die verwijderen.</li>
              {nieuw && (
                <>
                  <li><b>Versie 1.7</b>, {INGANGSDATUM_TEKST}: wij bewaren van loonstroken een kopie van de bedragen, zonder naam en BSN, om de loonberekening in Emma te bouwen (artikel 8.3, 10.1 en 10.5). Je kunt dat uitzetten.</li>
                </>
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
