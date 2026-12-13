# Wekelijkse waarheidscontrole en lanceringen

De routine doet drie dingen met één query: kijken of de site nog klopt, en
reageren op de twee gebeurtenissen die een lancering zijn.

## Wat er bij een lancering gebeurt

**Een cao komt erbij** (een `cao_versie` gaat naar `actief`): de routine werkt
`cao.ts` bij en schrijft een artikel in de trant van "EmmaStudio nu ook voor
[branche]".

**Een module gaat live** (`plans.purchasable` wordt true): de routine zet
`MODULE_STATUS` om en schrijft een uitgebreid artikel over die module.

### De grendel op wat er beweerd mag worden

Dit is de reden dat de query meer ophaalt dan alleen namen. Gemeten op
10 augustus 2026 staat de enige actieve cao, Kappersbedrijf, in de database als
`onvolledig = true`:

- 29 loontabellen overgeslagen omdat er geen bedragen in de bron stonden
- bij 428 regels vermeldt de bron niet of het maand- of uurbedragen zijn
- bij alle 470 regels ontbreekt de urenbasis
- geen pensioenfonds en geen ziektepercentages ingevuld

De loontabellen zijn dus bruikbaar (470 regels, 38 uur, maandbedragen), maar
"de cao is volledig geïntegreerd" is niet waar te maken. Een routine die die
zin automatisch publiceert zodra een cao op actief springt, zou precies het
probleem opnieuw invoeren dat de rest van dit document beschrijft, alleen dan
elke week opnieuw en zonder dat iemand meekijkt.

Daarom leest de routine `onvolledig`, `pensioen`, `ziekte` en het aantal
loonregels mee, en mag hij "volledig ingelezen" alleen schrijven als die
allemaal goed staan. Anders schrijft hij dat de loontabellen erin zitten, en
meldt hij in de PR wat er leeg was. Bij nul loonregels schrijft hij helemaal
geen artikel, want dan is er iets mis met de data en is er niets te vieren.

### Hoe de routine weet welk artikel er nog mist

Niet aan de hand van wat er in de data veranderd is. Dat lijkt logisch en het is
fout: de routine werkt `cao.ts` bij én schrijft de artikelen. Rondt Tom vijf
cao's tegelijk af en schrijft de routine er twee, dan staan alle vijf daarna in
`cao.ts` en zijn de andere drie de week erna niet meer "nieuw". Die krijgen dan
nooit een artikel.

De achterstand komt daarom uit de artikelen zelf (`content/kennisbank/*.md`,
zie `CONTENT.md`): bestaat er al een artikel over
deze branche of deze module? Zo niet, dan staat hij op de lijst, hoe lang
geleden de data ook veranderd is. Dat overleeft een overgeslagen week en een
mislukte run.

Maximaal twee artikelen per run, de rest volgende week. Liever twee goede
stukken dan vijf haastige, en het houdt de leesstapel voor Tom behapbaar.

### Waar het naartoe gaat

**De routine gaat nooit zelf naar `main`** (besluit Tom, 13 december 2026). Dat
geldt voor alles: een nieuw artikel, een feitcorrectie in een bestaand artikel,
een cijfer. Elke wijziging komt op een eigen tak (`claude/lancering-<onderwerp>`
of `claude/feitcontrole-<datum>`) met een pull request naar `main`. Vercel maakt
bij de push vanzelf een preview; marketing kijkt die na, en pas na go van Tom
wordt de pull request samengevoegd. De routine voegt nooit zelf samen en zet
geen automatisch samenvoegen aan.

### Wat de routine nooit belooft

Adviezen van EmmaWaakt, duidingen van EmmaZiet en gespreksaanzetten van
EmmaCoacht gaan langs een automatische adviespoort (besluit Tom 9 oktober 2026,
migraties `20270217100000` en `20270324110000`, op prod gemeten 13 december
2026). Wat de poort niet goedkeurt, krijgt de ondernemer niet te zien. Er kijkt
geen mens van EmmaStudio naar, dus geen artikel belooft "door een mens
nagekeken". De vaste kern: "Elk advies gaat eerst langs een automatische
controle. Wat die niet goedkeurt, krijg je niet te zien. Er leest niemand van
EmmaStudio mee in je cijfers of gesprekken."

## Waarom de controle bestaat

