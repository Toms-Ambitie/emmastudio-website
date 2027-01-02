@AGENTS.md

# Emma Studio — Merk & Huisstijlgids

Dit bestand is de enkelvoudige bron van waarheid voor de Emma Studio website.
Elke sessie: lees dit eerst. Wijk niet af zonder expliciete toestemming.

---

## 1. Merkidentiteit

**Naam:** emma — altijd kleine letters, altijd met de coral punt (het beeldmerk).  
**Merk-url:** www.emmastudio.nl  
**Eigenaar:** Toms Ambitie  
**Tagline (onveranderlijk):** "Jij doet je werk. Emma de rest."  
**Kernwoorden:** rustig · slim · behulpzaam · doordacht · allesomvattend

### Wat Emma wél is
- Rustig en zelfverzekerd
- Slim, maar geen showoff
- Warm en menselijk
- Praktisch en concreet
- Premium voelend, genderneutraal

### Wat Emma níet is
- Schreeuwerig of pushy (geen Salesforce-energie)
- Vrouwelijk-roze of stereotyperend
- AI-aankondigend (geen sparkles, geen robots, geen "AI" als ophef)
- Kinderlijk (geen mascotte die overal opduikt; de getekende Emma in uitlegcontent valt daar niet onder, zie §8)
- Luxe-prijzig (geen goud of marble)

---

## 2. Kleurenpalet

### Kernkleuren (exact — nooit zelf omrekenen)
| Naam   | Hex       | RGB             | Gebruik                       |
|--------|-----------|-----------------|-------------------------------|
| Coral  | `#EB5C43` | 235 · 92 · 67   | Primair accent, CTA-knoppen   |
| Petrol | `#0E3D37` | 14 · 61 · 55    | Nav, donkere secties          |
| Inkt   | `#1C1715` | 28 · 23 · 21    | Koppen, primaire tekst, footer|
| Crème  | `#FBF4EA` | 251 · 244 · 234 | Standaard pagina-achtergrond  |

### Accenten
| Naam         | Hex       | Gebruik                    |
|--------------|-----------|----------------------------|
| Teal         | `#16B79C` | Frisse accent, links, tags |
| Amber        | `#FFB23E` | Warme accent, badges       |
| Coral diep   | `#E8462B` | Hover-staat coral          |
| Petrol licht | `#15514A` | Hover-staat petrol         |

### Neutrale schaalverdeling
| Naam     | Hex / waarde | Gebruik                    |
|----------|-------------|----------------------------|
| Crème    | `#FBF4EA`   | Achtergrond standaard      |
| Papier   | `#FFFFFF`   | Kaarten, modals            |
| Lijn     | `#ECE2D6`   | Borders, scheidingen       |
| Subtekst | `#7C736A`   | Secundaire tekst           |
| Inkt 2   | `#4A423B`   | Lopende tekst              |
| Inkt     | `#1C1715`   | Koppen, hoofdtekst         |

### Semantische kleuren (gedempt)
| Naam    | Hex       |
|---------|-----------|
| Success | `#3E9E6E` |
| Warning | `#E89A2B` |
| Error   | `#D8553C` |
| Info    | `#2E86C9` |

### Module-accentfamilie (exact uit brandbook v1.0)
| Module       | Hex       |
|--------------|-----------|
| EmmaBoekt    | `#16B79C` |
| EmmaWaakt    | `#FFB23E` |
| EmmaLoont    | `#4D6BF5` |
| EmmaVindt    | `#EB5C43` |
| EmmaCoacht   | `#FF7FA3` |
| EmmaZiet     | `#9B6BE0` |
| EmmaSchrijft | `#1FA4E0` |
| EmmaPromoot  | `#FF4D2E` |

> Uitbreiding: nieuwe module = volgende kleur in de familie + Nederlands werkwoord-icoon.

---

## 3. Typografie

| Rol                     | Familie              | Gewicht / grootte    |
|-------------------------|----------------------|----------------------|
| Display / koppen / merk | Bricolage Grotesque  | 700–800, −0.02em     |
| Body / UI / lange tekst | Hanken Grotesk       | 400–600              |
| Labels / mono / eyebrow | Spline Sans Mono     | 400–600, 0.1em spat  |

