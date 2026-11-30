# Bildpromptar till julkalendern

Promptar för att ta fram 24 illustrationer, en per lucka, i ett bildverktyg som
ChatGPT, Gemini, Midjourney eller Canva.

**Status:** de här Canva-bilderna (`lucka-01.webp` … `lucka-24.webp`) används inte
längre. Den 30 november 2026 ersattes de av en hel serie från Gemini (Nano Banana):
luckornas bilder, framsidor, julgran, tomten, märken och tomma lägen. Promptarna för
den serien finns i [`bildpromptar-julkalender.md`](bildpromptar-julkalender.md).
Promptarna nedan finns kvar som underlag om en lucka behöver en ny idé.

Så hänger grafiken ihop i dag:

1. Källbilderna ligger i `src/assets/advent/grafik/` (t.ex. `door-07.webp`, `mascot.webp`).
2. `python3 scripts/prep-advent-grafik.py` friläggar dem och sparar färdiga bilder i
   `src/assets/advent/ui/`. Skriptet kräver `pip install pillow numpy scipy`.
3. Appen hämtar bilderna med namn via `src/data/adventImages.ts`
   (`doorImage(7)`, `graphic('mascot-kick')`).

Vill du byta en bild: gör en ny med promptarna i `bildpromptar-julkalender.md`, spara
den med samma namn i `grafik/` och kör skriptet igen.

Promptarna är på engelska eftersom bildverktygen oftast ger jämnare resultat då.
Svenska fungerar också i ChatGPT och Gemini.

## Så får du en enhetlig serie

1. **Börja med stilbilden** (prompt 0). Kör den tills du gillar karaktärerna och stilen.
2. **Använd stilbilden som referens** för alla 24 luckor: ladda upp den i samma chatt
   och skriv "same style and characters as the reference image" före varje lucka.
   I Midjourney: `--sref` med stilbildens länk. I Canva: välj samma stil varje gång.
3. **Kör luckorna i samma chatt**, en i taget. Då håller verktyget stilen bättre.
4. Ser en bild konstig ut (sex fingrar, två bollar, text i bilden): be om en ny
   variant i stället för att rätta i detalj.

## Tekniska krav

- **Format:** kvadratisk, 1024 × 1024 px, PNG.
- **Bakgrund:** enfärgad ljus (krämvit) eller transparent. Inget landskap som fyller
  hela bilden; bilden visas liten (ungefär 90 × 90 px) i appen.
- **Ingen text, inga siffror och ingen logga** i bilderna. Bildverktyg skriver text fel.
- **Filnamn:** `door-01` … `door-24` i `src/assets/advent/grafik/` (se Status ovan).

## Stil (läggs i början av varje prompt)

> Flat vector illustration for a children's football (soccer) Christmas advent calendar app.
> Cheerful, simple shapes, thick rounded dark outlines, minimal detail, no gradients.
> Limited palette: deep black, warm red (#C1121F), pine green (#237A49), gold (#E8B730)
> and cream white. Kids aged 10–14, varied looks, wearing a black and red football kit
> and a small Santa hat. Centered single scene, plain cream background, generous empty
> space around the subject. No text, no numbers, no logos, no brand names.

---

## 0. Stilbild (kör först)

> [STIL] A character sheet with three different kids in the black and red kit with
> Santa hats: one juggling a football, one doing a forearm plank, one waving.
> Same outline thickness and colors on all three.

## Luckorna

Byt ut `[STIL]` mot stilstycket ovan, eller skriv "same style and characters as the
reference image" om du använder stilbilden som referens.

**1. Tomtens jonglering**
> [STIL] A kid juggling a football with one foot, the ball in the air above the foot,
> small motion lines, a few snowflakes around.

**2. Strumptouchen**
> [STIL] A kid without shoes, wearing red and white striped Christmas socks, tapping the
> top of a football with the sole of one foot, the other foot lifted. Indoor rug under
> the ball. Small motion lines by the feet.

**3. Snöängelsplankan**
> [STIL] A kid doing a forearm plank on a rug, body in a straight line from head to
> heels, smiling. A few large decorative snowflakes in the background.

**4. Ge bort en övning**
> [STIL] An older kid showing a younger sibling how to juggle a football, both
> laughing. A gift box with a red bow at their feet.

**5. Svagfotsstjärnan**
> [STIL] A kid passing a football against a wall with their left foot. A small gold
> star sparkles on the left shoe.

**6. Granslalom**
> [STIL] A kid dribbling a football in a zigzag between five small Christmas trees
> standing in a row, used as cones. Dotted line showing the zigzag path.

**7. Nissens snabba fötter**
> [STIL] A kid wearing a green elf hat, with the sole of one foot on top of a football,
> rolling it back and forth. Quick motion lines around the feet.

**8. Renens hopprep**
> [STIL] A kid with a reindeer antler headband jumping rope, the rope arcing over
> their head, both feet off the ground.

**9. Pepparkaksfintan**
> [STIL] A kid doing a step-over feint around a football next to a wooden chair used
> as a defender. A few gingerbread cookies on the floor.

**10. Vinterinkastet**
> [STIL] A kid in a winter jacket and red mittens doing a football throw-in, holding
> the ball with both hands behind the head, both feet on the snowy ground.

**11. Klappjakten**
> [STIL] A kid shooting a football toward a cardboard box wrapped like a Christmas
> present with a red ribbon, used as a small goal.

**12. Tomtegröten**
> [STIL] A bowl of rice porridge with a spoon, a glass of water, an orange and a
> football on a breakfast table. No people.

**13. Ljus i mörkret**
> [STIL] A kid jogging at dusk wearing a yellow reflective vest and reflectors on the
> arms, a street lamp and a few warm candle lights in the background, dark blue sky.

**14. Julfilmen**
> [STIL] A kid sitting on a sofa under a red blanket, watching a football match on a TV,
> holding a notebook and pencil.

**15. Snögubbens ben**
> [STIL] A kid doing a squat with arms forward, next to a friendly snowman copying the
> same squat pose.

**16. Klockan som nickar**
> [STIL] A kid heading a red balloon with their forehead, eyes open. A gold Christmas
> bell hangs in the corner.

**17. Hjälptomten**
> [STIL] A kid wearing a small Santa hat and an apron, setting plates on a dinner table
> with a candle in the middle.

**18. Glitterjongleringen**
> [STIL] A kid juggling a football on their knee, the ball surrounded by small gold
> sparkles.

**19. Julhälsningen**
> [STIL] Two kids passing a football to each other in the snow. A Christmas card with a
> heart floats between them.

**20. Rudolfs sprint**
> [STIL] A kid sprinting fast on a snowy field, a cartoon reindeer with a red nose
> running beside them. Speed lines.

**21. Årets kortaste dag**
> [STIL] A kid standing on a snowy field with a football under one arm, a low pink and
> orange winter sun on the horizon.

**22. Snöfotbollen**
> [STIL] Three kids playing football in the snow, a snowman with a scarf standing as the
> goalkeeper between two sticks.

**23. Uppfinn en julövning**
> [STIL] A kid drawing a football drill on a sheet of paper with markers, arrows and
> circles on the paper, a glowing light bulb above their head.

**24. Julaftonsfinalen**
> [STIL] A kid celebrating with arms raised next to a decorated Christmas tree with a
> gold star on top, a football at their feet, confetti in red, green and gold.
