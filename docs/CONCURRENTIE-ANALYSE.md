# Concurrentieanalyse per module

Onderzocht op 10 augustus 2026, voor de ombouw van /vergelijk naar een
vergelijking per module.

## Hoe dit onderzocht is, en wat dat betekent voor de betrouwbaarheid

Alle prijzen komen uit zoekresultaten van augustus 2026, per aanbieder
gecontroleerd bij minstens twee bronnen waar dat kon. De vendorpagina's zelf
waren vanuit deze werkomgeving niet direct bereikbaar (netwerkbeleid), dus
**elke prijs die op de site komt, moet eerst één keer op de prijspagina van de
aanbieder zelf worden nagekeken.** De verificatielijst staat onderaan.

Regel voor publicatie: vergelijkende reclame moet juist en actueel zijn
(art. 6:194a BW). Dus op de pagina komt bij elke concurrentprijs een
peildatum, en de wekelijkse routine is de plek om die jaarlijks te verversen.

---

## EmmaBoekt (€9 p/mnd) — boekhouden en factureren

### Het kader (aangescherpt door Tom, 10 augustus)

EmmaBoekt is een schil bovenop een boekhoudmotor. De strategie is drie
motoren: e-Boekhouden.nl, Moneybird en SnelStart, waarvan je er altijd één
nodig hebt. De vergelijking hoort daarom niet tegen die motoren te gaan (dat
zijn partners in de stack) maar tegen de **premium pakketten**: Exact Online,
Twinfield en AFAS SB.

**Bijgewerkt 12 december 2026.** Moneybird is sinds 9 november 2026 te
koppelen. SnelStart en Exact Online staan op de planning, zonder datum
(besluit Tom 12 december 2026). De site zegt: "Vandaag koppelt EmmaBoekt met
e-Boekhouden.nl en Moneybird. SnelStart en Exact Online volgen later, zonder
datum." De meting hieronder is de stand van 10 augustus en blijft staan als
geschiedenis.

**Wat er vandaag echt is, gemeten in de app-code op 10 augustus 2026:**
alleen de e-Boekhouden-adapter bestaat (`boekt/adapter/index.ts`). SnelStart
is een uitgecommentarieerde placeholder in dezelfde adapter, dus de
architectuur is er klaar voor, maar er is geen regel werkende code. De
`moneybird-sync`-functie die in de repo staat is de platformboekhouding van
Toms Ambitie zelf, geen klantkoppeling. **De site mag dus zeggen: "werkt met
e-Boekhouden.nl; Moneybird en SnelStart staan op de planning", en niets
sterkers, tot de adapters er zijn.** De motorkeuze staat overigens al wel zo
in de koppelscherm-opzet van de app (InstellingenKoppeling.tsx kiest eerst
het pakket), dus dit is roadmap met fundament, geen luchtkasteel.

### De premium vergelijking

| Opstelling | Prijs p/mnd (excl. btw) | Peildatum |
|---|---|---|
| Motor (e-Boekhouden ZZP/Standaard) + EmmaBoekt | **± €23 tot ± €33** | aug 2026, VERIFIEER |
| Exact Online Essentials / Plus / Professional | €48 / €99 / €159 | aug 2026 |
| Twinfield | €44-114,50; meestgekozen ± €61 | aug 2026 |
| AFAS SB (alleen boekhouden, vast) | €59 | aug 2026, afas-sb.nl |

**Let op met Visma eAccounting.** Tom noemde die als derde premium pakket,
maar eAccounting kost €17,50 (Starter), €25 (Standaard) tot €36 (Pro) per
maand en speelt daarmee in de Moneybird-klasse, niet in de premium-klasse.
In de premium kolom zetten maakt de tabel aanvechtbaar; Twinfield en AFAS SB
zijn de verdedigbare derde en vierde naam naast Exact.

### De middenklasse (context, geen hoofdvergelijking)

Moneybird €15/€28/€39, SnelStart €15,50-54, Visma eAccounting €17,50-36.
Moneybird is sinds 9 november 2026 een motor in onze stack; SnelStart en Exact
Online staan op de planning, zonder datum. Het zijn motoren in plaats van
concurrenten, en dat is precies het verhaal: wij vechten niet tegen de
middenklasse, wij bouwen erop.