**Belangrijk:** Het logo gebruikt Bricolage Grotesque **SemiCondensed ExtraBold (800)** via Adobe Fonts. Gebruik altijd de meegeleverde SVG-vector voor het logo — nooit zelf natypen.

**Correctie (13 aug 2026):** hier stond dat de Google Fonts-versie geen
SemiCondensed heeft. Dat is achterhaald — Bricolage Grotesque heeft daar een
breedte-as (`wdth`, bereik 75–100%), geverifieerd tegen de Google Fonts-API.
De site laadt die as mee en zet de koppen op `font-stretch: semi-condensed`
(87,5%), zodat de webtypografie dezelfde snit heeft als het logo.

### Laden (self-hosted via `next/font` — in `src/app/layout.tsx`)
De fonts worden bij de build opgehaald en op ons eigen domein gehost via
`next/font/google` (was: een render-blokkerende `@import` in globals.css; die is
om performance- en privacyredenen verwijderd — geen browser-request naar Google
meer). `next/font` injecteert automatisch een `<link rel=preload>` per familie
en zet `font-display:swap`.

```tsx
// src/app/layout.tsx
import { Bricolage_Grotesque, Hanken_Grotesk, Spline_Sans_Mono } from 'next/font/google';
// axes:['wdth'] is nodig: zonder die as pint next/font de breedte op 100% (de breedste snit).
const fontDisplay = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', axes: ['wdth'], variable: '--ff-display' });
const fontBody    = Hanken_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--ff-body' });
const fontMono    = Spline_Sans_Mono({ subsets: ['latin'], display: 'swap', variable: '--ff-mono' });
// <html className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`}>
```

De familie-tokens in `globals.css` (`--display/--body/--mono` én de Tailwind
`@theme` `--font-display/-body/-mono`) wijzen naar deze `--ff-*`-variabelen, dus
alle bestaande `font-family`-regels en `font-display/-body/-mono`-utilities
blijven ongewijzigd werken. Het zijn variabele fonts: de volledige gewichts-as
zit in één bestand per familie.

De koppen staan op **`font-stretch: semi-condensed`** (87,5%), gezet op het
`html`-element in globals.css zodat het doorerft. Dat raakt alléén Bricolage:
Hanken Grotesk en Spline Sans Mono hebben geen breedte-as, en `font-stretch`
doet op zo'n familie niets (browsers versmallen niet synthetisch). Voeg je ooit
een body- of mono-font mét `wdth`-as toe, zet die dan expliciet op `normal`.

---

## 4. Logo-gebruik

### Bestanden in `/public/`
| Bestand             | Gebruik                                      |
|---------------------|----------------------------------------------|
| `logo-dark.svg`     | Primair — inkt letters op lichte achtergrond |
| `logo-light.svg`    | Variant — crème letters op donkere achtergrond (nav, footer) |
| `beeldmerk.svg`     | Beeldmerk (vierkant met punt) op licht       |
| `beeldmerk-coral.svg` | Coral beeldmerk, voor accenten             |

### Regels
- Wordmark altijd **kleine letters** — `emma.` met coral punt
- Nooit hoofdletters, geen capslock
- Nooit verlopen, schaduwen of outlines op het logo
- Tagline staat **nooit ín het logo**
- Verhoudingen nooit wijzigen
- Clearspace: minimaal de hoogte van de `e` aan alle zijden vrij
- Minimale grootte: 24px web, 16px favicon
- Logo altijd uit de SVG-bestanden — nooit zelf nabouwen

---

## 5. Tone of voice

- **Tutoyeren altijd** — je/jij, nooit u
- Korte zinnen, geen jargon
- **Geen uitroeptekens**
- Collegiaal, nooit onderdanig of pedant
- Payoff staat vast: **"Jij doet je werk. Emma de rest."** — geen varianten, ook niet in een blog waarin Emma zelf spreekt

### Voorbeeld
| ✕ Niet zo | ✓ Maar zo |
|-----------|-----------|
| "Hé Sandra! Geweldig nieuws — onze AI heeft een fantastische ontdekking gedaan! Klik hier om 23% meer omzet te halen!!!" | "Productverkoop loopt iets achter op je doel. Drie acties die volgens je eigen cijfers vorig jaar hielpen — wil je ze zien?" |

---

## 6. Layout-principes

- **Veel witruimte** — meer dan minder. Druk = stress, leeg = rust.
- **Links uitgelijnd** — bodytekst nooit gecentreerd; max ~65 tekens per regel
- **Eén accent per scherm** — de module-kleur is dominant; neutralen vullen aan
- **Donker op licht** — lichte modus is standaard
- Grid: 12 kolommen desktop, 8 tablet, 4 mobiel. Gutter 24px (desktop) / 16px
- Max contentbreedte: 1200–1280px (gebruik `min(1240px, 92vw)`)

### Spacing-scale
`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64` px

---

## 7. Iconografie

- 1.5px lijn, afgeronde uiteinden (`stroke-linecap: round; stroke-linejoin: round`)
- Niet gevuld (`fill: none`)
- Één kleur — icoon erft de module-accentkleur
- Ze helpen oriëntatie — trekken geen aandacht

---

## 8. Beeldtaal

- Documentaire foto's van échte ondernemers in hun werkomgeving
- Rustige stillevens, natuurlijk licht, rustige composities
- **Vermijd:** handenschud-stock, mascottes, 3D-renders, neon
- Liever geen beeld dan een willekeurige illustratie
- **Kennisbank-covers: gegenereerde beelden in documentaire stijl zijn akkoord**
  (besluit Tom, 2 september 2026; echte klantfoto's komen er niet). Eisen: zelfde
  beeldtaal als hierboven, natuurlijk licht, rustige compositie, nooit tekst of
  logo's in beeld, 1920 breed als geoptimaliseerde JPG in `/public/kennisbank/`.
- **Emma als getekende vrouw (brandbook v2.1, goedgekeurd door Tom op 11 december 2026).**
  Emma mag verschijnen als getekende vrouw in één vaste aquarelstijl, alleen in
  uitlegcontent: "Emma legt uit" en blogs van Emma. Ze verschijnt niet in
  productschermen en niet als mascotte die overal opduikt (geen hoekje op elke
  pagina, geen icoon, geen chatavatar). Beelden komen uit "04 Beeld/Emma personage"
  in Drive, nooit uit de archiefmap daarin. Een staand beeld als kennisbank-cover
  krijgt in de frontmatter van `content/kennisbank/<slug>.md` een `beeldpositie`,
  zodat het gezicht in het liggende kader valt (eerste keer:
  /kennisbank/doelen-2027-elke-maand-bijhouden).
- **Kennisbank-artikelen staan als Markdown in `content/kennisbank/`** (sinds 13
  december 2026), niet meer in code. Hoe je er een toevoegt staat in `CONTENT.md`;
  de build controleert frontmatter, beeld, payoff en bedragen.

---

## 9. Modulesysteem

Emma heeft 8 modules — elke module is een Nederlands werkwoord. CamelCase: `Emma + werkwoord`.

| # | Module       | Accent    | Prijs  | Omschrijving (uit brandbook)                              |
|---|--------------|-----------|--------|-----------------------------------------------------------|
| 1 | EmmaBoekt    | `#16B79C` | €12/mnd| Boekhouden zonder boekhoudsoftware aan te raken           |
| 2 | EmmaWaakt    | `#FFB23E` | €19/mnd| Continu zicht op hoe je bedrijf ervoor staat              |
| 3 | EmmaLoont    | `#4D6BF5` | €19/mnd| Contracten, verlof en verzuim zonder gedoe                |
| 4 | EmmaVindt    | `#EB5C43` | €12/mnd| Personeel vinden dat past, in je eigen radius             |
| 5 | EmmaCoacht   | `#FF7FA3` | €12/mnd| Voortgang van je mensen op één plek                       |
| 6 | EmmaZiet     | `#9B6BE0` | €19/mnd| Markt en concurrenten in beeld zonder zoekwerk            |
| 7 | EmmaSchrijft | `#1FA4E0` | in ontwikkeling | Content schrijven en plannen met jouw stem                |
| 8 | EmmaPromoot  | `#FF4D2E` | in ontwikkeling | Advertenties die echt iets opleveren                      |

