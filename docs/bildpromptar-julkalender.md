# Bildpromptar för Julkalendern (Nano Banana)

Färdiga promptar för alla grafiska delar av julkalendern: de 24 luckorna, luckornas
framsidor, julgranen, rubrikbilden, märken, ikoner och tomma lägen.

**Status:** serien är framtagen (november 2026) och används i appen. Källbilderna
ligger i `src/assets/advent/grafik/` och förbereds med
`python3 scripts/prep-advent-grafik.py` (kräver `pip install pillow numpy scipy`),
som friläggar dem och sparar resultatet i `src/assets/advent/ui/`. Appen hittar
bilderna via `src/data/adventImages.ts`. Bakgrunden behöver alltså inte tas bort för
hand (punkt 5 nedan): spara bara en ny källbild med samma namn och kör skriptet.

Färgerna och formaten är hämtade från appen (`src/index.css`, `src/data/adventSeed.ts`,
`src/components/ChristmasTree.tsx`), så bilderna ska passa direkt in i det som redan finns.

> Promptarna är på engelska eftersom bildmodellen följer engelska instruktioner lite
> säkrare. All text som ska synas i bilderna är på svenska.

---

## Så här använder du dem

1. **Starta en ny chatt i Nano Banana och klistra in STILBLOCKET (avsnitt 0) först.**
   Det låser stil, färger och känsla för allt som kommer efter.
2. **Gör maskoten först (0.2).** Spara den bild du gillar mest och ladda upp den som
   referens i varje ny chatt: *"Use the attached image as the character and style reference."*
3. **Gör lucka 1, och när den blir bra:** skriv *"Perfect. Keep exactly this style for the
   next ones."* Fortsätt sedan med lucka 2, 3, och så vidare i samma chatt.
4. **Rätta i små steg** i stället för att generera om: *"Keep everything, but make the
   ball bigger and remove the background details."*
5. **Genomskinlig bakgrund:** Nano Banana gör inte riktig transparens. Alla ikoner ber om
   en helt slät bakgrund i `#F1EEE8`, som är lätt att ta bort (t.ex. med remove.bg eller
   Canvas "Ta bort bakgrund"). Spara sedan som PNG eller WebP.
6. **Kontrollera små storlekar.** Luckorna är bara ca 60 px stora i rutnätet. Förminska
   bilden och titta om motivet fortfarande syns. Gör den inte det: *"Simplify: fewer
   details, bigger shapes, thicker outlines."*

### Färgpalett (från appen)

| Namn | Hex | Används till |
| --- | --- | --- |
| Julröd | `#C1121F` | Primärfärg, röda luckor |
| Mörkröd | `#8F0C16` | Skuggor på rött |
| Grangrön | `#1F6B40` | Gröna luckor, granen |
| Mörk grangrön | `#185C37` | Skuggor på grönt |
| Guld | `#E8B730` | Snören, stjärnor, detaljer |
| Ljusguld | `#F2C230` | Tända ljus |
| Gräddvit | `#FFF6DC` | Ljus, snö, högdagrar |
| Bakgrund | `#F1EEE8` | Sidans bakgrund |
| Bläck | `#1A1613` | Mörka luckor, konturer |
| Lätt / Medel / Svår | `#237A49` / `#C97D1F` / `#B01722` | Nivåfärger |

---

## 0. Grunden

### 0.1 STILBLOCK (klistra in först i varje ny chatt)

