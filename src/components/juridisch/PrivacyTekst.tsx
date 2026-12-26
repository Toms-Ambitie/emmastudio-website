import Link from 'next/link';
import { BEDRIJF, NUMMERS_KORT } from '@/data/bedrijf';
import { ingangsdatumTekst } from '@/data/juridischeVersies';

const INGANGSDATUM_TEKST = ingangsdatumTekst('privacyverklaring');
import VersieRegel from './VersieRegel';

/* Versie 1.13 staat er naast 1.12 (geldt sinds 26 december 2026); alleen de stukken achter `nieuw` verschillen. De woorden komen uit
   docs/juridisch van de app-repo en zijn daar op de byte mee te vergelijken (tools/juridisch-website.mjs). */
export default function PrivacyTekst({ nieuw = false }: { nieuw?: boolean }) {
  return (
    <main id="main-content" className="lightpage" data-page="legal">
      <div className="wrap">
        <div className="legal">
          <div className="legal__content">

            <div className="legal__kicker">
              <Link href="/" className="legal__back">← Terug naar emmastudio.nl</Link>
              <VersieRegel soort="privacyverklaring" nieuw={nieuw} />
            </div>

            <h1>Privacyverklaring</h1>
            {nieuw ? (
              <p className="legal__meta">Toms Ambitie · Versie 1.13 · Ingangsdatum: {INGANGSDATUM_TEKST}</p>
            ) : (
              <p className="legal__meta">Toms Ambitie · Versie 1.12 · Ingangsdatum: 26 december 2026</p>
            )}

            <h2>1. Wie zijn wij?</h2>
            <p>
              Toms Ambitie biedt EmmaStudio aan en is de verwerkingsverantwoordelijke voor de persoonsgegevens die worden verwerkt via emmastudio.nl en het Emma-platform.
            </p>
            <p>
              <b>{BEDRIJF.naam}</b> ({BEDRIJF.rechtsvorm}), {BEDRIJF.plaats}<br />
              KvK: {BEDRIJF.kvk}<br />
              Btw-identificatienummer: {BEDRIJF.btw}<br />
              Website: <Link href="/">{BEDRIJF.website}</Link><br />
              E-mail: <a href={`mailto:${BEDRIJF.email}`}>{BEDRIJF.email}</a>
            </p>

            <h2>2. Welke persoonsgegevens verwerken wij?</h2>
            <p>Wij verwerken de volgende categorieën persoonsgegevens:</p>
            <ul>
              <li><b>Contactgegevens:</b> naam en e-mailadres bij aanmelding voor de wachtlijst of via het contactformulier.</li>
              <li><b>Accountgegevens:</b> e-mailadres, bedrijfsnaam en inloggegevens bij registratie voor Emma.</li>
              <li><b>Gebruiksgegevens:</b> welke modules worden gebruikt, tijdstippen van gebruik en technische loggegevens.</li>
              <li><b>Betalingsgegevens:</b> betalingen worden verwerkt via Stripe. Toms Ambitie slaat zelf geen betaalkaartgegevens op.</li>
              {nieuw ? (
                <li><b>Bedrijfsgegevens:</b> gegevens die de Klant invoert in Emma, zoals factuurinformatie, loongegevens, personeelsdossiers, en loonstroken en jaaropgaven van een boekhouder of salarisverwerker. Koppel je Emma aan je boekhoudpakket, dan haalt Emma daar op jouw verzoek gegevens uit, zoals je relaties (naam, adres en contactgegevens), facturen, openstaande posten, grootboekrekeningen en je omzet en kosten. Je geeft daarvoor toestemming in Emma of in het boekhoudpakket zelf, en je kunt de koppeling altijd verbreken. Toms Ambitie verwerkt deze gegevens als verwerker (zie artikel 7).</li>
              ) : (
                <li><b>Bedrijfsgegevens:</b> gegevens die de Klant invoert in Emma, zoals factuurinformatie, loongegevens, personeelsdossiers, en loonstroken en jaaropgaven van een boekhouder of salarisverwerker. Toms Ambitie verwerkt deze gegevens als verwerker (zie artikel 7).</li>
              )}
              <li><b>Kopie van looncomponenten:</b> van loonstroken die een werkgever in Emma zet, bewaren wij een kopie van de bedragen, de cao, de schaal, de trede en de uren. Voor deze kopie zijn wij zelf verwerkingsverantwoordelijke (zie artikel 7).</li>
              <li><b>Chatberichten:</b> wat je typt in de chat-assistent op deze website, plus je e-mailadres als je je vraag laat doorzetten. De chat-assistent heeft geen toegang tot accounts of klantgegevens en kan er dus niets over vertellen; zet er geen bijzondere of gevoelige gegevens in.</li>
              {nieuw ? (
                <li><b>Calculator op de website:</b> wat je invult in de calculator op emmastudio.nl (bruto salaris, cao, functie of schaal en trede, uren, leeftijd, of je de loonheffingskorting laat toepassen, vakantiegeld, eindejaarsuitkering, pensioen, toeslaguren, reiskosten, soort contract, sector en het aantal medewerkers) gebruiken wij alleen om de berekening te maken. Dat bewaren wij niet. Tegen misbruik tellen wij hoe vaak er vanaf een internetadres wordt gerekend. Daarvoor bewaren wij een versleutelde vorm (een hash) van je IP-adres; is die ouder dan een dag, dan verwijderen wij hem bij de eerstvolgende berekening op de website. Gaf je toestemming voor analytische cookies, dan meten wij of je als werknemer of als werkgever rekent, welke cao, welk aantal medewerkers en welk soort contract is gekozen, of de uitkomst voorlopig is, welke pdf je downloadt, en of je de berekening laat mailen en daarbij af en toe een mail van ons wilt, zonder je naam, je e-mailadres of een bedrag. Vul je je e-mailadres in, dan bewaren wij dat adres om je de berekening te sturen en verwijderen wij het binnen 30 dagen. Kies je als werkgever voor af en toe een mail van ons, dan bewaren wij het met die keuze, zoals hieronder staat bij de bewaartermijnen.</li>
              ) : (
                <li><b>Calculator op de website:</b> wat je invult in de calculator op emmastudio.nl (bruto salaris, cao, functie of schaal en trede, uren, leeftijd, of je de loonheffingskorting laat toepassen, vakantiegeld, eindejaarsuitkering, pensioen, toeslaguren, reiskosten, soort contract, sector en het aantal medewerkers) gebruiken wij alleen om de berekening te maken. Dat bewaren wij niet. Gaf je toestemming voor analytische cookies, dan meten wij of je als werknemer of als werkgever rekent, welke cao, welk aantal medewerkers en welk soort contract is gekozen, of de uitkomst voorlopig is, welke pdf je downloadt, en of je de berekening laat mailen en daarbij af en toe een mail van ons wilt, zonder je naam, je e-mailadres of een bedrag. Vul je je e-mailadres in, dan bewaren wij dat adres om je de berekening te sturen en verwijderen wij het binnen 30 dagen. Kies je als werkgever voor af en toe een mail van ons, dan bewaren wij het met die keuze, zoals hieronder staat bij de bewaartermijnen.</li>
              )}
            </ul>

            <h2>3. Doeleinden en grondslagen</h2>
            <p>Wij verwerken persoonsgegevens voor de volgende doeleinden:</p>
            <table>
              <thead>
                <tr><th>Doel</th><th>Grondslag</th></tr>
              </thead>
              <tbody>
                <tr><td>Uitvoeren van de abonnementsovereenkomst</td><td>Uitvoering overeenkomst</td></tr>
                <tr><td>Facturering en betalingsverwerking</td><td>Uitvoering overeenkomst</td></tr>
                <tr><td>Klantenservice en communicatie</td><td>Gerechtvaardigd belang</td></tr>
                <tr><td>Verbetering en doorontwikkeling van Emma</td><td>Gerechtvaardigd belang</td></tr>
                <tr><td>Bouwen en controleren van de loonberekening in Emma, met een kopie van looncomponenten uit loonstroken</td><td>Gerechtvaardigd belang: een loonberekening maken die per cao klopt</td></tr>
                <tr><td>Verzending van de wachtlijst-nieuwsbrief</td><td>Toestemming</td></tr>
                <tr><td>Je de berekening uit de calculator mailen, als je daarom vraagt</td><td>Uitvoering overeenkomst: jouw verzoek</td></tr>
                <tr><td>Af en toe een mail over inzicht in omzet, kosten en personeel, als je daarvoor in de calculator het vinkje aanzette</td><td>Toestemming</td></tr>
                <tr><td>Uitlegmails tijdens je proefperiode van 14 dagen</td><td>Uitvoering overeenkomst</td></tr>
                <tr><td>Formulieren beschermen tegen misbruik door robots, bij het inloggen in Emma en bij de calculator</td><td>Gerechtvaardigd belang: misbruik voorkomen</td></tr>
                <tr><td>Voldoen aan wettelijke verplichtingen (o.a. fiscale bewaarplicht)</td><td>Wettelijke verplichting</td></tr>
              </tbody>
            </table>

            <h2>4. Bewaartermijnen</h2>
            <p>Wij bewaren persoonsgegevens niet langer dan noodzakelijk voor het doel waarvoor ze zijn verzameld:</p>
            <ul>
              <li><b>Accountgegevens:</b> je naam, je e-mailadres en je inloggegevens bewaren wij zolang je een login bij Emma hebt. Worden de bedrijfsgegevens opgeruimd (zie hieronder), dan is je login niet meer aan dat bedrijf gekoppeld, maar de login zelf verwijderen wij niet vanzelf. Wil je dat wij die daarna ook verwijderen, dan kun je dat vragen via info@emmastudio.nl (zie artikel 8).</li>
              <li><b>Factuurgegevens en je abonnement:</b> de facturen die wij jou sturen, de betalingen daarop, en wanneer en door wie je abonnement is opgezegd, gesloten of heropend. Dat is onze eigen administratie. Wij bewaren die ten minste 7 jaar, op grond van onze eigen fiscale bewaarplicht, en ruimen die niet op met je bedrijfsgegevens.</li>
              {nieuw ? (
                <li><b>Bedrijfsgegevens:</b> de gegevens die je als Klant zelf in Emma invoert, zoals factuurinformatie, loongegevens en personeelsdossiers, de gegevens die Emma uit je boekhoudpakket haalt, en de bestanden die je uploadt of die Emma voor je maakt, zoals contracten, bonnen en facturen. Ook de loonstroken en jaaropgaven die je van je boekhouder of salarisverwerker kreeg en in Emma zet, horen hierbij. Je zegt je account op in Emma, bij Abonnement. Je abonnement loopt dan door tot het einde van de lopende betaalperiode, en aan het einde van die periode archiveren wij je account. Vanaf de dag van archiveren bewaren wij je bedrijfsgegevens nog 24 maanden. Daarna verwijderen wij ze, met de uitzondering hieronder.</li>
              ) : (
                <li><b>Bedrijfsgegevens:</b> de gegevens die je als Klant zelf in Emma invoert, zoals factuurinformatie, loongegevens en personeelsdossiers, en de bestanden die je uploadt of die Emma voor je maakt, zoals contracten, bonnen en facturen. Ook de loonstroken en jaaropgaven die je van je boekhouder of salarisverwerker kreeg en in Emma zet, horen hierbij. Je zegt je account op in Emma, bij Abonnement. Je abonnement loopt dan door tot het einde van de lopende betaalperiode, en aan het einde van die periode archiveren wij je account. Vanaf de dag van archiveren bewaren wij je bedrijfsgegevens nog 24 maanden. Daarna verwijderen wij ze, met de uitzondering hieronder.</li>
              )}
              <li><b>Na het archiveren:</b> je account is dan gesloten. Je kunt er niets meer in toevoegen, wijzigen of verwijderen, maar je kunt alles nog lezen, en als eigenaar van het account kun je een volledige export maken van alles wat je in Emma hebt vastgelegd. Dat kan tot wij je bedrijfsgegevens na die 24 maanden verwijderen.</li>
              <li><b>Heropenen:</b> binnen zes maanden na het archiveren heropen je je account zelf, met een klik in je account. Je sluit dan een nieuw abonnement af en alles staat er weer zoals je het achterliet. Na die zes maanden kan heropenen nog steeds tot de 24 maanden voorbij zijn, maar niet meer met een klik: mail dan naar info@emmastudio.nl. Heropen je je account, dan stopt de termijn van 24 maanden. Wordt je account later opnieuw gearchiveerd, dan begint die termijn opnieuw.</li>
              <li><b>Langere wettelijke termijn:</b> voor een deel van je bedrijfsgegevens geldt voor jou als ondernemer een langere wettelijke bewaartermijn: voor je administratie, ook je loonadministratie, 7 jaar (de fiscale bewaarplicht), en voor de gegevens voor de loonheffingen van een medewerker ten minste 5 kalenderjaren na het kalenderjaar waarin het dienstverband eindigt. Dat deel verwijderen wij later dan de rest: wij laten het staan tot het einde van het zevende kalenderjaar na de dag van archiveren, of na de laatste einddatum van een dienstverband als die later ligt. Staat bij een medewerker geen einddatum van het dienstverband, dan is die termijn niet te berekenen en laten wij dat deel staan. De bestanden die bij dat deel horen, zoals contracten, bonnen en facturen, volgen dezelfde termijn. Voor de loonstroken en jaaropgaven die je zelf in Emma zet, en voor ziekmeldingen, gelden de twee punten hieronder.</li>
              <li><b>Loonstroken en jaaropgaven die je zelf in Emma zet:</b> zolang je klant bent, bewaren wij ze 7 jaar, gerekend vanaf het einde van het jaar waarover het document gaat. Daarna vragen wij de eigenaar of ze weg mogen. Er volgen twee herinneringen, steeds na 30 dagen. Krijgen wij 30 dagen na de tweede herinnering geen antwoord, dan verwijderen wij ze. De eigenaar kan ze langer bewaren met een reden en een einddatum. Na het einde van je abonnement verwijderen wij ze binnen 30 dagen, met wat wij eruit overnamen en met de lijst van wie ze opende. Wij mailen je vooraf op welke dag. Haal ze voor die dag op met een export. Vraag je ons voor die dag schriftelijk om ze langer te bewaren, dan doen wij dat tot de datum die we afspreken.</li>
              <li><b>Ziekmeldingen van ex-medewerkers:</b> twee jaar na uitdiensttreding vragen wij de eigenaar of de ziekmeldingen weg mogen, op dezelfde manier: een vraag, twee herinneringen en daarna verwijderen. De eigenaar kan ze langer bewaren als het bedrijf eigenrisicodrager is voor de Ziektewet (tot 5 jaar na uitdiensttreding) of voor de WGA (zolang het traject duurt), of als er een geschil loopt. Is je account gearchiveerd, dan verwijderen wij ziekmeldingen uiterlijk 2 jaar na het einde van het dienstverband. Staat er geen einddatum, dan 2 jaar na de dag van archiveren. Legde je vast dat je bedrijf eigenrisicodrager is voor de Ziektewet, dan is dat 5 jaar. Emma legt nooit vast waaraan iemand ziek is.</li>
              <li><b>Kopie van looncomponenten:</b> ten hoogste 24 maanden. Maak je bezwaar, zet je werkgever de kopie uit of eindigt zijn abonnement, dan verwijderen wij de kopie eerder.</li>
              <li><b>Jouw bewaarplicht:</b> de wettelijke bewaarplicht voor je administratie en je loonadministratie ligt bij jou als ondernemer, ook na je opzegging. Je kunt je loonstroken en jaaropgaven in Emma bewaren, maar wij nemen die plicht op geen enkel moment van je over, ook niet doordat wij een deel van je gegevens langer laten staan. Je boekhouder of salarisverwerker bewaart de loonadministratie zelf. Loonstroken en jaaropgaven verwijderen wij binnen 30 dagen na het einde van je abonnement. De rest kun je na de 24 maanden niet meer inzien, en wij staan er niet voor in dat je het dan nog bij ons kunt opvragen. Zeg je op, maak dan eerst een volledige export en bewaar die zelf zolang de wet dat van je vraagt.</li>
              <li><b>Ex-medewerkers:</b> ben je medewerker van een bedrijf dat met Emma werkt en ga je uit dienst, dan kun je je loonstroken, jaaropgaven en je contract nog lezen tot en met 31 december van het jaar daarna. Download ze voor die tijd. Daarna vraag je ze aan je oude werkgever.</li>
              <li><b>Bewijs van akkoord en van opruimen:</b> het akkoord dat je bij het aanmelden gaf op de algemene voorwaarden en de verwerkersovereenkomst, met je e-mailadres en het moment, en het verslag dat wij je bedrijfsgegevens hebben opgeruimd, met de naam en het KvK-nummer van je bedrijf, bewaren wij ook na het opruimen, als bewijs.</li>
              <li><b>Wachtlijst-e-mailadressen:</b> totdat je je uitschrijft via de afmeldlink in de e-mail.</li>
              <li><b>E-mailadressen uit de calculator:</b> vroeg je alleen om de berekening, dan verwijderen wij je adres binnen 30 dagen nadat wij de berekening stuurden. Zette je ook het vinkje aan voor af en toe een mail, dan bewaren wij je adres tot je je afmeldt, en uiterlijk 24 maanden nadat je het vinkje aanzette. Na het afmelden bewaren wij alleen een versleutelde vorm (een hash) van je adres, zodat wij je niet opnieuw mailen.</li>
              <li><b>Uitlegmails tijdens je proef:</b> die sturen wij alleen tijdens je proefperiode, en niet meer zodra je betaalt of opzegt. Afmelden kan in elke mail.</li>
              {nieuw && (
                <li><b>Back-ups:</b> wat wij verwijderen, kan nog een tijd in een back-up staan. De dagelijkse back-ups van de database bewaren wij 7 dagen, de wekelijkse versleutelde back-up ten hoogste 90 dagen. Daarna is het ook daar weg. Wij gebruiken een back-up alleen om gegevens te herstellen na een storing of verlies.</li>
              )}
              <li><b>Contactformulierberichten:</b> maximaal 1 jaar.</li>
              <li><b>Chatgesprekken:</b> het gesprek zelf staat alleen in je eigen browser en verdwijnt zodra je de pagina sluit. Van elke vraag komt de tekst wel kort in onze serverlogboeken terecht, zonder je IP-adres en zonder het antwoord, zodat wij zien welke onderwerpen langskomen en de assistent kunnen verbeteren. Die logboeken worden automatisch opgeruimd door onze hostingpartij. Stuur je je vraag met de knop door naar ons, dan wordt dat deel van het gesprek als e-mail bewaard, maximaal 1 jaar, net als een contactformulierbericht.</li>
            </ul>

            <h2>5. Ontvangers en doorgifte aan derden</h2>
            <p>Wij delen persoonsgegevens met de volgende categorieën verwerkers of ontvangers:</p>
            <ul>
              <li><b>Stripe:</b> voor betalingsverwerking. Stripe is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
              <li><b>Resend:</b> voor het verzenden van e-mail (wachtlijst-bevestigingen, berichten via het contactformulier, de berekening uit de calculator, met de pdf als bijlage, af en toe een mail over inzicht als je daarvoor koos, de uitlegmails tijdens je proefperiode en berichten uit het platform, zoals het bericht dat er een loonstrook klaarstaat; in dat bericht staat geen bedrag en zit geen bijlage). Resend is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
              <li><b>Cloudflare, Inc.:</b> voor Cloudflare Turnstile, de controle tegen robots bij het inloggen in Emma en bij de calculator op de website. Turnstile kijkt naar technische gegevens van je browser en verbinding, zoals je IP-adres en je browsergegevens (user agent), om te zien of er een mens achter zit. Voor die controle werkt Cloudflare in onze opdracht. Cloudflare gebruikt dezelfde gegevens ook zelf om haar robotdetectie te verbeteren; daarvoor is Cloudflare zelf verantwoordelijk. Cloudflare is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              {nieuw ? (
                <li><b>Vercel:</b> voor de hosting van de website en van de schermen van het Emma-platform. Vercel is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
              ) : (
                <li><b>Vercel:</b> voor de hosting van de website. Vercel is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
              )}
              <li><b>Supabase:</b> voor de database en opslag van het Emma-platform. De gegevens staan op servers binnen de Europese Unie (Frankfurt).</li>
              {nieuw && (
                <li><b>GitHub, Inc.:</b> voor een extra back-up van de database en de bestanden van het Emma-platform, een keer per week. Een tijdelijke server van GitHub maakt de back-up, versleutelt hem daar met een sleutel die alleen wij hebben, en verwijdert daarna de onversleutelde versie. GitHub bewaart alleen de versleutelde back-up, ten hoogste 90 dagen. GitHub is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              )}
              {nieuw && (
                <li><b>Je boekhoudpakket:</b> koppel je Emma aan een boekhoudpakket, dan wisselen wij gegevens uit met de aanbieder daarvan, alleen in jouw opdracht. Emma boekt daar alleen wat jij bevestigt. Je hebt met die aanbieder een eigen overeenkomst; voor wat die met je gegevens doet, geldt zijn privacyverklaring.</li>
              )}
              <li><b>Anthropic:</b> voor de chat-assistent op deze website. Wat je in de chat typt, gaat naar Anthropic om het antwoord te laten opstellen. Onder de zakelijke voorwaarden die wij hebben afgenomen, gebruikt Anthropic die berichten niet om modellen mee te trainen. Anthropic is gevestigd in de Verenigde Staten; de doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
              <li><b>CookieYes:</b> voor de cookiebanner waarmee je je toestemming beheert. CookieYes verwerkt je toestemmingskeuze en het bijbehorende IP-adres als bewijs van die keuze. CookieYes Limited is gevestigd in het Verenigd Koninkrijk (3 Warren Yard, Warren Park, Wolverton Mill, Milton Keynes MK12 5NW); de doorgifte vindt plaats op basis van het adequaatheidsbesluit van de Europese Commissie voor het Verenigd Koninkrijk, hernieuwd in december 2025. Voor sub-verwerkers hanteert CookieYes een verwerkersovereenkomst met EU-standaardcontractbepalingen.</li>
              <li><b>Google Ireland Limited:</b> voor Google Tag Manager, waarmee wij meetinstrumenten op de website plaatsen. Google Tag Manager laadt alleen ná jouw toestemming via de cookiebanner. Welke meetinstrumenten daarmee worden geplaatst, staat in het <Link href="/cookiebeleid">Cookiebeleid</Link>. Google kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              <li><b>Google Ireland Limited:</b> voor Google Analytics 4, waarmee wij meten hoe bezoekers de website gebruiken. Daarnaast meldt het Emma-platform aan Google Analytics drie momenten: het aanmaken van een account (het begin van de proefperiode), het eerste gebruik van een module, en de eerste betaling met het pakket en het bedrag. Die melding gaat van onze server naar onze eigen meetserver op toekomst.emmastudio.nl (Taggrs) en van daar naar Google Analytics, en als je toestemming gaf voor advertenties ook naar Google Ads, Meta, Microsoft Advertising, LinkedIn en TikTok. De melding draagt geen naam en geen adres. Wel draagt hij het willekeurige nummer uit de meetcookie van de website, zodat hij bij jouw bezoek hoort, en de bron van je bezoek (zoals een campagnelink). Alleen als je toestemming gaf voor advertenties, gaat er ook een versleutelde vorm (een hash) van je e-mailadres mee. Dit alles gebeurt alleen als je op de website toestemming gaf voor analytische cookies; zonder die toestemming meldt het platform niets. Google kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              <li><b>Microsoft</b>, voor Microsoft Clarity. Daarmee zien wij hoe bezoekers de website gebruiken: waar je klikt en hoe ver je scrolt, als heatmap en als opname van een bezoek. Zo zien we waar de website onduidelijk is. Clarity laadt alleen ná jouw toestemming via de cookiebanner en plaatst dan cookies; welke, staat in ons <Link href="/cookiebeleid">Cookiebeleid</Link>. Op het Emma-platform zelf draait Clarity niet. Microsoft kan gegevens buiten de Europese Unie verwerken. Hoe Microsoft met die gegevens omgaat, staat in de privacyverklaring van Microsoft.</li>
              <li><b>Metricool Software S.L. (Spanje)</b>, voor de bezoekstatistiek in Metricool, waarmee wij onze website naast onze sociale kanalen volgen. Na jouw toestemming voor statistiek via de cookiebanner stuurt de website per bezochte pagina het adres van die pagina, de pagina waar je vandaan kwam en de afmeting van je scherm naar Metricool. Metricool plaatst daarvoor geen cookies. Metricool ontvangt daarbij ook je IP-adres, omdat dat bij elk verzoek via internet hoort. De gegevens blijven binnen de Europese Unie.</li>
              <li><b>Meta Platforms Ireland Limited</b>, voor de Meta-pixel en de Conversions API. Daarmee meten wij welke advertenties op Facebook en Instagram tot een bezoek, een klik naar de app, een aanmelding, het eerste gebruik van een module of een betaling leiden. Ook het gebruik van de calculator op de website meten wij zo: dat je een berekening start, dat je een uitkomst krijgt, en of je je e-mailadres achterlaat. Dat gaat alleen met jouw toestemming voor advertenties, en zonder je naam of e-mailadres. De pixel laadt alleen ná jouw toestemming voor advertenties. Bij een aanmelding, het eerste gebruik van een module of een betaling krijgt Meta van onze meetserver het klik-ID van de advertentie, je browsergegevens (user agent) en een versleutelde vorm (een hash) van je e-mailadres, nooit je naam of je e-mailadres zelf. Meta kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              <li><b>Microsoft Ireland Operations Limited</b>, voor Microsoft Advertising (de UET-tag). Daarmee meten wij welke advertenties in Bing en het Microsoft-netwerk tot een bezoek, een klik naar de app, een aanmelding, het eerste gebruik van een module of een betaling leiden. De tag laadt alleen ná jouw toestemming voor advertenties. Bij een aanmelding, het eerste gebruik van een module of een betaling geeft onze meetserver, alleen als je toestemming gaf voor advertenties, het klik-ID van de advertentie als dat er is en een versleutelde vorm (een hash) van je e-mailadres door aan Microsoft, nooit je naam of je e-mailadres zelf. Microsoft kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework.</li>
              <li><b>LinkedIn Ireland Unlimited Company</b>, voor de LinkedIn Insight Tag en de Conversions API. Daarmee meten wij welke advertenties op LinkedIn tot een bezoek, een klik naar de app, een aanmelding, het eerste gebruik van een module of een betaling leiden. De tag laadt alleen ná jouw toestemming voor advertenties. Bij een aanmelding, het eerste gebruik van een module of een betaling krijgt LinkedIn van onze meetserver het klik-ID van de advertentie en een versleutelde vorm (een hash) van je e-mailadres. LinkedIn kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.</li>
              <li><b>TikTok Technology Limited (Ierland)</b>, voor de TikTok-pixel en de Events API. Daarmee meten wij welke advertenties op TikTok tot een bezoek, een klik naar de app, een aanmelding, het eerste gebruik van een module of een betaling leiden. De pixel laadt alleen ná jouw toestemming voor advertenties. Bij een aanmelding, het eerste gebruik van een module of een betaling krijgt TikTok van onze meetserver het klik-ID van de advertentie, je browsergegevens (user agent) en een versleutelde vorm (een hash) van je e-mailadres. TikTok kan gegevens buiten de Europese Unie verwerken; die doorgifte vindt plaats op basis van Standard Contractual Clauses.</li>
            </ul>
            <p>Een volledig en actueel overzicht van wat er precies laadt, wanneer en waarom, staat in ons <Link href="/cookiebeleid">Cookiebeleid</Link>.</p>
            {nieuw ? (
              <p>Persoonsgegevens die je invoert <em>in</em> het Emma-platform worden opgeslagen op servers binnen de Europese Unie (Frankfurt). De wekelijkse extra back-up staat versleuteld bij GitHub in de Verenigde Staten. Wij verkopen jouw gegevens nooit aan derden.</p>
            ) : (
              <p>Persoonsgegevens die je invoert <em>in</em> het Emma-platform worden opgeslagen op servers binnen de Europese Unie (Frankfurt). Wij verkopen jouw gegevens nooit aan derden.</p>
            )}

            <h2>6. Beveiliging</h2>
            <p>Toms Ambitie treft passende technische en organisatorische maatregelen om persoonsgegevens te beschermen tegen verlies, ongeautoriseerde toegang of openbaarmaking. Dit omvat onder meer versleutelde verbindingen (TLS/HTTPS), strikte toegangscontrole en regelmatige beveiligingscontroles.</p>

            <h2>7. Emma als verwerker</h2>
            {nieuw ? (
              <p>Wanneer je als Klant bedrijfsgegevens invoert in Emma (zoals facturen, loongegevens of personeelsdossiers) of Emma ze uit je boekhoudpakket laat halen, treedt Toms Ambitie op als verwerker in de zin van de AVG en ben jij de verwerkingsverantwoordelijke. Je bent zelf verantwoordelijk voor de rechtmatigheid van de verwerking van die gegevens.</p>
            ) : (
              <p>Wanneer je als Klant bedrijfsgegevens invoert in Emma (zoals facturen, loongegevens of personeelsdossiers), treedt Toms Ambitie op als verwerker in de zin van de AVG en ben jij de verwerkingsverantwoordelijke. Je bent zelf verantwoordelijk voor de rechtmatigheid van de verwerking van die gegevens.</p>
            )}
            <p>Onze <Link href="/verwerkersovereenkomst">verwerkersovereenkomst</Link> staat gewoon online. Je accepteert die bij het aanmelden voor Emma met een vinkje, samen met de algemene voorwaarden. Je hoeft er dus niet apart om te vragen. Welke partijen wij voor jouw bedrijfsgegevens inschakelen en waar zij die verwerken, staat in artikel 7 van de verwerkersovereenkomst.</p>
            {nieuw ? (
              <p>Een kopie van loonstroken om Emma te verbeteren. Zet je werkgever je loonstrook in Emma, dan bewaren wij een kopie van de bedragen op die strook, zoals bruto loon, inhoudingen, cao, schaal, trede en uren. Bij een cao met jeugdschalen ook je leeftijd. Wij gebruiken die kopie alleen om de loonberekening in Emma te bouwen en te controleren. Wij nemen er geen besluiten over jou mee. Je naam, BSN, rekeningnummer, adres, geboortedatum en de naam van je werkgever staan er niet in. Wij nemen alleen looncomponenten van een vaste lijst over; regels over ziekte, arbeidsongeschiktheid of een vakbond staan niet op die lijst. Wij krijgen de gegevens van je werkgever. Voor deze kopie zijn wij, Toms Ambitie, zelf verwerkingsverantwoordelijke, niet je werkgever. De grondslag is ons gerechtvaardigd belang om een loonberekening te maken die klopt. De kopie staat bij onze hostingpartij Supabase, binnen de Europese Unie (Frankfurt), en gaat mee in onze back-ups, ook in de versleutelde back-up bij GitHub. Verder delen wij haar met niemand. Wij wissen haar na ten hoogste 24 maanden; uit de back-ups verdwijnt zij daarna binnen 90 dagen. Je kunt altijd bezwaar maken, in je portaal of via info@emmastudio.nl. Wij wissen dan je kopieën en maken geen nieuwe. Je werkgever ziet niet dat je bezwaar hebt gemaakt. Je andere rechten staan in artikel 8.</p>
            ) : (
              <p>Een kopie van loonstroken om Emma te verbeteren. Zet je werkgever je loonstrook in Emma, dan bewaren wij een kopie van de bedragen op die strook, zoals bruto loon, inhoudingen, cao, schaal, trede en uren. Bij een cao met jeugdschalen ook je leeftijd. Wij gebruiken die kopie alleen om de loonberekening in Emma te bouwen en te controleren. Wij nemen er geen besluiten over jou mee. Je naam, BSN, rekeningnummer, adres, geboortedatum en de naam van je werkgever staan er niet in. Wij nemen alleen looncomponenten van een vaste lijst over; regels over ziekte, arbeidsongeschiktheid of een vakbond staan niet op die lijst. Wij krijgen de gegevens van je werkgever. Voor deze kopie zijn wij, Toms Ambitie, zelf verwerkingsverantwoordelijke, niet je werkgever. De grondslag is ons gerechtvaardigd belang om een loonberekening te maken die klopt. De kopie staat bij onze hostingpartij Supabase, binnen de Europese Unie (Frankfurt). Verder delen wij haar met niemand. Wij wissen haar na ten hoogste 24 maanden. Je kunt altijd bezwaar maken, in je portaal of via info@emmastudio.nl. Wij wissen dan je kopieën en maken geen nieuwe. Je werkgever ziet niet dat je bezwaar hebt gemaakt. Je andere rechten staan in artikel 8.</p>
            )}

            <h2>8. Jouw rechten</h2>
            <p>Op grond van de AVG heb je de volgende rechten ten aanzien van jouw persoonsgegevens:</p>
            <ul>
              <li><b>Recht op inzage:</b> je kunt opvragen welke persoonsgegevens wij van je verwerken.</li>
              <li><b>Recht op rectificatie:</b> je kunt onjuiste of onvolledige gegevens laten corrigeren.</li>
              <li><b>Recht op verwijdering:</b> je kunt verzoeken jouw gegevens te verwijderen, voor zover wij daar niet wettelijk toe verplicht zijn ze te bewaren.</li>
              <li><b>Recht op beperking van de verwerking:</b> je kunt in bepaalde gevallen verzoeken de verwerking van jouw gegevens te beperken.</li>
              <li><b>Recht van bezwaar:</b> je kunt bezwaar maken tegen verwerking op basis van gerechtvaardigd belang.</li>
              <li><b>Bezwaar tegen mail over ons product:</b> wil je geen mail meer over inzicht in omzet, kosten en personeel, of geen uitlegmails tijdens je proef, klik dan op de afmeldlink onderaan de mail of mail naar <a href="mailto:info@emmastudio.nl">info@emmastudio.nl</a>. Wij stoppen dan direct. Afmelden is even eenvoudig als aanmelden en kost niets.</li>
              <li><b>Recht op dataportabiliteit:</b> je kunt jouw gegevens in een gangbaar, machineleesbaar formaat opvragen.</li>
              <li><b>Recht om toestemming in te trekken:</b> indien de verwerking is gebaseerd op toestemming, kun je die toestemming te allen tijde intrekken.</li>
            </ul>
            <p>Om een verzoek in te dienen, stuur een e-mail naar <a href="mailto:info@emmastudio.nl">info@emmastudio.nl</a>. Wij reageren binnen 30 dagen. Wij kunnen je vragen jouw identiteit te verifiëren alvorens je verzoek te behandelen.</p>
            <p>Je hebt ook het recht een klacht in te dienen bij de toezichthoudende autoriteit: de <a href="https://www.autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.</p>

            <h2>9. Cookies en vergelijkbare technieken</h2>
            <p>Op emmastudio.nl staat een cookiebanner (CookieYes). Die vraagt jouw toestemming vóórdat er meetinstrumenten laden, en bewaart jouw keuze. Zonder toestemming plaatsen wij geen analytische of advertentiecookies.</p>
            <p>De lettertypen van deze website staan op onze eigen server. Er gaat daarvoor dus geen enkel verzoek, en ook geen IP-adres, naar Google.</p>
            <p>De website zelf kent geen inlogfunctie en plaatst daarvoor dus ook geen sessiecookies. Inloggen gebeurt in het Emma-platform op app.emmastudio.nl; daar zijn de sessiecookies strikt noodzakelijk om je ingelogd te houden.</p>
            <p>Welke cookies en scripts er precies laden, met welk doel en hoe lang ze blijven staan, staat in het <Link href="/cookiebeleid">Cookiebeleid</Link>. Je kunt je keuze daar ook op elk moment weer wijzigen.</p>

            <h2>10. Wijzigingen</h2>
            <p>Wij kunnen deze privacyverklaring periodiek aanpassen. De datum bovenaan dit document geeft de meest recente versie aan. Bij ingrijpende wijzigingen informeren wij je per e-mail.</p>

            <h2>11. Contact</h2>
            <p>Heb je vragen over deze privacyverklaring of over de verwerking van jouw persoonsgegevens? Neem dan contact op via <Link href="/contact">emmastudio.nl/contact</Link> of mail naar <a href="mailto:info@emmastudio.nl">info@emmastudio.nl</a>.</p>

            <h2>Versiegeschiedenis</h2>
            <ul>
              {nieuw && (
                <li><b>Versie 1.13</b>, {INGANGSDATUM_TEKST}: nieuw zijn de gegevens die Emma uit je boekhoudpakket haalt als je dat koppelt, onze back-ups en hoe lang wij die bewaren, GitHub als ontvanger van de wekelijkse versleutelde back-up, en de telling tegen misbruik bij de calculator op de website.</li>
              )}
              <li><b>Versie 1.12</b>, 26 december 2026: bij de calculator op de website staat nu volledig wat je invult en wat wij meten, waaronder of je als werknemer of als werkgever rekent en welke pdf je downloadt, en dat wij je e-mailadres binnen 30 dagen verwijderen als je alleen om de berekening vroeg. Bij Resend staat nu dat de berekening uit de calculator met de pdf als bijlage wordt verzonden.</li>
              <li><b>Versie 1.11</b>, 19 december 2026: nieuw zijn de calculator op de website (wat wij wel en niet bewaren, en hoe lang), de uitlegmails tijdens je proefperiode, en Cloudflare Turnstile, de controle tegen robots bij het inloggen en bij de calculator.</li>
              <li><b>Versie 1.10</b>, 17 december 2026: bij Microsoft Advertising staat nu dat onze meetserver bij een aanmelding, het eerste gebruik van een module of een betaling het klik-ID van de advertentie en een versleutelde vorm van je e-mailadres doorgeeft, alleen met jouw toestemming voor advertenties. Bij Meta, LinkedIn en TikTok staat nu ook het eerste gebruik van een module.</li>
            </ul>

            <p style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid var(--line)', fontSize: '13px', color: 'var(--ink-soft)' }}>
              {BEDRIJF.naam} · {NUMMERS_KORT} · <Link href="/algemene-voorwaarden">Algemene Voorwaarden</Link> · <Link href="/cookiebeleid">Cookiebeleid</Link>
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}