| Opstelling | Prijs p/mnd (excl. btw) | Peildatum |
|---|---|---|
| e-Boekhouden ZZP + EmmaBoekt | ± €13,90 + €9 = **± €23** | aug 2026, VERIFIEER |
| e-Boekhouden Standaard compleet + EmmaBoekt | ± €24 + €9 = **± €33** | aug 2026, VERIFIEER |
| Moneybird Starter | €15 (20 banktransacties p/mnd) | aug 2026 |
| Moneybird Growth | €28 (50 transacties) | aug 2026 |
| Moneybird Professional | €39 (onbeperkt) | aug 2026 |
| SnelStart inStap / inKaart | €15,50 / €22 | per 1 juli 2026, snelstart.nl |
| SnelStart inBalans / inZicht | €39,50 / €54 | per 1 juli 2026, snelstart.nl |
| Exact Online Essentials | ± €48 | aug 2026 |
| Exact Online Plus / Professional | €99 / €159 | aug 2026 |

Starters (KvK-inschrijving < 15 maanden) krijgen e-Boekhouden tot 15 maanden
gratis; dan is de hele stack €9.

**Afwijkingen van wat Tom noemde, uitzoeken voor publicatie:**
- Tom: "Standaard + Factureren €12". Bronnen: Boekhouden €14,50 + Factureren
  €9,50 = €24, en een ZZP Compleet van €13,90. De €12 kon ik nergens vinden.
- Tom: "Moneybird Compleet €41". Moneybird heet in 2026 Starter/Growth/
  Professional à €15/€28/€39. Geen pakket "Compleet" gevonden.
- Exact Plus €99 en SnelStart inZicht €54: kloppen met de bronnen.

### Wat zij hebben en wij niet (eerlijk benoemen)

- **Btw-aangifte indienen vanuit het pakket.** Moneybird, SnelStart en Exact
  doen dat; EmmaBoekt niet (bewuste grens, de aangifte doe je in e-Boekhouden
  of via je boekhouder). Dit is het grootste functieverschil en moet zichtbaar
  blijven in de vergelijking, anders is hij misleidend.
- Een eigen boekhoudkern: wij leunen op e-Boekhouden en dat is óók onze pitch.
- Moneybird: gratis zakelijke rekening bij het abonnement.

### Wat wij hebben en zij niet

- **Voorstellen met uitleg, jij bevestigt.** Bonnen worden ingelezen en als
  boekingsvoorstel klaargezet met de reden erbij; niets gaat automatisch de
  administratie in. Scan-herken bestaat elders ook, maar zonder de
  voorstel-en-bevestig-laag in gewone taal.
- **Geen migratie.** De boekhouding blijft in je eigen pakket staan; stoppen
  met Emma kost je niets.
- **Samenspel met de andere modules** (Waakt leest live mee, Loont boekt de
  loonjournaalpost door): dat heeft geen van de losse boekhoudpakketten op
  deze prijs.
- Prijs: de hele stack zit onder Moneybird Growth en op minder dan de helft
  van SnelStart inZicht.

### De bravoure-invalshoek

"Jouw vertrouwde boekhoudpakket als motor, Emma als cockpit erop: samen
€23-33 waar Exact €99 en Twinfield €61 vragen." Kán, mits de
btw-aangifte-grens er eerlijk naast staat en de motorenlijst niet breder
wordt opgeschreven dan wat er draait (sinds 9 november 2026: e-Boekhouden.nl
en Moneybird).

---

## EmmaLoont (€19 p/mnd) — loon, contracten, verlof

### Het veld

| Aanbieder | Prijsmodel | Voorbeeld team van 5 | Peildatum |
|---|---|---|---|
| **EmmaLoont** | vast €19 p/mnd | **€19** | — |
| Employes | €29,95 p/mnd + €7 per loonstrook | ± €65 | aug 2026 |
| Loket.nl | €4,95 p/medewerker, minimum €49,50 p/mnd | €49,50 | aug 2026 |
| Nmbrs | via accountants; ruwweg €5-10 p/medewerker | €25-50 + kantoorkosten | aug 2026 |
| Salarisbureau | €15-25 p/medewerker p/mnd | €75-125 | aug 2026 |

**Afwijking:** Tom noemde "Nmbrs Essential €71 p/mnd". Nmbrs publiceert in
2026 geen directe consumentenprijzen meer en loopt via accountants en
loonservicekantoren. De €71 is waarschijnlijk een oudere directe prijs; niet
publiceren zonder verificatie.