**Prijzen (besluit eigenaar 11 december 2026):** Boekt, Vindt en Coacht €12, Waakt en Ziet €19, Loont €24 (was 9, 9, 9, 9, 9, 19). **Besluit 15 december 2026: Loont €19**, omdat EmmaLoont geen loonstroken meer maakt. Schrijft en Promoot zijn in ontwikkeling en niet te koop, en hebben daarom geen prijs: in `MODULE_PRICE` staan ze op `null` en de site toont "In ontwikkeling" (ronde OGPRIJS, 11-12-2026). De build faalt als een module in ontwikkeling een bedrag krijgt. De twee categorieën "standaard €9" en "premium €19" bestaan niet meer. Bron in de code: `MODULE_PRICE` in `src/data/modules.ts`; teksten halen het bedrag daar op (`MODULE_PRIJS_VANAF` voor "vanaf", `modulePrijzenZin()` voor de hele reeks).
- Los samen kosten de zes modules die te koop zijn €93/mnd
- Prijzen exclusief BTW · 14 dagen gratis proefperiode · maandelijks opzegbaar · betalen gaat per maand (jaarbetaling bestaat op prod niet; niet beloven)

**Feitenregels voor alle teksten (besluit Tom, 12 december 2026):**
- **EmmaLoont is voor werkgever en werknemer en maakt geen loonstroken** (besluit Tom, 15 december 2026). Noem geen grens van 10 medewerkers en beloof ook geen onbeperkt aantal. Emma werkt naast de salarisadministratie: contracten met ondertekening, proforma (altijd een indicatie noemen), cao, verlof, verzuim en declaraties. Loonstroken, loonkosten boeken en loonaangifte blijven bij de boekhouder of salarisverwerker. **Wel waar sinds 16 december 2026 (live op prod):** de loonstroken en jaaropgaven van de boekhouder bewaar je in Emma (de loondocumentenkluis: alleen werkgever en de medewerker zelf, elke opening vastgelegd, tweede inlogstap voor de werkgever, zeven jaar bewaard en daarna vraagt Emma of ze weg mogen), en de medewerker ziet in zijn eigen portaal zijn contract, verlof, verzuim, declaraties en loondocumenten; uit dienst kan hij nog lezen tot en met 31 december van het jaar erna. Emma rekent een strook nooit na; het document is leidend. Controle van een strook op verzoek komt later en wordt nooit beloofd. `src/data/loonBewaking.ts` laat de build vallen bij een belofte dat Emma loonstroken maakt, loon uitrekent of loonkosten boekt; de bewaking is streng, dus schrijf "de loonstroken komen van je boekhouder", niet "je boekhouder maakt de loonstroken".
- **Doelgroep:** ondernemers met een team, te beginnen bij salons, horeca en installateurs. Niet zzp'ers of zorgpraktijken als focus.
- **Cijfers:** geen bedrag of percentage zonder openbare bron die zelf is nagelezen. Kan dat niet, dan blijft de zin staan zonder bedrag. Bronnen van concurrentprijzen staan in `docs/CONCURRENTIE-ANALYSE.md`.

