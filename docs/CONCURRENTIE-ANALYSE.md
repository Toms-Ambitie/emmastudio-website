# Concurrentieanalyse per module

Eerste onderzoek 10 augustus 2026, voor de ombouw van /vergelijk naar een
vergelijking per module. **Herzien 12 december 2026**: alle bedragen
opnieuw op de bron zelf nagelezen; wat daar niet te vinden was, is
weggehaald. Wat op de site staat, staat in `src/data/vergelijk.ts`; dit
document is de achtergrond en de bronnenlijst.

## Regels

- Vergelijkende reclame moet juist en actueel zijn (art. 6:194a BW). Bij
  elke concurrentprijs op de site hoort een peildatum (`PEILDATUM` in
  `vergelijk.ts`, nu december 2026).
- Geen bedrag of percentage zonder openbare bron die zelf is nagelezen. Kan
  dat niet, dan geen bedrag: de zin blijft staan zonder bedrag.
- Onze eigen prijzen staan in `MODULE_PRICE` en `BRANCHEPAKKET_PRIJS`, niet
  hier.

## Bronnen (nagelezen op 12 december 2026)

| Bedrag | Bron | Letterlijk op de bron |
|---|---|---|
| Boekhouder €50 tot €125 per uur | qonto.com/nl/blog/bedrijfsbeheer/boekhouding/kosten-boekhouder-zzp (18 juni 2026) | "Uurtarief traditionele boekhouder: €50 – €125 per uur exclusief btw" |
| SnelStart inKaart / inBalans / inZicht | snelstart.nl/pakketten | "22,00", "39,50", "54,00" per maand; "Alle prijzen zijn exclusief btw." |
| e-Boekhouden ZZP Pakket / Standaard | e-boekhouden.nl/prijzen | "Eerste 12 mnd, daarna € 9,95"; Standaard "daarna € 14,50" |
| Employes Salaris | employes.nl/tarieven | "€7,- / loonstrook + €29,95 per maand (excl. BTW)" |
| Salarisadministratie uitbesteden | loket.nl/kennisbank/salarisadministratie-uitbesteden | "Je kunt uitgaan van prijzen vanaf €5,00 per medewerker." |
| Werving- en selectiebureau | youngcapital.nl/recruitment-guide/recruitment-kosten/kosten-werving-selectie | "Pak 'm beet tussen de 20% en 35%" (van het brutojaarloon) |
| Semrush | semrush.com/prices | SEO "$ 139 monthly" |

Niet te vinden en dus zonder bedrag: Moneybird (de pagina noemt de pakketten
Start, Groei en Compleet, maar geen maandbedrag in de tekst), Birdeye (prijs
alleen na een formulier), Visionplanner (alleen "Boek een demo"), Indeed (de
pagina is vanuit deze omgeving geblokkeerd), Loket.nl als eigen tarief, en
elk maandbedrag voor "alles bij de boekhouder" of een salaris- of
marketingbureau.

---

## EmmaBoekt (€12 p/mnd): boekhouden en factureren

### Het kader

EmmaBoekt is een schil bovenop een boekhoudmotor. Vandaag koppelt EmmaBoekt
met e-Boekhouden.nl en Moneybird (Moneybird sinds 9 november 2026).
SnelStart en Exact Online volgen later, zonder datum (besluit Tom 12
december 2026). Die pakketten zijn de motor eronder, niet het alternatief.

De vergelijking op /vergelijk gaat daarom tegen wat de ondernemer nu doet:
zelf boeken in zijn eigen pakket, of zijn bonnen laten inboeken door de
boekhouder (€50 tot €125 per uur, zie bronnen). Exact Online, Twinfield en
AFAS staan er sinds 12 december 2026 niet meer als prijsanker.

### Wat zij hebben en wij niet (eerlijk benoemen)

- **Btw-aangifte indienen.** Dat doe je in je boekhoudpakket of via je
  boekhouder; EmmaBoekt doet het niet. Dit moet zichtbaar blijven in de
  vergelijking, anders is hij misleidend.
- Een eigen boekhoudkern: wij leunen op het pakket eronder, en dat is ook
  onze pitch.

### Wat wij hebben en zij niet

- **Voorstellen met uitleg, jij bevestigt.** Bonnen worden ingelezen en als
  boekingsvoorstel klaargezet met de reden erbij; niets gaat automatisch de
  administratie in.
- **Geen migratie.** De boekhouding blijft in je eigen pakket staan; stoppen
  met Emma kost je niets.
- **Samenspel met de andere modules** (Waakt leest mee, Loont boekt de
  loonjournaalpost door).

---

## EmmaLoont (€24 p/mnd): loon, contracten, verlof

