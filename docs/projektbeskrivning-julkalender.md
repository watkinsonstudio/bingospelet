# Projektbeskrivning: Julkalendern (Skultuna IS)

Underlag som beskriver hela julkalendern: vad den gör, hur den är byggd, vilka verktyg
som användes och vad vi lärde oss. Syftet är att kunna ta samma upplägg och bygga en
kalender för en **dansskola**. Avsnitt 12 handlar om just den översättningen.

Skrivet 1 december 2026, utifrån koden på huvudgrenen.

---

## Innehåll

1. [Sammanfattning](#1-sammanfattning)
2. [Idén och upplevelsen](#2-idén-och-upplevelsen)
3. [Reglerna](#3-reglerna)
4. [Innehållet: luckor, nivåer och åldrar](#4-innehållet-luckor-nivåer-och-åldrar)
5. [Teknik och arkitektur](#5-teknik-och-arkitektur)
6. [Data, databas och säkerhet](#6-data-databas-och-säkerhet)
7. [Design och rörelse](#7-design-och-rörelse)
8. [Grafik, maskot och film](#8-grafik-maskot-och-film)
9. [Betaversionen och testning](#9-betaversionen-och-testning)
10. [Drift: före, under och efter december](#10-drift-före-under-och-efter-december)
11. [Lärdomar och kända begränsningar](#11-lärdomar-och-kända-begränsningar)
12. [Från fotbollsklubb till dansskola](#12-från-fotbollsklubb-till-dansskola)

---

## 1. Sammanfattning

| | |
| --- | --- |
| **Vad** | En digital adventskalender i mobilen: 24 luckor, en fotbollsutmaning om dagen 1–24 december. |
| **För vem** | Skultuna IS ungdomslag (ca 7–16 år), deras ledare och styrelsen. |
| **Kärnidé** | Varje spelare klarar utmaningar på egen hand hemma, men laget har ett **gemensamt mål**: en julgran där ett ljus tänds när minst hälften av laget klarat dagens lucka. |
| **Plattform** | Webbapp (PWA-lik) som öppnas via en länk. Ingen app att installera, inga konton med e-post. |
| **Teknik** | React 18 + TypeScript + Vite, GSAP för rörelse, Supabase (Postgres) som delad databas, Vercel för drift. |
| **Grafik** | 58 illustrationer gjorda i Gemini (Nano Banana) efter en gemensam stilprompt, frilagda med ett Python-skript. |
| **Byggd** | Ovanpå en tidigare *Sommarbingo* (juli 2026). Julkalendern påbörjades 15 november och det mesta byggdes 29–30 november 2026, med Claude Code. |
| **Kostnad i drift** | Supabase gratisplan + Vercel gratisplan. Appen är skriven för att hålla trafiken inom gratisplanen. |

---

## 2. Idén och upplevelsen

### 2.1 Varför

Julkalendern håller igång laget under vinteruppehållet. Spelarna tränar lite varje dag
hemma, ledarna peppar, och laget samlas kring ett gemensamt mål i stället för bara en
topplista.

### 2.2 Så går det till för en spelare

1. **Logga in:** öppna länken, skriv lagets **lag-kod**, välj sitt namn i listan och
   skriv sin **personliga kod** (fyra siffror). Första gången väljer man koden själv.
   Man förblir inloggad på telefonen.
2. **Min kalender:** 24 luckor som ser ut som inslagna paket i ett 5 × 5-rutnät
   (lucka 24 är dubbelt så bred). Ordningen är blandad, som i en riktig kalender.
   Överst: rubrikbild med tomten och snöfall, samt statistik (luckor, poäng, i tid).
3. **Öppna dagens lucka:** paketet svänger upp på sitt gångjärn och ett **luckblad**
   glider upp underifrån med:
   - titel, emoji och en kort julig ingress,
   - en illustration (och för lucka 2 en kort förklaringsfilm),
   - **Så gör du:** korta steg som förklarar ord som inte är självklara,
   - ett tips (t.ex. säkerhet inomhus),
   - en etikett för var den passar: *inne, ute, hemma* eller *överallt*,
   - tre nivåer: **Lätt (1p), Medel (2p), Svår (3p)**.
4. **Klarat!** Man väljer den nivå man klarade och trycker *Klarat!*. Bladet glider
   ut, konfetti och poäng flyger upp, och en **stämpel** smälls på luckan.
5. **Lagets julgran:** fliken visar granen med ett ljus per lucka, vilka i laget som
   klarat dagens lucka (avatarer som ploppar in) och lagets topplista.
6. **Ledartoppen:** ledarna gör samma luckor och tävlar i en egen topplista för hela
   föreningen.
7. **Guiden *Så funkar julkalendern*:** ett blad som förklarar allt ovan. Ledare får
   ett eget avsnitt med vad de ska göra före, under och efter december.

Låsta luckor skakar på sig ("Nej, inte än!") och visar bara en nedräkning, ingen
tjuvkikning. Före 1 december visas en vänlig nedräkning; efter trettondedagen ett tack.

### 2.3 Så går det till för en ledare (coach)

Ledare loggar in på samma sätt. De har dessutom fliken **Coach** med:

- **Alla lag:** lag-koderna att dela ut.
- **Julkalendern → Öppna alla:** en brytare per lag som öppnar alla 24 luckor (för att
  provköra, komma ikapp eller köra luckor tillsammans på en träning). Slås den av igen
  gäller en lucka om dagen; det som redan klarats ligger kvar.
- **Julkalendern → Åldersindelning:** se och ändra vilken ålderstext varje spelare får.
  Spelare som lagt till sig själva är märkta *(tillagd själv)*.
- **Julkalendern → Koder:** nollställ en glömd personlig kod.

---

## 3. Reglerna

Alla regler ligger som rena, testade funktioner i `src/domain/advent.ts`.

| Regel | Hur |
| --- | --- |
| **En lucka om dagen** | Lucka *n* öppnas *n* december. |
| **Klara i efterhand** | Missade luckor går att klara fram till trettondedag jul (6 januari). Därefter är kalendern skrivskyddad. |
| **Poäng** | Lätt 1p, Medel 2p, Svår 3p. Samma poäng för alla åldrar. |
| **Stjärnan ⭐ +1p** | Klaras luckan samma dag som den öppnas får man en bonuspoäng. Belönar att vara med varje dag. Max: 24 × (3+1) = 96 poäng. |
| **Byta nivå** | Går att byta nivå efteråt; första tidsstämpeln behålls så stjärnan inte går förlorad. |
| **Lagets julgran** | Ett ljus per lucka. Ljuset tänds när minst `ceil(antal spelare / 2)` har klarat luckan, oavsett nivå. Alla 24 tända → stjärnan i toppen tänds med en final. Ledare räknas inte. |
| **Topplista (lag)** | Poäng, sedan antal luckor, sedan namn. Delad placering vid lika poäng. Bara spelare. |
| **Ledartoppen** | Samma regler, men bara ledare, för hela föreningen. En rad per person även om hen finns i flera lag. |
| **Samma person i flera lag** | Har ett konto per lag, men det som klaras sparas på alla personens konton (högsta nivån, tidigaste tidpunkten). |
| **Ärlighet** | Appen kontrollerar inte prestationen. Den litar på spelarna; ledarna uppmanas prata om ärlighet. |

**Medveten design:** granen (lagmålet) väger lika tungt som topplistan. Alla nivåer
räknas lika där, så en sjuåring som klarar *Lätt* hjälper laget lika mycket som en
femtonåring som klarar *Svår*.

---

## 4. Innehållet: luckor, nivåer och åldrar

### 4.1 En luckas uppbyggnad

Varje lucka (`AdventDoor` i `src/data/types.ts`, innehållet i `src/data/adventSeed.ts`):

| Fält | Exempel (lucka 1) |
| --- | --- |
| `day` | 1 |
| `emoji` | 🎅 |
| `title` | Tomtens jonglering |
| `place` | `inne` / `ute` / `hemma` / `överallt` |
| `intro` | "Tomten har övat jonglering hela året i verkstaden. Hinner du ikapp honom?" |
| `howTo` | 2–4 korta steg ("Räkna varje träff. Nuddar bollen golvet börjar du om från noll.") |
| `tip` | "Inomhus: använd en mjuk boll eller en ballong …" (valfritt) |
| `art` | nyckel till en övningsillustration (valfritt) |
| nivåtexter | Lätt: 10 träffar i rad · Medel: 25 · Svår: 50 |

### 4.2 De 24 luckorna

| # | Titel | Plats | | # | Titel | Plats |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 🎅 Tomtens jonglering | inne | | 13 | 🕯️ Ljus i mörkret | ute |
| 2 | 🧦 Strumptouchen | inne | | 14 | 🎬 Julfilmen | hemma |
| 3 | ❄️ Snöängelsplankan | inne | | 15 | ⛄ Snögubbens ben | inne |
| 4 | 🎁 Ge bort en övning | hemma | | 16 | 🔔 Klockan som nickar | inne |
| 5 | ⭐ Svagfotsstjärnan | överallt | | 17 | 🤶 Hjälptomten | hemma |
| 6 | 🎄 Granslalom | överallt | | 18 | ✨ Glitterjongleringen | inne |
| 7 | 🦶 Nissens snabba fötter | inne | | 19 | 💌 Julhälsningen | överallt |
| 8 | 🪢 Renens hopprep | överallt | | 20 | 🦌 Rudolfs sprint | ute |
| 9 | 🍪 Pepparkaksfintan | inne | | 21 | 🌅 Årets kortaste dag | ute |
| 10 | 🧤 Vinterinkastet | ute | | 22 | 🏔️ Snöfotbollen | ute |
| 11 | 🎯 Klappjakten | överallt | | 23 | 🧠 Uppfinn en julövning | överallt |
| 12 | 🥣 Tomtegröten | hemma | | 24 | 🌟 Julaftonsfinalen | överallt |

**Blandningen är medveten:** mest teknik inomhus med mjuk boll (det är mörkt och kallt),
några utomhus i snön, och några som handlar om att vara en bra lagkompis eller
familjemedlem (lär ut en övning, hjälp till hemma, skicka en julhälsning, uppfinn en
egen övning). Det gör kalendern mer än en träningslista.

### 4.3 Skrivregler för luckorna

- "I rad" betyder alltid utan att bollen nuddar marken; tappar man börjar man om.
- Delar som görs efter varandra skrivs ut med "sedan".
- Ord som inte är självklara (sula, tå-touch, sidoplanka …) förklaras i *Så gör du*.
- Korta meningar. Ingen jargong. Mätbara nivåer (antal, tid) så att man vet när man klarat.
- Julig inramning i ingressen (tomten, renen, pepparkakor), men själva övningen ska vara på riktigt.

### 4.4 Sex åldersindelningar

Samma lucka har **olika text för olika åldrar**, men samma poäng:

| Id | Ålder | Fil |
| --- | --- | --- |
| `a7` | 7 år och yngre | `src/data/adventBands/a7.ts` |
| `a8_9` | 8–9 år | `a8_9.ts` |
| `a10_11` | 10–11 år | `a10_11.ts` |
| `a12_13` | 12–13 år | `a12_13.ts` |
| `a14_15` | 14–15 år | `a14_15.ts` |
| `a16` | 16 år och äldre (och alla ledare) | `a16.ts` |

Exempel, lucka 1: 8–9 år har *3 jongleringar, bollen får studsa emellan / 6 i rad / 10 i
rad*; standardtexten har *10 / 25 / 50 i rad*.

- Varje indelningsfil har nivåtexter `[Lätt, Medel, Svår]` och en egen ingress per dag.
- Indelningen sätts automatiskt från trupplistan (räknat från födelseåret när listan
  byggs). Bara indelningen sparas, aldrig födelseåret.
- Spelaren kan byta indelning, och ledaren kan ändra den.
- Uppslaget görs i `doorForBand()` i `src/domain/ageBands.ts`. Saknas en text används
  luckans standardtext.

Totalt alltså 24 luckor × 6 åldrar × (3 nivåtexter + ingress) ≈ **580 texter**. Det är
det mest tidskrävande innehållsarbetet.

---

## 5. Teknik och arkitektur

### 5.1 Verktyg och bibliotek

| Del | Val | Varför |
| --- | --- | --- |
| Ramverk | **React 18 + TypeScript** | Komponenter, typkontroll, stort ekosystem. |
| Byggverktyg | **Vite 5** | Snabb utveckling, enkel produktion, kan bygga en enda HTML-fil. |
| Routing | **react-router-dom 6** | `BrowserRouter` på Vercel, `HashRouter` i fristående fil, `MemoryRouter` i betan. |
| Rörelse | **GSAP 3 + @gsap/react** | Luckor, blad, konfetti, gran, inloggning. |
| Databas | **Supabase** (`@supabase/supabase-js`) | Postgres med RLS, gratisplan, region Stockholm. |
| Drift | **Vercel** | Gratis, deploy från GitHub, `vercel.json` skickar alla adresser till `index.html`. |
| Tester | **Vitest** | Rena funktioner i `src/domain/` och datalagret. |
| En-fils-bygge | **vite-plugin-singlefile** | Betan som en enda HTML-sida att dela. |
| Grafik | **Gemini (Nano Banana)** + Python (Pillow, NumPy, SciPy) | Illustrationer och friläggning. |
| Film | **HyperFrames** (HTML/CSS/GSAP → MP4) + ffmpeg | Kort förklaringsfilm i luckbladet. |
| Typsnitt | **Lexend** (rubriker, tal) och **Inter** (text) via Google Fonts | Designsystemet Skultuna IS. |
| AI-assistent | **Claude Code** | Kod, texter, promptar, skript. |

Inga andra körbibliotek: ingen CSS-ramverk, ingen state-manager, ingen UI-komponentlåda.
Allt utöver ovan är egen kod och vanlig CSS.

### 5.2 Mappstruktur

```
index.html              titel, ikoner (inbakade), delningsförhandsvisning (Open Graph)
vite.config.ts          byggvarianter (vanlig, singlefile, beta, beta-oppen)
vercel.json             alla adresser → index.html
src/
  main.tsx              väljer router, laddar stilmallar i rätt ordning
  App.tsx               vyer per säsong, ytan (Arena/Bruk), flikbytesrörelse
  data/
    types.ts            hela datamodellen
    adventSeed.ts       de 24 luckorna (standardtexter, så gör du, tips)
    adventBands/        texterna per åldersindelning (6 filer)
    adventImages.ts     slår upp bilder och filmer på namn
    roster.ts           trupplistan (autogenererad, redigeras inte för hand)
    seed.ts             bygger startdata, SEED_VERSION, PERSON_GROUPS
    teamAges.ts         lagens födelseår (för självregistrering)
    repository.ts       BingoRepository-interfacet + LocalRepository
    supabaseRepository.ts  samma interface mot Supabase
    localStore.ts       localStorage + migrering mellan schemaversioner
    pin.ts              personliga koder (regler + lokal lagring)
  domain/               ren logik utan UI: advent, ageBands, mascot, scoring,
                        linkedPlayers, players, selectors (+ tester)
  state/
    BingoProvider.tsx   React-context: inloggning, valt lag, alla åtgärder
    useMascot.ts        rätt tomte för laget
  screens/              LoginScreen, PinStep, AdventScreen, CoachScreen (+ sommarbingons vyer)
  components/
    advent/             DoorGrid, CalendarHero, CalendarStats, CalendarNotice,
                        AgeBandPicker, Boards (gran/topplistor), AdventGuide
    DoorSheet.tsx       luckbladet
    ChristmasTree.tsx   lagets gran med kulor
    Sheet.tsx           bottenblad (glider, dras ned, Escape, fokus)
    motion.tsx          CountUp, Snowfall, Celebration (konfetti)
  motion/gsap.ts        gemensam GSAP-grund
  lib/today.ts          "idag", testdatum, säsongsflaggor
  lib/surface.ts        Arena/Bruk per vy, julnatt
  beta/                 betaläget: testlag, välkomstsida, Tyck till
  styles/               advent-calendar, advent-sheet, advent-tree, app-motion,
                        skultuna-is (designsystemet, laddas sist)
  assets/advent/
    grafik/             källbilder från Gemini
    ui/                 frilagda bilder som appen använder
    lucka-02.mp4        förklaringsfilm
supabase/               schema.sql, seed.sql, pin.sql, logg.sql
scripts/                build-roster.py, gen-seed-sql.ts, prep-advent-grafik.py,
                        artifact-page.mjs
docs/                   bildpromptar och den här beskrivningen
video/                  källfiler till förklaringsfilmer (HyperFrames)
```

(Mappen `signe-skogens-vaktare/` är ett separat Godot-spel som råkar ligga i samma
repo; den hör inte till julkalendern.)

### 5.3 Viktiga arkitekturbeslut

1. **Utbytbart datalager.** All dataåtkomst går genom interfacet `BingoRepository`.
   `LocalRepository` (localStorage) gör att appen fungerar direkt utan server, som
   demo. `SupabaseRepository` gör samma sak mot den delade databasen. Vilken som används
   avgörs av om `VITE_SUPABASE_URL` och `VITE_SUPABASE_ANON_KEY` finns vid bygget.
2. **Ren domänlogik.** Allt som rör poäng, öppning, tröskel och topplistor är rena
   funktioner som tar "idag" som argument. Det gör dem lätta att testa utan klocka.
3. **Datum som strängar.** Datum jämförs som lokala `"YYYY-MM-DD"`-strängar, som
   sorterar rätt och undviker tidszonsfel.
4. **Texter i koden, inte i databasen.** Åldersanpassade texter slås upp i koden; bara
   spelarens indelning lagras. Luckornas standarddata ligger både i koden och i
   databasen (genereras med `npm run gen:seed-sql`).
5. **Säsongsflaggor.** `ADVENT_ALWAYS` och `SUMMER_BINGO` i `src/lib/today.ts` styr om
   appen är julkalender året om och om sommarbingon syns. Just nu: julkalender alltid,
   sommarbingo helt dold.
6. **Testdatum.** `?datum=2026-12-07` i adressen får appen att bete sig som 7 december;
   `?datum=idag` återgår. Sparas i fliken (sessionStorage). Ovärderligt för att testa
   i november.
7. **Stabila id:n.** Spelar-id byggs av lag + namn (`p-f1718-stella-lo`), inte av
   placering, så att resultat överlever när trupplistan byggs om.
8. **Migrering.** Sparad data i webbläsaren har en schemaversion och migreras steg för
   steg (`migrateStore()` i `localStore.ts`), så att inga resultat försvinner när
   datamodellen ändras.

### 5.4 Kommandon

```bash
npm install
npm run dev               # utvecklingsserver, http://localhost:5173
npm test                  # enhetstester (Vitest)
npm run typecheck
npm run build             # produktionsbygge till dist/ (det som körs på Vercel)
npm run build:beta        # dist/julkalender-beta.html (en fil, testlag)
npm run build:beta-oppen  # dist/julkalender-allt-oppet.html (alla luckor öppna)
npm run gen:seed-sql      # bygger om supabase/seed.sql från roster.ts och adventSeed.ts
python3 scripts/build-roster.py <export.xlsx>   # bygger om trupplistan
python3 scripts/prep-advent-grafik.py           # friläggar grafiken
```

---

## 6. Data, databas och säkerhet

### 6.1 Datamodell

| Tabell / typ | Innehåll |
| --- | --- |
| `clubs` | Föreningen. |
| `teams` | Lag med namn och **lag-kod** (`joinCode`). |
| `players` | Förnamn + efternamnets första bokstav, färg, roll (`player`/`coach`), åldersindelning. |
| `team_settings` | Per lag: `advent_all_open_at` (Öppna alla) m.m. |
| `advent_calendars` | En kalender per år (`advent-2026`). |
| `advent_doors` | De 24 luckorna. |
| `advent_entries` | En rad per spelare och lucka: nivå + tidsstämpel för första gången. |
| `player_pins` | Hash av den personliga koden, antal fel, låst till. |
| `change_log` | Säkerhetslogg: varje ny/ändrad/raderad rad i resultattabellerna. |
| `weeks`, `tasks`, `entries` | Sommarbingons tabeller (behövs inte för en ren kalender). |

### 6.2 Trupplistan

- Föreningens medlemsexport (Excel) körs genom `scripts/build-roster.py`, som skriver
  `src/data/roster.ts`. Exporten innehåller personnummer och **checkas aldrig in**
  (`*.xlsx` i `.gitignore`).
- Bara förnamn, efternamnets första bokstav, roll och åldersindelning hamnar i appen.
- Skriptet har `ROLE_OVERRIDES` (rättar roller), `EXCLUDE` (tar bort personer) och
  `EXTRA_TEAMS` (grupper som inte finns i exporten, t.ex. Styrelsen).
- Skriptet känner igen samma person i flera lag och länkar kontona.
- **Självregistrering:** den som saknas kan trycka *Hittar du inte ditt namn?* och lägga
  till sig själv (förnamn, initial, födelseår bland lagets år). Ledaren ser vem som är
  tillagd själv och kan lägga in hen i registret.

### 6.3 Supabase

1. Skapa projekt i region **eu-north-1 (Stockholm)**.
2. Kör `supabase/schema.sql` och sedan `supabase/seed.sql` i SQL Editor (båda kan köras om).
3. Lägg `VITE_SUPABASE_URL` och `VITE_SUPABASE_ANON_KEY` som miljövariabler i Vercel.
   Aldrig `service_role`-nyckeln.
4. Deploya om (Vite bakar in variablerna vid bygget).

**Trafiksnålt:** allt hämtas en gång vid start. Därefter hämtas bara det visade lagets
resultat när appen kommer fram igen och varje minut medan den är öppen. Ledartoppen
hämtar ledarnas resultat medan den visas. Egna ändringar skrivs direkt. Misslyckas en
sparning får spelaren ett meddelande.

**Behörigheter (RLS):** appen pratar med databasen som `anon`. Den får läsa allt och
spara/ändra/ångra resultat och coachinställningar, men inte ändra förening, lag, trupper
eller luckor (det görs bara i Supabase).

**Säkerhetslogg:** `change_log` fylls av en trigger på resultattabellerna. Appen kan
varken läsa eller rensa den, så inget resultat kan försvinna för gott.

### 6.4 Personliga koder (PIN)

- Fyra siffror, väljs av personen själv första gången (skrivs två gånger).
- För lätta koder (0000, 1234, 4321 …) går inte att välja.
- Fem fel i rad låser namnet i fem minuter.
- Lagras bara som hash: bcrypt i databasen (`pin.sql`), saltad SHA-256 i demoläget.
- Tabellen `player_pins` är stängd för appen; den nås bara via fyra databasfunktioner
  (`players_with_pin`, `set_player_pin`, `check_player_pin`, `reset_player_pin`).
- **Ärligt om skyddet:** appen har ingen riktig inloggning. Koden stoppar busstreck
  (en lagkompis som loggar in som någon annan), men inte någon som anropar API:t direkt.
  Coachrollen är inte heller serverskyddad.

### 6.5 GDPR

Spelarna är minderåriga, så appen är medvetet snål: ingen e-post, inga lösenord, inga
kontaktuppgifter, inget födelseår. Bara förnamn + initial, färg, roll, åldersindelning
och en hash av koden. Namnlistan går att läsa via databasens API för den som har appens
adress, vilket föreningen behöver vara medveten om.

---

## 7. Design och rörelse

### 7.1 Designsystemet

Appen följer föreningens designsystem *Skultuna IS* (gjort i claude.ai). Systemets
variabler ligger orörda i `src/styles/skultuna-is/tokens.css`; `skultuna-is.css` laddas
sist och ger komponenterna systemets form.

- **Två ytor:** *Arena* (mörk, mässingsaccenter) för kalender och inloggning, *Bruk*
  (ljust papper) för tränarvyn och *Tyck till*. Ytan väljs per vy i `App.tsx` via
  `data-theme` på `<html>`.
- **Julnatt:** i julsäsongen tonas Arena mot loggans tallgröna i stället för grått
  (`data-season="jul"`).
- **Typsnitt:** Lexend för rubriker och siffror, Inter för text.
- **Kännetecken:** skarpa hörn, mässingslinje överst på kort, tröjrandiga detaljer,
  föreningens logga (vit på Arena, i färg på Bruk).
- **Julbilderna** står på en gräddvit "scen" i båda ytorna, så att de alltid ser rätt ut.
- Kontrastkraven (WCAG) är dokumenterade direkt i tokens-filen, per färg.

### 7.2 Rörelse (GSAP)

Rörelse är en stor del av känslan. Gemensamma principer (`src/motion/gsap.ts`):

- Importera alltid `gsap`, `useGSAP`, `EASE` och `prefersReducedMotion` därifrån.
- Fyra kurvor som familj: `out` (mjuk inbromsning), `pop` (liten studs), `spring`
  (fjädrande firande), `inOut`.
- `useGSAP` med `scope`, `contextSafe` i klickhändelser, och animera bara `transform` och
  `autoAlpha` (bra prestanda i mobil).
- **"Minska rörelse"** i telefonens inställningar respekteras: samma innehåll, inga rörelser.
- Skyddsnät överallt: om en animation inte hinner klart (t.ex. dold flik) ställs läget ändå rätt.

Exempel på rörelser: luckor som dyker upp i en våg, dagens lucka som glöder och vickar,
låsta luckor som skakar, paketpapper som svänger upp, bottenblad som glider och kan dras
ned, stämpel som smälls på, konfetti och poäng, julgranskulor som tänds nerifrån och upp,
final med gnistor när alla 24 lyser, inloggningens entré med tomten, kodrutor som skakar
vid fel och blir gröna vid rätt, poäng som räknas upp, snöfall bakom rubriken.

### 7.3 Tillgänglighet

- Riktiga knappar och flikar med `role`/`aria-selected`, fokus flyttas in i bladet och tillbaka.
- Bladet stängs med Escape, klick utanför eller dragning.
- Dekorativa bilder har `alt=""`.
- Ingenting förmedlas bara med färg (fel och klart har alltid ikon och ord).

---

## 8. Grafik, maskot och film

### 8.1 Bildserien

58 bilder gjordes i **Gemini (Nano Banana)** i november 2026. Promptarna finns i
`docs/bildpromptar-julkalender.md`:

- 24 luckbilder (en per utmaning),
- tre luckframsidor (röd, grön, mörk) och lägen (låst, idag, öppnad),
- julgran tom och tänd, julgranskulor (släckt, röd, guld, vit), stjärnor,
- tomten **Bollnissen** i fyra poser (framifrån, från sidan, sparkar, jublar),
- nivåstämplar (Lätt/Medel/Svår), krona, prispall,
- platsikoner (inne, ute, hemma, överallt),
- tomma lägen (före december, ingen har klarat, inga poäng, inte öppen),
- rubrikbild, bakgrundsmönster.

**Arbetsflödet som fungerade:**

1. Ett **stilblock** klistras in först i varje ny chatt: stil (platt vektor, tjocka
   mörka konturer, papperskorn), en fast **palett med hexkoder**, läsbarhet vid
   60 × 60 px, regler för fotbollar och personer, och vad som aldrig får vara med
   (logotyper, text, vattenstämplar).
2. **Maskoten först.** Den bästa bilden laddas upp som referens i varje ny chatt.
3. Lucka för lucka i samma chatt; "Perfect. Keep exactly this style for the next ones."
4. Rätta i små steg i stället för att generera om.
5. Bakgrunden ber man om som en slät `#F1EEE8`, eftersom bildmodellen inte gör riktig
   transparens.
6. Kontrollera alltid hur bilden ser ut förminskad.

Promptarna skrevs på engelska (modellen följer dem säkrare), med svensk text där text
ska synas.

### 8.2 Friläggning och namn

`scripts/prep-advent-grafik.py` tar källbilderna i `src/assets/advent/grafik/`,
tar bort den gräddvita bakgrunden (skillnadsmaskning mot kantfärgen, bara ytor som
hänger ihop med kanten), behåller sken och skuggor halvgenomskinliga, beskär, delar upp
ark med flera motiv och sparar WebP i lagom storlek i `src/assets/advent/ui/`.

Appen hittar bilderna på **filnamn** via `src/data/adventImages.ts`:
`doorImage(7)` → `door-07.webp`, `graphic('mascot-kick')` → `mascot-kick.webp`.
Ny bild = spara med samma namn och kör skriptet. Ingen kod behöver ändras.

### 8.3 Tomten följer lagets ålder

`src/domain/mascot.ts`: mittenvärdet av spelarnas åldersindelningar avgör tomten:
tomtebarn för 7–9 år, tonårstomte för 10–15 år, den gamla tomten med vitt skägg för
seniorlag. Saknas en bild visas den gamla tomten, så appen fungerar innan alla bilder är
klara. Hämtas med `useMascot('cheer')`.

### 8.4 Förklaringsfilm

Lucka 2 har en kort ljudlös film (ca 11 s, kvadratisk) överst i luckbladet: fötter som
växlar på bollen med en räknare och nivåerna. Den är gjord med **HyperFrames** (HTML,
CSS och GSAP som renderas till MP4), komprimerad med ffmpeg till ca 150 kB. Källfilerna
ligger i `video/lucka-02/`. Appen hittar filmen på namnet `lucka-NN.mp4`.

---

## 9. Betaversionen och testning

### 9.1 Betan för testare

`npm run build:beta` bygger **en enda HTML-fil** som kan delas som länk:

- Påhittat testlag, så att inga riktiga namn lämnar föreningen.
- Snabbstart som spelare eller tränare utan lag-kod.
- Väljare för testdatum (30 november, 1–24 december, mellandagarna, efter trettondedagen).
- Fliken **Tyck till** med korta frågor (roll, skulle du använda den …) och snabbomdömen
  per lucka (*Bra / För lätt / För svår / Byt ut*). Svaret kopieras som text och skickas
  via sms, WhatsApp eller mejl. Ingen server behövs.
- Sparar separat från riktig data.

`npm run build:beta-oppen` gör samma sak med alla luckor öppna, för ledare som vill läsa
igenom allt.

### 9.2 Automatiska tester

Vitest-tester för regler, åldersindelningar, tomten, länkade personer, seed-data,
självregistrering, migrering och personliga koder (ca 90 testfall).

---

## 10. Drift: före, under och efter december

**Före 1 december**
- Bygg trupplistan från medlemsexporten, kör `gen:seed-sql` och SQL-filerna i Supabase.
- Dela ut lag-koderna till spelare och föräldrar.
- Kolla åldersindelningarna under *Coach → Julkalendern*.
- Visa kalendern på en träning.
- Dela betan med några ledare och samla synpunkter.

**Under december**
- Påminn om dagens lucka i lagets chatt.
- Följ granen. Nollställ glömda koder.
- Använd *Öppna alla* för att komma ikapp eller köra luckor tillsammans.

**Efter jul**
- Luckor kan klaras fram till 6 januari, sedan blir kalendern skrivskyddad men synlig.
- Säkerhetsloggen gör det möjligt att återställa resultat om något gått fel.

---

## 11. Lärdomar och kända begränsningar

**Det som fungerade bra**
- Ett gemensamt lagmål (granen) med en enkel tröskel (hälften av laget).
- Samma poäng för alla åldrar, olika text. Rättvist i blandade lag.
- Stjärnan för samma dag gör att man kommer tillbaka varje dag.
- Testdatum i adressen och en en-fils-beta gjorde det lätt att testa i november.
- Ren domänlogik och utbytbart datalager: appen gick att bygga och demonstrera innan
  databasen fanns.
- Ett stilblock med fast palett gav en enhetlig bildserie från en AI-bildmodell.

**Begränsningar och sådant att göra bättre nästa gång**
- **Ingen riktig inloggning.** PIN skyddar mot busstreck, inte mot den som anropar
  API:t direkt. Coachrollen är inte serverskyddad. För något större behövs riktig
  autentisering (t.ex. Supabase Auth med magisk länk till föräldrar).
- **Appen bär sommarbingon med sig.** Julkalendern byggdes ovanpå sommarbingon, så
  koden har kvar veckor, brickor och flaggor för att dölja dem. Ett nytt projekt blir
  enklare om man börjar från en avskalad kopia.
- **Mycket text.** Sex åldersindelningar × 24 luckor är ett stort skrivjobb. Fundera på
  om färre indelningar räcker.
- **Bildmodellen:** några luckbilder blev svagare än resten (enligt tidigare anteckning
  lucka 8, 18 och 22; lucka 8 har sedan fått en ny bild). Nedladdningsknappen i
  Gemini fungerade inte, så bilder fick kopieras via urklipp.
- **Tidsåtgång:** det mesta gjordes sent (29–30 november). Planera in innehåll, bilder
  och beta minst ett par veckor före start.

---

## 12. Från fotbollsklubb till dansskola

> **Fortsättning:** beslut, öppna frågor och en byggplan för dansskolans variant finns i
> ett eget dokument, [dansskola-variant.md](dansskola-variant.md). Det går före det
> här avsnittet där de skiljer sig åt (t.ex. ingen Vuxentopp, en Ledartopp för personalen).

### 12.1 Vad som går att återanvända rakt av

- Hela kalendermotorn: luckor som öppnas per dag, låsning, klara i efterhand,
  nivåer och poäng, stjärnan för samma dag, topplistor (`src/domain/advent.ts`).
- Det gemensamma målet med tröskel (granen) och dess animationer.
- Inloggning med grupp-kod, namnval och personlig kod.
- Datalagret (lokalt + Supabase), schemat, RLS, säkerhetsloggen, migreringen.
- Luckbladet, bottenbladet, konfetti, stämplar, guiden, Tyck till-betan.
- Byggvarianterna, testdatum, en-fils-betan.
- Grafikflödet: stilblock → maskot först → serie → friläggningsskript → namnuppslag.

### 12.2 Vad som behöver bytas

| Fotbollskalendern | Dansskolan (förslag) |
| --- | --- |
| Förening, lag, lag-kod | Dansskola, **klass/grupp**, grupp-kod |
| Spelare / ledare | **Elev** / **lärare** |
| Fotbollsutmaningar | **Dansutmaningar**: steg, kombinationer, rytm, rörlighet, styrka, balans, koreografi |
| Plats: inne/ute/hemma/överallt | t.ex. **hemma / i salen / med en kompis / överallt** (eller ta bort) |
| Lätt/Medel/Svår | Samma, eller nivåer som passar dans (t.ex. *Grund / Fördjupning / Utmaning*) |
| Sex åldersindelningar | Kanske **färre** (t.ex. 3–4: knattar, barn, ungdom, vuxen), eller indelning efter **nivå** i stället för ålder |
| Julgranen (lagets mål) | Kan vara kvar som gran, eller bytas mot något dansigt: en **scen som lyses upp**, en **discokula** med 24 speglar, en **föreställning** där publiken fylls på |
| Bollnissen | En egen maskot, t.ex. en **dansande tomte** eller en figur som hör till dansskolan |
| Illustrationer | Dansande figurer i olika stilar. Svårare än en boll: rörelser syns dåligt i stillbild |
| Förklaringsfilm (1 lucka) | **Viktigare för dans.** Korta filmer eller animationer per lucka gör stor skillnad. Kan vara inspelade av lärarna |
| Medlemsexport → roster.ts | Dansskolans elevlista (byt ut `build-roster.py` mot det format skolan har) |
| Designsystemet Skultuna IS | Dansskolans färger, logga och typsnitt (byt `tokens.css` och `brand.ts`) |

### 12.3 Saker att bestämma tillsammans med dansskolan

1. **Period:** advent (1–24 december) eller en annan period, t.ex. en sommarutmaning
   eller 30 dagar inför en uppvisning? Kalendermotorn bygger på 24 dagar i december,
   men datumreglerna ligger samlade och går att göra om.
2. **Grupper och tävling:** ska klasser ha var sin gemensam figur, eller hela skolan en?
   Ska det finnas topplistor alls, eller bara det gemensamma målet? (I dans kan
   topplistor kännas mer känsliga än i fotboll.)
3. **Ålder eller nivå:** ska texterna anpassas efter ålder eller efter danserfarenhet?
4. **Lärarnas egen tävling** (som Ledartoppen): kul eller onödig?
5. **Musik:** om luckorna ska ha musik, se upp med upphovsrätt. Säkrast är att beskriva
   tempo ("en låt i ca 120 bpm") eller låta eleven välja egen musik.
6. **Film:** ska lärarna spela in korta klipp? Var ska de ligga (i appen, YouTube olistad)?
   Tänk på att elever inte ska synas utan samtycke.
7. **GDPR:** samma snåla upplägg (förnamn + initial, inga kontaktuppgifter) rekommenderas
   om eleverna är barn. Behövs riktig inloggning?
8. **Namn och ton:** vad kalendern ska heta, och vilken ton texterna ska ha.

### 12.4 Förslag på arbetsgång

1. **Kopiera projektet** till ett nytt repo och **skala bort sommarbingon** (veckor,
   brickor, `MyCard/TeamCard/Leaderboard/Final`-vyerna, `SUMMER_BINGO`-flaggor,
   `weeks/tasks/entries` i schemat). Ta bort `signe-skogens-vaktare/`.
2. **Byt varumärke:** `tokens.css`, `brand.ts`, logga, `index.html` (titel, ikoner,
   delningstext), Arena/Bruk-ytorna.
3. **Byt ordlista** i gränssnittet: lag → klass, spelare → elev, ledare → lärare,
   granen → skolans gemensamma mål.
4. **Skriv innehållet:** 24 luckor i `adventSeed.ts` (titel, ingress, så gör du, tips,
   tre nivåer), sedan per åldersgrupp/nivå. Låt gärna en danslärare granska varje lucka.
   Behåll skrivreglerna: mätbara nivåer, korta steg, förklara facktermer.
5. **Bilder:** gör ett nytt stilblock med dansskolans palett, ta fram maskoten först,
   sedan luckorna. Kör friläggningsskriptet. Behåll filnamnen så att ingen kod behöver ändras.
6. **Elevlistan:** anpassa `build-roster.py` till skolans export, eller skriv listan för
   hand i samma format om skolan är liten.
7. **Supabase:** nytt projekt i Stockholm, kör schemat, `gen:seed-sql`, seed.
8. **Beta:** bygg `build:beta`, låt några lärare och föräldrar testa med *Tyck till*.
9. **Vercel:** koppla repot, lägg in miljövariablerna, deploya.
10. **Lansering:** dela ut grupp-koder, visa på en lektion, påminn dagligen.

### 12.5 Tidsuppskattning (grov)

| Del | Uppskattning |
| --- | --- |
| Kopiera, skala bort, byta varumärke och ordlista | 1–2 dagar |
| Innehåll: 24 luckor × nivåer × åldersgrupper | 2–4 dagar (mest skrivande och granskning) |
| Bildserie (ca 40–60 bilder) och friläggning | 1–2 dagar |
| Databas, deploy, elevlista | ½–1 dag |
| Beta, återkoppling, rättelser | 3–7 dagar kalendertid |

Starta helst **senast i början av november** om kalendern ska gå i december.