### Wat zij hebben en wij niet (eerlijk benoemen)

- **Loonaangifte bij de Belastingdienst.** Employes, Nmbrs en Loket dienen die
  automatisch in. EmmaLoont niet; de klant doet dat zelf via Mijn
  Belastingdienst Zakelijk (mag tot 10 werknemers) of via zijn kantoor. Dit
  is het grote verschil en hoort prominent in de vergelijking.
- Digitaal ondertekenen van contracten (Employes heeft het; wij vastleggen
  met versiehistorie, tekenen erbuiten).
- Pensioenaangifte-koppelingen.

### Wat wij hebben en zij niet

- **Vaste prijs, geen prijs per medewerker.** Bij vijf medewerkers is Emma
  een derde tot een kwart van de rest; het verschil groeit met elke
  medewerker.
- **Proforma-loonstrook** vóór iemand in dienst is, bruikbaar in het
  sollicitatiegesprek.
- **Cao-loonschaal naast het contract** met waarschuwing onder de schaal
  (let op: geldt nu alleen voor gevalideerde cao's, zie cao.ts; niet breder
  claimen dan de lijst).
- **Loonjournaalpost automatisch in je boekhouding** via EmmaBoekt, of als
  CSV.
- Verlof, verzuim én declaraties in dezelfde €19; bij Loket zijn dat losse
  modules bovenop het basistarief.

### De bravoure-invalshoek

"Waarom betaal je per medewerker om je eigen mensen uit te betalen?" Sterk,
eerlijk, en het klopt. De loonaangifte-grens ernaast houden.

---

## EmmaWaakt (€9 p/mnd) — cijfers, doelen, prognoses

### Het veld

Er is geen los product van €9 dat dit doet voor een kleine ondernemer. De
werkelijke alternatieven:

| Alternatief | Prijs | Peildatum |
|---|---|---|
| **EmmaWaakt** | €9 p/mnd | — |
| Zelf een spreadsheet bijhouden | "gratis", kost avonden | — |
| Tussentijdse cijfers via de accountant | doorgaans €50-150 p/mnd aan kantoorkosten | indicatief |
| SnelStart inZicht (boekhouding mét inzicht-laag) | €54 p/mnd | per 1 juli 2026 |
| Visionplanner (rapportagetool) | prijs op aanvraag, per administratie | aug 2026 |

### Eerlijke grenzen

- Visionplanner en accountantsrapportages kunnen dieper (consolidatie,
  jaarrekening); Waakt is dag-tot-dag zicht, geen jaarwerk.
- Waakt leunt op de data uit de boekhouding; zonder koppeling of upload geen
  dashboard.

### Wat wij hebben en zij niet

- Wekelijks advies in gewone taal op je eigen cijfers, doelen per dienst en
  per medewerker, prognose en kostensignalen, voor een tientje. De
  accountant belt niet elke week; Emma kijkt elke week.

---

## EmmaVindt (€9 p/mnd) — personeel vinden in je regio

> **Herzien 2 september 2026.** EmmaVindt is eind augustus een zuivere
> personeelswervingsmodule geworden; het klanten-zoekdeel is uit de app
> verwijderd (navigatietaak heet "Personeel werven"). De sales-intelligence-
> ankers (Vainu, Dealfront, Company.info) zijn daarmee uit de vergelijking op
> /vergelijk gehaald; ze blijven hieronder staan als achtergrond van het
> oorspronkelijke veld.

### Het veld

| Alternatief | Prijs | Peildatum |
|---|---|---|
| **EmmaVindt** | €9 p/mnd | — |
| Indeed-abonnement (werving) | €120 p/mnd standaard, plus per klik | aug 2026, indeed.nl |
| Werving- en selectiebureau | 20-35% van het bruto jaarsalaris per hire | aug 2026 |
| Zelf KvK-data via API | €6,40 p/mnd + €0,02 per profiel, plus bouwwerk | KvK-tarieven 1 jan 2026 |
| ~~Vainu~~ (sales, geen anker meer) | vanaf ± €3.500 p/jaar (± €292 p/mnd) | aug 2026 |
| ~~Dealfront~~ (sales, geen anker meer) | maatwerkprijs, mid-market | aug 2026 |
| ~~Company.info~~ (sales, geen anker meer) | abonnement, prijs op aanvraag | aug 2026 |