**Geen module:** AI-chat (platform-feature, altijd beschikbaar) · Medewerker-view (rol/view)

---

## 9b. Lanceerstatus (bijgewerkt 9 december 2026) — leidend voor alle site-teksten

> **Bron van waarheid voor functies en status:** `emmastudio-app/docs/FUNCTIES.md`,
> aangevuld met `.rATLAS-verslag.md` (Atlas-nameting 9 oktober) en `docs/branchestand.md`
> in die repo. Die documenten zijn gemeten tegen de code, Supabase prod/dev en de
> `plans`-tabel. Spreekt dit bestand ze tegen, dan winnen zij en wordt dit bijgewerkt.

**`LAUNCHED = true`** sinds eind augustus: de signup staat open en de CTA's zeggen "Start 14 dagen gratis" richting **app.emmastudio.nl/signup**. `LAUNCHED` zegt alleen of de signup open staat, niet of een module technisch draait (dat regelt `MODULE_STATUS`) en niet of een module of pakket op dit moment koopbaar is (dat is `plans.purchasable` in Supabase). Draaien, koopbaar zijn en publiek gelanceerd zijn zijn drie onafhankelijke assen. Gemeten op prod, 2 januari 2027: `purchasable = true` voor boekt, waakt, ziet, vindt, loont, **coacht** en de pakketten **Emma voor Salons, Emma voor Horeca, Emma voor Installateurs en Emma voor Ondernemers** (dat laatste sinds 1 januari 2027); `false` voor schrijft, promoot en Emma Compleet. Betalen gaat alleen per maand.

