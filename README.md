# Föreningens Sommarbingo ⚽️

En digital sommarutmaning för fotbollsföreningar (byggd för **Skultuna IS**). Varje
spelare har en egen 5×5-bingobricka med fotbollsövningar i tre svårighetsnivåer.
Avklarade rutor bidrar till en gemensam **lagbricka** som tänds ruta för ruta, det
finns en **topplista** och en **sommarfinal** där allt kan låsas upp för ett
gemensamt ryck på en träning.

Byggd efter designspecen i _Överlämning till Claude Code: Föreningens Sommarbingo_.

## Kom igång

```bash
npm install
npm run dev        # startar Vite på http://localhost:5173
```

Andra kommandon:

```bash
npm run build      # typecheck + produktionsbygge till dist/
npm run preview    # förhandsvisar produktionsbygget
npm test           # kör domänlogikens enhetstester (Vitest)
npm run typecheck  # endast typkontroll
```

### Testa appen

Ange en lag-kod på inloggningssidan, välj ditt namn och skriv din **personliga kod**
(fyra siffror). Lagkoderna visas inte i appen; de står som `joinCode` i
`src/data/roster.ts` och delas ut till lagen separat. I december (och fram till
trettondedag jul) har inloggningen jultext.

**Personlig kod.** Första gången någon väljer sitt namn väljer hen en kod (två gånger,
för att bekräfta); därefter krävs koden för att logga in som det namnet. Namn som har
kod har ett litet lås i listan. Fem fel i rad låser namnet i fem minuter. Har någon
glömt sin kod nollställer coachen den under _Coach → Julkalendern → Koder_, så väljer
hen en ny nästa gång. Den som redan var inloggad på sin telefon förblir inloggad, men
får välja en kod direkt (**Skydda ditt namn med en kod**) om hen inte har någon. Coacher
loggar in på samma sätt; deras kod är viktigast, eftersom coachen kan nollställa andras.
För lätta koder (0000, 1234, 4321 …) går inte att välja. Betaversionen har inga koder.

Den som inte hittar sitt namn kan trycka **Hittar du inte ditt namn?** under namnlistan,
lägga till sig själv och välja sin kod (se _Trupplistan_ nedan).

Utan Supabase lagras all data lokalt i webbläsaren (demoläge) och coach-vyn har en knapp
för att **nollställa demodatan**; med gemensam databas (se nedan) är den knappen borta.

## Teknik & arkitektur

- **React 18 + TypeScript + Vite** (SPA, deployas rakt av på Vercel).
- **Utbytbart datalager.** All dataåtkomst går genom ett `BingoRepository`-interface
  (`src/data/repository.ts`). Standardimplementationen `LocalRepository` använder
  seed-data + localStorage så att appen fungerar direkt. Byt till Supabase genom att
  implementera samma interface (se nedan).
- **Ren domänlogik.** Poäng, tröskel, bingoräkning och topplista ligger som rena,
  testade funktioner i `src/domain/` – oberoende av UI och backend.
- **Designsystemet Skultuna IS.** Appen följer designsystemet _Skultuna IS_
  (claude.ai, Design System). Systemets tokens ligger orörda i
  `src/styles/skultuna-is/tokens.css`; appens äldre variabelnamn i `src/index.css`
  pekar på dem, och `src/styles/skultuna-is.css` (laddas sist) ger komponenterna
  systemets form: Lexend och Inter, skarpa hörn, mässingens linje på kort,
  tröjränderna ovanför fliklisten och klubbens logga i sidhuvudet. Ytan väljs per
  vy i `App.tsx`: **Arena** (mörk, mässing) för kalendern, bingon och inloggningen,
  **Bruk** (papper) för tränarvyn och "Tyck till". I julsäsongen är Arena tonad mot
  loggans tall (julnatt, `data-season="jul"` i `src/index.css`) i stället för grå.
  Loggan är vit på Arena och i färg på Bruk (`src/data/brand.ts`). Julbilderna står
  på Bruks papper i båda ytorna. Ny version av systemet: kopiera in dess `tokens.css` (bara
  variablerna).

```
src/
  data/          types, seed-data, localStorage, repository (utbytbart)
  domain/        board, scoring, selectors  + scoring.test.ts
  state/         BingoProvider (React-context: inloggning, val, åtgärder)
  components/    AppBar, BottomNav, BingoBoard, Sheet, TaskSheet, m.fl.
  screens/       Login, MinBricka, Lag, Topplista, Final, Coach, Advent (Jul)
  motion/        gsap.ts: gemensam GSAP-grund (kurvor, minska rörelse)
  styles/        julkalenderns och rörelsernas stilmallar
  assets/advent/ grafik/ (källbilder) → ui/ (frilagda, används i appen)
supabase/        schema.sql + seed.sql (redo att koppla på), pin.sql (personliga koder)
```

