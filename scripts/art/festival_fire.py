"""12/31: 高雄港 from the water, with the 85 大樓. Here only the city and the boats, as a Blender model with a
transparent background; sky, fireworks, smoke and water are painted around it in festival_night.py."""
import numpy as np

from festival_kit import *
from festival_night import EYE, FAR, FOCAL, FERRY, YACHT, Y0

PARTS = ['', '-boats']
RENDER = {'transparent': True, 'bounces': 3}
COLS, ROWS = 48, 64
WARM = ['#FFA84E', '#FFBC74', '#FFD6A0', '#FF9A3A', '#C9DCFF']


def windows(seed, share, colours):
    """A sheet of windows, some of them lit; every wall shows another part of it."""
    r = np.random.default_rng(seed)
    a = np.zeros((ROWS * 14, COLS * 12, 3), np.float32)
    for j in range(ROWS):
        floor = r.random() < 0.12
        for i in range(COLS):
            if r.random() < (0.8 if floor else share):
                a[j * 14 + 4:j * 14 + 12, i * 12 + 3:i * 12 + 10] = np.array(lin(colours[r.integers(len(colours))])) * (0.06 + 0.94 * r.random() ** 2.6)
    return a


def facade(name, sheet, base, power, haze, tmp):
    """haze: light that the smoky air in front of the wall adds."""
    m = mat(name, base, 0.32, spec=0.6)
    n = Nodes(m)
    t = n('TexImage', {'image': float_image(name, sheet, tmp), 'extension': 'REPEAT'})
    n.set(bsdf(m), 'Emission Color', n.mix(1.0, t.outputs[0], (*[q / power for q in lin(haze)], 1), 'ADD'))
    n.set(bsdf(m), 'Emission Strength', power)
    return m


class Walls:
    """Many boxes in one mesh, each wall with a whole number of windows."""

    def __init__(self, R):
        self.v, self.f, self.uv, self.R = [], [], [], R

    def box(self, x, y, z, w, d, h, rot=0.0, taper=1.0, cell=(0.46, 0.54), sides=4):
        c, s = math.cos(rot), math.sin(rot)
        if sides == 4:
            q = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]
        else:
            q = [(w / 2 * math.cos(2 * PI * i / sides), d / 2 * math.sin(2 * PI * i / sides)) for i in range(sides)]
        P = lambda p, k, zz: (x + (p[0] * c - p[1] * s) * k, y + (p[0] * s + p[1] * c) * k, zz)
        for i in range(sides):
            a, b = q[i], q[(i + 1) % sides]
            nu, nv = max(1, round(math.dist(a, b) / cell[0])), max(1, round(h / cell[1]))
            u, v = self.R.randrange(COLS) / COLS, self.R.randrange(ROWS) / ROWS
            self.quad([P(a, 1, z), P(b, 1, z), P(b, taper, z + h), P(a, taper, z + h)], [(u, v), (u + nu / COLS, v), (u + nu / COLS, v + nv / ROWS), (u, v + nv / ROWS)])
        n = len(self.v)
        self.v += [P(p, taper, z + h) for p in q]
        self.f.append(tuple(range(n, n + sides)))
        self.uv += [(0.0005, 0.0005)] * sides
        return self

    def quad(self, pts, uv=None):
        n = len(self.v)
        self.v += pts
        self.f.append((n, n + 1, n + 2, n + 3))
        self.uv += uv or [(0.0005, 0.0005)] * 4

    def build(self, name, m):
        o = mesh(name, self.v, self.f, m)
        o.data.uv_layers.new(name='uv').data.foreach_set('uv', np.array(self.uv, np.float32).ravel())
        return o