**Proefperiode (sinds september):** bij het starten vul je je betaalgegevens in (incasso of kaart); de eerste 14 dagen wordt er niets afgeschreven, opzeggen vóór dag 15 kost niets, en daarna loopt het abonnement door. Schrijf nergens meer "zonder creditcard".

**EmmaVindt is een personeelswervingsmodule.** Het klanten-zoekdeel is eind augustus bewust verwijderd; de module doet alleen nog kandidaten. Schrijf nergens meer "klanten en kandidaten". De navigatietaak in de app heet "Personeel werven". Sinds oktober horen er ook **Vacatures** bij (`/vacatures`): vacature vastleggen met status, tekstconcept door Emma op basis van wat de ondernemer invult, kandidaten eraan gekoppeld; Emma publiceert of verstuurt nooit. De kandidaat-discovery leest naast het KvK-register ook openbare **teampagina's** (met respect voor robots.txt); een vermoedelijke eigenaar komt op afgewezen met reden.

**EmmaLoont kent de cao van elf branches** (gemeten op prod, 2 januari 2027), alle elf cel voor cel gecontroleerd zonder afwijkingen: Kappers, Horeca, Huisartsenzorg, Schilders, Motorvoertuigen en tweewielers, Technisch installatiebedrijf, Carrosserie, Metaalbewerking, Isolatie, Goud- en zilvernijverheid, Retail non-food (nieuw, december 2026). De ene bron voor site en chatbot is `src/data/cao.ts`; werk die bij, niet losse teksten.

**AI-teksten gaan langs een automatische adviespoort, niet langs een mens** (besluit Tom 9 oktober 2026, migraties `20270217100000` en `20270324110000`, beide op prod gemeten 13 december 2026). De adviezen van EmmaWaakt, de duidingen van EmmaZiet en de gespreksaanzetten van EmmaCoacht gaan eerst langs die poort; wat de poort niet goedkeurt, krijgt de ondernemer niet te zien. Er kijkt geen mens van EmmaStudio naar. Beloof dus nergens "door een mens nagekeken". Vaste kern voor de site: "Elk advies gaat eerst langs een automatische controle. Wat die niet goedkeurt, krijg je niet te zien. Er leest niemand van EmmaStudio mee in je cijfers of gesprekken." Nooit als realtime-advies brengen.

**De prijsvergelijking per dienst van EmmaZiet werkt waar concurrenten hun prijzen online zetten** (op prod ook bij horeca gezien, december 2026). Staat er geen prijslijst, dan zegt het scherm dat. Prijzen worden maandelijks opnieuw opgehaald. Bij een nieuwe concurrent gaat er een mail uit (standaard aan, uit te zetten). Google geeft per zaak maximaal vijf reviews mee: thema's zijn een indruk, geen onderzoek.

**De app-navigatie groepeert op taken, niet op modulenamen** (nieuwe UX, augustus 2026): gebieden Werk, Cijfers, Financiën, Relaties, Markt, Werving en Personeel. Modulenamen leven op het abonnementsscherm en in de modulesignatuur boven de schermtitel. Verwijs in hulpteksten naar taken ("onder Personeel bij Verlof & verzuim"), niet naar moduleschermen die niet meer zo heten.

