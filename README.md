
# Min vecka

## Om appen

Min vecka är en TypeScript-applikation där användaren kan se evenemang och spara dem till en personlig veckoplanering.

Appen visar titel, kategori, datum, plats och biljettstatus. Det går att spara och ta bort evenemang, och valen finns kvar efter omladdning eftersom de sparas i webbläsarens `localStorage`.

Den sparade veckan sorteras kronologiskt. Appen varnar om två evenemang överlappar i tid. Om ett evenemang saknar sluttid visas också en varning eftersom en eventuell tidskrock inte kan kontrolleras.

**Publicerad version:** Inte publicerad ännu. GitHub Pages behöver konfigureras innan det finns en fungerande publik URL.

### Köra projektet lokalt

1. Klona repot.
2. Installera beroenden med `npm install`.
3. Starta utvecklingsservern med `npm run dev`.
4. Kontrollera TypeScript och ESLint med `npm run check`.
5. Bygg projektet med `npm run build`.

## Plan

Min plan var att först förstå datans struktur och skapa egna TypeScript-typer. Därefter arbetade jag med att:

1. Hämta och validera evenemangsdata från JSON-filen.
2. Visa evenemangen i gränssnittet.
3. Låta användaren spara och ta bort evenemang.
4. Spara användarens val i `localStorage`.
5. Visa den sparade veckan i tidsordning och kontrollera överlappningar.
6. Hantera felaktig data, laddningslägen och tomma listor.

Under utvecklingen behövde jag anpassa typer och importer när projektets struktur förändrades. Jag förbättrade också valideringen så att felaktig data från både JSON-filen och `localStorage` kan hanteras utan att användas som om den vore giltig.

## Typerna i min app

Jag använder egna typer för att beskriva evenemang och den data som appen arbetar med. Det gör det tydligare vilka värden som är tillåtna och hjälper TypeScript att upptäcka fel under utvecklingen.

### Datans väg

Evenemangsdata hämtas från JSON-filen med `fetch`. Eftersom data från en extern källa inte automatiskt är säker behandlas den som `unknown` innan den valideras.

Funktionen `parseList` kontrollerar att svaret innehåller en evenemangslista och skickar varje objekt vidare till `parseEvent`. Där kontrolleras egenskaperna och biljettinformationen omvandlas till den diskriminerade unionen `Ticket`: `free`, `paid` eller `sold-out`.

När datan har godkänts får den typen `Event` och används i appens state och rendering.

Sparade evenemang hämtas från `localStorage`. Även den datan behandlas som `unknown` och kontrolleras med `parseSavedList` innan den används. Ett sparat evenemang har typen `SavedEvent`, som bygger vidare på `Event` och lägger till egenskapen `savedAt`.

### De sju delarna

**1. Egna typer**

Jag använder egna typer för bland annat `Event`, `SavedEvent` och `Ticket`. Jag använder `type` eftersom jag behöver union types och vill kunna kombinera typer.

**2. Diskriminerad union**

`Ticket` är en diskriminerad union med varianterna `free`, `paid` och `sold-out`. Jag använder `switch` för att hantera varianterna. Funktionen `assertNever` används för att kontrollera att alla möjliga varianter hanteras.

**3. Type guards**

Jag använder egna type guards, exempelvis `isCategory` och `isTicket`, för att kontrollera data som kommer in som `unknown`. Efter kontrollen kan TypeScript förstå vilken typ datan har.

**4. Import type**

Jag använder `import type` när jag importerar typer från andra filer. Det visar att importen bara används för typkontroll och inte som vanlig JavaScript-kod.

**5. Intersection type**

`SavedEvent` använder intersection type (`&`) för att kombinera `Event` med egenskapen `savedAt`. På så sätt kan ett sparat evenemang återanvända den vanliga evenemangstypen och samtidigt innehålla extra information.

**6. Generics**

Jag har skapat den generiska funktionen `parseArray<T>`. Den används både för att validera vanliga evenemang och sparade evenemang. Samma funktion kan därför återanvändas med olika typer utan att typinformationen försvinner.

**7. Utility types**

Jag använder `Pick` för att skapa `EventPreview`, som bara innehåller de egenskaper som behövs vid rendering. Jag använder också `Record` för att koppla varje `ButtonState` till en knapptext.

### tsconfig.json

Jag använder flera inställningar för att göra TypeScript-koden striktare:

- `strict`: aktiverar strikt typkontroll och hjälper till att upptäcka potentiella fel.
- `noEmit`: gör att TypeScript kontrollerar koden utan att skapa JavaScript-filer.
- `noUnusedLocals`: upptäcker deklarerade variabler och importer som inte används.
- `noUnusedParameters`: upptäcker parametrar som inte används.
- `verbatimModuleSyntax`: gör skillnaden mellan vanliga importer och `import type` tydligare.

## Reflektion

Under utvecklingen fick jag flera TypeScript-fel när jag ändrade från startprojektets gamla typer till egna typer för evenemang. Bland annat fick jag TS2305 eftersom vissa filer fortfarande importerade gamla typer, och TS2339 eftersom jag försökte använda egenskaper som inte fanns i de nya typerna. Jag löste problemen genom att uppdatera importer, anpassa datatyperna och kontrollera att jag validerade data innan jag använde den.

Jag upptäckte också ett problem med hjälp av webbläsarens DevTools. Varningsmeddelandet om tidsöverlappningar försvann när listan med sparade evenemang renderades om. Orsaken var att `replaceChildren` ersatte innehållet i listan. Jag löste det genom att flytta varningsmeddelandet utanför listan.

Nästa gång skulle jag lägga mer tid på att planera datatyperna och strukturen innan jag börjar programmera. Jag märkte att ändringar i en typ kunde påverka flera filer. En tydligare plan från början hade gjort utvecklingen mer effektiv.
