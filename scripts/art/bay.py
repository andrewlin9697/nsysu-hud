#!/usr/bin/env python3
"""Backgrounds for the 西子灣 style: the view west from the campus seawall, all through the day.

    python3 scripts/art/bay.py                          # every scene into art/
    python3 scripts/art/bay.py noon rain --out /tmp/x   # only some, somewhere else
    python3 scripts/art/bay.py --scale 1.5 --quality 0.4 --out /tmp/x --sheet /tmp/x/sheet.png   # quick look
    python3 scripts/art/bay.py --check                  # only measure the text contrast of what is in art/

Every scene is the same place painted by the same code; only light and weather differ. Which one the
widget shows is decided in src/widget/styles/bay.js, by the real sunrise, sunset and weather. The phone
keeps pictures for ever under their name: when a picture changes after it was published, raise VERSION.
"""
import argparse
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L  # noqa: E402
import bay_land as D  # noqa: E402
import bay_sea as W  # noqa: E402
import bay_sky as K  # noqa: E402
from bay_scenes import SCENES  # noqa: E402
from bay_sky import HZ, WALL  # noqa: E402

VERSION = 1
# Where the widget writes in white: (x0, y0, x1, y1, contrast needed) in points. 4.5:1 for the small lines,
# less for the big number and the bold name (WCAG asks for 3:1 there). While the sun is low, the lines end
# before it (`wide` in the scene); bay.js has the same two widths.
def text_zones(s):
    x = 18 + s.get('wide', 232)
    return [(14, 12, 165, 34, 4.5), (205, 12, 338, 34, 4.5), (14, 34, 212, 105, 3.4), (14, 105, x, 129, 4.0), (14, 129, x, 148, 4.5), (14, WALL + 5, 338, 349, 7.0)]




def name_of(scene):
    return f'bay-{scene}-{VERSION}.jpg'


def shoulder(x):
    """Leaves everything below 0.72 alone and rolls brighter light off softly."""
    k = 0.72
    roll = lambda q: np.where(q < k, q, k + (1 - k) * (1 - np.exp(-(np.maximum(q, k) - k) / (1 - k))))
    top = x.max(-1, keepdims=True)
    same_hue = x * (roll(top) / np.maximum(top, 1e-6))  # channel by channel alone, a golden sun would turn lemon
    return (0.7 * same_hue + 0.3 * roll(x)).astype(np.float32)


def bloom(v, img, o):
    """Light spilling from the brightest parts."""
    hot = np.clip(img - 0.86, 0, 3.0)
    for sigma, g in o:
        img = img + L.blur(hot, sigma * v.S) * g
    return img


def scrim(v, img, zones, sun=None):
    """Dims the sky just enough for white text, with falloffs so wide that nobody sees an edge."""
    g = 4.0  # points per cell of a coarse map; each cell keeps its brightest part
    nx, ny = int(np.ceil(L.PT_W / g)), int(np.ceil(HZ / g))
    lum = L.blur(L.luminance(img), 0.5 * v.S)
    peak = np.zeros((ny, nx), np.float32)
    np.maximum.at(peak, (np.minimum((v.y / g).astype(int), ny - 1), (v.x / g).astype(int)), np.where(v.y < HZ, lum, 0))
    cy, cx = np.mgrid[0:ny, 0:nx].astype(np.float32) * g + g / 2
    need = np.zeros_like(peak)
    for x0, y0, x1, y1, c in zones[:-1]:
        inside = (cx > x0) & (cx < x1) & (cy > y0) & (cy < y1)
        need = np.maximum(need, np.where(inside, np.log(np.maximum(peak, 1e-3) / (1.05 / (c * 1.05) - 0.05)), 0))
    j, i = np.nonzero(need > 0)
    if not len(j):
        return img
    a = np.zeros_like(peak)
    for y, x, q in zip(cy[j, i], cx[j, i], need[j, i]):
        a = np.maximum(a, q * np.exp(-((cx - x) / np.where(cx > x, 62, 90)) ** 2 - ((cy - y) / np.where(cy > y, 34, 60)) ** 2))
    a = L.sample(L.blur(a, 2.2) * 1.04, v.x / g - 0.5, np.minimum(v.y, HZ - 1) / g - 0.5) * L.step(HZ + 1, HZ - 34, v.y)
    if sun:  # a dimmed sun would look olive: it stays the brightest thing in the picture
        a = a * L.step(sun['r'] - 1, sun['r'] + 10, np.hypot(v.x - sun['x'], v.y - sun['y']))
    k = np.exp(-a)[..., None]
    top = img.max(-1, keepdims=True) + 1e-6
    return top * k * (img / top) ** (1 + 0.9 * (1 - k))  # darker and a little richer, never grey


