"""打王: the places. 176×176 art pixels; the header window covers rows 6–33 and the message window
starts at row 104, so everything that matters sits in rows 34–103. Feet stand on row 100."""
from pixel import BAYER, INK, Pix, edge, grow, mix, np, rgb, shift
from rpg_bosses import COAL, CREAM, CYAN, GOLD, GREEN, PAPER, PURPLE, RED, STEEL, WOOD
import rpg_hero as hero

W = H = 176
FEET = 100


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


# ---------------------------------------------------------------- battle

def dungeon():
    p = Pix(W, H, '#1B1236')
    bricks(p, -2, 86, 16, 8, '#372B60', 5, jitter=0.16, mortar=0.52)
    # arched niches
    for cx in (22, 131):
        m = (np.hypot(p.x - cx, p.y - 46) < 25) & (p.y < 46) | p.box(cx - 25, 46, cx + 25, 86)
        ring = grow(grow(grow(m))) & ~m
        p.c[ring] = rgb('#5A4A92')
        p.c[ring & (p.x + p.y > cx + 60)] = rgb('#42356F')
        n = grow(grow(grow(m))) & ~grow(grow(m))
        p.c[n & (p.y < 60)] = rgb('#8372C2')
        bricks(p, -2, 86, 12, 6, '#1E1540', 9, m, 0.14, 0.62)
    # pillars at both sides and in the middle
    for x0, x1 in ((-6, 5), (171, 182), (71, 85)):
        m = p.box(x0, -2, x1, 88)
        t = np.clip((p.x - x0) / (x1 - x0), 0, 1)
        p.paint(m, ['#2B2150', '#4A3C7C', '#6F5EAC', '#9C8AD8'], 0.95 - np.abs(t - 0.28) * 1.15, sep='#120A24')
        for y in range(4, 86, 13):
            p.flat(m & (np.floor(p.y) == y), '#241A46')
            p.flat(m & (np.floor(p.y) == y + 1), '#8372C2', 0.5)
    for x0, x1 in ((-6, 8), (168, 182), (68, 88)):
        m = p.box(x0, 82, x1, 90)
        p.paint(m, ['#2B2150', '#4A3C7C', '#7564B4', '#A694E2'], p.bevel(m, 3, 0.55), sep='#120A24')
    floor_tiles(p, 86, '#54458C', seed=3)
    # torch on the middle pillar
    p.paint(p.poly([(74, 57), (83, 57), (81, 63), (79, 72), (77, 72), (75.5, 63)]), WOOD, 0.8 - (p.x - 74) / 12)
    p.paint(p.box(73, 55, 84, 58), GOLD[1:], 0.9 - (p.x - 73) / 13)
    glow(p, 78.5, 50, 50, '#FF8A3C', 0.50, 5)
    glow(p, 78.5, 100, 56, '#FF9A4C', 0.26, 4, p.y > 86, 2.6)
    flame(p, 78.5, 53)
    # chains
    for x in (100, 160):
        for y in range(34, 34 + (18 if x == 160 else 11), 4):
            p.stamp(['.a.', 'a.a', 'a.b', '.b.'], x, y, {'a': '#9C8AD8', 'b': '#4A3C7C'})
    # cobweb
    for q in ((8, 34, 22, 34), (8, 34, 8, 48), (8, 34, 18, 45)):
        p.line(*q, '#8372C2', 0.5)
    # magic circle under the boss
    d1 = np.hypot((p.x - 133) / 41, (p.y - 98) / 9)
    for r, w, c, a in ((1.0, 0.045, '#C46BFF', 0.95), (0.80, 0.045, '#7F4DE8', 0.95)):
        p.flat((np.abs(d1 - r) < w) & (p.y > 87), c, a)
    glow(p, 133, 98, 44, '#A44DFF', 0.42, 4, p.y > 86, 4.4)
    for q in np.arange(0, 6.28, 0.523):
        x, y = 133 + 36.5 * np.cos(q), 98 + 8.0 * np.sin(q)
        p.dots([(x, y), (x + 1, y)], '#F0C2FF')
    books(p, 52, 99)
    tea(p, 71, 90)
    put_hero(p, 'ready', 8)
    return p


SCENES = {'dungeon': dungeon}
