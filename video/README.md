# Förklaringsfilmer till julkalendern

Korta, ljudlösa filmer (ca 11 s, 720 × 720) som visas överst i luckbladet. De är
gjorda med [HyperFrames](https://github.com/heygen-com/hyperframes): HTML, CSS och
GSAP som renderas till MP4 bildruta för bildruta.

| Lucka | Mapp | Innehåll |
| --- | --- | --- |
| 2 Strumptouchen | `lucka-02/` | Titel med Canva-bilden, fötter som växlar på bollen med räknare, nivåerna |

## Rendera om en film

Kräver Node 22 och ffmpeg.

```bash
cd video/lucka-02
npx hyperframes@0.10.1 check
npx hyperframes@0.10.1 render -q delivery -o ../lucka-02-master.mp4
# Mindre version till appen (ca 150 kB):
ffmpeg -i ../lucka-02-master.mp4 -vf scale=600:600:flags=lanczos -c:v libx264 -preset slow \
  -crf 30 -pix_fmt yuv420p -an -movflags +faststart ../../src/assets/advent/lucka-02.mp4
```

Appen hittar filmen själv via filnamnet `src/assets/advent/lucka-NN.mp4`.
