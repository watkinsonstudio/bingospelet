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


def cutout(img, lo=10.0, hi=46.0, holes=False):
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
    if holes:
        # Även större instängda bakgrundsytor (t.ex. innanför ett hopprep) tas bort.
        sizes = ndimage.sum(soft, labels, range(1, labels.max() + 1))
        region |= np.isin(labels, [i + 1 for i, n in enumerate(sizes) if n > soft.size * 0.01])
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


def clean(img, grow=0.05, main_only=False):
    """Tar bort lösa rester av bakgrunden: bara det som ligger nära motivets
    större sammanhängande delar behålls."""
    a = np.asarray(img).copy()
    solid = a[..., 3] > 110
    labels, count = ndimage.label(solid)
    if count == 0:
        return img
    sizes = ndimage.sum(solid, labels, range(1, count + 1))
    big = np.isin(labels, [i + 1 for i in range(count) if sizes[i] > solid.size * 0.0004])
    if main_only:
        # Bara det största motivet: lösa ränder i bakgrunden ryker.
        big = labels == int(np.argmax(sizes)) + 1
    near = ndimage.binary_dilation(big, iterations=max(3, int(img.width * grow)))
    a[..., 3] = np.where(near, a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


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
# Några bilder har en fläckig pappersbakgrund och behöver hårdare gränser.
MOTTLED = {8: (12, 40), 10: (22, 56), 11: (26, 62), 12: (30, 66), 13: (34, 70), 14: (30, 66), 15: (30, 66), 16: (34, 70)}
for d in range(1, 25):
    lo, hi = MOTTLED.get(d, (12, 46))
    # Lucka 8: bakgrunden syns också innanför hopprepet.
    save(trim(clean(cutout(load(f'door-{d:02d}'), lo=lo, hi=hi, holes=d == 8), grow=0.03, main_only=d == 8), square=True), f'door-{d:02d}', 384)
save(trim(cutout(load('door-24-wide'))), 'door-24-wide', 900)

# Småikoner.
for n in ['bulb-off', 'crown', 'star-bonus', 'star-off', 'star-on', 'state-locked', 'state-opened', 'state-today',
          'stamp-easy', 'stamp-medium', 'stamp-hard', 'place-inne', 'place-ute', 'place-hemma', 'place-overallt']:
    save(trim(cutout(load(n)), square=True), n, 256)

# Tända kulor: tre på rad (röd, guld, vit). Skenet behålls.
bulbs = cutout(load('bulbs-on'), lo=5, hi=60)
third = bulbs.width // 3
for i, name in enumerate(['bulb-red', 'bulb-gold', 'bulb-white']):
    save(trim(clean(bulbs.crop((i * third, 0, (i + 1) * third, bulbs.height)), grow=0.12), square=True), name, 256)

# Maskoten: fyra poser.
POSES = ['front', 'side', 'cheer', 'kick']
mascot_frames = {}
for pose, part in zip(POSES, components(cutout(load('mascot')), 4)):
    frame = trim(part, pad=0.02)
    mascot_frames[pose] = frame.size
    save(frame, f'mascot-{pose}', 420)


def fit_frame(img, size):
    """Lägger en pose i samma format som den gamla tomtens pose, nederkant mot
    nederkant och centrerad, så att appens bildrutor passar utan ändringar."""
    w, h = size
    scale = min(w / img.width, h / img.height)
    img = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))), Image.LANCZOS)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(img, ((w - img.width) // 2, h - img.height), img)
    return out


# Yngre tomtar (lagets ålder avgör vilken som visas, se src/domain/mascot.ts).
# Görs bara om källbilden finns: mascot-barn.webp och mascot-tonaring.webp.
for age in ['barn', 'tonaring']:
    if not (SRC / f'mascot-{age}.webp').exists():
        continue
    for pose, part in zip(POSES, components(cutout(load(f'mascot-{age}')), 4)):
        save(fit_frame(trim(part, pad=0.02), mascot_frames[pose]), f'mascot-{age}-{pose}', 420)

# Granen och större scener.
save(trim(cutout(load('tree-empty')), pad=0.02), 'tree-empty', 900)
save(trim(cutout(load('tree-lit'), lo=6, hi=50), pad=0.02), 'tree-lit', 900)
for n in ['empty-before-december', 'empty-no-completions', 'empty-no-points', 'empty-not-open', 'podium']:
    save(trim(clean(cutout(load(n))), pad=0.02), n, 720)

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

total = sum(f.stat().st_size for f in OUT.glob('*.webp'))
print(f'{len(list(OUT.glob("*.webp")))} filer, {total / 1024:.0f} kB i {OUT.relative_to(ROOT)}')