## Reglerna (implementerade exakt enligt spec)

- **Nivåer:** Lätt = 1p, Medel = 2p, Svår = 3p. Väljs per ruta.
- **Personlig bricka:** 5×5, index 12 = FRI (alltid klar, 0p). Fem i rad = bingo.
  Poäng = summan av nivåernas poäng.
- **Lagbricka:** en ruta tänds när minst `ceil(antal spelare / 2)` spelare klarat den,
  oavsett nivå. Bidragsmärken (initial + färg) visas per ruta, senast klarade får en
  ring, och vid fler än 5 bidrag visas `+N`. Fem tända i rad = lagbingo.
- **Topplista:** rankar spelare efter poäng (svårare nivåer belönas), visar antal rutor
  och personliga bingos. Ny vecka = ny topplista.
- **Veckor & arkiv:** en aktiv vecka i taget; äldre veckor arkiveras och blir
  skrivskyddade men fullt synliga. Ingen data raderas – arkivering är bara en flagga.
- **Sommarfinal:** listar alla veckors resultat. Coach kan _låsa upp alla brickor_,
  vilket gör ännu icke-tända rutor (även i arkiverade veckor) möjliga att klara
  gemensamt.

Domänreglerna täcks av 14 enhetstester i `src/domain/scoring.test.ts`, plus tester för
julkalendern, åldersindelningarna, seed-datan, självregistreringen och migreringen av
sparad data.

## Julkalendern 🎄

Samma idé som sommarbingon, fast för december: fliken **Jul** är en adventskalender
med 24 luckor. Bakom varje lucka finns en fotbollsutmaning i tre nivåer, anpassad för
vintern (det mesta går att göra inomhus med en mjuk boll, några ute i snön och några
handlar om att vara en bra lagkompis). Luckorna ligger i `src/data/adventSeed.ts`.

- **Åldersanpassade texter.** Varje lucka har ingress och nivåtexter för sex
  åldersindelningar: 7 år och yngre, 8–9, 10–11, 12–13, 14–15 och 16 år och äldre
  (`src/domain/ageBands.ts`, texterna i `src/data/adventBands/`). Bara texten byts,
  poängen är samma för alla. Varje spelare får sin indelning direkt från trupplistan
  (uträknad från det verkliga födelseåret när listan byggs, coacher får 16 år och
  äldre), så ingen behöver välja. Indelningen kan bytas via raden ovanför luckorna och
  coachen kan ändra den under _Coach → Julkalendern → Åldersindelning_.
- **Vad som lagras:** bara indelningen per spelare (`Player.ageBand`, `null` = inte
  vald). Inget födelseår eller datum sparas, och texterna slås upp i koden i stället
  för att lagras i localStorage.

- **En lucka om dagen.** Lucka _n_ öppnas _n_ december. Låsta luckor visar bara en
  nedräkning, ingen tjuvkikning. Missade luckor går att klara i efterhand fram till
  trettondedag jul; därefter är kalendern skrivskyddad.
- **Så gör du:** varje lucka har korta steg som förklarar ord som inte är självklara
  (sula, tå-touch, sidoplanka …), ibland ett tips, och en animerad illustration.
  "I rad" betyder alltid utan att bollen nuddar marken, och delar som görs efter
  varandra skrivs ut med "sedan".
- **Rörelse (GSAP):** luckor som svänger upp, låsta luckor som skakar, konfetti och
  poäng när en lucka klaras, julgransljus som tänds ett i taget, inloggningens entré
  och mjuka flikbyten. Gemensam grund i `src/motion/gsap.ts`: importera alltid `gsap`,
  `useGSAP`, `EASE` och `prefersReducedMotion` därifrån (inte direkt från `gsap`), så
  registreras tilläggen en gång och kurvorna blir desamma överallt. Använd `useGSAP`
  med `scope`, `contextSafe` i klickhändelser, och animera bara transform och
  `autoAlpha`. Har användaren valt "minska rörelse" visas lägena direkt.
- **Grafik:** källbilderna (gjorda i Gemini, se `docs/bildpromptar-julkalender.md`)
  ligger i `src/assets/advent/grafik/`. `python3 scripts/prep-advent-grafik.py`
  (kräver `pip install pillow numpy scipy`) friläggar dem och sparar färdiga WebP i
  `src/assets/advent/ui/`. I koden slås de upp med namn via `src/data/adventImages.ts`
  (`graphic('mascot-kick')`, `doorImage(7)`). Bilderna är frilagda med genomskinlig
  bakgrund; dekorativa bilder får `alt=""`.