**Naamgeving:** EmmaBoekt is een communicatietitel, geen productnaam. Het product is EmmaStudio met een boekhoudmodule. De losse Emma-domeinen in TransIP zijn communicatie-URL's, geen zelfstandige sites: elk moduledomein (emmaboekt.nl, emmawaakt.nl, emmaloont.nl, emmavindt.nl, emmavind.nl, emmacoacht.nl, emmaziet.nl, emmaschrijft.nl, emmapromoot.nl) verwijst naar zijn modulepagina op www.emmastudio.nl/modules/[id]; de merkdomeinen zonder module (emmastudio.eu, emmacorp.nl, emmaregelt.nl) naar de homepage. Geregeld in `next.config.ts` via host-redirects. Een redirect werkt pas als het domein óók aan het Vercel-project emmastudio-website hangt — staat het domein elders, dan doet de config niets.

**Positionering EmmaBoekt:** de vriendelijke schil om **e-Boekhouden.nl of Moneybird** (Moneybird koppelbaar op prod sinds 9 november 2026). Het boekhoudpakket blijft de motor van de boekhouding; Emma maakt het dagelijkse werk makkelijker, sneller en leuker (bonnen slim inboeken, facturen en offertes maken, openstaande posten, Vraag Emma). Vandaag koppelt EmmaBoekt met e-Boekhouden.nl, Moneybird en Exact Online (Exact live sinds eind december 2026; koppelen gaat door toestemming te geven in Exact Online zelf). SnelStart is gebouwd en staat klaar, maar wacht op toelating door SnelStart: volgen later, zonder datum. Kernbelofte: **Emma stelt voor, jij bevestigt — niets wordt automatisch geboekt.**

**Modulestatus** (bron van waarheid: `MODULE_STATUS` in `src/data/modules.ts`, gemeten tegen Supabase prod op 9 december 2026):
- **Live én koopbaar** (`plans.purchasable = true`): EmmaBoekt, EmmaWaakt, EmmaZiet, EmmaVindt, EmmaLoont, **EmmaCoacht**. Zes van de acht.
- **Niet gebouwd**: EmmaSchrijft, EmmaPromoot. Geen scherm, geen tabel, geen edge function. Die tonen "In ontwikkeling" (Brandbook v2.1, december 2026: wat nog niet te koop is heet zo en heeft geen route om het af te nemen), zonder maand: een gemiste datum doet meer schade dan geen datum.
- **Pakketten**: Salons, Horeca, Installateurs en Ondernemers staan op `purchasable = true` en zijn te koop; Emma Compleet op `false` en krijgt pas een prijs als alle acht modules live zijn.
- **EmmaVindt kent geen score meer** (sinds 9 oktober 2026). Kandidaten staan op een bord: nieuw, contact, in gesprek, match, afgewezen, plus slapend na drie weken zonder contact. Eerste bericht via WhatsApp of e-mail, met vaste afmeldregel.
- **EmmaCoacht:** gesprekken op een vast ritme met de vorige afspraken erbij, scorecards per functie plus een eigen scorecard, onderwerpen op de laatste cijfers. Emma beoordeelt geen mensen; wat je vastlegt, leest de medewerker mee bij Mijn coaching.

EmmaZiet is **niet langer gedeeltelijk**. Prijsvergelijking, reviews-analyse, sentiment over tijd en de positie-update zijn gebouwd en gedraaid. Het roadmap-blok bij Ziet is vervallen.

EmmaLoont stond tot 8 augustus ten onrechte op "Binnenkort" terwijl hij op prod al te koop was. Nu live op de site.

**Claims die NIET waargemaakt worden — nooit op de site zetten:**
- **Geen BTW-scherm en geen BTW-aangifte.** EmmaBoekt bereidt geen aangifte voor.
- **Geen loonstroken, geen loonkosten in de boekhouding en geen loonaangifte.** Dat blijft bij de boekhouder of salarisverwerker van de klant.