### Eerlijke grenzen

- Vindt levert kandidaten om zelf te benaderen; het is geen vacaturebank en
  geen bureau dat het gesprek voor je voert.
- Klanten of leads zoeken zit er niet (meer) in; wie dat zoekt, is bij Vindt
  aan het verkeerde adres.

### Wat wij hebben en zij niet

- Dezelfde openbare bron (KvK-register) als de dure tools, maar dan op
  salon-formaat en met een pipeline erbij, voor €9 in plaats van een
  Indeed-abonnement plus klikbudget of een bureaufee van duizenden euro's
  per aanname.

---

## EmmaZiet (€9 p/mnd) — markt en concurrenten in beeld

### Het veld

Voor een lokale ondernemer bestaat er vrijwel geen betaalbaar alternatief;
dat is zelf het verhaal.

| Alternatief | Prijs | Peildatum |
|---|---|---|
| **EmmaZiet** | €9 p/mnd | — |
| Zelf rondbellen en tabbladen bijhouden | uren per maand | — |
| Eenmalige concurrentiescan door een bureau | eenmalig, honderden euro's | indicatief |
| Birdeye (reputatie/concurrentie, VS-gericht) | vanaf ± $299 p/mnd per vestiging | aug 2026 |
| Semrush (online marketing intelligence) | vanaf ± $139,95 p/mnd | aug 2026 |

### Eerlijke grenzen

- Birdeye/Semrush doen veel dat Ziet niet doet (SEO, advertenties, social);
  het zijn gereedschappen uit de grote-bedrijvenwereld. De vergelijking is
  "wat zou je anders moeten kopen", niet "wij kunnen hetzelfde".

### Wat wij hebben en zij niet

- Concurrenten in jouw buurt uit het KvK-register, hun prijzen per dienst
  naast de jouwe, reviews-sentiment over tijd en een melding als er iemand
  bijkomt. Niemand levert dat op dit prijspunt voor een kapper of tandarts.

---

## EmmaCoacht, EmmaSchrijft, EmmaPromoot

Nog niet gebouwd; geen vergelijking publiceren. Zodra ze live gaan horen ze
hier ook in (Coacht tegen HR-tools als Learned/AG5, Schrijft tegen
social-planners als Buffer/ContentKalender, Promoot tegen bureaus à
€500-2.000 p/mnd; die laatste staat al in de huidige tabel).

---

## Verificatielijst vóór publicatie op de site

Per stuk één blik op de prijspagina van de aanbieder zelf:

1. e-Boekhouden: actuele prijs ZZP, Standaard, Factureren-module, en de
   15-maanden-gratis-regeling. Toms €12 tegenover gevonden €24/€13,90.
2. Moneybird: heten de pakketten Starter/Growth/Professional en zijn het
   €15/€28/€39? Waar komt Toms "Compleet €41" vandaan?
3. SnelStart: €54 inZicht bevestigd op snelstart.nl (per 1 juli 2026); kort
   nalopen of er sindsdien iets wijzigde.
4. Exact Online: Plus €99, Essentials ± €48.
5. Nmbrs: bestaat er nog een direct af te nemen Essential, en zo ja voor
   hoeveel? Anders formuleren als "via je accountant, per medewerker".
6. Employes €29,95 + €7 per strook; Loket €4,95 per medewerker met €49,50
   minimum.
7. Visionplanner: ondernemersprijs opvragen of "op aanvraag" laten staan.
8. Indeed €120 p/mnd; KvK-tarieven per 1 jan 2026.
9. Twinfield: actuele abonnementsprijzen op de Wolters Kluwer-pagina
   (bronnen lopen uiteen van €44 tot €114,50).
10. AFAS SB €59 vast (afas-sb.nl/prijs); Visma eAccounting €17,50/€25/€36.

## Voorstel voor de nieuwe /vergelijk (nog niet gebouwd)

- Per live module een eigen blok: "wat zou je anders kopen", 3-4 regels met
  concurrent, prijs, peildatum, en één eerlijke regel over wat die ander wél
  heeft (btw-aangifte, loonaangifte).
- De prijzen als data in `src/data/vergelijk.ts` met per regel een `bron` en
  `peildatum`, zodat de chatbot er ook uit kan putten en de routine kan
  signaleren wanneer een peildatum ouder dan een jaar is.
- De bestaande platformtabel blijft als samenvatting bovenaan.
