#!/usr/bin/env python3
"""Förbereder julkalenderns grafik för appen.

Källbilderna (src/assets/advent/grafik/, från Gemini) saknar genomskinlighet och
ligger på en gräddvit bakgrund som skiftar lite mellan bilderna. Skriptet friläggar
motiven (bakgrunden blir genomskinlig, sken och skuggor behålls som halvgenomskinliga),
beskär till motivet, delar upp ark med flera motiv och sparar i lagom storlek i
src/assets/advent/ui/. Kör om efter att en källbild bytts:

    python3 scripts/prep-advent-grafik.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src/assets/advent/grafik'
OUT = ROOT / 'src/assets/advent/ui'
OUT.mkdir(parents=True, exist_ok=True)


def load(name):
    return Image.open(SRC / f'{name}.webp').convert('RGB')


def cutout(img, lo=10.0, hi=46.0):
    """Skillnadsmaskning mot kantens bakgrundsfärg. Bara ytor som hänger ihop med
    bildkanten blir genomskinliga, så ljusa ytor inne i motivet lämnas orörda."""
    a = np.asarray(img).astype(np.float32)
    h, w, _ = a.shape
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    # Bakgrunden skiftar svagt över bilden: följ den med en kraftigt utjämnad version.
    dist0 = np.sqrt(((a - bg) ** 2).sum(-1))
    soft = dist0 < hi
    labels, _ = ndimage.label(soft)
    edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    region = np.isin(labels, edge[edge > 0])
    local = np.where(region[..., None] & (dist0[..., None] < lo * 1.6), a, np.nan)
    # lokal bakgrund = bg där vi saknar prov
    filled = np.where(np.isnan(local), bg, local)
    weight = (~np.isnan(local[..., 0])).astype(np.float32)
    k = max(8, w // 12)
    num = np.stack([ndimage.uniform_filter(filled[..., c] * weight, k) for c in range(3)], -1)
    den = ndimage.uniform_filter(weight, k)[..., None]
    lbg = np.where(den > 0.05, num / np.maximum(den, 1e-6), bg)
    dist = np.sqrt(((a - lbg) ** 2).sum(-1))
    alpha = np.clip((dist - lo) / (hi - lo), 0, 1)
    alpha = np.where(region, alpha, 1.0)
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    alpha = np.where(region, alpha, np.maximum(alpha, 1.0))
    # Ta bort bakgrundsfärgen ur halvgenomskinliga pixlar.
    al = alpha[..., None]
    fg = np.where(al > 0.02, (a - (1 - al) * lbg) / np.maximum(al, 0.02), a)
    out = np.dstack([np.clip(fg, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def trim(img, pad=0.04, square=False):
    a = np.asarray(img)[..., 3] > 12
    ys, xs = np.where(a)
    if len(xs) == 0:
        return img
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    p = int(max(x1 - x0, y1 - y0) * pad)
    img = img.crop((x0 - p, y0 - p, x1 + p, y1 + p))
    if square:
        s = max(img.size)
        sq = Image.new('RGBA', (s, s), (0, 0, 0, 0))
        sq.paste(img, ((s - img.width) // 2, (s - img.height) // 2))
        img = sq
    return img


def save(img, name, size, q=86):
    img = img.copy()
    img.thumbnail((size, size), Image.LANCZOS)
    img.save(OUT / f'{name}.webp', 'WEBP', quality=q, method=6)


def components(img, n, min_frac=0.004):
    """Delar ett ark i sina n största motiv, från vänster till höger."""
    a = np.asarray(img)[..., 3] > 40
    a = ndimage.binary_dilation(a, iterations=max(4, img.width // 110))
    labels, count = ndimage.label(a)
    boxes = ndimage.find_objects(labels)
    sizes = ndimage.sum(a, labels, range(1, count + 1))
    keep = sorted(sorted(range(count), key=lambda i: -sizes[i])[:n], key=lambda i: boxes[i][1].start)
    out = []
    for i in keep:
        ys, xs = boxes[i]
        part = np.asarray(img).copy()
        part[..., 3] = np.where(labels == i + 1, part[..., 3], 0)
        out.append(Image.fromarray(part).crop((xs.start, ys.start, xs.stop, ys.stop)))
    return out


# Luckornas motiv: frilagda, kvadratiska.
for d in range(1, 25):
    save(trim(cutout(load(f'door-{d:02d}')), square=True), f'door-{d:02d}', 384)
save(trim(cutout(load('door-24-wide'))), 'door-24-wide', 900)

# Småikoner.
for n in ['bulb-off', 'crown', 'star-bonus', 'star-off', 'star-on', 'state-locked', 'state-opened', 'state-today',
          'stamp-easy', 'stamp-medium', 'stamp-hard', 'place-inne', 'place-ute', 'place-hemma', 'place-overallt']:
    save(trim(cutout(load(n)), square=True), n, 256)

# Tända kulor: tre på rad (röd, guld, vit). Skenet behålls.
for name, part in zip(['bulb-red', 'bulb-gold', 'bulb-white'], components(cutout(load('bulbs-on'), lo=5, hi=60), 3)):
    save(trim(part, square=True), name, 256)

# Maskoten: fyra poser.
for name, part in zip(['mascot-front', 'mascot-side', 'mascot-cheer', 'mascot-kick'], components(cutout(load('mascot')), 4)):
    save(trim(part, pad=0.02), name, 420)

# Granen och större scener.
save(trim(cutout(load('tree-empty')), pad=0.02), 'tree-empty', 900)
save(trim(cutout(load('tree-lit'), lo=6, hi=50), pad=0.02), 'tree-lit', 900)
for n in ['empty-before-december', 'empty-no-completions', 'empty-no-points', 'empty-not-open', 'podium']:
    save(trim(cutout(load(n)), pad=0.02), n, 720)

# Luckornas framsidor (presentpapper) och bakgrundsmönster: bara förminskade.
for n in ['front-red', 'front-green', 'front-dark']:
    im = load(n); im.thumbnail((320, 320), Image.LANCZOS); im.save(OUT / f'{n}.webp', 'WEBP', quality=82, method=6)
im = load('pattern'); im.thumbnail((512, 512), Image.LANCZOS); im.save(OUT / 'pattern.webp', 'WEBP', quality=80, method=6)

# Rubrikbilden: skär bort de ljusa banden ovanför och under motivet.
hero = load('hero')
row = np.asarray(hero).astype(np.float32).mean(axis=(1, 2))
dark = np.where(row < 150)[0]
top = int(dark.min()) + 2
bottom = hero.height - 1
a = np.asarray(hero).astype(np.float32)
# nedre kanten: sista raden där bilden skiljer sig från bandets färg
band = a[-4:].reshape(-1, 3).mean(0)
diff = np.abs(a - band).sum(-1).mean(1)
bottom = int(np.where(diff > 14)[0].max()) - 2
hero.crop((0, top, hero.width, bottom)).save(OUT / 'hero.webp', 'WEBP', quality=84, method=6)

# Snöfall: svart bakgrund blir genomskinlig (ljusheten blir alfa).
snow = np.asarray(load('snow-overlay')).astype(np.float32)
lum = snow.max(-1)
alpha = np.clip((lum - 18) / 200, 0, 1) * 255
rgba = np.dstack([np.full_like(snow, 255.0)[..., 0], np.full_like(lum, 250), np.full_like(lum, 240), alpha]).astype(np.uint8)
im = Image.fromarray(rgba, 'RGBA'); im.thumbnail((1000, 1000), Image.LANCZOS); im.save(OUT / 'snow.webp', 'WEBP', quality=70, method=6)

total = sum(f.stat().st_size for f in OUT.glob('*.webp'))
print(f'{len(list(OUT.glob("*.webp")))} filer, {total / 1024:.0f} kB i {OUT.relative_to(ROOT)}')