- **Tomten följer lagets ålder.** Lag där spelarna mest är 7–9 år får ett tomtebarn,
  10–15 år en tonårstomte och seniorlag den gamla tomten med vitt skägg (mittenvärdet
  av spelarnas åldersindelningar, ledarna räknas inte; `src/domain/mascot.ts`). För en
  coach följer tomten det valda laget. Hämta tomten med `useMascot('cheer')` i stället
  för `graphic('mascot-cheer')`. Bilderna heter `mascot-barn.webp` och
  `mascot-tonaring.webp` i `grafik/` (promptar i avsnitt 0.3); saknas en visas den gamla
  tomten. Inloggningen visar alltid den gamla tomten, eftersom inget lag är valt än.
- **Poäng:** Lätt 1p, Medel 2p, Svår 3p, plus **⭐ +1p** om luckan klaras samma dag som
  den öppnas. Det belönar att vara med varje dag.
- **Lagets julgran:** ett ljus per lucka. Ljuset tänds när minst hälften av lagets
  spelare klarat luckan (samma tröskel som lagbrickan). När alla 24 lyser tänds
  stjärnan. Under granen visas vilka som klarat dagens lucka och en egen topplista.
  Granen räknas alltid ut på nytt från alla sparade luckor och lagets aktuella
  laglista, så blir laget mindre tänds även ljus för luckor som redan varit.
- **Rensa laglistan:** under _Coach → Julkalendern_ finns _Laglistan_ per lag (och
  _Rensa laglistorna_ för alla lag på en gång). Spelare som gjort färre än två luckor
  tas bort ur laglistan; coachen ser listan med antal luckor och kan bocka ur den som
  ska stå kvar. Inget raderas: spelaren får `removedAt` (`players.removed_at`), syns
  inte i namnlistan och räknas inte i granen eller topplistorna, men resultaten ligger
  kvar och coachen kan _Ta tillbaka_. Var den borttagna inloggad loggas hen ut och får
  veta hur hen kommer med igen. Lägger hen till sig via _Hittar du inte ditt namn?_
  kommer samma konto tillbaka (samma namn, eller namnet i listan börjar likadant, t.ex.
  "Stella L" → "Stella Lö"), med det hen klarat och sin gamla kod. Coacher tas aldrig
  bort. Reglerna ligger i `src/domain/rosterCleanup.ts`.
- **Ledartoppen:** ledarna klarar samma luckor och tävlar i en egen topplista för hela
  föreningen (fliken _Ledartoppen_ i Jul). Ledarnas luckor räknas inte i lagens granar
  eller topplistor.
- **I december** (till och med trettondedag jul) öppnas appen direkt på julkalendern i
  stället för sommarbingons bricka. Inloggningen får tomten och julmönstret, och
  _Jul_ står först i menyn längst ner.
- **Coach:** under _Coach → Julkalendern_ finns brytaren _Öppna alla_ per lag (för att
  provköra eller låta laget komma ikapp). Slås den av igen gäller en lucka om dagen;
  det spelarna redan klarat ligger kvar.
- **Guiden _Så funkar julkalendern_:** knappen under luckorna (och i _Coach →
  Julkalendern_) öppnar ett blad som förklarar hur man gör varje dag, poängen,
  stjärnan för samma dag, lagets julgran som slutmål, topplistorna och viktiga datum.
  Ledare får dessutom avsnittet _För dig som ledare_: vad man gör före 1 december,
  under december och efter jul, och när _Öppna alla_ passar. Siffrorna (poäng, datum,
  hur många som tänder ett ljus i laget) hämtas från reglerna i koden. Texten ligger i
  `src/components/advent/AdventGuide.tsx`.
- **Testa ett datum:** lägg till `?datum=2026-12-07` i adressen så beter sig appen som
  om det vore 7 december (julläge), `?datum=2026-07-10` ger sommarbingon och
  `?datum=idag` återgår till riktigt datum. Valet sparas i fliken (sessionStorage)
  tills du byter eller stänger den. I betan väljs testdatum i kalenderns huvud.

Reglerna ligger som rena funktioner i `src/domain/advent.ts` och täcks av
`src/domain/advent.test.ts`.

### Betaversion att dela med testare

```bash
npm run build:beta   # → dist/julkalender-beta.html
```