def build(tmp, part=''):
    reset('#1A1430', 0.5)
    camera((0, -FAR, EYE), (0, 0, EYE), 50, shift=(0, (Y0 - 175.5) / 352))
    # light from the shells: gold from the left, rose from the right, cool from behind
    light('SUN', (-60, -60, 80), 0.42, '#FFB35A', size=20)
    light('SUN', (70, -40, 70), 0.34, '#FF4C86', size=20)
    light('SUN', (10, 80, 60), 0.9, '#58B8FF', size=25)
    if part:
        return boats()
    R = random.Random(21)
    near = facade('near', windows(1, 0.46, WARM), '#10111C', 2.6, '#06050D', tmp)
    mid = facade('mid', windows(2, 0.40, WARM), '#0F101B', 1.5, '#0D0A18', tmp)
    far = facade('far', windows(3, 0.36, WARM), '#0E0E1A', 0.7, '#191230', tmp)
    tall = facade('tall', windows(4, 0.60, ['#FFC27A', '#FFD9A6', '#FFB058', '#FFEBCB']), '#141522', 2.4, '#07060F', tmp)
    led = facade('led', windows(5, 0.86, ['#FF3F9E', '#36D6FF', '#7B6BFF', '#36D6FF']), '#141522', 1.5, '#0A0813', tmp)
    gold, ice, red, lamp = emission('gold', '#FFAE3E', 4.2), emission('ice', '#A9DCFF', 3.4), emission('red', '#FF2A1E', 16), emission('lamp', '#FFB866', 16)
    crown = emission('crown', '#FFA63C', 1.05)
    red0 = hide(sphere('red', (0, 0, -90), 0.16, red, 10, 6))

    # ---- the 85 大樓: two towers, a gap between them, the main tower on their shoulders
    tx, ty, turn = 43.5, 6.0, 0.20
    def at(dx, dy=0.0):
        return tx + dx * math.cos(turn) - dy * math.sin(turn), ty + dx * math.sin(turn) + dy * math.cos(turn)
    T, bars, lit = Walls(R), Walls(R), Walls(R)
    T.box(*at(0), 0, 11.6, 8.4, 2.4, turn)
    for s in (-1, 1):
        T.box(*at(s * 4.0), 0, 3.0, 5.4, 16.0, turn)
        lit.box(*at(s * 4.0), 16.0, 3.1, 5.5, 0.30, turn)
        T.box(*at(s * 4.0), 16.30, 2.7, 4.9, 2.1, turn, 0.10)
    T.box(*at(0), 11.8, 7.0, 5.2, 4.2, turn)
    T.box(*at(0), 16.0, 4.7, 5.2, 14.6, turn)
    lit.box(*at(0), 30.6, 4.9, 5.4, 0.35, turn)
    T.box(*at(0), 30.95, 3.7, 4.2, 3.0, turn)
    lit.box(*at(0), 33.95, 3.9, 4.4, 0.3, turn)
    T.box(*at(0), 34.25, 2.5, 2.9, 1.8, turn)
    lit.box(*at(0), 36.05, 2.7, 3.1, 0.25, turn)
    T.box(*at(0), 36.3, 2.3, 2.7, 2.6, turn, 0.10)
    for dx, dy in ((-1.27, -1.47), (1.27, -1.47), (1.27, 1.47)):
        bars.box(*at(dx, dy), 34.2, 0.12, 0.12, 1.9, turn)
        tube('ridge', [(*at(dx * 0.92, dy * 0.92), 36.3), (*at(dx * 0.10, dy * 0.10), 38.9)], 0.07, gold, res=2)
    cyl('mast', (*at(0), 39.6), 0.09, 3.2, mat('mast', '#8A8FA0', 0.4), 8)
    inst(red0, (*at(0), 41.3), scale=1.5)
    for dx, dy, z, h in ((-2.36, -2.62, 15.9, 14.7), (2.36, -2.62, 15.9, 14.7), (2.36, 2.62, 15.9, 14.7), (-5.52, -2.72, 2.4, 13.6), (5.52, -2.72, 2.4, 13.6), (5.52, 2.72, 2.4, 13.6), (-2.48, -2.72, 2.4, 13.6), (2.48, -2.72, 2.4, 13.6), (1.86, -2.12, 30.9, 3.1), (-1.86, -2.12, 30.9, 3.1)):
        bars.box(*at(dx, dy), z, 0.14, 0.14, h, turn)
    T.build('t85', tall)
    bars.build('bars', gold)
    lit.build('crown', crown)

    # ---- 中鋼總部: four glass cubes, each turned a little further, with white diagonals
    C = Walls(R)
    for k in range(4):
        C.box(-22, 6, 0.6 + k * 2.75, 4.5, 4.5, 2.7, 0.25 + k * 0.22)
        a = 0.25 + k * 0.22
        P = lambda x, y, z: (-22 + (x * math.cos(a) - y * math.sin(a)), 6 + x * math.sin(a) + y * math.cos(a), 0.6 + k * 2.75 + z)
        for (x0, y0), (x1, y1) in (((-2.28, -2.28), (2.28, -2.28)), ((2.28, -2.28), (2.28, 2.28)), ((-2.28, 2.28), (-2.28, -2.28))):
            xm, ym = (x0 + x1) / 2, (y0 + y1) / 2
            tube('dia', [P(x0, y0, 0), P(xm, ym, 2.7), P(x1, y1, 0)], 0.055, ice, res=2)
            tube('dia', [P(x0, y0, 2.7), P(xm, ym, 0), P(x1, y1, 2.7)], 0.055, ice, res=2)
    C.build('csc', mid)

    # ---- 高雄流行音樂中心: honeycomb towers and the low halls along the quay
    M = Walls(R)
    M.box(-43.5, 3, 0, 5.0, 4.4, 8.6, 0.3, 0.86, (0.8, 0.8), 6)
    M.box(-38.2, 3.6, 0, 4.4, 4.0, 5.8, 0.1, 0.84, (0.8, 0.8), 6)
    M.build('music', led)
    for i, (x, w, h) in enumerate(((-34.6, 3.4, 2.2), (-31.8, 3.0, 1.9), (-29.2, 2.6, 1.6))):
        for q in range(5):
            tube('hall', [(x + (w / 2 - q * 0.22) * math.cos(t), 1.4, (h - q * 0.26) * math.sin(t)) for t in np.linspace(0, PI, 17)], 0.035, ice, res=2)

    # ---- the cruise terminal in front of the tower: long curved bands of light
    for q in range(5):
        tube('band', [(x, 0.6, 0.55 + q * 0.40 + (0.85 - q * 0.06) * math.exp(-((x - 26.5) / 3.6) ** 2) + 0.5 * math.exp(-((x - 33.0) / 2.2) ** 2)) for x in np.linspace(20.5 + q * 0.4, 36.5 - q * 0.4, 40)], 0.045, emission('band', '#FFE3B8', 2.6), res=2)
    box('hall', (28.5, 1.6, 0.9), (15.5, 1.6, 1.8), mat('hallm', '#20212E', 0.4))

    # ---- everything else
    taken = [(35.5, 51), (-46.6, -27.4), (-25.5, -18.5), (20, 37)]
    A = Walls(R)
    x = -66
    while x < 66:
        w = R.uniform(2.2, 4.6)
        if not any(a < x + w and x < b for a, b in taken):
            h = R.uniform(1.8, 5.6)
            A.box(x + w / 2, R.uniform(2, 7), 0, w, R.uniform(3, 5), h, R.uniform(-0.25, 0.25))
            if R.random() < 0.4:
                A.box(x + w / 2, 4, h, w * 0.45, 1.6, R.uniform(0.4, 0.9))
        x += w + R.uniform(0.2, 1.2)
    A.build('row1', near)
    for name, m, y, lo, hi, step in (('row2', mid, 18, 4.0, 9.4, 3.9), ('row3', far, 38, 5.5, 11.6, 3.5)):
        B = Walls(R)
        x = -80
        while x < 80:
            w = R.uniform(2.6, 5.4)
            h = R.uniform(lo, hi) * (0.8 if abs(x) < 12 else 1.0)
            rot = R.uniform(-0.5, 0.5)
            B.box(x, y + R.uniform(-4, 4), 0, w, R.uniform(3, 5), h, rot)
            if R.random() < 0.5:
                B.box(x, y, h, w * 0.5, 2.0, R.uniform(0.5, 1.6), rot)
            if h > hi * 0.82:
                inst(red0, (x, y - 2.5, h + 1.2), scale=0.8)
            x += step * R.uniform(0.75, 1.25)
        B.build(name, m)

    # ---- quay with lamps, trees, cranes and 大港橋
    box('quay', (0, 2.0, 0.12), (170, 4.0, 0.5), mat('stone', '#2A2833', 0.7))
    l0 = hide(sphere('lamp', (0, 0, -90), 0.115, lamp, 10, 6))
    c0 = hide(sphere('cool', (0, 0, -90), 0.10, emission('cool', '#BFE4FF', 13), 10, 6))
    leaf = mat('leaf', '#14201A', 0.9)
    tree = hide(sphere('tree', (0, 0, -90), 1, leaf, 12, 8))
    for i in range(-46, 47):
        inst(l0 if i % 5 else c0, (i * 1.55 + R.uniform(-0.1, 0.1), -0.05, 1.05))
        if R.random() < 0.75:
            inst(tree, (i * 1.55 + 0.8, 0.7, R.uniform(0.75, 1.1)), scale=(R.uniform(0.45, 0.7), 0.5, R.uniform(0.45, 0.8)))
    iron = mat('iron', '#3A2430', 0.6)
    for x in (-54.5, -50.0):
        for dx in (-0.9, 0.9):
            tube('leg', [(x + dx, 1, 0), (x + dx, 1, 5.4)], 0.10, iron)
        tube('boom', [(x - 4.2, 1, 5.4), (x + 2.4, 1, 5.4)], 0.13, iron)
        tube('stay', [(x - 4.0, 1, 5.4), (x + 0.6, 1, 7.6), (x + 2.4, 1, 5.4)], 0.05, iron)
        tube('top', [(x + 0.6, 1, 5.4), (x + 0.6, 1, 7.6)], 0.08, iron)
        inst(red0, (x + 0.6, 1, 7.8), scale=0.9)
        for dx in (-3.4, -1.4, 0.6):
            inst(c0, (x + dx, 0.8, 5.15), scale=0.8)
    white = emission('bridge', '#E8F2FF', 2.4)
    deck = [(-17.5 + t * 15.5, -1.2 - 1.2 * math.sin(PI * t), 0.75 + 0.55 * math.sin(PI * t)) for t in np.linspace(0, 1, 30)]
    tube('deck', deck, 0.07, white)
    mast = [(-12.4 + 2.2 * t * t, -1.6, 0.8 + 4.4 * t) for t in np.linspace(0, 1, 14)]
    tube('mastb', mast, 0.09, white, taper=[1.2 - 0.7 * t for t in np.linspace(0, 1, 14)])
    for k in range(3, 29, 2):
        tube('cable', [mast[-1], deck[k]], 0.016, white, res=2)