def paint(scene, S=3.0, quality=1.0):
    """→ linear picture (H, W, 3) of one scene."""
    v = K.View(S)
    s = SCENES[scene]
    lt = D.Light(**s['light'])
    burn = s.get('lamps', {})
    img = K.stratus(v, None, s['stratus']) if 'stratus' in s else K.sky(v, s['sky'])
    for cx, cy, rx, ry, p, hex_, g in s.get('glows', []):
        img = img + L.rgb(hex_) * (K.glow(v, cx, cy, rx, ry, p) * g)[..., None]
    if 'milky' in s:
        img = img + K.milky(v, 7, s['milky'])
    if 'stars' in s:
        m = s.get('moon')
        img = img + K.stars(v, 21, *s['stars'], clear=(m['x'], m['y'], 22) if m else None)
    if 'moon' in s:
        img = K.moon(v, img, s['moon'])
    if 'sun' in s:
        img = K.sun(v, img, s['sun'])
    for o in s.get('decks', []):
        img = K.deck(v, img, o)
    if 'cumulus' in s:
        o = s['cumulus']
        img = K.add_cumulus(v, img, K.cumulus(o['banks'], np.asarray(o['to']) / np.linalg.norm(o['to']), o.get('seed', 1), max(0.4, 1.05 / S), rough=o.get('rough', 1.0)), o)
    if 'curtains' in s:
        img = K.curtains(v, img, *s['curtains'])

    # Land and ships above the horizon, then the water that mirrors all of it.
    img = np.ascontiguousarray(img.astype(np.float32))
    img = D.headland(v, img, lt)
    spots = []
    for o in s.get('ships', []):
        spots += D.ship(v, img, lt, night=burn.get('ships', 0), **o)
    img = D.slope(v, img, D.HILL, D.shore(v.x[0]), lt, 5, tree=0.75, far=1.0, rocky=0.75, dim=s.get('hill', 1.0))
    lx, ly = D.lighthouse(v, img, lt, burn.get('house', 0))
    img = D.slope(v, img, D.SPUR, D.shore(v.x[0]) + 1.6, lt, 15, tree=1.15, far=0.45, rocky=0.55, dim=0.72 * s.get('hill', 1.0))
    if burn.get('house'):
        spots.append((lx, ly, 1.5, '#FFE7AE', 1.7 * burn['house'], 5.5, 0.60 * burn['house']))
    if burn.get('town'):
        r = np.random.default_rng(6)  # Cijin's houses along the water
        for x in np.sort(r.uniform(4, 104, 17)):
            spots.append((x, D.shore(x) - r.uniform(0.6, 3.2), 0.36, r.choice(['#FFC879', '#FFE0A6', '#FFB45E', '#DDEBFF']), r.uniform(0.35, 1.0) * burn['town'], 1.7, 0.16 * burn['town']))
    red = burn.get('red', 0)
    img = D.lamps(v, img, spots)
    o = dict(s['sea'])
    # A lamp is mirrored at its own waterline, which lies a little below the horizon.
    drop = lambda x: max(0.7, D.shore(x) - HZ) if x < 168 else 0.7
    streak = [(x, y - 2 * drop(x), c, g * o.get('streak', 2.2) * min(1, r * 1.1), 1.0) for x, y, r, c, g, _, _ in spots]
    if red:
        streak.append((D.TIP, 180, '#FF4A3A', 5.5 * red, 1.0))
    lamp = burn.get('street', 0)
    o['lamps'] = streak
    img = W.sea(v, img, o, quality=quality)
    near = D.breakwater(v, img, lt, lamp=red)
    D.armour(v, img, lt)
    img = D.seawall(v, img, *s['wall'])
    if lamp:  # the pool of light under the lamp, on the wall and on the water behind it
        pool = K.glow(v, 322, WALL + 1, 48, 5.5, 1.6) * (v.y > WALL - 0.3) + 0.10 * K.glow(v, 322, WALL - 16, 44, 26, 1.8)
        img = img + L.rgb('#FFC978') * (pool * 0.34 * lamp)[..., None]
    if s.get('monkey'):
        D.macaque(v, img, lt, s.get('rim'))
    D.couple(v, img, lt, s.get('rim'), pose=s.get('pose', 'lean'), dim=s.get('people', 0.8), glow=0.35 * lamp if lamp else None)
    near += D.street_lamp(v, img, lt, lamp)
    img = D.lamps(v, img, near)
    if lamp:
        cone = np.exp(-(np.abs(v.x - 327.3) / (4 + 0.42 * np.maximum(v.y - 216, 0))) ** 2.4) * L.step(214, 222, v.y) * np.exp(-np.maximum(v.y - 216, 0) / 42) * (v.y < WALL + 1)
        img = img + L.rgb('#FFCF86') * (cone * 0.10 * lamp)[..., None]
    if 'birds' in s:
        D.birds(v, img, s['birds'][0], L.rgb(s['birds'][1]) * s['birds'][2])
    if 'beam' in s:
        turn, spread, reach, hex_, g = s['beam']
        img = img + L.rgb(hex_) * (K.beam(v, lx, ly, turn, spread, reach) * g * (v.y < WALL))[..., None]
    if 'rain' in s:
        n, length, slant, hex_, g = s['rain']
        drops = K.rain(v, 33, n, length, slant)
        warm = K.glow(v, 326, 232, 46, 40, 1.4) * 2.2 * lamp
        img = img + (L.rgb(hex_) * g + L.rgb('#FFCF86') * (warm * 0.30)[..., None]) * (drops * np.where(v.y < WALL, 1, 0.12))[..., None]
    img = bloom(v, img, s.get('bloom', [(1.5, 0.35), (7, 0.22), (24, 0.12)]))
    return scrim(v, shoulder(img * s.get('expose', 1.0)), text_zones(s), s.get('sun'))