En fristående testversion av julkalendern (en enda HTML-sida) att skicka till
tränarkollegor:

- **Påhittat testlag.** Den riktiga medlemslistan byggs inte med alls.
- **Snabbstart** som spelare eller tränare, utan lag-kod.
- **Testdatum:** en väljare i kalenderns huvud låter testaren hoppa mellan
  30 november, 1–24 december, mellandagarna och efter trettondedagen. Före
  december är 7 december förvalt.
- **Tyck till:** en flik med några korta frågor, plus snabbomdömen
  (Bra / För lätt / För svår / Byt ut) längst ner i varje lucka. Svaret kopieras
  som text och skickas tillbaka via sms, WhatsApp eller mejl.
- Allt sparas bara i testarens egen webbläsare, separat från riktig data.

**Allt öppet, för ledare som vill gå igenom allt:**

```bash
npm run build:beta-oppen   # → dist/julkalender-allt-oppet.html
```

Samma testversion, men alla 24 luckor är öppna från början (_Öppna alla_ är påslaget
för testlaget), så att man kan läsa varje utmaning direkt utan att byta datum.
Tränaren kan slå av det igen under fliken _Tränare_. Den sparar under en egen nyckel i
webbläsaren, så den blandas inte ihop med den vanliga betan.

## Trupplistan

Lag och spelare kommer från `src/data/roster.ts`, som är **autogenererad** från
föreningens medlemsexport. Redigera den inte för hand. Så uppdateras den:

```bash
python3 scripts/build-roster.py <export.xlsx>
```

Exporten innehåller personnummer och får **aldrig** checkas in (`*.xlsx` ligger i
`.gitignore`). Bara förnamn, efternamnets första bokstav, roll och åldersindelning
hamnar i `roster.ts`; själva födelseåret lagras inte.

- **Stabila id:n.** Spelar-id byggs av lag och namn, inte av placeringen i listan:
  `p-<lag>-<namn>` med namnet i gemener, å/ä → a, ö → o och övriga tecken → `-`
  (`Stella Lö` i F17-18 blir `p-f1718-stella-lo`). Namnen är unika inom ett lag.
- **Schemaversion 8.** Sparad data i webbläsaren migreras automatiskt
  (v3 → v4 → v5 → v6 → v7 → v8, se `migrate()` i `src/data/localStore.ts`). Spelarlistan byggs
  från trupplistan och gamla spelare matchas på lag + namn. Resultat flyttas till
  det nya id:t, en spelare som försvunnit ur listan behålls om hen har resultat och
  en sparad inloggning följer med till det nya id:t. Inget resultat försvinner.
  När listan byggs om igen: höj `SEED_VERSION` i `src/data/seed.ts` och kör samma
  avstämning (`syncRosterWithSeed`) i ett nytt migreringssteg.
- **Rättelser och extra lag.** Exporten gör alla som inte är _Aktiv_ till ledare, även
  lagledare och liknande. I `scripts/build-roster.py` finns därför `ROLE_OVERRIDES`
  (t.ex. en spelare som är felinlagd som ledare), `EXCLUDE` (personer som inte ska vara
  med) och `EXTRA_TEAMS` (grupper som inte finns i exporten: **Styrelsen** med
  lag-koden `STYRELSEN`, där alla är ledare, och **Hockey Oldboys** med `HOCKEY`). De gäller varje gång listan byggs om.
  Den som tas bort finns kvar i databasen tills raden tas bort där (se nedan).
- **Samma person i flera lag** (oftast ledare) har ett konto per lag, men allt som klaras i
  ett lag sparas på alla personens konton och räknas alltså i alla lagen. I Ledartoppen
  står personen en gång, med alla sina lag. Skriptet känner igen samma person på förnamn,
  efternamn och födelseår och skriver `person: "<nyckel>"` på raderna i `roster.ts`
  (`PERSON_GROUPS` i `src/data/seed.ts`, logiken i `src/domain/linkedPlayers.ts`).
  `supabase/seed.sql` stämmer av redan sparade resultat så att alla konton får samma.
- **Självregistrering.** Saknas någon i listan kan hen lägga till sig själv på
  inloggningen (förnamn, första bokstaven i efternamnet och födelseåret bland lagets
  år, som blir indelningen; lagens år finns i `src/data/teamAges.ts`, seniorlag får
  16 år och äldre utan fråga). Sådana spelare får id `p-<lag>-ny-<slumpid>`, behålls
  alltid vid migreringar och markeras med _(tillagd själv)_ under
  _Coach → Julkalendern → Åldersindelning_. Coachen ser då vem som ska läggas in i
  föreningens register.