```
For this whole conversation you are illustrating graphics for a Swedish youth-football Christmas advent calendar app. Every image must follow this style exactly:

STYLE: Modern flat vector illustration with soft rounded shapes, thick consistent dark outlines (#1A1613), subtle paper grain texture, minimal soft shading in one darker tone per color. Friendly, warm, Scandinavian Christmas feeling, playful but not childish. No gradients except very subtle ones. No photorealism, no 3D look.
PALETTE (use only these): Christmas red #C1121F, dark red #8F0C16, pine green #1F6B40, dark pine #185C37, gold #E8B730, warm light gold #F2C230, cream white #FFF6DC, background beige #F1EEE8, ink #1A1613.
READABILITY: Designs must read clearly at 60×60 pixels. One clear subject, big simple shapes, strong silhouette, generous empty space around it.
FOOTBALL: Footballs are classic white with black pentagons, always clearly recognisable.
PEOPLE: Kids aged 10–15 of mixed genders and appearances, simple faces with dot eyes and small smiles, no realistic faces.
NEVER: real club logos, brand names, watermarks, signatures, extra fingers, text unless I ask for it.

Confirm with a short "OK" and wait for my first request.
```

### 0.2 Maskoten "Bollnissen" (karaktärsblad)

Återkommande figur som gör luckorna till en helhet.

```
Create a character sheet for the mascot "Bollnissen": a small, round Swedish Christmas gnome (tomtenisse) who plays football. Long floppy red nisse cap (#C1121F) with a cream pompom, fluffy cream-white beard covering the mouth, round pink nose, big round eyes. Wears a red football shirt with a gold number 24 on the chest, dark green shorts, white socks and dark football boots. Always has a football nearby.
Show him in 4 poses on one sheet: standing front view, side view, kicking a ball, cheering with both arms up.
Plain flat background #F1EEE8, no text. Aspect ratio 16:9.
```

### 0.3 Yngre tomtar (följer lagets ålder)

Tomten i appen följer lagets ålder: lag med mest 7–9-åringar får **tomtebarnet**, lag
med 10–15-åringar **tonårstomten** och seniorlagen den gamla tomten från 0.2. Gör dem i
samma konversation som 0.2, så att de ser ut som samma familj. Posernas ordning från
vänster till höger måste vara densamma som i 0.2, annars hamnar bilderna fel.

Spara som `src/assets/advent/grafik/mascot-barn.webp` och `mascot-tonaring.webp`
och kör `python3 scripts/prep-advent-grafik.py`. Saknas en bild visas den gamla tomten.

**Tomtebarnet** (`mascot-barn`):

```
Create a character sheet for "Lilla Bollnissen", the child version of Bollnissen: a Swedish Christmas gnome kid about 8 years old who plays football. Same style, colors and outfit as Bollnissen (long floppy red nisse cap #C1121F with a cream pompom, red football shirt with a gold number 24, dark green shorts, white socks, dark football boots) but clearly a child: NO beard, round rosy cheeks, a few freckles, small button nose, big round curious eyes, a wide happy smile, short tufts of hair under the cap, shorter and chubbier body with a bigger head. Always has a football nearby.
Show the kid in 4 poses on one sheet, from left to right in exactly this order: standing front view, side view facing right, cheering with both arms up, kicking a ball. Keep generous space between the poses so they do not touch.
Plain flat background #F1EEE8, no text. Aspect ratio 16:9.
```

**Tonårstomten** (`mascot-tonaring`):

```
Create a character sheet for "Unga Bollnissen", the teenage version of Bollnissen: a Swedish Christmas gnome about 14 years old who plays football. Same style, colors and outfit as Bollnissen (long floppy red nisse cap #C1121F with a cream pompom, red football shirt with a gold number 24, dark green shorts, white socks, dark football boots) but clearly a teenager: NO beard, maybe a tiny bit of fuzz on the upper lip, a confident half-smile, shaggy hair sticking out from under the cap, slimmer and taller with longer legs, sporty and a little cool. Always has a football nearby.
Show the teenager in 4 poses on one sheet, from left to right in exactly this order: standing front view, side view facing right, cheering with both arms up, kicking a ball. Keep generous space between the poses so they do not touch.
Plain flat background #F1EEE8, no text. Aspect ratio 16:9.
```

---

## 1. De 24 luckorna