Voor teams tot 10 medewerkers. De loonaangifte zit er niet in: die doet de
ondernemer zelf via Mijn Belastingdienst Zakelijk (mag tot en met 10
werknemers) of zijn kantoor.

### Het veld

| Alternatief | Prijsmodel | Bron |
|---|---|---|
| **EmmaLoont** | vast €24 p/mnd | eigen prijs |
| Employes Salaris | €29,95 p/mnd + €7 per loonstrook (bij vijf medewerkers ± €65) | employes.nl/tarieven |
| Salarisadministratie uitbesteden | vanaf €5 per medewerker p/mnd, tarief van het kantoor | loket.nl kennisbank |

### Wat zij hebben en wij niet (eerlijk benoemen)

- **Loonaangifte bij de Belastingdienst.** Een salarispakket of kantoor doet
  die; EmmaLoont niet. Dit hoort prominent in de vergelijking.
- Pensioenaangifte-koppelingen.

### Wat wij hebben en zij niet

- **Vaste prijs, geen prijs per medewerker of per loonstrook.**
- **Proforma-loonstrook** vóór iemand in dienst is.
- **Cao-loonschaal naast het contract**, alleen voor de gecontroleerde cao's
  in `cao.ts`; niet breder claimen dan die lijst.
- **Contracten ondertekend in Emma**, door werkgever en medewerker.
- **Loonjournaalpost in je boekhouding** via EmmaBoekt, of als CSV.

---

## EmmaWaakt (€19 p/mnd): cijfers, doelen, prognoses

| Alternatief | Prijs | Bron |
|---|---|---|
| **EmmaWaakt** | €19 p/mnd | eigen prijs |
| Zelf een spreadsheet bijhouden | geen geld, wel avonden | geen bedrag |
| Tussentijdse cijfers via de accountant | apart betaald, geen openbaar bedrag | geen bedrag |
| SnelStart inZicht (duurste boekhoudpakket van SnelStart) | €54 p/mnd | snelstart.nl/pakketten |
| Visionplanner (rapportagetool) | prijs op aanvraag | visionplanner.nl/prijzen (alleen demo) |

SnelStart is een boekhoudmotor; SnelStart inZicht is het duurste
boekhoudpakket van SnelStart (boekhouding met een inzicht-laag) en daarom wel
een eerlijke vergelijking voor EmmaWaakt.

### Eerlijke grenzen

- Visionplanner en accountantsrapportages kunnen dieper (consolidatie,
  jaarrekening); Waakt is dag-tot-dag zicht, geen jaarwerk.
- Waakt leunt op de cijfers uit de boekhouding; zonder koppeling of upload
  geen dashboard.

---

## EmmaVindt (€12 p/mnd): personeel vinden in je regio

| Alternatief | Prijs | Bron |
|---|---|---|
| **EmmaVindt** | €12 p/mnd | eigen prijs |
| Werving- en selectiebureau | 20 tot 35% van het brutojaarloon per aanname | YoungCapital |
| Vacaturesite met abonnement (zoals Indeed) | geen bedrag: bron niet leesbaar | geen bedrag |

### Eerlijke grenzen

- Vindt levert kandidaten om zelf te benaderen; het is geen vacaturebank en
  geen bureau dat het gesprek voor je voert.
- Klanten of leads zoeken zit er niet in.

---

## EmmaZiet (€19 p/mnd): markt en concurrenten in beeld

| Alternatief | Prijs | Bron |
|---|---|---|
| **EmmaZiet** | €19 p/mnd | eigen prijs |
| Zelf rondbellen en tabbladen bijhouden | uren per maand | geen bedrag |
| Eenmalige concurrentiescan door een bureau | geen openbaar bedrag | geen bedrag |
| Birdeye (reputatiebeheer) | prijs op aanvraag | birdeye.com/pricing (formulier) |
| Semrush (online marketing intelligence) | vanaf $139 p/mnd | semrush.com/prices |

### Eerlijke grenzen

- Birdeye en Semrush doen veel dat Ziet niet doet (SEO, advertenties,
  social). De vergelijking is "wat zou je anders moeten kopen", niet "wij
  kunnen hetzelfde".

---

## EmmaCoacht (€12 p/mnd)

Live en te koop (gemeten op prod, 9 december 2026). Nog geen blok op /vergelijk; als dat
komt, alleen met nagelezen bedragen.

## EmmaSchrijft, EmmaPromoot, Emma Compleet

In ontwikkeling, niet te koop, geen prijs. Geen vergelijking publiceren.

---

## Onderhoud

De wekelijkse routine (`docs/WEKELIJKSE-CONTROLE.md`) is de plek om de
bronnen hierboven jaarlijks opnieuw na te lezen en `PEILDATUM` bij te werken.
Verandert een bedrag op de bron, dan eerst hier en in `vergelijk.ts`, met de
nieuwe peildatum.
