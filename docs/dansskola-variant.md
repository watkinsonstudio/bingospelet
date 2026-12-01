# Tillägg: Dansskolans kalender (egen variant)

> **Fristående tillägg till [projektbeskrivning-julkalender.md](projektbeskrivning-julkalender.md).**
> Projektbeskrivningen beskriver julkalendern som den är byggd för Skultuna IS.
> Det här dokumentet beskriver **varianten för en dansskola**: vad som är bestämt, vad
> som är öppet och hur arbetet ska göras. Det är skrivet för att en ny session ska
> kunna börja direkt utifrån det.
>
> Skrivet 1 december 2026. Inget av detta är byggt än.

---

## Innehåll

- [A. Startprompt till en ny session](#a-startprompt-till-en-ny-session)
- [B. Mål och ramar](#b-mål-och-ramar)
- [C. Beslut hittills](#c-beslut-hittills)
- [D. Öppna frågor (skickade till dansskolan)](#d-öppna-frågor-skickade-till-dansskolan)
- [E. Teknisk plan](#e-teknisk-plan)
- [F. Arbetsordning i faser](#f-arbetsordning-i-faser)
- [G. Fallgropar](#g-fallgropar)
- [Bilaga 1: Dansskolans kurser](#bilaga-1-dansskolans-kurser)
- [Bilaga 2: Personalen (till Ledartoppen)](#bilaga-2-personalen-till-ledartoppen)

---

## A. Startprompt till en ny session

Klistra in det här som första meddelande i en ny Claude Code-session på repot:

```
Vi ska bygga en variant av julkalendern för en dansskola, på en egen gren.
Läs först docs/dansskola-variant.md (det här är planen) och sedan
docs/projektbeskrivning-julkalender.md (hur julkalendern är byggd).

- Skapa grenen från den gren där de här dokumenten ligger och jobba bara där.
  Skultuna IS-versionen på huvudgrenen ska inte påverkas.
- Börja med fas 1 i avsnitt F. Kör npm install och npm test först så att du vet
  att allt är grönt innan du ändrar något.
- Där dansskolan inte har svarat än: använd antagandena i avsnitt C, samla dem i
  en konfigurationsfil och markera dem med "ANTAGANDE" så att de är lätta att byta.
- Skriv svenska i gränssnittet, i samma ton som julkalendern.
```

---

## B. Mål och ramar

- **Vad:** en digital kalender i mobilen för en dansskola: en dansutmaning om dagen i
  tre nivåer, poäng, gemensamma mål per stil och topplistor. Samma motor som
  julkalendern, nytt innehåll och nytt utseende.
- **Var:** en egen gren i det här repot. Den driftas som ett **eget Vercel-projekt**
  med **eget Supabase-projekt**. Ingenting delas med Skultuna IS-versionen: inga
  nycklar, ingen databas, ingen trupplista.
- **Period:** troligen advent (1–24 december), men det är inte bekräftat (fråga 2).
  Bygg så att datum och antal luckor går att ändra på ett ställe.
- **Målgrupp:** barn från 2 år (med förälder), ungdomar, vuxna, tävlingsdansare och
  vuxna på drop-in-träningspass, samt personalen.

---

## C. Beslut hittills

Beslutat med användaren. Markerat med *(antagande)* där dansskolan ska bekräfta.

### C.1 Lag = stil

Kurserna är för små och för splittrade för att vara lag. Stilen är det man känner sig
hemma i, så **varje stil är ett lag** med ett eget gemensamt mål (motsvarigheten till
julgranen):

| Lag | Barn och ungdom | Vuxna |
| --- | --- | --- |
| **Disco & Slow** | Disco 6–15, Slow, tävlingsgrupper i disco och slow | Disco U/V, Disco All Stars, TG Ember, TG Royal Aura |
| **HipHop & Battle** | HipHop 6–15, TG HipHop + Battle | HipHop V (N och F/M), HipHop Alla M+/A |
| **Jazz, Commercial & Performing Arts** | Balett-Jazz, Performing Arts 10–15, TG Performing Arts | Performing Arts U/V, Commercial/Jazz Funk *(antagande)*, Feminine Vibe *(antagande)*, TG Jazz Grupp Rain |
| **Dansmix & Träning** | – | Latin Flow, Dance Energy, Dance Combo, Cha-Cha & Cheers, Mix It Up |
| **Barndans** | Dance Kids Mini, Dance Kids, Balett-Jazz Kids (förälder och barn tillsammans) | – |

- Slow ligger med Disco *(antagande)*.
- Tävlingsgrupperna är en del av sin stil, inte egna lag *(antagande, fråga 5)*.
- Den som går i flera stilar räknas i alla sina lag. Det fungerar redan, som när en
  person fanns i flera lag i julkalendern (`src/domain/linkedPlayers.ts`).

### C.2 Tävling inom och mellan stilarna

- **Inom stilen:** en topplista per åldersgrupp, så att barn aldrig tävlar mot vuxna.
  Grupper: *Barn* (6–10), *Junior* (11–15), *Vuxen* (U/V och V). Barndans har
  ingen topplista, bara det gemensamma målet *(antagande)*. U/V räknas som Vuxen
  *(antagande, fråga 6)*.
- **Mellan stilarna: Stilkampen.** Den räknar **andelen** av stilens dansare som är med,
  inte totalpoäng. Annars vinner alltid den största stilen. Förslag på mått: snittet över
  de luckor som öppnats av *(antal i stilen som klarat luckan / antal dansare i stilen)*.
- **Ledartoppen:** en egen topplista för **personalen** (lärare, instruktörer, coacher,
  kanske reception och assistenter, se fråga 11). Fler kan tillkomma. Personalens
  luckor räknas inte i stilarnas mål eller topplistor, precis som för ledarna i julkalendern.
- **Ingen Vuxentopp.** Användaren har uttryckligen valt bort en gemensam topplista för
  vuxna elever. Vuxna tävlar i sin stil och i Vuxen-gruppen där.

### C.3 Lägre tröskel för målet

Julkalenderns regel, att ett ljus tänds när minst hälften av laget klarat luckan, blir
för svår i stora lag. Med 60 dansare krävs 30 varje dag. Använd i stället en
**konfigurerbar andel**, förslagsvis en tredjedel *(antagande)*, och prova i betan.

### C.4 Nivåer och åldrar i texterna

- Tre nivåer med samma poäng som förut: 1, 2 och 3 poäng, plus 1 för samma dag. Namnen
  kan bli Lätt/Medel/Svår eller skolans egna *(fråga 14)*.
- Texterna anpassas efter **grupp** i stället för julkalenderns sex åldrar: *Barndans*
  (lek med förälder), *Barn*, *Junior* och *Vuxen*.
- **Gemensamma luckor med stilvarianter** rekommenderas framför helt egna luckor per stil.
  Ett exempel är luckan "Isolationer": groove i hiphop, kick-ball-change i disco,
  förberedelse för piruett i jazz. Det ger mindre text och en rättvisare Stilkamp.
  Det är inte bestämt om variationen ska vara per stil, per grupp eller båda; börja
  med per grupp och bygg så att stil kan läggas till.

### C.5 Övrigt

- **Inloggning** som i julkalendern: grupp-kod, namnval och personlig kod. Deltagarna i
  Dansmix & Träning har ingen klasslista och lägger till sig själva med lagets kod
  (självregistreringen finns redan).
- **Film är viktigare än i fotbollskalendern.** Danssteg syns dåligt på stillbild.
  Planera för ett kort klipp per lucka (`src/assets/advent/lucka-NN.mp4` hittas redan
  automatiskt), helst inspelat av lärarna.
- **GDPR:** samma snåla upplägg. Bara förnamn och första bokstaven i efternamnet, inga
  kontaktuppgifter. Inga elever i bild utan samtycke.
- **Värvning:** en lucka kan kopplas till skolans "gratis prova" och "värva en vän",
  till exempel *ta med en kompis på ett pass* *(fråga 17)*.

---

## D. Öppna frågor (skickade till dansskolan)

Svaren avgör det som är markerat *(antagande)* ovan. Fyll i svaren här när de kommer.

| # | Fråga | Svar |
| --- | --- | --- |
| 1 | Vad vill ni helst få ut av kalendern (igång under uppehållet, gemenskap, värva nya, boka nästa termin)? | |
| 2 | Vilken period? Advent eller annan? När har ni uppehåll? | |
| 3 | Kalenderns namn? Grafisk profil (logga, färger, typsnitt)? | |
| 4 | Stämmer de fem lagen? Var hör Feminine Vibe och Commercial/Jazz Funk hemma? | |
| 5 | Ska tävlingsgrupperna synas som något eget? | |
| 6 | Räknas U/V-grupperna som ungdom eller vuxen? | |
| 7 | Antal elever per stil och totalt? Hur många går i mer än en stil? | |
| 8 | Ska Barndans (2–5 år) vara med, med luckor för förälder och barn? | |
| 9 | Ska deltagarna på träningspassen vara med? | |
| 10 | Hur mycket tävling: topplistor per åldersgrupp, Stilkamp, eller bara gemensamma mål? | |
| 11 | Vilka ska vara med i Ledartoppen? All personal eller bara lärare, instruktörer och coacher? Kan det bli fler? | |
| 12 | Priser (till vinnande stil, utlottning)? | |
| 13 | Vill lärarna ta fram en eller två luckor var? Vem granskar? | |
| 14 | Nivåer: Lätt/Medel/Svår eller N/F/M/A? | |
| 15 | Kan lärarna spela in korta klipp (10–30 s)? | |
| 16 | Övningar som inte ska vara med (riskabelt hemma)? | |
| 17 | Koppla in "gratis prova" och "värva en vän"? | |
| 18 | Elevlista: export med förnamn, initial, kurs och födelseår? Eller ska eleverna lägga till sig själva? | |
| 19 | Hur når ni elever och föräldrar? Vem skickar koder och påminnelser? | |
| 20 | Kontaktperson som sköter ledarvyn? | |
| 21 | När ska den vara klar? Vilka kan testa en förhandsversion? | |

---

## E. Teknisk plan

Utgångspunkten är julkalenderns kod. Se projektbeskrivningen, avsnitt 5–8.

### E.1 Princip: byt texter, inte namn i koden

Behåll de interna namnen (`Team`, `Player`, `role: 'coach'`, `AdventDoor`,
`advent_*`-tabellerna) och byt bara det som syns i gränssnittet: *lag → stil,
spelare → dansare/elev, ledare/coach → lärare, julgran → stilens mål*. Det håller
ändringarna små, och testerna och migreringarna fortsätter att gälla. Samla ord och
inställningar i en ny fil, t.ex. `src/data/school.ts`.

### E.2 Ta bort sommarbingon

Varianten behöver inte sommarbingon. Ta bort den i en egen fas, med testerna gröna
efter varje steg:

- Vyerna `src/screens/MyCardScreen.tsx`, `TeamCardScreen.tsx`,
  `LeaderboardScreen.tsx` och `FinalScreen.tsx`.
- Komponenterna `BingoBoard.tsx`, `TaskSheet.tsx` och `TeamCellSheet.tsx`.
- `src/domain/board.ts` och de delar av `scoring.ts` som bara bingon använder.
  **Behåll `teamThreshold`**, som julkalendern använder i `src/domain/advent.ts`;
  den ska ändå göras om till en andel (C.3).
- `Week`, `Task` och `Entry` i `src/data/types.ts`, och motsvarande metoder i
  `BingoRepository` (`completeCell`, `clearCell`, `setWeekStatus`, `createWeek`,
  `updateTask`, `setFinalUnlocked`), i både `repository.ts` och
  `supabaseRepository.ts`.
- Tabellerna `weeks`, `tasks` och `entries` i `supabase/schema.sql` och
  `scripts/gen-seed-sql.ts`.
- Flaggorna `ADVENT_ALWAYS` och `SUMMER_BINGO` i `src/lib/today.ts` och
  `src/lib/features.ts`, och grenarna i `App.tsx` som bara finns för bingon.
- `src/components/exerciseArt.tsx` används även av luckbladet (`DoorSheet.tsx`).
  Ta bort fältet `art` eller byt till dansillustrationer, men gör det medvetet.
- Mappen `signe-skogens-vaktare/`, som inte hör till projektet.
- Lägg till ett migreringssteg i `src/data/localStore.ts` (höj `SEED_VERSION` i
  `seed.ts`) eller börja om på en ny lagringsnyckel, eftersom det är en ny app.
  Ny nyckel är enklast.

### E.3 Ändringar i logiken

| Vad | Var | Ändring |
| --- | --- | --- |
| Grupper i stället för åldrar | `src/domain/ageBands.ts`, `src/data/adventBands/` | `AgeBandId` blir t.ex. `'knatte' \| 'barn' \| 'junior' \| 'vuxen'`, med en textfil per grupp. Gruppen styr både texterna och vilken topplista man hamnar i. |
| Tröskel som andel | `teamThreshold` i `src/domain/scoring.ts` (används av `litDoors` i `advent.ts`) | `ceil(antal × ANDEL)`, med andelen i `school.ts`. Uppdatera guiden (`AdventGuide.tsx`), som räknar ut siffran. |
| Topplista per grupp | `buildAdventLeaderboard` i `advent.ts`, `TeamTree` i `components/advent/Boards.tsx` | Filtrera på grupp, med flikar eller väljare för Barn, Junior och Vuxen. |
| Stilkampen | Ny ren funktion i `advent.ts` + ny flik i `AdventScreen.tsx` | Deltagarandel per lag, se C.2. Skriv tester först. Supabase-läget hämtar i dag bara det visade lagets resultat (`refresh(teamId)`), så Stilkampen behöver ett eget, trafiksnålt anrop, likt `refreshAdventEntries`. |
| Ledartoppen för personalen | `LeadersBoard` i `Boards.tsx` | Finns redan. Personal blir `role: 'coach'` i sina stilar. Personal utan egen stil (reception, assistenter) läggs i ett eget lag *Personalen*, som Styrelsen i Skultuna (`EXTRA_TEAMS` i `scripts/build-roster.py`). Samma person i flera stilar länkas med `person:`. |
| Plats-etiketten | `AdventPlace` i `types.ts` | Byt värden, t.ex. `hemma` / `i salen` / `med en kompis` / `överallt`, eller ta bort. Platsikonerna heter `place-*.webp`. |
| Maskot | `src/domain/mascot.ts`, `useMascot` | Ny maskot. Variant per grupp eller en enda; utan yngre bilder visas standardbilden automatiskt. |
| Datum och antal luckor | `ADVENT_DAYS`, `doorDateKey`, `adventEndKey`, `todaysDoor` i `advent.ts`; `ADVENT_YEAR` i `adventSeed.ts`; `firstAdvent` och `isChristmasByDate` i `lib/today.ts`; datumlistan `BETA_DATES` i `AdventScreen.tsx` | Om perioden inte blir advent: gör startdatum och antal dagar till inställningar i `school.ts`. Rutnätet (`DOOR_ORDER`, lucka 24 dubbelt bred) bygger på 24 luckor. |
| Innehåll | `src/data/adventSeed.ts` | 24 nya luckor enligt skrivreglerna i projektbeskrivningen, avsnitt 4.3. "I rad" byts mot något dansigt, t.ex. "utan att tappa takten". |

### E.4 Utseende

- **Designsystemet byts.** `src/styles/skultuna-is/tokens.css`, `src/styles/skultuna-is.css`
  (stor fil, ca 1 600 rader, specifik för Skultuna IS), `src/data/brand.ts`, loggorna
  i `src/assets/brand/`, `index.html` (titel, ikoner, delningstext, typsnitt). Skolans
  sidor använder svart, ljust turkos (knapparna "BOKA") och en kraftig kursiv
  versalrubrik. Det kan vara en startpunkt om de inte har en grafisk profil (fråga 3).
- **Grafiken** görs om med samma flöde: ett nytt stilblock med skolans palett, maskoten
  först, sedan luckorna (se `docs/bildpromptar-julkalender.md`). Spara med **samma
  filnamn** (`door-01` …, `front-*`, `state-*`, `stamp-*`, `place-*`, `mascot-*`,
  `empty-*`, `hero`, `pattern`) och kör `scripts/prep-advent-grafik.py`, så behöver
  koden inte ändras.
- **Det gemensamma målet** (julgranen) byts mot något dansigt, t.ex. en discokula
  med 24 speglar eller en scen med 24 strålkastare.

### E.5 Data och drift

- **Elevlistan:** anpassa `scripts/build-roster.py` till skolans export, som har ett
  annat format än föreningens. Exporten får aldrig checkas in. Kan de inte ta fram en
  export: skapa stilarna med koder och låt alla lägga till sig själva. Personalen
  läggs in för hand.
- **Betan:** byt testlaget i `src/beta/betaRoster.ts` mot påhittade dansare i flera
  stilar och grupper, så att Stilkampen och topplistorna per grupp går att prova.
  Bygg med `npm run build:beta`.
- **Supabase:** nytt projekt i eu-north-1 (Stockholm). Kör `schema.sql` (utan
  bingotabellerna), `pin.sql`, `logg.sql` och sedan `seed.sql` från `npm run gen:seed-sql`.
- **Vercel:** nytt projekt kopplat till samma repo, med **dansskolans gren som
  produktionsgren** och egna miljövariabler (`VITE_SUPABASE_URL`,
  `VITE_SUPABASE_ANON_KEY`). Skultuna IS-projektet ska fortsätta bygga från
  huvudgrenen.

---

## F. Arbetsordning i faser

Varje fas ska sluta med gröna tester (`npm test`, `npm run typecheck`), en commit och
en push till grenen.

1. **Rensa:** skapa grenen, ta bort sommarbingon och `signe-skogens-vaktare/` (E.2).
   *Klart när* julkalendern fungerar som förut utan bingon, tester och bygge är gröna.
2. **Konfiguration och ord:** `src/data/school.ts` med skolans namn, ordlistan,
   tröskelandelen, period och grupper, alla antaganden markerade. Byt texterna i
   gränssnittet. *Klart när* inget i gränssnittet säger fotboll, lag, spelare eller
   Skultuna.
3. **Lag och grupper:** stilarna som lag, grupper i stället för åldrar,
   topplista per grupp, Ledartoppen med personalen, tröskel som andel. Tester för
   allt nytt i `src/domain/`. *Klart när* betan visar fem stilar med påhittade dansare.
4. **Stilkampen:** ren funktion med tester, flik i kalendern, trafiksnål hämtning
   mot Supabase.
5. **Innehåll:** 24 luckor med texter per grupp (utkast, för granskning av lärarna).
   Platsetiketter och guiden *Så funkar* omskrivna.
6. **Utseende och grafik:** tokens, logga, typsnitt, stilblock och promptar, nya
   bilder, nytt gemensamt mål (med nya kulpositioner, se G), maskot.
7. **Beta:** `npm run build:beta` med *Tyck till*, till några lärare och föräldrar.
8. **Drift:** Supabase, Vercel, elevlistan, koder till grupperna.

Fas 1–4 kan göras innan dansskolan har svarat. Fas 5–8 behöver deras svar.

---

## G. Fallgropar

- **Granens kulor är utplacerade för hand.** `ChristmasTree.tsx` har pixelkoordinater
  för en bild som är 567 × 853 px. Ett nytt mål (discokula, scen) behöver nya
  koordinater eller en ny komponent.
- **`teamThreshold` delas** mellan bingon och kalendern. Ta inte bort den med bingon.
- **Stilkampen och trafiken:** Supabase-läget hämtar med flit bara det visade lagets
  resultat. Hämta inte allt hela tiden; gratisplanen har en gräns.
- **Personer i flera stilar** får ett konto per stil. Kontrollera att Stilkampen räknar
  personen i varje stil hen tillhör, och att Ledartoppen visar en rad per person
  (`onePerPerson`).
- **Koderna är inget riktigt skydd** (se projektbeskrivningen, 6.4). Det gäller även här.
- **Ingen data får blandas med Skultuna IS:** egen lagringsnyckel i webbläsaren, egna
  Supabase-nycklar, egen trupplista. Checka aldrig in `.env.local` eller exporter.
- **Musik:** lägg ingen musik i appen (upphovsrätt). Beskriv tempo eller låt eleven välja.

---

## Bilaga 1: Dansskolans kurser

Från skolans kurssida (hösten 2026). Nivåer: **N** nybörjare, **F** fortsättning,
**M**/**M+** medel, **A**/**A+** avancerad, *Basic*, *Alla*. Tävlingsnivåer: **Br**ons,
**Si**lver, **Gu**ld, **Ch**amp. Ålder **U/V** = ungdom/vuxen, **V** = vuxen.
Alla tävlingsgrupper (TG) tränar två gånger i veckan; det andra passet är på fredagar.

| Kategori | Kurs | Ålder | Nivå | Lärare |
| --- | --- | --- | --- | --- |
| Barndans | Dance Kids Mini | 2–3 | N | Paulina |
| Barndans | Dance Kids Mini | 2–3 | F | Paulina |
| Barndans | Dance Kids | 4–5 | N/F | Paulina |
| Barndans | Dance Kids | 4–5 | F/M | Paulina, Camilla |
| Barndans | Balett-Jazz Kids | 4–5 | N/F | Paulina, Helena |
| Disco | Disco | 6–8 | N/F | Elin |
| Disco | Disco | 8–10 | F/M | James |
| Disco | Disco | 11–15 | F/M | James |
| Disco | Disco | 11–15 | M+/A | Tyra |
| Disco | Disco | U/V | A/A+ | Vera |
| TG Disco | TG Disco Solo | –11 | Br–Ch | James, Linus |
| TG Disco | TG Disco Solo | 12–15 | Br–Ch | James, Linus |
| TG Disco | TG Disco Solo | 16+ | Br–Ch | Linus, James |
| TG Disco | TG Disco Duo | Alla | | Linus, James |
| TG Disco | TG Disco Grupp Blizzard | Barn | Guld | Elin |
| TG Disco | TG Disco Grupp Imperial Blaze | Junior | Guld | Maja |
| TG Disco | TG Disco Grupp Hurricane | Junior | Champ | Tyra |
| TG Disco | TG Disco Grupp Ember | Vuxen | Champ | James |
| TG Disco | TG Disco Grupp Royal Aura | Vuxen | Champ | James |
| TG Disco | Step It Up [Technique] | Alla | A | (inte klart) |
| Slow | Slow | 8–12 | F/M | James |
| Slow | Slow | 13+ | M+/A | James |
| TG Slow | TG Slow Solo & Duo | Alla | Br–Ch | James |
| HipHop | HipHop | 6–9 | N/F | Helena, Paulina |
| HipHop | HipHop | 10–15 | N | (inte klart) |
| HipHop | HipHop | 10–15 | F/M | Tinja |
| HipHop | HipHop | Alla | M+/A | Jesper |
| TG HipHop | TG HipHop Solo & Duo | Alla | Br–Si | Tinja |
| TG HipHop | TG HipHop Solo & Duo + Battle | Alla | Gu–Ch | Jesper |
| Jazz & PA | Balett-Jazz | 6–9 | N/F | Paulina, Helena |
| Jazz & PA | Performing Arts | 10–15 | N/F | Paulina |
| Jazz & PA | Performing Arts | 10–15 | M/M+ | James, Paulina |
| Jazz & PA | Performing Arts | U/V | A | Linus, James |
| TG PA | TG Performing Arts Solo & Duo | Alla | Br–Ch | Linus, James |
| TG PA | TG Jazz Grupp Rain | Vuxen | | Linus |
| Vuxenkurser | Commercial/Jazz Funk | U/V | M | Amanda |
| Vuxenkurser | Mix It Up | V | Alla | Linus |
| Vuxenkurser | HipHop | V | N | (inte klart) |
| Vuxenkurser | HipHop | V | F/M | Camilla |
| Vuxenkurser | Disco All Stars | V | M/A | Linus |
| Vuxenkurser | Feminine Vibe | U/V | M/A | Elin, Maja |
| Träningspass | Latin Flow | V | Basic | Linus |
| Träningspass | Dance Energy | V | Basic | Frida, Emma |
| Träningspass | Dance Combo | V | Basic | Teampass |
| Träningspass | Cha-Cha & Cheers | V | Basic | Teampass |

Träningspassen är drop-in: klippkort, friskvårdsbidrag via Epassi, bokning i TimeCenter.
Skolan erbjuder *gratis prova* första kursveckan och *värva en vän* (20 % rabatt).

## Bilaga 2: Personalen (till Ledartoppen)

Från skolans personalsida. Bara förnamn här; fler kan tillkomma. Vilka som ska vara
med i Ledartoppen är fråga 11.

| Förnamn | Roller |
| --- | --- |
| Amanda | Danslärare |
| Andrea | Reception, studioassistent |
| Camilla | Danslärare, assistent, studioassistent |
| Elin | Danslärare, tävlingscoach |
| Emma | Instruktör |
| Frida | Instruktör |
| Helena | Assistent, studioassistent |
| James | Delägare, danslärare, tävlingscoach, social media manager |
| Jesper | Danslärare, tävlingscoach |
| Linus | Delägare, danslärare, instruktör, tävlingscoach, studio manager |
| Maja | Danslärare, assistent, tävlingscoach |
| Paulina | Danslärare, assistent |
| Tinja | Danslärare, tävlingscoach |
| Tyra | Danslärare, tävlingscoach |
| Vera | Danslärare |

Lärarna är utbildade i eller medlemmar av Sveriges Dansorganisation.