Visas som ikon i luckan (ca 60 px) och större i luckbladet som öppnas. Gör dem
**kvadratiska (1:1)**. Varje prompt börjar med samma rad så att stilen håller:

> `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text:`

Lucka 24 visas dubbelt så bred i rutnätet. Den har därför en extra bred variant.

| # | Titel | Prompt |
|---|---|---|
| 1 | Tomtens jonglering | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: Bollnissen juggling a football on his foot, the ball in the air above his knee, small motion lines, his cap flying behind him, a tiny workshop hammer lying at his feet.` |
| 2 | Strumptouchen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: Two feet in red-and-white striped Christmas socks (no shoes) tapping the top of a football, small motion lines showing quick toe-taps.` |
| 3 | Snöängelsplankan | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A kid in a red training top holding a forearm plank, seen from the side, back perfectly straight, a faint cream-white snow-angel shape on the ground below, two small snowflakes floating around.` |
| 4 | Ge bort en övning | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A Christmas gift box wrapped in red paper with a gold ribbon and bow, the lid lifted slightly and a football peeking out with small cream sparkles.` |
| 5 | Svagfotsstjärnan | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A big gold five-pointed star with a friendly face, wearing one football boot on its lower left point and passing a football with it.` |
| 6 | Granslalom | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: Three small simple pine trees in a diagonal row, a football weaving between them with a dashed cream-colored zigzag path showing the dribble.` |
| 7 | Nissens snabba fötter | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: Close-up of Bollnissen's two small boots rapidly rolling the sole over the top of a football, several motion lines and tiny speed sparks.` |
| 8 | Renens hopprep | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A cute young reindeer with small antlers jumping a jump rope, all four hooves in the air, the rope forming a clean arc around it, a red scarf around its neck.` |
| 9 | Pepparkaksfintan | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A gingerbread figure with white icing details doing a step-over feint around a football, one leg swinging over the ball, a small curved arrow showing the fake.` |
| 10 | Vinterinkastet | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A kid in a puffy dark green winter jacket and red knitted mittens holding a football with both hands behind the head, ready for a throw-in, both feet on the ground, a few snowflakes.` |
| 11 | Klappjakten | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: An open cardboard box used as a goal, with a football flying into it, a small red gift box with gold ribbon already inside, small gold impact lines.` |
| 12 | Tomtegröten | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A round red bowl of creamy rice porridge with a pat of melting butter and a sprinkle of cinnamon, a wooden spoon, gentle steam curling up in the shape of a small football.` |
| 13 | Ljus i mörkret | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A Lucia crown of white lit candles on a green lingonberry wreath, warm gold glow, with a small round reflective safety reflector hanging from it on a string.` |
| 14 | Julfilmen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A small vintage TV with a tiny football pitch and a ball on the screen, a bowl of popcorn and a red Christmas cushion next to it.` |
| 15 | Snögubbens ben | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A friendly snowman with a red scarf doing a deep squat, twig arms stretched forward for balance, a football resting at his base.` |
| 16 | Klockan som nickar | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A gold Christmas bell with a red bow, where the clapper inside is a small football, small sound lines ringing out on both sides.` |
| 17 | Hjälptomten | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: Bollnissen carrying a neat stack of plates and a cup, smiling kindly, a small red heart floating above him.` |
| 18 | Glitterjongleringen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A football in the air surrounded by gold glitter and sparkles, three small dashed arcs showing it bouncing between a foot, a thigh and a head shown as simple silhouettes.` |
| 19 | Julhälsningen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A cream Christmas envelope sealed with a red wax seal shaped like a football, a small sprig of pine and a gold star sticking out of the envelope.` |
| 20 | Rudolfs sprint | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A reindeer with a glowing red nose sprinting forward in a fast, low running pose, speed lines behind it, small puffs of snow kicked up by its hooves.` |
| 21 | Årets kortaste dag | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A low winter sun just above a snowy horizon, half of it hidden, warm gold and red rays, a small football resting on the snow in the foreground casting a long shadow.` |
| 22 | Snöfotbollen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A small football goal half covered in snow on a white snowy pitch, a football flying in with a burst of snow, falling snowflakes.` |
| 23 | Uppfinn en julövning | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A coach's whiteboard with simple dotted arrows and circles drawn on it, a small Christmas tree drawn in the corner, a red marker and a whistle lying in front of it, a gold lightbulb above.` |
| 24 | Julaftonsfinalen | `In the established style, square 1:1 icon illustration, centered subject, plain flat background #F1EEE8, no text: A gold football trophy cup with a red bow, filled with a football, surrounded by a big gold star, confetti and sparkles, festive and triumphant.` |

