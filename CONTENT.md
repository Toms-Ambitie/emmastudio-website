# Een artikel toevoegen aan de kennisbank

Elk artikel op www.emmastudio.nl/kennisbank is één tekstbestand. Een nieuw artikel
plaatsen vraagt geen programmeerwerk: je zet een tekstbestand en een beeld in de
juiste map, en de site doet de rest. Het artikel komt vanzelf op /kennisbank, op de
homepage (als het een van de drie nieuwste is), in de sitemap, in llms.txt en in de
kennis van de chatbot.

## In het kort

1. Schrijf je artikel in een bestand `content/kennisbank/<slug>.md`.
2. Zet het beeld in `public/kennisbank/`.
3. Open een pull request. Vercel maakt vanzelf een preview waarop je het artikel ziet.
4. Na akkoord van Tom gaat het live.

De **slug** is het laatste stuk van het webadres: kleine letters, cijfers en
koppeltekens. Het artikel `content/kennisbank/doelen-2027-elke-maand-bijhouden.md`
staat op www.emmastudio.nl/kennisbank/doelen-2027-elke-maand-bijhouden.

## Het bestand

Een artikel bestaat uit twee delen: bovenaan de gegevens (de *frontmatter*, tussen
twee regels met `---`), daaronder de tekst.

```markdown
---
titel: Zo houd je je doelen elke maand bij
metatitel: Doelen bijhouden als ondernemer | EmmaStudio
metabeschrijving: Een jaardoel dat je één keer per jaar bekijkt, is een wens. Zo knip je het op in maanden.
slug: doelen-elke-maand-bijhouden
auteur: Het team van Emma
publicatiedatum: 2027-01-15
categorie: Grip op cijfers
beeld: doelen-elke-maand-bijhouden.jpg
module: waakt
verder-lezen:
  - /modules/waakt | EmmaWaakt om je cijfers wekelijks te volgen
  - /vergelijk | de vergelijking met een eigen spreadsheet
---

Eerste alinea van je artikel.

## Een tussenkop

Nog een alinea, met **vet**, *cursief* en een [link naar EmmaWaakt](/modules/waakt).
```

### Velden die er altijd in moeten

| Veld | Wat je invult |
|---|---|
| `titel` | De kop boven het artikel. |
| `metatitel` | De titel die Google en het browsertabblad tonen. Eindig met ` · Emma` of ` \| EmmaStudio`. |
| `metabeschrijving` | Eén of twee zinnen. Staat onder de kop, op de kaart in het overzicht en in Google. |
| `slug` | Precies gelijk aan de bestandsnaam zonder `.md`. |
| `auteur` | Bijvoorbeeld `Het team van Emma` of `Emma van EmmaStudio`. |
| `publicatiedatum` | Als `JJJJ-MM-DD`, bijvoorbeeld `2027-01-15`. De site toont "15 januari 2027". |
| `categorie` | Het label boven de titel, bijvoorbeeld `Grip op cijfers`, `Personeel` of `Lancering`. |
| `beeld` | Alleen de bestandsnaam van het beeld in `public/kennisbank/`. |
| `module` | Bij welke module het artikel hoort: `boekt`, `waakt`, `loont`, `vindt`, `coacht`, `ziet`, `schrijft` of `promoot`. Bepaalt het icoon en de kleur. |

### Velden die je mag weglaten

| Veld | Wat het doet | Als je het weglaat |
|---|---|---|
| `beeldpositie` | Welk deel van het beeld in beeld blijft, bijvoorbeeld `center 20%` bij een staand portret, zodat het gezicht niet wegvalt. | Het midden van het beeld. |
| `beeldalt` | Korte beschrijving van het beeld voor wie het niet ziet (alt-tekst) boven het artikel. | Het beeld telt als versiering. |
| `sectie` | `kennisbank` (uitleg, tijdloos) of `blog` (verhaal over Emma zelf). | `kennisbank` |
| `leestijd` | Aantal minuten, als getal: `4`. | De site rekent het uit. |
| `accentkleur` | Een eigen kleur voor stip en kaart, bijvoorbeeld `#AE8232`. | De vaste kleur van de module. |
| `verder-lezen` | Links onder het artikel. Eén per regel: `  - /pad \| linktekst`. | Geen links. |
| `verder-lezen-intro` | Het zinnetje voor die links, bijvoorbeeld `Meer weten? Bekijk`. | `Meer hierover:` |
| `volgorde` | Alleen nodig als twee artikelen dezelfde datum hebben: het laagste getal komt bovenaan. | Op alfabet. |
| `concept` | `ja` haalt het artikel van de site zonder het weg te gooien. | `nee` |
| `uitgelicht` | `ja` of `nee`. | `nee` |

Staat er een dubbele punt in een waarde, dan mag je de hele waarde tussen dubbele
aanhalingstekens zetten (`titel: "Doelen: zo doe je dat"`). Hoeft niet, maar zo
toont GitHub het bestand netjes.

### De tekst

