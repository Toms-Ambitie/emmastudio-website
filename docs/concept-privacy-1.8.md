# Concept privacyverklaring 1.8: twee aanvullingen

Status: **concept, niet live.** Opgesteld 11 december 2026 voor Tom. Pas na zijn
akkoord, en nadat de [ONBEKEND]-plekken zijn ingevuld of geschrapt, komt dit in
`src/app/privacy/page.tsx` onder "5. Ontvangers en doorgifte aan derden".

Opbouw per regel, zoals de bestaande regels: bedrijfsnaam (vet), waarvoor, wanneer
het laadt, welke gegevens, vestiging en doorgiftegrondslag. Onder elke regel staan
de bronnen met de letterlijke zinnen waar de feiten vandaan komen.

---

## a. Microsoft Advertising (vervangt de huidige regel over de UET-tag)

> **Microsoft Ireland Operations Limited**, voor Microsoft Advertising (de UET-tag en
> het melden van conversies). Daarmee meten wij welke advertenties in Bing en het
> Microsoft-netwerk tot een bezoek, een klik naar de app, een aanmelding of een
> betaling leiden. De tag laadt alleen ná jouw toestemming voor advertenties. Bij een
> aanmelding of betaling krijgt Microsoft van onze meetserver het klik-ID van de
> advertentie en een versleutelde vorm (een hash) van je e-mailadres, nooit je naam of je
> e-mailadres zelf [ONBEKEND: of ook je browsergegevens (user agent)]. Microsoft Ireland Operations Limited is gevestigd in Dublin (One
> Microsoft Place, South County Business Park, Leopardstown, Dublin 18, Ierland).
> Microsoft kan gegevens doorgeven aan de Verenigde Staten; die doorgifte vindt plaats
> op basis van het EU-VS Data Privacy Framework en Standard Contractual Clauses.

**Wat vaststaat, met bron**

| Feit | Bron | Letterlijk |
|---|---|---|
| Bedrijfsnaam en vestiging | https://www.microsoft.com/nl-nl/privacy/privacystatement (sectie Contact opnemen) | "voor personen in de Europese Economische Ruimte, het Verenigd Koninkrijk en Zwitserland, Microsoft Ireland Operations Limited, als verwerkingsverantwoordelijken voor persoonsgegevens die we verzamelen via de producten waarop deze verklaring van toepassing is." en "Microsoft Ireland Operations Limited, Attentie: Data Protection Officer, One Microsoft Place, South County Business Park, Leopardstown, Dublin 18, Ireland." |
| Doorgifte: Data Privacy Framework | zelfde pagina | "Microsoft Corporation voldoet aan het Data Privacy Framework (EU-U.S. DPF) van de EU en de VS, de UK-extensie voor de DPF tussen de EU en de VS en Zwitserland en de VS." |
| Doorgifte: standaardcontractbepalingen | zelfde pagina | "In dergelijke gevallen implementeren we wettelijke waarborgen, zoals standaardcontractbepalingen die zijn goedgekeurd door de Europese Commissie, om uw rechten te beschermen" |
| Doel van de UET-tag | https://learn.microsoft.com/en-us/advertising/guides/universal-event-tracking | "This tag records what customers do on your website then Microsoft Advertising starts collecting that data allowing you to track conversions" |
| Velden die Microsoft bij een conversie kan ontvangen | https://learn.microsoft.com/en-us/advertising/campaign-management-service/offlineconversion | "MicrosoftClickId: The MSCLKID for the offline conversion." en "HashedEmailAddress: The hashed email address using the SHA-256 algorithm for use with enhanced conversions." (ook HashedPhoneNumber, ConversionName, ConversionTime, ConversionValue, ConversionCurrencyCode) |
| De website geeft het klik-ID door aan de app | eigen code, `src/components/AppLinkAttributie.tsx:113` | `velden: ['gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'li_fat_id', 'msclkid']` |
| De app stuurt klik-ID en Microsoft-hash naar de meetserver, alleen met toestemming voor advertenties | app-repo, `supabase/functions/ga4-conversies/bericht.ts` (main `477a286`, regels 37, 97 en 344) | "email_microsoft  SHA-256-hex na de normalisatie van Microsoft (emailHashMicrosoft, sinds 11-12-2026)" en `if (advertenties && hashMs && HASH_VORM.test(hashMs)) params.email_microsoft = hashMs;` |
| Geen leesbaar adres of naam | zelfde bestand, kop | "WAT ER NOG STEEDS NIET IN ZIT: een leesbaar e-mailadres, naam, bedrijfsnaam, KvK, adres, IP" |

**[ONBEKEND], na te gaan door Tom**

- Of de Microsoft-tag in de servercontainer (TAGGRS) het klik-ID en `email_microsoft`
  echt doorgeeft aan Microsoft. De app levert ze aan, maar wat de container doorstuurt
  staat in de tag-configuratie, niet in code die ik kan lezen.
- Of `email_microsoft` al op prod draait. Het staat sinds vandaag op main; het
  logboek meldt "ga4-conversies naar dev". De laatste prod-regel (versie 15, commit
  `fe1d520`) is van vóór deze wijziging. Zet de zin pas live als het op prod staat.