**Lucka 24, extra bred variant** (för den breda rutan längst ner i rutnätet):

```
In the established style, wide 21:9 banner illustration, plain flat background #F1EEE8, no text: Bollnissen and three happy kids in red football shirts cheering around a gold trophy with a red bow, a football on top, gold confetti and stars all around. Keep the subjects in the middle 60%, with calm space on the left and right.
```

---

## 2. Luckornas framsidor och lägen

Luckorna har idag tre färger som växlar (röd, grön, mörk) med ett guldsnöre som ett
paket. Bilderna kan ersätta eller ligga bakom detta.

### 2.1 Stängd lucka, tre färger (1:1)

```
In the established style, square 1:1 texture tile, filling the whole frame edge to edge: the front of a wrapped Christmas present seen straight on, matte paper in Christmas red #C1121F with a very subtle tone-on-tone pattern of tiny snowflakes and footballs, a gold #E8B730 ribbon crossing horizontally and vertically through the exact center. No bow, no text, no border, no shadow.
```

Gör sedan två varianter i samma chatt:

```
Same image, but the paper is pine green #1F6B40.
```

```
Same image, but the paper is deep ink #1A1613 and the snowflakes are cream #FFF6DC.
```

### 2.2 Låst lucka (1:1)

```
In the established style, square 1:1 icon, plain flat background #F1EEE8, no text: A small gold padlock with a keyhole shaped like a star, a sprig of pine and a red berry tied to it with a thin red ribbon.
```

### 2.3 Dagens lucka (glödande) (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A red Christmas present with a gold ribbon and a big gold bow on top, glowing warmly with a soft gold halo around it and small sparkles, as if it is waiting to be opened right now.
```

### 2.4 Öppnad lucka (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A small red advent-calendar door swung half open to the left, warm gold light shining out from inside, a football and a few sparkles peeking out through the opening.
```

### 2.5 Klarad-stämplar i tre nivåer (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A round rubber-stamp-style badge in green #237A49 with a bold cream check mark in the middle and a ring of tiny snowflakes around the edge, slightly rotated like a real stamp.
```

```
Same badge, but in amber #C97D1F, with two small stars under the check mark.
```

```
Same badge, but in red #B01722, with three small stars under the check mark.
```

### 2.6 "Samma dag"-stjärnan (+1 poäng) (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A small chunky gold star #E8B730 with a thick ink outline and a tiny cream shine in the corner, very simple so it reads at 16 pixels.
```

---

## 3. Julgranen

Granen i appen är en SVG där **varje ljus tänds av koden** (ett per lucka, på fasta
positioner). En genererad bild kan inte tända ljus ett och ett, så behåll SVG:n för
ljusen och använd bilderna nedan som dekor runt den, eller till firandet när alla
ljus är tända.

### 3.1 Granen utan ljus (bakgrund att lägga ljusen på) (220:250, välj 4:5)

```
In the established style, 4:5 portrait, plain flat background #F1EEE8, no text: A simple, symmetrical Christmas tree made of three stacked triangular tiers in pine green #1F6B40 with darker #185C37 edges, a short brown trunk standing in a small red pot, five soft cream-colored garlands draped across the tiers. NO baubles, NO lights, NO star on top: the top point is empty. Clean and flat so small lights can be placed on it later.
```