**Twee claims die sinds augustus WEL waar zijn — maar alleen in deze bewoordingen:**
- **Vraag Emma bestaat en werkt** (knop in de kopbalk, Ctrl+K/Cmd+K, aangezet 17 augustus; RPC's en ai-functie op prod gemeten 2 september). Antwoorden komen uit de eigen administratie, met bronvermelding en schermlinks, binnen de rechten van de rol. Beloof geen vrije kletschat; het is vraag-en-antwoord op eigen cijfers.
- **Contracten worden in Emma ondertekend**: werkgever én medewerker tekenen in de app, Emma legt het bewijs vast. De vaste formulering is "ondertekend in Emma". Noem het nooit een gekwalificeerde of gecertificeerde elektronische handtekening.

"Live" betekent hier: bereikbaar en werkend op prod. Het betekent niet "in dagelijks gebruik door klanten" — buiten de demo-tenant staan er enkele bedrijven op prod (waarvan twee van onszelf) en is het klantgebruik nog minimaal. Zet nooit gebruikersaantallen op de site.

**Eigenaar Blondes Incognito (testimonial): Ilze Spannenberg, Heeten.**

**Design-referentie app:** de Claude Design-handoff (Emma-app) is leidend voor mockups en tokens: CTA-vulling `#C23A1E` (coral-strong, AA), subtekst `#6E655C`, zachte tinten (teal-soft `#DBF3EE` etc.), radii 16/11/999, subtiele schaduwen, `tabular-nums` voor bedragen.

---

## 10. Pakketten (Niveau 3 naamgeving)

Format: `Emma voor [branche]` — geen sub-merken, geen aparte logo's.

| Pakket                  | Modules                                              | Los samen | Pakketprijs    |
|-------------------------|------------------------------------------------------|-----------|----------------|
| Emma voor Salons        | 6: Boekt + Waakt + Loont + Vindt + Ziet + Coacht     | €93/mnd   | €69/mnd        |
| Emma voor Horeca        | 6: Boekt + Waakt + Loont + Vindt + Ziet + Coacht     | €93/mnd   | €69/mnd        |
| Emma voor Installateurs | 6: Boekt + Waakt + Loont + Vindt + Ziet + Coacht     | €93/mnd   | €69/mnd        |
| Emma voor Ondernemers   | 6: Boekt + Waakt + Loont + Vindt + Ziet + Coacht     | €93/mnd   | €69/mnd        |
| Emma Compleet           | Alle 8 modules                                       | (niet tonen) | prijs volgt |

**Prijslogica (besluit eigenaar 11 december 2026):** elk branchepakket bevat alle zes modules die te koop zijn en kost €69/mnd. De regel "som min 10%" is vervallen: nergens "10% korting" of "je bespaart". "Los samen €93" mag als vergelijking getoond worden, want die losse prijzen zijn echt. Geen doorgestreepte prijs. In de code: `BRANCHEPAKKET_PRIJS` en `BRANCHEPAKKET_LOS_SAMEN` in `src/data/packages.ts`. Stripe is leidend, want dat is wat er wordt afgerekend; de prijs staat daarom hard in de code.

**Emma Compleet heeft bewust geen prijs** tot alle acht modules gebouwd zijn. Zet er geen indicatie bij, ook geen som van de losse modules.

**Herzien augustus 2026.** Vervallen: *Emma voor ZZP'ers* (focus verschoven van zzp naar MKB) en *Emma voor Zorg* (cao- en pensioenfondsstructuur voorlopig te complex voor EmmaLoont, en geen actieve focusbranche). De reeksen 29/39/59/69 en 37/44/66/77 zijn beide achterhaald.

**Emma voor Ondernemers** (live sinds 1 januari 2027) is het pakket voor elk vak zonder eigen branchepakket, van garage en fotograaf tot juwelier en kledingwinkel: dezelfde zes modules voor €69. Wie in een andere branche wil beginnen, hoeft dus niet meer los te stapelen.

**Samenstelling:** sinds 11 december 2026 bevatten de branchepakketten alle zes modules, ook Horeca (EmmaVindt) en alle drie EmmaCoacht. Bij installateurs is het sterkste argument dat omzet (CRM voor intekening) en kosten (boekhouding voor inkoop) vrijwel nooit in hetzelfde systeem zitten.

**Naamgeving:** `Emma voor [Branche]`, zoals een ondernemer zichzelf noemt — "Emma voor Salons" (dekt kappers, barbershops en schoonheidssalons), niet "Emma voor Haarverzorging" of "Emma voor Kapsalons".

Pakketten zijn marketing-bundels, geen aparte producten. Zelfde software, andere module-configuratie. **Salons, Horeca, Installateurs en Ondernemers zijn koopbaar** (`plans.purchasable = true` op prod, gemeten 2 januari 2027) en krijgen op de site de "Start 14 dagen gratis"-CTA; Emma Compleet toont "In ontwikkeling". De koopbaarheid staat als `purchasable` in `src/data/packages.ts` en volgt de `plans`-tabel; werk beide samen bij.

---

## 11. Naamgevingsregels

- Master brand: `emma` (kleine letters)
- Modules: CamelCase, Nederlands werkwoord — `EmmaBoekt`, `EmmaWaakt`, etc.
- Pakketten: `Emma voor [branche]`
- Geen Engels, geen afkortingen, geen versienummers in namen
- Uitbreiding: `EmmaPlant`, `EmmaLeest`, `EmmaRekent` — zelfde patroon

---

## 12. Tien merkregels (uit brandbook §19)

1. Wordmark altijd kleine letters — met de coral ronde punt. Nooit hoofdletters.
2. Logo uit de echte SVG-bestanden — crème op donker, inkt op licht. Nooit zelf nabouwen.
3. Payoff staat vast — "Jij doet je werk. Emma de rest." Geen varianten.
4. Eén domein — altijd www.emmastudio.nl, consequent gevoerd.
5. Eén accent per scherm — de module bepaalt de kleur. Geen regenboog.
6. RGB is de bron — digitaal RGB, druk CMYK uit de codes. Niet zelf omrekenen.
7. Respecteer de clearspace — minimaal de hoogte van de `e` rondom het logo.
8. Tutoyeren, altijd — je/jij, warm en helder, zonder jargon.
9. Ruimte boven volheid — liever wit dan een vol scherm. Rust is het merk.
10. Geen mascotte, geen sparkle — Emma is een rustige aanwezigheid, geen AI-cliché. Ze mag als getekende vrouw in één vaste aquarelstijl verschijnen, alleen in uitlegcontent (brandbook v2.1, zie §8); niet in productschermen en niet overal.

---

## 13. CSS-variabelen (globals.css — authoritative)

```css
--coral:       #EB5C43;
--coral-dark:  #E8462B;
--petrol:      #0E3D37;
--petrol-mid:  #15514A;
--inkt:        #1C1715;
--creme:       #FBF4EA;
--teal:        #16B79C;
--amber:       #FFB23E;

--m-boekt:    #16B79C;
--m-waakt:    #FFB23E;
--m-loont:    #4D6BF5;
--m-vindt:    #EB5C43;
--m-coacht:   #FF7FA3;
--m-ziet:     #9B6BE0;
--m-schrijft: #1FA4E0;
--m-promoot:  #FF4D2E;

--text:        #1C1715;
--text-muted:  #7C736A;
--border:      rgba(28,23,21,0.1);
--border-soft: rgba(28,23,21,0.06);
```

---

## 14. Projectstructuur

```
emmastudio/
├── public/
│   ├── logo-dark.svg       ← inkt op licht (primair)
│   ├── logo-light.svg      ← crème op donker (nav/footer)
│   ├── beeldmerk.svg
│   └── beeldmerk-coral.svg
├── src/app/
│   ├── globals.css         ← enige CSS-bron
│   ├── layout.tsx          ← metadata, viewport
│   └── page.tsx            ← homepage
```

GitHub: https://github.com/Toms-Ambitie/emmastudio-website  
Live: https://www.emmastudio.nl