| Je schrijft | Je krijgt |
|---|---|
| Een gewone alinea, met een lege regel ertussen | Een alinea |
| `## Tussenkop` | Een tussenkop |
| `### Kleinere kop` | Een kleinere tussenkop |
| `**vet**`, `*cursief*` | **vet**, *cursief* |
| `[linktekst](/modules/waakt)` | Een link |
| Regels die beginnen met `- ` | Een opsomming met vinkjes |
| Regels die beginnen met `1. `, `2. ` | Een genummerde lijst |
| `> Een zin die eruit springt` | Een groot citaat in de kleur van het artikel |
| `::: notitie`, de tekst, dan `:::` op een eigen regel | Een kader met een notitie |
| `---` op een eigen regel | Een scheidingslijn |
| Een tabel: kopregel `\| Kop \| Kop \|`, dan `\|---\|---\|`, dan de rijen | Een tabel die op een telefoon zelf zijwaarts schuift, niet de hele pagina |

Gebruik geen kop met één `#`: de titel komt uit de frontmatter.

## Het beeld

- Zet het in `public/kennisbank/`, bij voorkeur met de slug als naam:
  `public/kennisbank/doelen-elke-maand-bijhouden.jpg`.
- JPG (of PNG/WebP), 1920 pixels breed, geoptimaliseerd (liefst onder de 400 kB).
- Documentaire stijl, natuurlijk licht, rustige compositie, nooit tekst of logo's
  in beeld. Emma als getekende vrouw mag alleen in uitlegcontent, in de vaste
  aquarelstijl uit Drive (zie CLAUDE.md §8).
- Is het beeld staand, vul dan `beeldpositie` in.

## Wat de build controleert

Bij elke preview en elke livegang wordt elk artikel gecontroleerd. Klopt er iets
niet, dan mislukt de preview en staat in de buildlog welk bestand en welke regel.
De build stopt als:

- de frontmatter onvolledig is, een veld onbekend is (tikfout) of de slug niet gelijk
  is aan de bestandsnaam;
- de publicatiedatum geen echte datum is;
- het beeld niet in `public/kennisbank/` staat;
- de payoff in een variant staat. Hij is altijd precies: **Jij doet je werk. Emma de rest.**
- er een bedrag staat dat niet klopt met de prijzen in de site (bijvoorbeeld
  "EmmaLoont kost €24" terwijl EmmaLoont €19 kost), een bedrag bij een module die nog
  in ontwikkeling is, of het woord "korting" of "je bespaart";
- er staat dat Emma loonstroken maakt, het loon uitrekent of loonkosten boekt (besluit
  15-12-2026; ontkennen mag, zie `src/data/loonBewaking.ts`);
- er een lang gedachtestreepje (— of –) in staat. Schrijf met een komma, dubbele punt
  of haakjes.

De vaste feiten staan in CLAUDE.md (§5 toon, §9 prijzen en feitenregels). Kort:
tutoyeren, geen uitroeptekens, geen bedrag of percentage zonder openbare bron.

## Een artikel inplannen

Zet een datum in de toekomst. Het artikel staat dan klaar, maar is nergens te zien
tot die dag: niet in de lijst, niet in de sitemap, niet voor de chatbot. Op de dag
zelf verschijnt het vanzelf, zonder nieuwe livegang.

## Een artikel van de site halen

Zet `concept: ja` in de frontmatter. Het bestand blijft bewaard, maar het artikel
staat nergens meer: niet in de lijst, niet in de sitemap, niet voor de chatbot, en
de eigen URL geeft 404. Stond het al online, zet dan ook een verwijzing in
`next.config.ts` (`redirects`), zodat oude links ergens uitkomen.

## Aanleveren via GitHub (voor marketing)

Je hebt alleen een browser nodig.

1. Ga naar github.com/Toms-Ambitie/emmastudio-website.
2. Open de map `content/kennisbank` en kies **Add file → Create new file**. Noem het
   `<slug>.md` en plak je artikel erin (begin met een bestaand artikel als voorbeeld).
3. Kies onderaan **Create a new branch for this commit and start a pull request**,
   geef de tak een naam als `artikel/doelen-elke-maand` en klik **Propose new file**.
4. Upload in dezelfde tak het beeld: kies linksboven in GitHub je tak
   (`artikel/...`) in plaats van `main`, ga naar `public/kennisbank`, kies
   **Add file → Upload files**, sleep het beeld erin en kies bij het opslaan
   **Commit directly to the `artikel/...` branch**.
5. Maak de pull request aan. Binnen een paar minuten zet Vercel er een reactie bij
   met een link naar de preview. Daar zie je het artikel op
   `/kennisbank/<slug>`, precies zoals het live komt.
6. Iets aanpassen? Bewerk het bestand in dezelfde tak (potloodje in GitHub); de
   preview werkt zichzelf bij.
7. Tom kijkt mee en voegt de pull request samen. Dan staat het artikel live.

Faalt de preview, open dan in de Vercel-reactie de buildlog. Bovenaan staat in gewone
taal wat er mis is, met de naam van je bestand.