def contrast(img8, zones):
    """White text against the picture: the worst 1 % of each text area → [ratio, …]."""
    lum = L.luminance(L.to_lin(np.asarray(img8, np.float32) / 255))
    k = img8.shape[1] / L.PT_W
    return [1.05 / (np.percentile(lum[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)], 99) + 0.05) for x0, y0, x1, y1, _ in zones]


def make(job):
    scene, a = job
    t = time.time()
    lin = paint(scene, a.scale, a.quality)
    path, size, q = L.save(lin, name_of(scene), a.kb * SCENES[scene].get('kb', 1.0), a.out, grain=0.5)
    c = contrast(np.asarray(Image.open(path).convert('RGB')), text_zones(SCENES[scene]))
    return f'{name_of(scene):26s}{size / 1000:6.1f} KB  q {q:4.2f}  contrast {" ".join(f"{x:4.1f}" for x in c)}  {time.time() - t:4.0f} s'


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('scenes', nargs='*', help=', '.join(SCENES))
    p.add_argument('--out', default=L.ART)
    p.add_argument('--scale', type=float, default=3.0, help='pixels per point')
    p.add_argument('--quality', type=float, default=1.0, help='samples in the water')
    p.add_argument('--kb', type=float, default=76)
    p.add_argument('--jobs', type=int, default=2)
    p.add_argument('--sheet', help='also write all scenes into one picture')
    p.add_argument('--cols', type=int, default=6)
    p.add_argument('--check', action='store_true')
    a = p.parse_args()
    names = a.scenes or list(SCENES)
    if not a.check:
        with ProcessPoolExecutor(a.jobs) as pool:
            for line in pool.map(make, [(n, a) for n in names]):
                print(line, flush=True)
    total, bad = 0, []
    for n in names:
        path = os.path.join(a.out, name_of(n))
        total += os.path.getsize(path)
        zones = text_zones(SCENES[n])
        c = contrast(np.asarray(Image.open(path).convert('RGB')), zones)
        bad += [f'{n} at {z[:2]} ({x:.2f}:1)' for x, z in zip(c, zones) if x < z[4]]
    print(f'{len(names)} pictures, {total / 1000:.0f} KB')
    if a.sheet:
        w = 352
        ims = [Image.open(os.path.join(a.out, name_of(n))).convert('RGB').resize((w, 351), Image.LANCZOS) for n in names]
        rows = -(-len(ims) // a.cols)
        sheet = Image.new('RGB', (a.cols * (w + 8) + 8, rows * 359 + 8), (43, 43, 45))
        for i, im in enumerate(ims):
            sheet.paste(im, (8 + i % a.cols * (w + 8), 8 + i // a.cols * 359))
        sheet.save(a.sheet)
    if bad:
        sys.exit('White text is hard to read on: ' + ', '.join(bad))


if __name__ == '__main__':
    main()