### 3.2 Granen fullt tänd (firandet när alla 24 lyser) (4:5)

```
In the established style, 4:5 portrait, plain flat background #F1EEE8, no text: The same Christmas tree fully lit: 24 round glowing lights in red #E0313D, gold #F2C230 and cream #FFF6DC spread evenly across the tiers, a big shining gold star on top with rays, gold confetti falling, a few wrapped presents and a football under the tree, Bollnissen cheering next to it.
```

### 3.3 Stjärnan, släckt och tänd (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A five-pointed Christmas tree topper star, unlit: muted dark gold #8A6A1A, flat, no glow.
```

```
Same star, but lit: bright gold #F2C230 with a soft warm glow, short light rays and two tiny sparkles.
```

### 3.4 Ljus, släckt och tänt (1:1)

```
In the established style, square 1:1, plain flat background #F1EEE8, no text: A single round Christmas light bulb, unlit, dark green #185C37 with a small gold cap, very simple.
```

```
Show the same bulb three times side by side, lit, in red #E0313D, gold #F2C230 and cream #FFF6DC, each with a soft glow of its own color.
```

---

## 4. Rubrik, bakgrund och stämning

### 4.1 Rubrikbild för kalendern (21:9)

Ligger bakom "Julkalendern 2026" överst på sidan. Lämna plats för texten till vänster.

```
In the established style, wide 21:9 banner, no text: A cosy snowy Swedish winter evening at a small football pitch: snow-covered goal, a red wooden clubhouse with warm lit windows, pine trees with snow, a string of warm lights along the fence, gentle falling snow, a dark blue-to-ink evening sky with a few gold stars. Bollnissen dribbling a football on the right side. Keep the left 45% calm and simple (sky and snow only) so white text can be placed there.
```

### 4.2 Sömlöst bakgrundsmönster (1:1)

```
In the established style, square 1:1 seamless repeating pattern tile, edges must tile perfectly: small scattered motifs on background #F1EEE8: snowflakes, tiny footballs, small pine trees, stars and gift boxes, all in very soft low-contrast tones (#E3DDCF and #D9D1C1) so it works as a quiet background behind content. Even spacing, no text.
```

### 4.3 Snöfall att lägga ovanpå (16:9)

```
Falling snowflakes of different sizes, cream white #FFF6DC, some slightly blurred, scattered evenly, on a pure solid black #000000 background (I will use screen blend mode to remove the black). Flat vector style, no other objects, 16:9.
```

---

## 5. Platsikoner

Varje lucka är märkt med var den görs. Gör alla fyra i samma chatt så de matchar.

```
In the established style, create a set of 4 matching round icons in a 2×2 grid, each in a cream #FFF6DC circle with a thin ink outline, plain background #F1EEE8, no text:
1. "inne" (indoors): a small red house with a warm lit window and a football inside.
2. "ute" (outdoors): a snowy pine tree with a football in the snow.
3. "hemma" (at home): a cosy armchair with a red cushion and a steaming mug.
4. "överallt" (anywhere): a small globe with a football orbiting it and a star.
Same line weight, same size, same level of detail on all four.
```

---

## 6. Nivåmärken (Lätt, Medel, Svår)

```
In the established style, create 3 matching pill-shaped badges side by side, plain background #F1EEE8, with Swedish text in a bold rounded font:
1. Green #237A49 badge with one cream snowflake and the text "Lätt · 1p".
2. Amber #C97D1F badge with two cream snowflakes and the text "Medel · 2p".
3. Red #B01722 badge with three cream snowflakes and the text "Svår · 3p".
Cream #FFF6DC text, identical size and shape. Spell the text exactly as written.
```

> Tips: text i bilder blir ibland fel, särskilt å, ä och ö. Gör hellre märkena utan text
> och skriv texten i appen. Ta då bort `with Swedish text...` och `the text "..."`.

---

## 7. Topplista och poäng

### 7.1 Ledarens krona (1:1)

```
In the established style, square 1:1, plain background #F1EEE8, no text: A small gold crown with three points, each topped with a tiny snowflake instead of a jewel, a red velvet band with a small football emblem in the middle.
```

### 7.2 Pallen (16:9)

```
In the established style, 16:9, plain background #F1EEE8, no text: A three-step winner's podium made of snow blocks with red and gold ribbons, three happy kids in red football shirts and nisse caps standing on it, the middle one holding a football over their head, gold confetti falling.
```

---

## 8. Tomma lägen och meddelanden

Visas när det inte finns något att visa än.

### 8.1 Ingen har klarat dagens lucka än (4:3)

```
In the established style, 4:3, plain background #F1EEE8, no text: Bollnissen standing alone next to an opened advent door, looking around curiously with a football under his arm, as if waiting for the first player to arrive. Calm, inviting, plenty of empty space.
```

### 8.2 Inga poäng än (4:3)

```
In the established style, 4:3, plain background #F1EEE8, no text: An empty snowy podium with a single football resting on the top step and a small gold star hovering above it, waiting for someone to claim it.
```

### 8.3 Luckan är inte öppen än (4:3)

```
In the established style, 4:3, plain background #F1EEE8, no text: Bollnissen peeking through the keyhole of a closed red advent door with a gold ribbon, finger on his lips as if keeping a secret, a small padlock on the door.
```

### 8.4 Före december (4:3)

```
In the established style, 4:3, plain background #F1EEE8, no text: Bollnissen sitting on a stack of 24 small wrapped presents, holding a calendar page and counting down on his fingers, excited and impatient, snowflakes beginning to fall.
```

---

## 9. Utskick och delning

### 9.1 Inbjudan till föräldrar och spelare (4:5)

```
In the established style, 4:5 poster, background ink #1A1613 with soft falling cream snow: a grid of 24 small advent doors in red, green and dark ink with gold ribbons, a few of them open with footballs and stars peeking out, Bollnissen in front cheering. At the top, bold rounded cream text exactly: "Julkalendern 2026". Below it, smaller gold text exactly: "En utmaning om dagen, 1–24 december". Spell the text exactly as written, no other text.
```

### 9.2 Diplom efter julafton (4:5)

```
In the established style, 4:5 certificate, cream #FFF6DC background with a gold and red ornamental border of pine branches, footballs and stars. At the top, bold red text exactly: "Julkalendern 2026". In the middle, a large empty area for a name to be added later. At the bottom, a gold star seal with a football in it. Only the text "Julkalendern 2026", nothing else.
```

---

## Checklista

- [ ] 0.2 Maskoten
- [ ] 0.3 Yngre tomtar: tomtebarnet och tonårstomten
- [ ] 1. Luckor 1–24 (+ bred lucka 24)
- [ ] 2.1 Framsidor: röd, grön, mörk
- [ ] 2.2–2.4 Låst, dagens, öppnad
- [ ] 2.5–2.6 Stämplar och stjärna
- [ ] 3. Gran, stjärna och ljus
- [ ] 4. Rubrikbild, mönster, snö
- [ ] 5. Platsikoner
- [ ] 6. Nivåmärken
- [ ] 7. Krona och pall
- [ ] 8. Tomma lägen
- [ ] 9. Inbjudan och diplom

**Föreslagen filstruktur** när bilderna är klara: `public/advent/door-01.webp` …
`door-24.webp`, `door-24-wide.webp`, `tree-empty.webp`, `tree-lit.webp`, `hero.webp`,
`pattern.webp`, `place-inne.webp` osv. Spara ikonerna i 512×512 och stora bilder i
max 1600 px bredd.