def boats():
    """The ferry to 旗津 on the left, a sailing boat on the right."""
    white, dark = mat('hullw', '#E9E6DE', 0.35), mat('hull', '#8E1F22', 0.4)
    lit = emission('cabin', '#FFCE86', 3.2)
    bulb = emission('bulb', '#FFC46A', 26)
    b0 = hide(sphere('b', (0, 0, -90), 0.042, bulb, 10, 6))
    pt = lambda x, dist: ((x - 176) / FOCAL * dist, dist - FAR)
    x, y = pt(FERRY[0], FERRY[1])
    hull = [(-2.3, 0.0), (2.0, 0.0), (2.55, 0.52), (-2.4, 0.46)]
    v = [(a, d, z) for d in (-0.62, 0.62) for a, z in hull]
    with Made() as g:
        mesh('hull', v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], dark)
        box('belt', (0.05, 0, 0.50), (4.75, 1.30, 0.07), white)
        box('d1', (-0.15, 0, 0.78), (3.7, 1.10, 0.50), white, 0.03)
        box('d2', (-0.25, 0, 1.26), (3.2, 1.00, 0.44), white, 0.03)
        box('bridge', (1.0, 0, 1.68), (0.9, 0.86, 0.40), white, 0.03)
        box('roof', (-0.35, 0, 1.52), (3.5, 1.12, 0.05), white)
        for i in range(8):
            box('w', (-1.75 + i * 0.45, -0.565, 0.80), (0.30, 0.02, 0.24), lit)
        for i in range(7):
            box('w', (-1.62 + i * 0.45, -0.515, 1.28), (0.30, 0.02, 0.20), lit)
        box('w', (1.0, -0.44, 1.72), (0.70, 0.02, 0.17), lit)
        tube('mast', [(0.55, 0, 1.8), (0.55, 0, 2.75)], 0.025, white)
        for a, b, n in (((2.5, 0, 0.62), (0.55, 0, 2.7), 11), ((0.55, 0, 2.7), (-2.3, 0, 0.62), 14)):
            for i in range(n):
                t = i / (n - 1)
                inst(b0, (a[0] + (b[0] - a[0]) * t, -0.1, a[2] + (b[2] - a[2]) * t - 0.55 * t * (1 - t)))
    group(g.objs, (x, y, 0), (0, 0, 0.10), 1.0)
    light('POINT', (x, y - 2.5, 1.6), 60, '#FFC98A', size=0.3)
    x, y = pt(YACHT[0], YACHT[1])
    ice = emission('rig', '#9CD8FF', 3.0)
    with Made() as g:
        v = [(a, d, z) for d in (-0.3, 0.3) for a, z in ((-1.1, 0.0), (0.95, 0.0), (1.4, 0.36), (-1.2, 0.32))]
        mesh('hull', v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], white)
        box('cab', (-0.1, 0, 0.44), (1.1, 0.4, 0.22), white, 0.04)
        box('cw', (-0.1, -0.21, 0.45), (0.8, 0.02, 0.09), lit)
        tube('mast', [(0.15, 0, 0.4), (0.15, 0, 3.3)], 0.028, white)
        tube('rig1', [(1.38, 0, 0.4), (0.15, 0, 3.25), (-1.15, 0, 0.4)], 0.014, ice, res=2)
        inst(b0, (0.15, 0, 3.36), scale=1.2)
    group(g.objs, (x, y, 0), (0, 0, -0.2), 1.0)