- Of de browsergegevens (user agent) naar Microsoft gaan. De app levert de user agent
  aan de meetserver (voor Meta en TikTok); Microsoft noemt dat veld niet bij offline
  conversies.
- Of Microsoft voor de conversiemeting optreedt als verwerkingsverantwoordelijke of als
  verwerker. Microsofts privacyverklaring zegt alleen "Tenzij anders vermeld";
  de adverteerdersovereenkomst van Microsoft Advertising heb ik niet kunnen openen.
- Ook de regel over Google Analytics 4 moet mee: daar staat nu dat de meetserver
  doorstuurt naar "Google Ads, Meta, LinkedIn en TikTok". Microsoft komt daar dan bij.

---

## b. TAGGRS (nieuwe, eigen regel)

> **TAGGRS B.V.**, voor onze eigen meetserver op toekomst.emmastudio.nl. Via die server
> lopen de meetgegevens van de website en de meldingen van het Emma-platform, voordat ze
> naar Google Analytics en, met jouw toestemming voor advertenties, naar de
> advertentiediensten in deze lijst gaan. Op die server bepalen wij welke gegevens elke
> dienst krijgt. TAGGRS gebruikt de gegevens alleen om die dienst te leveren en bewaart
> alleen verzoek- en serverlogs, ten hoogste 30 dagen. TAGGRS B.V. is gevestigd in
> Heerenveen [ONBEKEND: straat, postcode en KvK-nummer]. De gegevens worden verwerkt en
> opgeslagen binnen de Europese Economische Ruimte, bij Europese hostingpartijen
> [ONBEKEND: de serverlocatie van onze container]. Er is daarom geen doorgifte buiten de
> Europese Unie nodig. [ONBEKEND: of TAGGRS optreedt als verwerker onder een
> verwerkersovereenkomst, en welke sub-verwerkers daarin staan.]

**Wat vaststaat, met bron**

| Feit | Bron | Letterlijk |
|---|---|---|
| Bedrijfsnaam en vestigingsplaats | https://taggrs.io/infrastructure/ | "TAGGRS B.V. is headquartered in Heerenveen and owned solely by Dutch shareholders." |
| Verwerking binnen de EER | https://taggrs.io/security/ | "Server-side Tracking data is processed and stored in Europe by European hosting providers." en "Choose a European one, and we host, process and store your tracking data only inside the EEA." |
| Europese hostingpartijen | https://taggrs.io/infrastructure/ | "on infrastructure from European providers such as UpCloud (Finland)" |
| Alleen voor de dienst | https://taggrs.io/security/ | "Your data is only used to deliver your service." |
| Bewaartermijn logs | https://taggrs.io/security/ | "We only keep request and server logs, for up to 30 days." |
| Sub-verwerkers | https://taggrs.io/security/ | sub-processors are "listed in the processing agreement for each product"; nieuwe sub-verwerkers met 30 dagen vooraankondiging |
| Wij bepalen welke velden elke dienst krijgt | https://taggrs.io/use-cases/dpo-and-privacy-officer/ | "Set allowed fields once in the server container – remove URL paths, drop IP addresses, hash identifiers – and every tool follows those rules." |
| Meetserver op toekomst.emmastudio.nl | huidige privacyverklaring 1.7, regel Google Analytics 4 | "naar onze eigen meetserver op toekomst.emmastudio.nl (Taggrs)" |

**[ONBEKEND], na te gaan door Tom**

- Straat, postcode en KvK-nummer van TAGGRS B.V. Die staan vermoedelijk in de
  verwerkersovereenkomst of de privacyverklaring op dashboard.taggrs.io/legal en
  dashboard.taggrs.io/legal/privacy. Die pagina's waren voor mij niet te openen: ze
  geven "Vercel Security Checkpoint, Failed to verify your browser", ook in een echte
  browser. Ingelogd in het TAGGRS-dashboard kun jij ze wel lezen.
- De verwerkersrol en de lijst met sub-verwerkers. Volgens TAGGRS staan die in "the
  processing agreement for each product", dus in dezelfde verwerkersovereenkomst.
- Welke serverlocatie onze container heeft. TAGGRS laat je kiezen uit onder meer
  Nederland, Duitsland, België, Frankrijk, Zweden of Noorwegen
  (https://taggrs.io/infrastructure/). De zin "geen doorgifte buiten de Europese Unie"
  klopt alleen als daar een Europese locatie staat. Noorwegen is EER maar geen EU: kies
  dan "buiten de Europese Economische Ruimte".
- Of wij de Meta CAPI Gateway van TAGGRS gebruiken. Die "runs on Google Cloud in a
  location you choose" (https://taggrs.io/security/), dus dan geldt de zin over de EER
  alleen als daar ook een Europese locatie gekozen is.

---

## Wat er verder bij versie 1.8 hoort

- Versienummer en datum bovenaan de privacypagina ophogen naar 1.8.
- Na te gaan: of het cookiebeleid TAGGRS ook bij naam moet noemen. Dat heb ik in deze
  ronde niet bekeken.