## Gemensam databas (Supabase)

Utan inställningar sparar appen allt lokalt i webbläsaren (bra för demo, men då ser
varje telefon bara sina egna resultat). Med Supabase delar alla samma databas, så
lagets julgran och topplistor visar allas resultat.

1. Skapa ett Supabase-projekt (region **eu-north-1, Stockholm**).
2. I **SQL Editor**: kör hela `supabase/schema.sql`, sedan hela `supabase/seed.sql`.
   Båda går att köra om utan att resultat försvinner.

   **Redan igång?** Rensningen av laglistorna kräver kolumnen `players.removed_at`:
   kör `supabase/laglista.sql` i SQL Editor (samma block finns i `schema.sql`). Innan
   dess går det inte att ta bort någon i appen; allt annat fungerar som vanligt.

   De personliga koderna kräver tabellen `player_pins` och fyra
   databasfunktioner. Kör bara `supabase/pin.sql` i SQL Editor (samma block ligger
   sist i `schema.sql`, så det räcker att köra en av dem). Gör det **innan** den nya
   versionen av appen deployas; annars kan ingen logga in med kod.
3. Hämta **Project URL** och **anon/publishable key** (Project Settings → API) och lägg in
   dem som miljövariabler – i Vercel under _Settings → Environment Variables_, lokalt i
   `.env.local` (se `.env.example`):
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
   Lägg aldrig in `service_role`-/secret-nyckeln i appen.
4. Gör en ny deploy (Vite bakar in variablerna vid bygget).

Ändrar du trupper eller luckor i `src/data/roster.ts` / `src/data/adventSeed.ts`:
kör `npm run gen:seed-sql` och kör sedan den nya `supabase/seed.sql` i SQL Editor.

**Så fungerar det:** `src/data/supabaseRepository.ts` implementerar samma
`BingoRepository`-interface som den lokala varianten. Vid start hämtas allt en gång;
därefter hämtas bara det visade lagets resultat när appen kommer fram igen och varje
minut medan den är öppen (håller trafiken inom gratisplanen). Misslyckas en sparning
får spelaren ett meddelande. Nollställ-knappen är avstängd mot den delade databasen.

**Behörigheter (RLS):** appen pratar med databasen som `anon`. Den får läsa allt,
spara/ändra/ångra resultat och göra coach-inställningar, men inte ändra klubb, lag,
trupper eller luckor – det görs bara i Supabase. Coach-rollen är inte serverskyddad.

**Personliga koder:** tabellen `player_pins` har RLS utan policyer och inga rättigheter
för `anon`, så kodernas hashar går inte att läsa eller ändra via API:t. Appen når dem
bara genom funktionerna `players_with_pin`, `set_player_pin`, `check_player_pin` och
`reset_player_pin` (bcrypt, låsning efter 5 fel i 5 minuter). **Ärligt om skyddet:**
appen har ingen riktig inloggning, och funktionerna går att anropa med den publika
nyckeln. Koden stoppar busstreck i appen (t.ex. att en lagkompis loggar in som någon
annan), men inte någon som anropar API:t direkt; hen kan till exempel nollställa en kod
och välja en ny. Det kräver riktig inloggning att täppa till.

## GDPR

Spelarna är minderåriga, så appen är medvetet snål: ingen e-post, inga lösenord,
inga kontaktuppgifter. Endast förnamn och efternamnets första bokstav (plus en färg
och åldersindelning) lagras, och per person en **hash av den fyrsiffriga koden**
(bcrypt i databasen, saltad SHA-256 i demoläget) – aldrig själva koden. Inloggning sker
med lag-kod, namnval och personlig kod och sparas i webbläsaren, så man förblir
inloggad på samma enhet. Observera att namnlistan går att läsa för den som har appens
adress, och att koden bara skyddar mot busstreck i appen (se _Personliga koder_ ovan).

## Öppna frågor från spec (avsnitt 8) – så här är de lösta i v1

- **Delat övningsbibliotek:** veckor ligger på klubbnivå (`team_id = null`) och delas av
  alla lag. Datamodellen stödjer även lag-egna veckor.
- **Coach-roll:** enkel `role`-flagga, ingen serverskyddad behörighet ännu (öppen fråga –
  kräver riktig auth om appen ska driftas publikt).
- **Animationer:** rut-bladet har en tydlig yta för demo-film (`tasks.animation_url`),
  men v1 lanseras utan animationer – fylls på efter hand.
- **Säsongstotal:** sparas inte separat i v1; resultat visas per vecka + i finalen.
