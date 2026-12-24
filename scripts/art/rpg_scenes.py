"""打王: the places. 176×176 art pixels; the header window covers rows 6–33 and the message window
starts at row 104, so everything that matters sits in rows 34–103. The student stands on row 102,
monsters (their own pictures) on row 100."""
from pixel import BAYER, INK, Pix, grow, inset as inner, mix, np, rgb, shift
from rpg_bosses import GOLD, RED, WOOD
import rpg_hero as hero

W = H = 176
FEET = 102


def tile(p, a):
    return np.tile(a, (p.h // a.shape[0] + 1, p.w // a.shape[1] + 1))[:p.h, :p.w]


def sky(p, y0, y1, colors, dither=1.0, m=None):
    """Vertical gradient in whole palette steps, joined by ordered dithering."""
    n = len(colors) - 1
    v = (p.y - 0.5 - y0) / max(1, y1 - y0) * n
    i = np.clip(np.floor(v + 0.5 + tile(p, BAYER) * dither), 0, n).astype(int)
    sel = (p.y > y0) & (p.y < y1) if m is None else m & (p.y > y0) & (p.y < y1)
    p.c[sel] = np.array([rgb(c) for c in colors])[i][sel]


def glow(p, cx, cy, r, color, strength=0.5, rings=4, m=None, squash=1.0):
    """Light pool: a few flat rings with dithered borders."""
    d = np.hypot(p.x - cx, (p.y - cy) * squash) / r
    v = np.clip(1 - d, 0, 1) ** 1.3 * rings
    k = np.floor(v + tile(p, BAYER) * 0.9 + 0.5).clip(0, rings) / rings * strength
    if m is not None:
        k = np.where(m, k, 0)
    p.c[:] = p.c * (1 - k[..., None]) + rgb(color) * k[..., None]


def shade(p, cx, cy, r, strength, color):
    """Calm, darker ground for the words that lie on the picture."""
    glow(p, cx, cy, r, color, strength, 5, p.y < 86, 1.5)


def stars(p, n, y1, seed, x0=0, x1=W, colors=('#FFFFFF', '#BFD2FF', '#8FA3E0')):
    r = np.random.default_rng(seed)
    for i in range(n):
        x, y = int(r.integers(x0, x1)), int(r.random() ** 1.2 * y1)
        c = colors[int(r.integers(0, len(colors)))]
        p.dots([(x, y)], c, 0.9 if i % 3 else 0.55)
        if i % 17 == 0:
            p.dots([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], c, 0.4)


def bricks(p, y0, y1, bw, bh, base, seed, m=None, jitter=0.10, mortar=0.55):
    r = np.random.default_rng(seed)
    yy = np.floor(p.y).astype(int)
    xx = np.floor(p.x).astype(int)
    row = (yy - y0) // bh
    off = np.where(row % 2 == 0, 0, bw // 2)
    col = (xx + off) // bw
    tone = r.random((H // bh + 4, W // bw + 4))
    v = tone[np.clip(row, 0, None), col]
    c = np.array(rgb(base))[None, None, :] * (1 + (np.round(v * 4) / 4 - 0.5) * 2 * jitter)[..., None]
    fx, fy = (xx + off) % bw, (yy - y0) % bh
    c = np.where(((fy == 0) | (fx == 0))[..., None], c * 1.22, c)
    c = np.where(((fy == bh - 1) | (fx == bw - 1))[..., None], c * mortar, c)
    sel = (p.y > y0) & (p.y < y1)
    if m is not None:
        sel &= m
    p.c[sel] = c[sel]


def floor_tiles(p, y0, base, vx=88, seed=1, wide=17, jitter=0.12, gap=0.62):
    """Flagstones running to a vanishing point; wide = tile width on row 100."""
    r = np.random.default_rng(seed)
    vy = y0 - 34
    depth = np.maximum(p.y - vy, 1)
    ys, step, y = [], 4.0, float(y0)
    while y < H + 20:
        y += step
        step *= 1.24
        ys.append(y)
    rows = np.digitize(np.floor(p.y), ys)
    cols = np.floor((p.x - vx) / depth * (100 - vy) / wide + (rows % 2) * 0.5).astype(int)
    tone = r.random((32, 97))
    v = tone[rows % 32, cols % 97]
    c = np.array(rgb(base))[None, None, :] * (1 + (np.round(v * 3) / 3 - 0.5) * 2 * jitter)[..., None]
    c = c * (0.74 + 0.36 * np.clip((p.y - y0) / 34, 0, 1))[..., None]
    line = (rows != shift(rows, 0, 1, -99)) | (cols != shift(cols, 1, 0, -99))
    lite = (rows != shift(rows, 0, 2, -99)) & ~line
    c = np.where(line[..., None], c * gap, np.where(lite[..., None], c * 1.22, c))
    sel = p.y > y0
    p.c[sel] = c[sel]


def flame(p, x, y, s=1.0, sep=INK):
    p.tube([(x, y, 3.4 * s), (x + 0.4 * s, y - 5 * s, 2.7 * s), (x - 0.6 * s, y - 9 * s, 1.5 * s), (x + 0.6 * s, y - 13 * s, 0.6)], ['#E2481E', '#FF7A22', '#FFAF2E'], sep=sep)
    p.tube([(x, y + 0.6 * s, 2.0 * s), (x + 0.2 * s, y - 4 * s, 1.4 * s), (x, y - 7 * s, 0.6)], ['#FFD23E', '#FFF3A8'], sep=None)


def put_hero(p, pose, x, feet=FEET, flip=False):
    h = hero.POSES[pose]()
    base = {'ready': 31, 'walk': 31, 'rest': 27}[pose]
    p.put(h, x, feet - base, flip)


def tea(p, x, y):
    """Bubble tea: the healing potion."""
    p.line(x + 5, y - 5, x + 4, y + 2, '#FF6B8A')
    m = p.poly([(x, y), (x + 8, y), (x + 7, y + 10), (x + 1, y + 10)])
    p.paint(m, ['#8C5A34', '#C98D56', '#EBC08E'], 0.9 - (p.x - x) / 9)
    p.paint(p.box(x - 1, y - 1, x + 9, y + 1), ['#DDF0FF', '#FFFFFF'], 0.9 - (p.x - x) / 10, sep=None)
    p.dots([(x + 2, y + 7), (x + 4, y + 8), (x + 5, y + 6), (x + 3, y + 5), (x + 6, y + 8)], '#33170F')


def books(p, x, y, colors=('#D9344A', '#2F6BDE', '#E8A322')):
    for k, c in enumerate(colors):
        w, dx = 17 - k * 2, (k * 5) % 3
        m = p.box(x + dx, y - 4 * (k + 1), x + dx + w, y - 4 * k)
        p.paint(m, [mix(c, '#000000', 0.45), c, mix(c, '#FFFFFF', 0.35)], 0.9 - (p.y - (y - 4 * (k + 1))) / 5)
        p.paint(p.box(x + dx + w - 4, y - 4 * (k + 1) + 1, x + dx + w, y - 4 * k - 1), ['#E4D8C2'], sep=None)


def macaque(p, x, y, flip=False):
    """A Shoushan macaque with a stolen snack. 17×18, seat on y + 17."""
    q = Pix(20, 20)
    FUR = ['#3B2A2C', '#6B5047', '#9B7B66', '#C9A98A']
    FACE = ['#B5523F', '#E98C72', '#FFC2A0']
    q.tube([(5, 16, 1.4), (1.5, 13, 1.2), (2, 8, 0.8)], FUR)
    q.ball(9, 13, 5, 5, FUR)
    q.ball(10, 6, 5.4, 5, FUR)
    q.ball(4.8, 6, 1.8, 2, FACE)
    q.paint(q.ellipse(12, 7, 3.2, 3.2), FACE, q.lit((q.x - 12) / 4, (q.y - 7) / 4), sep=None)
    q.dots([(11, 6), (13, 6)], '#1A0A20')
    q.dots([(12, 9), (13, 9)], '#8E2F2A')
    q.tube([(12, 12, 1.5), (15, 11, 1.4)], FUR)
    q.paint(q.poly([(14, 7), (19, 8), (18, 14), (14, 13)]), ['#C93B2E', '#F2A818', '#FFE45C'], 0.9 - (q.x - 14) / 7)
    q.tube([(8, 17, 1.7), (13, 17.5, 1.5)], FUR)
    q.outline()
    p.put(q, x, y, flip)


def dim(p, y0=103, low=0.50, tint='#0B0620'):
    """The part behind the message window and the buttons gets darker, so the windows stand out."""
    k = np.clip((p.y - y0) / 26, 0, 1)
    k = np.floor(k * 6 + tile(p, BAYER) * 0.9 + 0.5).clip(0, 6) / 6 * (1 - low)
    p.c[:] = p.c * (1 - k[..., None]) + rgb(tint) * k[..., None]


def ridge(p, base, amp, seed, color, y1, lite=None, step=9):
    """A hill or tree line: everything below the wavy edge down to y1."""
    r = np.random.default_rng(seed)
    n = W // step + 3
    h = r.random(n)
    x = np.arange(W) / step
    i = x.astype(int)
    f = x - i
    f = f * f * (3 - 2 * f)
    top = np.round(base - (h[i] * (1 - f) + h[i + 1] * f) * amp)
    m = (np.floor(p.y) >= top[None, :]) & (p.y < y1)
    p.c[m] = rgb(color)
    if lite:
        p.c[m & (np.floor(p.y) == top[None, :])] = rgb(lite)
    return m


def pine(p, x, y, h, ramp):
    """A pine: stacked skirts, light from the left. (x, y) is the foot."""
    p.paint(p.box(x - 1, y - 3, x + 1.5, y + 1), ['#2A1710'], sep=None)
    n = max(3, h // 7)
    for k in range(n):
        top = y - 3 - (k + 1.6) * h / (n + 0.6)
        w = (n - k) / n * h * 0.34 + 1.5
        m = p.poly([(x + 0.5, top), (x + 0.5 + w, top + h / n * 1.35), (x + 0.5 - w, top + h / n * 1.35)])
        p.paint(m, ramp, 0.75 - (p.x - x + w * 0.4) / (w * 2.2) - (p.y - top) / (h * 0.9) * 0.25, sep=None)


def cloud(p, x, y, w, ramp=('#8FB9E8', '#D3E8FA', '#FFFFFF')):
    m = p.box(x, y - 2, x + w, y + 1)
    for dx, r in ((0.22, 0.13), (0.44, 0.20), (0.68, 0.15), (0.86, 0.09)):
        m |= p.ellipse(x + w * dx, y - 1, w * r, w * r * 0.72) & (p.y < y + 1)
    p.paint(m, list(ramp), 0.95 - (p.y - (y - w * 0.15)) / (w * 0.22) + tile(p, BAYER) * 0.12, sep=None)


def tent(p, x, y):
    """Lit from inside. (x, y) = bottom left; 52 wide, 38 high."""
    back = p.poly([(x + 10, y), (x + 30, y - 38), (x + 52, y - 3), (x + 50, y)])
    p.paint(back, ['#7A2A1E', '#B8452A', '#E8733A', '#FFA85A'], 0.62 - (p.x - x - 20) / 60 + (p.y - y + 30) / 90)
    front = p.poly([(x, y), (x + 28, y - 39), (x + 36, y - 24), (x + 40, y)])
    p.paint(front, ['#B8452A', '#E8733A', '#FFA85A', '#FFD38A'], 0.55 + (p.y - y + 30) / 60 - np.abs(p.x - x - 20) / 70)
    door = p.poly([(x + 12, y), (x + 23, y - 26), (x + 32, y)])
    p.paint(door, ['#FFC75E', '#FFE79A', '#FFF8D0'], 0.35 + (p.y - y + 22) / 34, sep='#7A2A1E')
    p.line(x + 28, y - 39, x + 28, y - 42, '#6B351A')
    p.line(x + 0, y, x - 5, y + 2, '#C9A98A')
    p.line(x + 50, y, x + 55, y + 2, '#C9A98A')


def campfire(p, x, y, s=1.0):
    for a, b, c, d in ((-9, 0, 7, -3), (9, 0, -7, -3), (-6, 2, 8, 1)):
        p.tube([(x + a * s, y + b, 2.2 * s), (x + c * s, y + d, 2.0 * s)], WOOD[:4])
        p.ball(x + a * s, y + b, 1.6 * s, 1.9 * s, ['#A85F2A', '#DB954A', '#FFCF85'], sep=None)
    flame(p, x - 4 * s, y - 3, 0.75 * s)
    flame(p, x + 4 * s, y - 3, 0.8 * s)
    flame(p, x, y - 2, 1.35 * s)
    for i in range(9):
        q = np.random.default_rng(i + 3).random(3)
        p.dots([(x - 9 + q[0] * 18, y - 20 - q[1] * 26)], '#FFD23E' if q[2] > 0.4 else '#FF8A2B', 0.95)


def stuck_pencil(p, x, y):
    hero.pencil(p, x + 3, y - 24, x, y + 3, 1.9)
    p.paint(p.ellipse(x, y + 1, 4, 1.6) & (p.y > y), ['#241647'], sep=None, alpha=0.5)


# ---------------------------------------------------------------- battle

def dungeon():
    p = Pix(W, H, '#1B1236')
    bricks(p, -2, 86, 16, 8, '#372B60', 5, jitter=0.16, mortar=0.52)
    # arched niches
    for cx in (20, 135):
        m = (np.hypot(p.x - cx, p.y - 46) < 25) & (p.y < 46) | p.box(cx - 25, 46, cx + 25, 86)
        ring = grow(grow(grow(m))) & ~m
        p.c[ring] = rgb('#5A4A92')
        p.c[ring & (p.x + p.y > cx + 60)] = rgb('#42356F')
        n = grow(grow(grow(m))) & ~grow(grow(m))
        p.c[n & (p.y < 60)] = rgb('#8372C2')
        bricks(p, -2, 86, 12, 6, '#1E1540', 9, m, 0.14, 0.62)
    # pillars at both sides and in the middle
    for x0, x1 in ((-6, 5), (171, 182), (77, 91)):
        m = p.box(x0, -2, x1, 88)
        t = np.clip((p.x - x0) / (x1 - x0), 0, 1)
        p.paint(m, ['#2B2150', '#4A3C7C', '#6F5EAC', '#9C8AD8'], 0.95 - np.abs(t - 0.28) * 1.15, sep='#120A24')
        for y in range(4, 86, 13):
            p.flat(m & (np.floor(p.y) == y), '#241A46')
            p.flat(m & (np.floor(p.y) == y + 1), '#8372C2', 0.5)
    for x0, x1 in ((-6, 8), (168, 182), (74, 94)):
        m = p.box(x0, 82, x1, 90)
        p.paint(m, ['#2B2150', '#4A3C7C', '#7564B4', '#A694E2'], p.bevel(m, 3, 0.55), sep='#120A24')
    floor_tiles(p, 86, '#54458C', seed=3)
    # torch on the middle pillar
    p.paint(p.poly([(80, 57), (89, 57), (87, 63), (85, 72), (83, 72), (81.5, 63)]), WOOD, 0.8 - (p.x - 80) / 12)
    p.paint(p.box(79, 55, 90, 58), GOLD[1:], 0.9 - (p.x - 79) / 13)
    glow(p, 84.5, 50, 50, '#FF8A3C', 0.50, 5)
    glow(p, 84.5, 100, 56, '#FF9A4C', 0.26, 4, p.y > 86, 2.6)
    flame(p, 84.5, 53)
    # chains
    for x, n in ((104, 11), (164, 18)):
        for y in range(34, 34 + n, 4):
            p.stamp(['.a.', 'a.a', 'a.b', '.b.'], x, y, {'a': '#9C8AD8', 'b': '#4A3C7C'})
    # magic circle under the boss
    d1 = np.hypot((p.x - 132) / 41, (p.y - 98) / 9)
    for r, w, c, a in ((1.0, 0.045, '#C46BFF', 0.95), (0.80, 0.045, '#7F4DE8', 0.95)):
        p.flat((np.abs(d1 - r) < w) & (p.y > 87), c, a)
    glow(p, 132, 98, 44, '#A44DFF', 0.42, 4, p.y > 86, 4.4)
    for q in np.arange(0, 6.28, 0.523):
        x, y = 132 + 36.5 * np.cos(q), 98 + 8.0 * np.sin(q)
        p.dots([(x, y), (x + 1, y)], '#F0C2FF')
    books(p, 50, 100)
    tea(p, 69, 90)
    dim(p)
    put_hero(p, 'ready', 8)
    return p


def roof():
    """The roof of the engineering building at night: harbour, city lights, and a macaque."""
    p = Pix(W, H, '#0B1030')
    sky(p, -6, 86, ['#080C28', '#0D1440', '#18205E', '#2B2F82', '#51409A', '#8850A0', '#C9668F', '#F59A7E'])
    stars(p, 90, 62, 11)
    # moon between the clock and the monster
    glow(p, 90, 47, 26, '#BFD2FF', 0.34, 4)
    p.ball(90, 47, 8.6, 8.6, ['#D9B878', '#F7DE9C', '#FFF3C9', '#FFFDEE'], sep=None, steps=[0.15, 0.42, 0.68])
    for x, y, r in ((87, 45, 1.8), (93, 50, 2.2), (92, 43, 1.2), (87, 51, 1.1)):
        p.flat(p.ellipse(x, y, r, r), '#E3C27E')
    # hills with the lighthouse, sea
    sea = p.box(0, 70, 176, 88)
    sky(p, 70, 88, ['#3A3580', '#262A6A', '#171C4C'], m=sea)
    for i in range(26):
        q = np.random.default_rng(i + 40).random(3)
        y = 71 + int(q[0] * 9)
        x = 90 + (q[1] - 0.5) * (6 + (y - 70) * 3.2)
        p.dots([(x, y), (x + 1, y)], '#FFE9B0', 0.45 + q[2] * 0.5)
    ridge(p, 74, 12, 5, '#1A1A48', 80, '#2A2A66', 13)
    # skyline: the 85 tower and lit windows
    r = np.random.default_rng(8)
    for layer, (col, lite, base, win) in enumerate((('#2B2763', '#3B3580', 74, 0.10), ('#191744', '#262360', 80, 0.34))):
        x = 108
        while x < 178:
            w = int(r.integers(7, 14))
            hgt = int(r.integers(12, 30) - layer * 4)
            top = base - hgt
            p.c[p.box(x, top, x + w, 88)] = rgb(col)
            p.c[p.box(x, top, x + w, top + 1)] = rgb(lite)
            p.c[p.box(x, top, x + 1, 88)] = rgb(lite)
            for wy in range(top + 3, 84, 3):
                for wx in range(x + 2, x + w - 2, 3):
                    if r.random() < win:
                        p.dots([(wx, wy), (wx + 1, wy)], ['#FFD98A', '#FFB45E', '#9FD8FF'][int(r.integers(0, 3))])
            x += w + int(r.integers(0, 3))
    m = p.box(118, 47, 124, 88) | p.box(131, 47, 137, 88) | p.box(118, 40, 137, 60) | p.poly([(123, 40), (127.5, 26), (132, 40)])
    p.c[m] = rgb('#221F56')
    p.c[m & ~shift(m, 1, 0)] = rgb('#45408F')
    for y in range(43, 86, 3):
        for x in (120, 122, 133, 135) + ((126, 128) if y < 58 else ()):
            if r.random() < 0.62:
                p.dots([(x, y)], '#FFD98A')
    p.dots([(127, 25), (127, 24)], '#FF5D5D')
    p.flat(p.poly([(101, 61), (60, 50), (60, 64)]), '#FFF3C9', 0.14)
    p.paint(p.poly([(98, 78), (99, 63), (103, 63), (104, 78)]), ['#8E96C8', '#DDE4F5', '#FFFFFF'], 0.85 - (p.x - 98) / 8, sep='#120A24')
    p.paint(p.box(98, 58, 104, 63), ['#FFD23E', '#FFF6C0'], 0.8 - (p.x - 98) / 9, sep='#120A24')
    p.paint(p.poly([(97, 58), (101, 54), (105, 58)]), ['#C93B4E'], sep='#120A24')
    # parapet and railing
    for y in (75, 79):
        p.c[p.box(0, y, 176, y + 1)] = rgb('#8E96C8')
        p.c[p.box(0, y + 1, 176, y + 2)] = rgb('#2B2763')
    for x in range(3, 176, 12):
        p.c[p.box(x, 75, x + 1, 84)] = rgb('#AAB2DE')
        p.c[p.box(x + 1, 75, x + 2, 84)] = rgb('#3B3580')
    wall = p.box(0, 83, 176, 91)
    p.paint(wall, ['#2A2A5A', '#43447E', '#6466A6'], 0.95 - (p.y - 83) / 9, sep=None)
    for x in range(0, 176, 22):
        p.c[p.box(x, 85, x + 1, 91)] = rgb('#2A2A5A')
    floor_tiles(p, 91, '#474A86', seed=6, wide=21, jitter=0.08)
    # puddle with the moon in it
    pud = p.ellipse(78, 101, 17, 3.2)
    p.paint(pud, ['#1B2260', '#2E3A8C'], 0.7 - (p.y - 98) / 7, sep='#33366C')
    p.flat(p.box(80, 99, 89, 100) | p.box(78, 100, 91, 102) | p.box(81, 102, 88, 103), '#FFF3C9', 0.75)
    p.flat(p.box(78, 101, 82, 102), '#2E3A8C')
    # water tank
    for x in (64, 75):
        p.c[p.box(x, 84, x + 1.6, 97)] = rgb('#2A2A5A')
    tank = p.box(61, 68, 79, 88, 2)
    p.paint(tank, ['#4A5488', '#7F8BBE', '#B7C2E8', '#EEF3FF'], 0.95 - np.abs((p.x - 61) / 18 - 0.25) * 1.25)
    for y in (72, 78, 84):
        p.c[p.box(62, y, 78, y + 1)] = rgb('#4A5488')
    p.paint(p.ellipse(70, 68, 9, 2.2) & (p.y < 69), ['#B7C2E8', '#EEF3FF'], 0.9 - (p.x - 61) / 20)
    macaque(p, 61, 50)
    dim(p)
    put_hero(p, 'ready', 8)
    return p


def ruins():
    """Old stones in a glowing forest."""
    p = Pix(W, H, '#062029')
    sky(p, -10, 88, ['#05202B', '#083038', '#0C464A', '#14625C', '#2C8671', '#66B58A', '#B4DD9C'])
    # light shafts
    for x0, w, a in ((74, 12, 0.16), (100, 18, 0.13), (134, 14, 0.16)):
        p.flat(p.poly([(x0 + 40, -2), (x0 + 40 + w, -2), (x0 + w * 1.5 - 14, 92), (x0 - 14, 92)]), '#E9FFC2', a)
    # trunks in three layers
    r = np.random.default_rng(21)
    for col, lite, n, wmin, wmax, base in (('#1C6A61', '#2C8671', 9, 3, 5, 86), ('#0E4A49', '#17645C', 7, 5, 8, 88)):
        for k in range(n):
            x = int((k + r.random() * 0.8) * W / n)
            w = int(r.integers(wmin, wmax + 1))
            m = p.box(x, -1, x + w, base)
            p.c[m] = rgb(col)
            p.c[p.box(x, -1, x + 1, base)] = rgb(lite)
            for q in range(3):
                y = int(r.integers(4, 40))
                p.line(x + (w if q % 2 else 0), y, x + (w + 6 if q % 2 else -6), y - 5, col)
    # leaves at the top
    for i in range(70):
        x, y = r.integers(-4, W + 4), r.random() ** 1.7 * 34
        c = ['#0A3A3C', '#0F504C', '#1A6E5E'][int(r.integers(0, 3))]
        p.flat(p.ellipse(x, y, 7 - y * 0.10, 4 - y * 0.05), c)
    STONE = ['#24443F', '#49736A', '#83A79A', '#C3DAC6']
    # arch behind the monster
    for x0, x1 in ((98, 109), (156, 167)):
        m = p.box(x0, 48, x1, 90)
        p.paint(m, STONE, 0.92 - np.abs((p.x - x0) / (x1 - x0) - 0.25) * 1.1, sep='#0A2A2C')
        for y in range(52, 90, 9):
            p.flat(m & (np.floor(p.y) == y), '#24443F')
        m = p.box(x0 - 2, 45, x1 + 2, 49)
        p.paint(m, STONE, p.bevel(m, 2, 0.6), sep='#0A2A2C')
        m = p.box(x0 - 2, 87, x1 + 2, 92)
        p.paint(m, STONE, p.bevel(m, 2, 0.6), sep='#0A2A2C')
    arc = (np.hypot((p.x - 132.5) / 36, (p.y - 47) / 27) < 1) & (np.hypot((p.x - 132.5) / 24, (p.y - 47) / 16) > 1) & (p.y < 46) & ~((p.x > 139) & (p.x < 150))
    p.paint(arc, STONE, p.bevel(arc, 3, 0.52), sep='#0A2A2C')
    a = np.arctan2(p.y - 47, p.x - 132.5)
    p.flat(inner(arc) & (np.floor(a * 5.2) != shift(np.floor(a * 5.2), 1, 0)), '#24443F')
    # broken column in the middle
    m = p.poly([(72, 90), (72, 62), (75, 58), (78, 61), (81, 56), (85, 60), (85, 90)])
    p.paint(m, STONE, 0.95 - np.abs((p.x - 72) / 13 - 0.25) * 1.15, sep='#0A2A2C')
    for x in (75, 79, 82):
        p.flat(m & (np.floor(p.x) == x) & (p.y > 63), '#49736A')
    m = p.box(69, 87, 88, 92)
    p.paint(m, STONE, p.bevel(m, 2, 0.6), sep='#0A2A2C')
    # ivy
    for x, y, n in ((100, 49, 22), (106, 49, 12), (158, 49, 16), (164, 47, 27), (74, 62, 13), (84, 61, 18), (118, 27, 10)):
        for k in range(n):
            p.dots([(x + round(np.sin(k * 0.8) * 1.2), y + k)], '#2F8F4E' if k % 3 else '#7BD66A')
    # grass and flagstones
    floor_tiles(p, 91, '#4F7F6C', seed=9, wide=19, jitter=0.16, gap=0.55)
    for i in range(210):
        x, y = r.integers(0, W), 90 + r.random() ** 1.5 * 84
        c = ['#1E6B4A', '#2F9A58', '#7BD66A'][int(r.integers(0, 3))]
        p.dots([(x, y), (x, y - 1)], c)
        if i % 3 == 0:
            p.dots([(x + 1, y), (x - 1, y - 1), (x + 2, y - 2)], c)
    for x in range(0, W, 3):
        k = int(r.integers(1, 4))
        p.c[p.box(x, 91 - k, x + 1, 92)] = rgb('#2F9A58')
        p.c[p.box(x + 1, 90, x + 2, 92)] = rgb('#1E6B4A')
    # mushrooms
    glow(p, 61, 95, 20, '#5FF2E0', 0.40, 4)
    for x, y, s in ((57, 99, 1.0), (65, 100, 0.7)):
        p.paint(p.box(x - 1.5 * s, y - 7 * s, x + 1.5 * s, y), ['#A9D8CE', '#EFFFF8'], 0.8 - (p.x - x + 1) / 4)
        cap = p.ellipse(x, y - 7 * s, 6 * s, 5 * s) & (p.y < y - 6 * s)
        p.paint(cap, ['#0E8C98', '#28CFC8', '#9BFFF0'], p.lit((p.x - x) / (6 * s), (p.y - y + 7 * s) / (5 * s)))
        p.dots([(x - 2, y - 9 * s), (x + 1, y - 10 * s)], '#FFFFFF')
    shade(p, 34, 44, 52, 0.42, '#04161C')
    # fireflies
    for x, y in ((50, 58), (92, 50), (94, 76), (112, 62), (146, 58), (66, 78), (128, 74), (36, 52)):
        glow(p, x + 0.5, y + 0.5, 5, '#F5FF9A', 0.55, 3)
        p.dots([(x, y)], '#FFFFD8')
    dim(p, tint='#04161C')
    put_hero(p, 'ready', 8)
    return p


# ---------------------------------------------------------------- rest

def camp():
    """Winter break, the first look: tent, fire, somebody to share it with."""
    p = Pix(W, H, '#070B24')
    sky(p, -6, 92, ['#060920', '#0A1030', '#101A4A', '#1A2A66', '#2A4484', '#46689E'])
    # milky way
    d = (p.x * 0.55 + p.y - 92) / 15
    v = np.exp(-d ** 2) * (0.62 + 0.38 * np.sin(p.x / 8.0) * np.sin(p.y / 5.0 + 1))
    k = np.floor(v * 3 + tile(p, BAYER) * 0.95 + 0.5).clip(0, 3) / 3 * 0.30 * (p.y < 78)
    p.c[:] = p.c * (1 - k[..., None]) + rgb('#8FA8F0') * k[..., None]
    stars(p, 150, 76, 4)
    ridge(p, 80, 16, 12, '#1B2C5C', 100, '#2C437E', 21)
    ridge(p, 86, 10, 31, '#122047', 100, '#1E3262', 15)
    N1 = ['#081A2C', '#0D2A3C', '#164052']
    for x, h, y in ((4, 50, 93), (150, 44, 90), (168, 58, 94), (98, 30, 88), (112, 40, 89), (61, 27, 88), (46, 33, 89), (24, 38, 91)):
        pine(p, x, y, h, N1)
    # clearing
    floor = p.y > 90
    p.c[floor] = rgb('#17324A')
    r = np.random.default_rng(3)
    for i in range(520):
        x, y = r.integers(0, W), 91 + int(r.random() * 84)
        p.dots([(x, y), (x + 1, y)], ['#1F4358', '#122A40', '#2B5A62'][int(r.integers(0, 3))])
    for i in range(90):
        x, y = r.integers(0, W), 92 + int(r.random() * 82)
        p.dots([(x, y), (x, y - 1), (x + 1, y - 1)], '#3A7A6A')
    glow(p, 72, 90, 72, '#FF7A2E', 0.30, 5, p.y > 90, 2.2)
    tent(p, 112, 100)
    glow(p, 72, 84, 62, '#FF8A3C', 0.46, 6)
    # lantern on the tent side
    campfire(p, 73, 99, 1.0)
    macaque(p, 92, 83, True)
    stuck_pencil(p, 50, 94)
    dim(p, tint='#060A1C')
    put_hero(p, 'rest', 9)
    return p


def inn():
    """A warm room: fire on, bed made, nothing to hand in."""
    p = Pix(W, H, '#3A2030')
    # plank wall
    PL = '#6A3D34'
    r = np.random.default_rng(14)
    for x in range(0, W, 11):
        k = 0.86 + r.random() * 0.22
        p.c[p.box(x, -1, x + 11, 90)] = rgb(PL) * k
        p.c[p.box(x, -1, x + 1, 90)] = rgb(PL) * k * 1.25
        p.c[p.box(x + 10, -1, x + 11, 90)] = rgb(PL) * 0.55
        for q in range(3):
            y = int(r.integers(4, 84))
            p.dots([(x + 4, y), (x + 5, y), (x + 5, y + 1)], rgb(PL) * 0.72)
    for y in (34, 86):
        m = p.box(0, y, W, y + 4)
        p.paint(m, ['#3A1D18', '#7A4634', '#A8674A'], 0.95 - (p.y - y) / 4.4, sep='#1E0E14')
    # window with the night outside
    for (x0, x1) in ((98, 134),):
        m = p.box(x0 - 3, 39, x1 + 3, 72)
        p.paint(m, WOOD, p.bevel(m, 3, 0.55), sep='#1E0E14')
        pane = p.box(x0, 42, x1, 69)
        sky(p, 41, 70, ['#0A1234', '#142056', '#28367E', '#5A4A9A', '#C06A8A'], m=pane)
        p.c[pane & (p.x < x0 + 1)] = rgb('#0A1234')
        q = np.random.default_rng(5)
        for i in range(16):
            p.dots([(x0 + 1 + q.integers(0, x1 - x0 - 2), 43 + q.integers(0, 16))], '#DDE8FF', 0.9)
        p.ball(x1 - 9, 50, 5, 5, ['#E3C27E', '#FFF3C9', '#FFFDEE'], sep=None)
        # palm outside
        p.tube([(105, 70, 1.4), (107, 62, 1.2), (106, 56, 1.0)], ['#0B1030'], sep=None)
        for a in (-9, -5, 4, 8):
            p.tube([(106, 56, 1.0), (106 + a * 0.6, 53, 0.9), (106 + a, 57, 0.6)], ['#0B1030'], sep=None)
        for x in ((x0 + x1) // 2,):
            p.c[p.box(x - 1, 42, x + 1, 69)] = rgb('#A85F2A')
        p.c[p.box(x0, 54, x1, 56)] = rgb('#A85F2A')
        # curtains
        for s0, flip in ((x0 - 6, False), (x1 - 2, True)):
            c = p.poly([(s0, 39), (s0 + 9, 39), (s0 + (6 if not flip else 9), 74), (s0 + (0 if not flip else 3), 74)])
            p.paint(c, ['#7A1230', '#B3223E', '#E2465C'], 0.45 + 0.42 * np.sin((p.x - s0) * 1.35), sep='#1E0E14')
        m = p.box(x0 - 9, 36, x1 + 9, 39)
        p.paint(m, GOLD[1:], 0.9 - (p.y - 36) / 4)
    # shelf with trophies: a horn, a potion, books
    m = p.box(144, 62, 172, 65)
    p.paint(m, WOOD, 0.9 - (p.y - 62) / 4)
    books(p, 146, 62, ('#2F6BDE', '#D9344A'))
    p.tube([(168, 62, 2.6), (166, 56, 2.0), (169, 51, 0.7)], GOLD)
    # floor boards
    fl = p.y > 90
    for j, y in enumerate((90, 94, 99, 105, 113, 123, 135, 149, 165)):
        nxt = (94, 99, 105, 113, 123, 135, 149, 165, 180)[j]
        band = p.box(0, y, W, nxt)
        p.c[band] = rgb('#7E4A36') * (0.80 + 0.05 * j)
        p.c[p.box(0, y, W, y + 1)] = rgb('#A8674A') * (0.80 + 0.04 * j)
        p.c[p.box(0, nxt - 1, W, nxt)] = rgb('#3E2220')
        for x in range((j * 37) % 50, W, 58):
            p.c[p.box(x, y, x + 1, nxt)] = rgb('#3E2220')
    # rug
    rug = p.ellipse(60, 101, 42, 6)
    p.paint(rug, ['#8E1F38'], sep='#3E1018')
    p.paint(p.ellipse(60, 101, 38, 4.6), ['#C93B4E'], sep=None)
    p.paint(p.ellipse(60, 101, 33, 3.4), ['#E8A24A'], sep=None)
    p.paint(p.ellipse(60, 101, 31, 2.8), ['#A82A40'], sep=None)
    # fireplace
    m = p.box(58, 56, 90, 97)
    p.paint(m, ['#3B3348', '#5F566E', '#8D849E', '#BDB6CC'], p.bevel(m, 3, 0.55), sep='#1E0E14')
    for j, y in enumerate(range(60, 96, 6)):
        p.flat(m & (np.floor(p.y) == y), '#3B3348')
        for x in range(60 + (j % 2) * 4, 90, 9):
            p.flat(m & (np.floor(p.x) == x) & (p.y > y) & (p.y < y + 6), '#3B3348')
    hole = (np.hypot(p.x - 74, p.y - 80) < 10) & (p.y < 80) | p.box(64, 80, 84, 96)
    p.paint(hole, ['#1A0A12', '#3E1410'], 0.1 + (p.y - 70) / 40, sep='#1E0E14')
    m = p.box(55, 53, 93, 58, 1)
    p.paint(m, WOOD, p.bevel(m, 2, 0.6), sep='#1E0E14')
    campfire(p, 74, 94, 0.72)
    glow(p, 74, 84, 66, '#FF9A3C', 0.40, 6)
    p.paint(p.box(58, 45, 62, 53), ['#DDE4F5', '#FFFFFF'], 0.8 - (p.x - 58) / 5)
    p.tube([(60, 44, 1.6), (60, 41, 0.6)], ['#FF8A2B', '#FFF3A8'], sep=None)
    hero.pencil(p, 92, 93, 86, 62, 1.8)
    # bed with a sleeping cat
    m = p.box(108, 79, 174, 98, 1)
    p.paint(m, WOOD, p.bevel(m, 3, 0.5))
    m = p.box(168, 68, 174, 98, 1)
    p.paint(m, WOOD, p.bevel(m, 2, 0.6))
    m = p.box(108, 74, 113, 98, 1)
    p.paint(m, WOOD, p.bevel(m, 2, 0.6))
    m = p.box(113, 77, 168, 84, 1)
    p.paint(m, ['#C9D2E8', '#FFFFFF'], 0.8 - (p.y - 77) / 9)
    m = p.poly([(112, 78), (146, 77), (150, 80), (150, 95), (111, 95)])
    p.paint(m, ['#123F8C', '#1F66C8', '#4FA0F5', '#A6D4FF'], p.bevel(m, 4, 0.52))
    for x, y in ((118, 84), (127, 88), (136, 83), (143, 89), (121, 91), (133, 92)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFE45C'})
    m = p.ellipse(159, 76, 8, 4)
    p.paint(m, ['#C9D2E8', '#FFFFFF'], p.lit((p.x - 159) / 8, (p.y - 76) / 4))
    CAT = ['#7A3A12', '#D07A2E', '#F5AE5A', '#FFD9A0']
    p.ball(129, 74, 9, 5.2, CAT)
    p.tube([(121, 76, 1.8), (124, 79, 1.6), (132, 79, 1.3)], CAT, sep='#7A3A12')
    p.ball(137, 74.5, 4.6, 4.2, CAT)
    p.stamp(['a..a', 'aaaa'], 135, 69, {'a': '#D07A2E'})
    p.dots([(136, 75), (137, 75), (139, 75), (140, 75)], '#3A1D18')
    shade(p, 30, 46, 56, 0.55, '#1E0E1C')
    dim(p, tint='#170A14')
    put_hero(p, 'rest', 9)
    return p


def beach():
    """Sizihwan at sunset, ten minutes from the dorm."""
    p = Pix(W, H, '#2A1B5C')
    sky(p, -4, 76, ['#1C1450', '#33206E', '#5E2C82', '#A03C80', '#E05A66', '#FF8A4E', '#FFC05A', '#FFE59A'])
    stars(p, 26, 30, 2)
    # sun and clouds
    glow(p, 116, 71, 44, '#FFF0B0', 0.42, 5, p.y < 76)
    p.paint(p.ellipse(116, 72, 15, 15) & (p.y < 76), ['#FFD25E', '#FFE98F', '#FFFBD8'], 0.95 - (p.y - 57) / 22, sep=None)
    for x, y, w, c in ((84, 58, 46, '#FF9E66'), (130, 50, 44, '#F0705E'), (52, 46, 40, '#8C3A84'), (140, 63, 34, '#FFD07A'), (96, 42, 30, '#B0447E')):
        m = p.box(x, y, x + w, y + 1.5) | p.box(x + 5, y - 1, x + w - 9, y) | p.box(x + 8, y + 1.5, x + w - 4, y + 2.6)
        p.flat(m, c)
    # sea with the sun's path
    sea = p.box(0, 75, W, 93)
    sky(p, 75, 93, ['#F59A5A', '#B8546E', '#6A3A82', '#3B2A78'], m=sea)
    r = np.random.default_rng(6)
    for i in range(120):
        y = 76 + int(r.random() ** 1.3 * 16)
        w = 5 + (y - 75) * 1.7
        x = 116 + (r.random() - 0.5) * 2 * w
        n = int(r.integers(2, 6))
        p.c[p.box(int(x), y, int(x) + n, y + 1)] = rgb(['#FFE98F', '#FFC05A', '#FFF6CC'][int(r.integers(0, 3))])
    for i in range(60):
        x, y = r.integers(0, W), 77 + int(r.random() * 15)
        p.c[p.box(x, y, x + int(r.integers(3, 8)), y + 1) & (np.abs(p.x - 116) > 8 + (y - 75))] = rgb('#8A4A8E')
    # headland, breakwater with its light, a ship
    land = p.poly([(-2, 77), (-2, 65), (10, 62), (22, 63), (34, 61), (46, 66), (60, 69), (74, 73), (90, 77)])
    p.c[land] = rgb('#2A1750')
    p.c[land & ~shift(land, 0, 1)] = rgb('#5A3480')
    p.c[p.box(137, 73, W, 77)] = rgb('#2A1750')
    p.c[p.box(137, 73, W, 74)] = rgb('#6A3A82')
    m = p.box(141, 63, 145, 73)
    p.paint(m, ['#C93B4E', '#FF6B6B', '#FFD0C0'], 0.9 - (p.x - 141) / 5, sep='#1C1040')
    p.paint(p.box(140.5, 60, 145.5, 63), ['#FFF3A8'], sep='#1C1040')
    p.c[p.box(84, 72, 104, 75)] = rgb('#2A1750')
    p.c[p.box(86, 69, 90, 72) | p.box(92, 70, 101, 72)] = rgb('#2A1750')
    # beach
    sand = p.y > 90 + np.round(np.sin(p.x / 13.0) * 1.2)
    p.c[sand] = rgb('#C98A5E')
    wet = sand & (p.y < 95 + np.sin(p.x / 13.0) * 1.2)
    p.c[wet] = rgb('#A0647A')
    foam = sand & (p.y < 91.5 + np.round(np.sin(p.x / 13.0) * 1.2))
    p.c[foam] = rgb('#FFE9D8')
    for i in range(420):
        x, y = r.integers(0, W), 96 + int(r.random() * 80)
        p.dots([(x, y), (x + 1, y)], ['#DDA474', '#B87650', '#E9B988'][int(r.integers(0, 3))])
    # palm on the right
    p.tube([(164, 104, 3.2), (160, 84, 2.6), (161, 64, 2.2), (166, 46, 1.8)], ['#3A1A3C', '#6A3040', '#A8583E', '#E89A5A'], sep='#1C1040')
    for a, b, c, d in ((150, 40, 138, 52), (152, 34, 140, 35), (176, 36, 186, 44), (174, 44, 182, 58), (162, 50, 156, 60)):
        p.tube([(166, 45, 1.6), ((166 + a) / 2 + (a - 166) * 0.2, (45 + b) / 2 - 4, 2.2), (c, d, 0.6)], ['#0F3A3E', '#1C6650', '#3F9A58', '#9ACB5E'], sep='#1C1040')
    p.ball(163, 48, 2.6, 2.6, ['#5A2A1E', '#A85F2A', '#DB954A'], sep='#1C1040')
    # parasol, towel, bubble tea, sand castle, crab
    p.tube([(84, 101, 1.2), (79, 70, 1.1)], ['#C9A98A', '#FFF3E0'])
    top = p.ellipse(77, 74, 24, 15, 0.10) & (p.y < 73 + (p.x - 77) * 0.12)
    p.paint(top, ['#1F66C8', '#4FA0F5', '#A6D4FF'], p.lit((p.x - 77) / 24, (p.y - 74) / 15), sep='#1C1040')
    for k in (-0.55, 0.05, 0.65):
        sect = top & (np.abs((p.x - 77) / np.maximum(4, 24 * np.sqrt(np.clip(1 - ((p.y - 74) / 15) ** 2, 0, 1))) - k) < 0.15)
        p.paint(sect, ['#D9C9D8', '#FFF6F0', '#FFFFFF'], p.lit((p.x - 77) / 24, (p.y - 74) / 15), sep=None)
    tea(p, 66, 91)
    CAS = ['#8A5238', '#C98A5E', '#F0C08C', '#FFE6BC']
    for x, w, h in ((97, 24, 8), (100, 7, 15), (111, 7, 15), (105, 8, 21)):
        m = p.box(x, 101 - h, x + w, 101)
        p.paint(m, CAS, p.bevel(m, 2, 0.58), sep='#5A2A3E')
        for q in range(x, x + w, 3):
            p.c[p.box(q, 100 - h, q + 1.5, 101 - h)] = rgb('#F0C08C')
    p.paint(p.box(107, 94, 111, 101), ['#5A2A3E'], sep=None)
    p.line(109, 74, 109, 79, '#5A2A3E')
    p.paint(p.poly([(110, 73), (116, 75), (110, 78)]), ['#F02B4C'], sep=None)
    p.paint(p.ellipse(134, 100, 5, 3), ['#A8123A', '#F0405A', '#FF9D8E'], p.lit((p.x - 134) / 5, (p.y - 100) / 3))
    p.stamp(['r......r', 'rr....rr', '.r....r.'], 130, 93, {'r': '#F0405A'})
    p.stamp(['K..K'], 132, 97, {'K': '#1A0A20'})
    shade(p, 30, 42, 50, 0.45, '#1A1044')
    dim(p, tint='#1A0E2C')
    put_hero(p, 'rest', 9)
    return p


# ---------------------------------------------------------------- nothing planned

def field():
    """The same hills with nothing in the way: something is standing there."""
    return village(False)


def village(houses=True):
    """A quiet day: hills, two houses, a windmill."""
    p = Pix(W, H, '#2B6FD0')
    sky(p, -6, 84, ['#1C4FAE', '#2A66C6', '#3D84DE', '#62A8F0', '#9ACDF8', '#D3ECFC'])
    cloud(p, 88, 48, 30)
    cloud(p, 134, 41, 38)
    cloud(p, 58, 60, 20)
    ridge(p, 80, 14, 17, '#4F9A8A', 100, '#6CB8A0', 23)
    ridge(p, 86, 12, 40, '#3F9A58', 100, '#63BE6A', 17)
    # windmill on the hill; in the open field it stands lower, clear of the countdown
    mx, hub, reach = (151, 60, 19) if houses else (80, 69, 16)
    p.paint(p.poly([(mx - 6, hub + 24), (mx - 4, hub), (mx + 5, hub), (mx + 8, hub + 24)]), ['#A79C98', '#E4D8C2', '#FFF8E8'], 0.9 - (p.x - mx + 6) / 15)
    p.paint(p.poly([(mx - 7, hub + 1), (mx + 0.5, hub - 8), (mx + 8, hub + 1)]), RED[1:4], 0.9 - (p.x - mx + 7) / 16)
    for a in (0.5, 2.07, 3.64, 5.21):
        ux, uy = np.cos(a), np.sin(a)
        nx, ny = -uy * 4.6, ux * 4.6
        blade = p.poly([(mx + 5 * ux, hub + 5 * uy), (mx + reach * ux, hub + reach * uy), (mx + reach * ux + nx, hub + reach * uy + ny), (mx + 5 * ux + nx, hub + 5 * uy + ny)])
        p.paint(blade, ['#DDE4F5', '#FFFFFF'], 0.7 - (p.y - hub + 10) / 60, sep='#5A6A9A')
        p.line(mx, hub, mx + reach * ux, hub + reach * uy, '#6B351A')
    p.ball(mx, hub, 2.2, 2.2, WOOD)
    # houses
    def house(x, y, w, h, roof_, wall=('#B79A86', '#EAD3B4', '#FFF1D6')):
        m = p.box(x, y - h, x + w, y)
        p.paint(m, list(wall), 0.95 - (p.x - x) / (w * 1.15))
        for k in (0.0, 1.0):
            p.c[p.box(x + (w - 2) * k, y - h, x + (w - 2) * k + 2, y)] = rgb('#8C4A1E')
        r_ = p.poly([(x - 4, y - h + 2), (x + w * 0.22, y - h - w * 0.42), (x + w * 0.78, y - h - w * 0.42), (x + w + 4, y - h + 2)])
        p.paint(r_, roof_, p.bevel(r_, 4, 0.55))
        for j in range(3):
            yy = int(y - h - w * 0.42 + 4 + j * 4)
            p.flat(inner(r_) & (np.floor(p.y) == yy), roof_[0])
        d = p.box(x + w * 0.60, y - h * 0.62, x + w * 0.60 + 6, y)
        p.paint(d, WOOD[:4], 0.8 - (p.x - x - w * 0.6) / 8)
        g = p.box(x + 5, y - h * 0.66, x + 5 + w * 0.30, y - h * 0.66 + 6)
        p.paint(g, ['#FFD98A', '#FFF6C8'], 0.8 - (p.x - x - 5) / 10, sep='#8C4A1E')
        p.c[p.box(x + 5 + w * 0.15 - 0.5, y - h * 0.66, x + 5 + w * 0.15 + 0.5, y - h * 0.66 + 6)] = rgb('#8C4A1E')
    if houses:
        house(98, 92, 30, 19, ['#6B0F2A', '#B3223E', '#E8505A', '#FF9A8A'])
        house(66, 90, 21, 14, ['#123F8C', '#1F66C8', '#4FA0F5', '#A6D4FF'])
        p.paint(p.box(120, 54, 125, 63), ['#8D849E', '#C9C2D8'], 0.8 - (p.x - 120) / 6)
    for x, y, q in ((124, 50, 2.2), (127, 45, 2.8), (131, 40, 2.2)) if houses else ():
        p.flat(p.ellipse(x, y, q, q), '#F4F8FF', 0.85)
    # grass, path, fence, flowers
    gr = p.y > 90
    p.c[gr] = rgb('#58B85A')
    r = np.random.default_rng(10)
    for i in range(520):
        x, y = r.integers(0, W), 91 + int(r.random() * 84)
        p.dots([(x, y), (x, y - 1)], ['#7BD66A', '#3F9A58', '#4AA955'][int(r.integers(0, 3))])
    path = p.poly([(108, 92), (118, 92), (112, 100), (150, 108), (176, 118), (176, 150), (60, 120), (-2, 116), (-2, 97), (60, 98)])
    p.paint(path, ['#D9B07A', '#EBCB96'], 0.5 + tile(p, BAYER) * 0.6, sep=None)
    p.c[grow(path) & ~path & (p.y > 91)] = rgb('#3F9A58')
    for x in range(130, 176, 8):
        p.paint(p.box(x, 86, x + 3, 96, 0), ['#A85F2A', '#DB954A', '#FFCF85'], 0.9 - (p.x - x) / 4)
    for y in (88, 92):
        p.c[p.box(130, y, 176, y + 1)] = rgb('#DB954A')
        p.c[p.box(130, y + 1, 176, y + 2)] = rgb('#6B351A')
    for i in range(26):
        x, y = r.integers(50, W), 92 + int(r.random() * 10)
        if not path[min(y, H - 1), x]:
            p.stamp(['.a.', 'aba', '.a.'], x, y, {'a': ['#FF9DB0', '#FFFFFF', '#FFE45C'][i % 3], 'b': '#F29A16'})
    # tree
    tx = 56 if houses else 169
    p.tube([(tx, 97, 2.6), (tx, 86, 2.2)], WOOD[:4])
    LEAF = ['#1E6B4A', '#2F9A58', '#5CC464', '#A8E87A']
    m = p.ellipse(tx, 78, 11, 10) | p.ellipse(tx - 7, 82, 7, 6) | p.ellipse(tx + 7, 82, 7, 6)
    p.paint(m, LEAF, p.bevel(m, 8, 0.52) + tile(p, BAYER) * 0.10)
    macaque(p, *((100, 44) if houses else (54, 84)))
    shade(p, 26, 44, 50, 0.40, '#12387E')
    dim(p, tint='#0E2A3A')
    put_hero(p, 'walk', 8)
    return p


SCENES = {'dungeon': dungeon, 'roof': roof, 'ruins': ruins, 'camp': camp, 'inn': inn, 'beach': beach, 'village': village, 'field': field}