Deze site heeft één terugkerend probleem gehad: teksten die iets beweerden wat
de code of de database niet deed. Het meeste is opgelost door af te leiden in
plaats van over te typen, maar drie dingen blijven een met de hand bijgehouden
kopie van een databasestand die daarbuiten om verandert:

| Bestand | Kopieert | Wat er misgaat als het verouderd raakt |
|---|---|---|
| `src/data/cao.ts` | actieve cao-versies op prod | Emma vertelt een ondernemer dat zijn cao er niet in zit terwijl dat wel zo is, of andersom |
| `src/data/modules.ts` (`MODULE_STATUS`) | `plans.purchasable` op prod | een module die te koop is heet "In ontwikkeling", of een module die niet bestaat lijkt beschikbaar |
| `src/data/kennis/index.ts` | pakketstatus | "Geen enkel pakket is op dit moment te koop" klopt niet meer |

`cao.ts` is de gevaarlijkste, want die voedt zowel de EmmaLoont-pagina als de
kennisbasis van de chatbot.

## Hoe hij draait

Routine `trig_019T7csAahq5USKHpYcy8VAU`, elke maandag 09:12 Nederlandse tijd,
in een verse sessie. Sinds december 2026 doet hij geen Supabase-aanroep meer:
hij leest de gemeten stand uit `src/data/` en meet niet zelf. Wat hieronder over
de ene query en de tik op de telefoon staat, is de geschiedenis van die keuze.

**Over de goedkeuringen.** Elke aanroep van een connector-tool vraagt om
akkoord op de telefoon. In de eerste opzet deed de controle zes losse queries,
dus zes keer tikken. De opdracht hieronder doet er nog maar **één**: alle drie
de controles zitten in één `union all`. Dat is de reden dat die query er zo
uitziet, en dat de opdracht zo nadrukkelijk zegt niet verder te vragen.

Wil je ook die ene tik kwijt, dan is de enige weg om de connector te laten
staan en in plaats daarvan een lees-only databasegebruiker in de omgeving te
zetten, zodat de controle via `curl` kan. Dat werkt, maar het zet een sleutel
op een plek waar er nu geen staat. Zolang één tik per week acceptabel is, niet
doen.

Een webhook of API-aanroep verandert hier niets aan: dat bepaalt alleen wát de
routine start, niet wat de gestarte sessie mag. De goedkeuringsvraag komt van
de rechten van die sessie, niet van de aanleiding.

**Mailmelding staat bewust uit.** Dat is een keuze van Tom, niet iets dat
vergeten is; zet hem niet "behulpzaam" weer aan. Dat kan omdat de melding
niet nodig is om te weten of de controle gedraaid heeft: de
goedkeuringsvraag op de telefoon is zelf het teken van leven. Komt die op
maandagochtend niet, dan is er iets mis met de routine. Vindt de controle een
verschil, dan blijkt dat uit een tak met een pull request; vindt hij niets,
dan hoort er ook niets te gebeuren.

## De opdracht

De volledige opdracht staat in de routine zelf (`trig_019T7csAahq5USKHpYcy8VAU`,
te vinden onder Scheduled op claude.ai). Hij is te lang om hier woordelijk te
herhalen zonder dat de twee versies uit elkaar gaan lopen, en dat is precies de
fout die dit document beschrijft.

Wat je moet weten om hem te kunnen beoordelen:

1. Eén Supabase-aanroep, met een `union all` die de cao-status, de
   volledigheidsvelden, het aantal concepten en alle plannen in één keer
   ophaalt. Meer aanroepen betekent meer tikken op de telefoon.
2. Stap 1 is de vaste controle, stap 2 de cao-lancering, stap 3 de
   modulelancering.
3. De grendel op de beweringen staat hierboven beschreven.
4. Nooit zelf naar `main`: alles via een tak, een pull request en een preview,
   en pas na go van Tom samengevoegd.

## Laatste meting (historisch)

10 augustus 2026, met de hand nagemeten en gelijk aan wat er in de code staat:

- **Cao:** één actief (Kappersbedrijf), 28 concept, 16 verouderd
- **Modules koopbaar:** boekt, waakt, ziet, vindt, loont. Niet: coacht,
  schrijft, promoot
- **Pakketten:** alle vier `purchasable=false, active=false`
