"""大年初一: red paper and gold. A little goat looks over the golden words, with lanterns and plum blossom.
`any` leaves the goat out and hangs a golden 春 in the ring, for the years of the other animals."""
import numpy as np

from festival_kit import *
from festival_type import flat, shape, solid

DIST = 16.0
RENDER = {'bounces': 6}


def at(x, y, depth=0.0):
    """Widget points → a place `depth` behind (or in front of) the main subject."""
    k = (DIST + depth) / DIST / 50
    return ((x - 176) * k, depth, (175.5 - y) * k)


def paper(name, color, rough=0.62):
    m = mat(name, color, rough, spec=0.35, sheen=0.15)
    n = Nodes(m)
    c = n('TexCoord').outputs['Object']
    h = n('TexNoise', Vector=c, Scale=55.0, Detail=4.0).outputs[0]
    n.set(bsdf(m), 'Normal', n.bump(h, 0.06, 0.01))
    return m


def build(tmp, variant=''):
    reset('#3A0A08', 0.55)
    R = random.Random(8)
    camera((0, -DIST, 0), (0, 0, 0), 36 * DIST / 7.04)
    gold = mat('gold', '#FFC45C', 0.24, 1.0)
    satin = mat('satin', '#F3B04A', 0.36, 1.0)
    red = [paper(f'red{i}', c) for i, c in enumerate(('#C5181A', '#AC1317', '#950F15', '#820C13', '#6E0910'))]
    wall(red, satin)
    waves(red, satin)
    ring(red, gold)
    if variant == 'any':
        g = shape('春', 'brush').buffer(0.012)
        k = 2.35
        solid('chun', g, gold, 0.16, 0.05, loc=(0, 0.28, 1.27 - (g.bounds[1] + g.bounds[3]) / 2 * k), rot=(PI / 2, 0, 0), size=k)
    else:
        goat(gold, R)
    lantern(84, 96, 0.55, -0.55, '春', gold, 9.0)
    lantern(300, 106, 0.44, -0.35, '福', gold, at(300, 58)[2])
    lantern(9, 146, 0.27, 1.1, None, gold, 9.0)
    blossoms(R)
    words(gold)
    treasure(gold, R)
    flakes(gold, R)
    # ---- light: a big warm window from the left, a softer one from the right, a glow behind the ring
    light('AREA', (-5.5, -9, 6.5), 1150, '#FFE2BC', (0, 0, 0.6), 4.0)
    light('AREA', (7, -8, 2.5), 330, '#FFB27A', (0, 0, 0.5), 4.0)
    light('AREA', (0, -10, -5), 130, '#FF9A66', (0, 0, 0), 6.0)
    light('SPOT', (0, -7.5, 6.5), 1500, '#FFF0D6', (0, 0.3, 1.0), 0.6, angle=26, blend=0.9)
    light('AREA', (0, 2.2, 5.5), 160, '#FFC070', (0, 0, 1.4), 2.5)
    light('SPOT', (0, -9, 1.5), 420, '#FFE6B8', (0, -1.9, -0.6), 0.5, angle=24, blend=0.8)


def wall(red, satin):
    """The wall behind: a lattice in relief, lit in the middle."""
    y = 1.9
    mesh('wall', [(-9, y, -9), (9, y, -9), (9, y, 9), (-9, y, 9)], [(0, 1, 2, 3)], red[2])
    c = bpy.data.curves.new('lattice', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', 0.022, 2
    q = 0.80
    def add(pts):
        s = c.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for p, (a, b) in zip(s.points, pts):
            p.co = (a, y, b, 1)
    for i in range(-8, 9):
        for j in range(-6, 8):
            x, z = i * q + (q / 2 if j % 2 else 0), j * q * 0.86
            for k in range(3):  # a net of six-pointed stars
                a = PI / 6 + k * PI / 3
                add([(x + q * 0.5 * math.cos(a), z + q * 0.5 * math.sin(a)), (x - q * 0.5 * math.cos(a), z - q * 0.5 * math.sin(a))])
            add([(x + q * 0.29 * math.cos(PI / 3 * k), z + q * 0.29 * math.sin(PI / 3 * k)) for k in range(7)])
    c.materials.append(red[1])
    link(bpy.data.objects.new('lattice', c))


def torus(name, r, tube_r, m, loc, seg=96):
    return tube(name, [(loc[0] + r * math.cos(a), loc[1], loc[2] + r * math.sin(a)) for a in np.linspace(0, 2 * PI, seg + 1)[:-1]], tube_r, m, closed=True, res=6)


def waves(red, satin):
    """青海波 from cut paper, row over row, darker towards the bottom."""
    R0 = 0.62
    parts = {}
    bronze = mat('bronze', '#7E3A12', 0.45, 1.0)
    for k in range(4):
        with Made() as g:
            for q, r in enumerate((R0, R0 * 0.74, R0 * 0.48, R0 * 0.22)):
                hide(cyl('d', (0, 0, -90), r, 0.05, red[min(3, min(k, 2) + (q % 2))], 64, rot=(PI / 2, 0, 0), b=0.008))
                hide(torus('t', r - 0.006, 0.011, satin if k < 2 else bronze, (0, 0, 0), 64))
        parts[k] = g.objs
    for row in range(13):
        z = -0.42 - row * 0.285
        y = 0.62 - row * 0.085
        if row > 1:  # nothing shows between the fans
            box('back', (0, y + 0.045, z - 0.30), (10, 0.02, 0.62), red[min(4, 1 + row // 2)])
        for i in range(-7, 8):
            x = i * R0 * 1.72 + (R0 * 0.86 if row % 2 else 0)
            top = -0.50 + 0.42 * (abs(x) / 3.4) ** 1.5
            if z > top or abs(x) > 4.6:
                continue
            for n, o in enumerate(parts[min(3, row // 2)]):
                k = n // 2
                if o.type == 'MESH':
                    inst(o, (x, y - k * 0.016, z), (PI / 2, 0, 0))
                else:
                    inst(o, (x, y - k * 0.016 - 0.028, z))


def ring(red, gold):
    c = (0, 0.95, 1.27)
    cyl('disc', c, 1.62, 0.16, paper('disc', '#DB2320'), 128, rot=(PI / 2, 0, 0), b=0.02)
    cyl('disc2', (0, 0.90, 1.27), 1.40, 0.16, paper('disc2', '#EC3A28'), 128, rot=(PI / 2, 0, 0), b=0.02)
    torus('ring', 1.66, 0.052, gold, (0, 0.88, 1.27), 160)
    torus('ring2', 1.41, 0.014, gold, (0, 0.80, 1.27), 128)
    for i in range(24):
        a = 2 * PI * i / 24
        sphere('stud', (1.53 * math.cos(a), 0.86, 1.27 + 1.53 * math.sin(a)), 0.026, gold, 14, 8)


def words(gold):
    """大年初一 in golden brush strokes, standing in front of the waves."""
    face = mat('face', '#FFE0A0', 0.34, emit='#FFBE4E', power=1.15, coat=0.5)
    k = 0.96
    for i, ch in enumerate('大年初一'):
        g = shape(ch, 'brush')
        x, y, z = at(176 + (i - 1.5) * 57, 202.5, -1.9)
        mid = (g.bounds[1] + g.bounds[3]) / 2 if ch != '一' else 0.36
        turn = -0.03 * (i - 1.5)
        solid('word', g.buffer(0.046), gold, 0.11, 0.030, loc=(x, y, z - mid * k), rot=(PI / 2, 0, turn), size=k)
        flat('face', g.buffer(0.018), face, (x, y - 0.1125, z - mid * k), (PI / 2, 0, turn), k)


def lantern(px, py, r, depth, ch, gold, top):
    """A silk lantern with golden ribs, lit from inside. top: where its string ends."""
    x, y, z = at(px, py, depth)
    silk = mat('silk', '#D5130F', 0.40, emit='#FF2A0C', power=0.62, coat=0.25)
    prof = [(r * max(0.36, math.sin(t) ** 0.72), -r * 0.80 * math.cos(t)) for t in np.linspace(0.12, PI - 0.12, 30)]
    lathe('silk', prof, silk, 120, (x, y, z), wobble=lambda a, h: 1 - 0.045 * abs(math.cos(a * 8)))
    for j in range(16):
        a = 2 * PI * (j + 0.5) / 16
        tube('rib', [(x + q * 1.004 * math.cos(a), y + q * 1.004 * math.sin(a), z + h) for q, h in prof], 0.0085 * r / 0.5, gold, res=4)
    for s in (-1, 1):
        lathe('cap', [(0, 0), (r * 0.40, 0), (r * 0.42, r * 0.03), (r * 0.38, r * 0.12), (r * 0.30, r * 0.15), (0, r * 0.15)], gold, 48, (x, y, z + s * r * 0.79), (0 if s > 0 else PI, 0, 0))
    tube('string', [(x, y, z + r * 0.9), (x, y, max(top, z + r * 0.95))], 0.0085, gold, res=4)
    sphere('knot', (x, y, z - r * 1.06), r * 0.10, gold, 20, 12)
    tas = mat('tassel', '#E0261C', 0.7)
    for j in range(26):
        a = 2.399963 * j
        q = r * 0.10 * math.sqrt(j / 26)
        tube('t', [(x + q * 0.6 * math.cos(a), y + q * 0.6 * math.sin(a), z - r * 1.10), (x + q * 1.5 * math.cos(a), y + q * 1.5 * math.sin(a), z - r * (1.85 + 0.05 * math.sin(j)))], 0.010 * r / 0.5, tas, res=2)
    if ch:
        g = shape(ch, 'brush').buffer(0.012)
        k = r * 0.92
        solid('mark', g, gold, 0.022, 0.009, loc=(x, y - r * 1.03, z - (g.bounds[1] + g.bounds[3]) / 2 * k), rot=(PI / 2, 0, 0), size=k)
    light('POINT', (x + 0.1, y - r * 2.0, z - r * 0.2), 14 * (r / 0.5) ** 2, '#FF6A38', size=0.35)


def blossoms(R):
    """A plum branch from the right, and a small one on the left."""
    bark, petal, deep = mat('bark', '#3E1A12', 0.8), mat('petal', '#FFD9DE', 0.55, sss=0.2, sss_scale=0.05), mat('bud', '#F2577A', 0.5)
    yellow = mat('stamen', '#FFC53A', 0.4)
    P = lambda x, y, d=-0.5: Vector(at(x, y, d))
    tube('b1', [P(362, 40), P(334, 52), P(306, 56), P(280, 66), P(262, 64)], 0.050, bark, smooth=True, taper=[1.5, 1.2, 0.9, 0.6, 0.3])
    tube('b2', [P(334, 52), P(326, 74), P(334, 92)], 0.030, bark, smooth=True, taper=[1.2, 0.8, 0.4])
    tube('b3', [P(306, 56), P(290, 44), P(272, 42)], 0.026, bark, smooth=True, taper=[1.2, 0.8, 0.4])
    tube('b4', [P(-10, 208, -0.7), P(18, 192, -0.7), P(38, 190, -0.7), P(52, 178, -0.7)], 0.040, bark, smooth=True, taper=[1.4, 1.1, 0.7, 0.4])
    tube('b5', [P(18, 192, -0.7), P(26, 176, -0.7), P(24, 166, -0.7)], 0.026, bark, smooth=True, taper=[1.2, 0.8, 0.4])
    with Made() as g:
        for i in range(5):
            a = 2 * PI * i / 5
            o = sphere('pt', (0.115 * math.cos(a), 0, 0.115 * math.sin(a)), 0.098, petal, 20, 12, (1, 0.34, 1), (0, 0, 0))
            o.rotation_euler = (0.0, 0, 0)
        sphere('co', (0, -0.030, 0), 0.034, deep, 14, 8, (1, 0.6, 1))
        for i in range(9):
            a = 2 * PI * i / 9
            tube('st', [(0, -0.03, 0), (0.075 * math.cos(a), -0.075, 0.075 * math.sin(a))], 0.0045, yellow, res=2)
            sphere('an', (0.078 * math.cos(a), -0.078, 0.078 * math.sin(a)), 0.0125, yellow, 8, 6)
    for o in g.objs:
        hide(o)
    def bloom(p, k):
        t = Matrix.Translation(p) @ Euler((R.uniform(-0.5, 0.35), R.uniform(0, 6.28), R.uniform(-0.45, 0.45))).to_matrix().to_4x4() @ Matrix.Scale(k, 4)
        bpy.context.view_layer.update()
        for o in g.objs:
            c = link(bpy.data.objects.new(o.name, o.data))
            c.matrix_world = t @ o.matrix_world
    for x, y, d, k in ((262, 64, -0.62, 1.05), (283, 60, -0.66, 0.85), (322, 47, -0.66, 1.15), (334, 78, -0.62, 0.95), (344, 62, -0.7, 0.8), (272, 42, -0.6, 0.8), (18, 188, -0.85, 1.15), (50, 178, -0.85, 1.0), (25, 166, -0.82, 0.8), (34, 194, -0.9, 0.75)):
        bloom(P(x, y, d), k)
    for x, y, d in ((292, 47, -0.55), (301, 53, -0.55), (331, 92, -0.52), (254, 60, -0.5), (41, 183, -0.75), (12, 200, -0.75), (30, 172, -0.75)):
        sphere('bud', P(x, y, d), 0.045, deep, 14, 10)
    for x, y, d, k in ((226, 40, -1.5, 0.8), (126, 50, -1.2, 0.7), (244, 150, -1.6, 0.8), (62, 146, -1.5, 0.75), (330, 160, -1.3, 0.8), (112, 172, -2.0, 0.6)):  # petals in the air
        o = sphere('fall', P(x, y, d), 0.098 * k, petal, 18, 10, (1, 0.25, 1.15))
        o.rotation_euler = (R.uniform(-1, 1), R.uniform(0, 6), R.uniform(-1, 1))


def ingot(gold, loc, k, turn):
    """元寶"""
    v, f = [], []
    n, m = 40, 14
    for i in range(m + 1):
        t = i / m
        for j in range(n):
            a = 2 * PI * j / n
            c, s = math.cos(a), math.sin(a)
            rx, ry = 0.30 + 0.30 * t ** 0.8, 0.17 + 0.13 * t ** 0.8
            lift = 0.30 * t * t * abs(c) ** 2.6
            v.append((rx * c * (1 + 0.10 * t * abs(c) ** 4), ry * s, 0.26 * t + lift))
    for i in range(m):
        f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    f.append(tuple(reversed(range(n))))
    f.append(tuple(m * n + j for j in range(n)))
    with Made() as g:
        o = mesh('ingot', v, f, gold, True)
        bevel(o, 0.012, 2, 0.9)
        sphere('dome', (0, 0, 0.25), 0.27, gold, 32, 18, (1.0, 0.80, 0.85))
    group(g.objs, loc, (0.12, 0, turn), k)


def treasure(gold, R):
    """Ingots, coins and red envelopes at both ends of the words."""
    ingot(gold, at(28, 248, -1.7), 0.80, 0.35)
    ingot(gold, at(326, 248, -1.7), 0.84, -0.30)
    env = mat('env', '#D31A1C', 0.42, coat=0.3)
    for x, y, a, d in ((38, 212, 0.20, -1.2), (318, 212, -0.24, -1.2)):
        with Made() as g:
            box('e', (0, 0, 0), (0.62, 0.05, 0.92), env, 0.018)
            torus('c', 0.155, 0.013, gold, (0, -0.032, 0.02), 48)
            q = shape('福', 'brush').buffer(0.01)
            solid('f', q, gold, 0.012, 0.005, loc=(0, -0.034, 0.02 - (q.bounds[1] + q.bounds[3]) / 2 * 0.22), rot=(PI / 2, 0, 0), size=0.22)
            tube('l', [(-0.31, -0.030, 0.28), (0, -0.032, 0.14 + 0.09), (0.31, -0.030, 0.28)], 0.008, gold, res=4, smooth=True)
        group(g.objs, at(x, y, d), (-0.10, a, 0))
    coin = [None]
    def coin_at(p, rot, k=1.0):
        with Made() as g:
            cyl('c', (0, 0, 0), 0.16, 0.035, gold, 40, b=0.008)
            torus('r', 0.140, 0.010, gold, (0, 0, 0), 40).rotation_euler = (PI / 2, 0, 0)
            box('h', (0, 0, 0.0), (0.075, 0.075, 0.046), mat('hole', '#7A1A08', 0.6))
        group(g.objs, p, rot, k)
    for x, y, d in ((66, 252, -2.0), (84, 251, -1.9), (12, 234, -1.5), (290, 252, -2.0), (272, 251, -1.9), (344, 236, -1.5)):
        coin_at(at(x, y, d), (R.uniform(0.7, 1.3), R.uniform(-0.5, 0.5), R.uniform(0, 3)), R.uniform(0.85, 1.05))


def flakes(gold, R):
    f0 = hide(box('flake', (0, 0, -90), (0.055, 0.004, 0.038), gold))
    n = 0
    while n < 74:
        x, y = R.uniform(4, 348), R.uniform(30, 200)
        if y < 36 and (x < 90 or x > 220) or math.hypot(x - 176, y - 125) < 62:
            continue
        inst(f0, at(x, y, R.uniform(-3.0, 0.5)), (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)), R.uniform(0.6, 1.25))
        n += 1


def goat(gold, R):
    """Woolly, with curled golden horns, a red scarf and a bell; its hooves rest on the words."""
    wool = mat('wool', '#FFF6E8', 0.78, sss=0.22, sss_radius=(1.0, 0.75, 0.55), sss_scale=0.07, sheen=0.5, spec=0.2)
    n = Nodes(wool)
    c = n('TexCoord').outputs['Object']
    h = n('TexNoise', Vector=c, Scale=5.5, Detail=6.0, Roughness=0.62, Distortion=1.4).outputs[0]
    n.set(bsdf(wool), 'Normal', n.bump(h, 0.55, 0.05))
    skin = mat('skin', '#FFE3C8', 0.52, sss=0.25, sss_radius=(1.0, 0.5, 0.35), sss_scale=0.08, spec=0.35)
    w0 = [hide(sphere(f'curl{i}', (0, 0, -90), 1, wool, 24, 14)) for i in range(3)]
    def fluff(c, rx, ry, rz, count, r, lo=-1.0, keep=None):
        for i in range(count):
            z = 1 - 2 * (i + 0.5) / count
            if z < lo:
                continue
            q = math.sqrt(1 - z * z)
            a = i * 2.399963
            p = Vector((c[0] + rx * q * math.cos(a), c[1] + ry * q * math.sin(a), c[2] + rz * z))
            if keep and not keep(p):
                continue
            s = r * R.uniform(0.82, 1.18)
            inst(w0[i % 3], p, (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)), (s, s * R.uniform(0.85, 1.0), s * R.uniform(0.85, 1.0)))
    # body, shoulders
    sphere('body', (0, 0.02, 0.22), 1, wool, 48, 28, (0.84, 0.60, 0.86))
    fluff((0, 0.02, 0.22), 0.86, 0.62, 0.86, 210, 0.175)
    # head: ball and muzzle melted into one
    hd = Vector((0, -0.62, 1.26))
    parts = [(hd, (0.50, 0.44, 0.50)), (hd + Vector((0, -0.30, -0.17)), (0.29, 0.24, 0.215)), (hd + Vector((0, -0.08, -0.22)), (0.40, 0.36, 0.30))]
    v, f = [], []
    for p, s in parts:
        o = sphere('tmp', (0, 0, 0), 1, None, 48, 28)
        k = len(v)
        v += [(p.x + q.co.x * s[0], p.y + q.co.y * s[1], p.z + q.co.z * s[2]) for q in o.data.vertices]
        f += [tuple(k + i for i in q.vertices) for q in o.data.polygons]
        bpy.data.objects.remove(o)
    head = mesh('head', v, f, skin, True)
    m = head.modifiers.new('r', 'REMESH')
    m.mode, m.voxel_size, m.use_smooth_shade = 'VOXEL', 0.022, True
    m = head.modifiers.new('s', 'SMOOTH')
    m.factor, m.iterations = 0.6, 26
    # wool on the head and round the face
    fluff(hd + Vector((0, 0.10, 0.10)), 0.47, 0.42, 0.47, 90, 0.150, keep=lambda p: p.y > hd.y - 0.10 or p.z > hd.z + 0.44)
    for x, y, z, r in ((0, -0.36, 0.47, 0.155), (-0.15, -0.31, 0.50, 0.140), (0.15, -0.31, 0.50, 0.140), (0.07, -0.41, 0.37, 0.095), (-0.08, -0.40, 0.385, 0.10), (0, -0.20, 0.60, 0.16), (-0.22, -0.18, 0.55, 0.13), (0.22, -0.18, 0.55, 0.13)):
        inst(w0[0], hd + Vector((x, y, z)), (x * 9, y * 7, z * 5), r)
    # eyes, cheeks, nose, mouth, beard
    black, shine = mat('eye', '#120A08', 0.06, coat=1.0, coat_rough=0.02), emission('shine', '#FFFFFF', 2.6)
    blush, nose = mat('blush', '#FF9C8C', 0.6, sss=0.2), mat('nose', '#C96A5E', 0.35, coat=0.3)
    for s in (-1, 1):
        e = hd + Vector((s * 0.215, -0.392, 0.035))
        sphere('eye', e, 0.088, black, 40, 24, (0.92, 0.62, 1.16), (0, 0, s * 0.42))
        sphere('hi', e + Vector((-0.024, -0.054, 0.045)), 0.0215, shine, 14, 10, (1, 0.6, 1))
        sphere('hi2', e + Vector((0.030, -0.050, -0.040)), 0.010, shine, 12, 8, (1, 0.6, 1))
        sphere('blush', hd + Vector((s * 0.325, -0.315, -0.135)), 0.085, blush, 32, 18, (1.0, 0.30, 0.68), (0, 0, s * 0.72))
        tube('brow', [hd + Vector((s * 0.15, -0.445, 0.195)), hd + Vector((s * 0.215, -0.432, 0.222)), hd + Vector((s * 0.28, -0.395, 0.200))], 0.0125, mat('brow', '#B98A5E', 0.7), smooth=True)
        # ears
        c = hd + Vector((s * 0.60, -0.02, -0.02))
        sphere('ear', c, 1, skin, 32, 18, (0.255, 0.075, 0.115), (0.12, s * 0.42, s * 0.25))
        sphere('ear2', c + Vector((s * 0.012, -0.050, -0.004)), 1, blush, 32, 18, (0.185, 0.040, 0.066), (0.12, s * 0.42, s * 0.25))
        # horns
        pts, tp = [], []
        for i in range(150):
            t = i / 149
            a = math.radians(118 - 415 * t)
            r = 0.300 * (1 - 0.66 * t)
            pts.append((hd.x + s * (0.475 + r * math.cos(a) + 0.02 * t), hd.y + 0.03 - 0.34 * t, hd.z + 0.335 + r * math.sin(a)))
            tp.append((1 - 0.80 * t ** 1.2) * (1 + 0.085 * math.cos(t * 2 * PI * 17)))
        tube('horn', pts, 0.112, gold, res=16, taper=tp)
        # front legs and hooves
        leg = [(s * 0.40, -0.52, 0.30), (s * 0.43, -0.95, 0.12), (s * 0.44, -1.36, -0.02), (s * 0.44, -1.56, -0.135)]
        tube('leg', leg, 0.118, skin, res=14, smooth=True)
        fluff((s * 0.41, -0.66, 0.22), 0.17, 0.17, 0.17, 16, 0.115)
        lathe('hoof', [(0, -0.085), (0.118, -0.085), (0.136, -0.06), (0.130, 0.045), (0.118, 0.075), (0, 0.075)], mat('hoof', '#5A3020', 0.35, coat=0.4), 32, (s * 0.44, -1.60, -0.185), (0.35, 0, 0))
    lathe('nose', [(0, -0.030), (0.030, -0.022), (0.060, 0.010), (0.050, 0.030), (0, 0.036)], nose, 32, hd + Vector((0, -0.545, -0.085)), (0.25, 0, 0)).scale = (1, 0.62, 1)
    y = -0.548
    mouth = mat('mouth', '#8A4538', 0.6)
    tube('m0', [hd + Vector((0, y, -0.112)), hd + Vector((0, y, -0.165))], 0.0085, mouth)
    for s in (-1, 1):
        tube('m', [hd + Vector((0, y, -0.165)), hd + Vector((s * 0.045, y + 0.012, -0.196)), hd + Vector((s * 0.095, y + 0.040, -0.186)), hd + Vector((s * 0.125, y + 0.070, -0.160))], 0.0085, mouth, smooth=True)
    for x, z, r in ((0, -0.400, 0.062), (-0.038, -0.372, 0.052), (0.038, -0.372, 0.052), (0.004, -0.462, 0.043)):
        inst(w0[1], hd + Vector((x, -0.355, z)), (x * 5, 0, 0), (r, r * 0.8, r * 1.25))
    # scarf and bell
    red = mat('scarf', '#A80610', 0.85, spec=0.2, sheen=0.15)
    n = Nodes(red)
    c = n('TexCoord').outputs['Object']
    h = n('TexWave', {'bands_direction': 'Z'}, Vector=c, Scale=16.0).outputs[0]
    n.set(bsdf(red), 'Normal', n.bump(h, 0.25, 0.02))
    tube('scarf', [(0.455 * math.cos(a), -0.40 + 0.44 * math.sin(a), 0.78 + 0.055 * math.sin(a)) for a in np.linspace(0, 2 * PI, 49)[:-1]], 0.108, red, closed=True, res=14)
    b = (0, -0.965, 0.625)
    sphere('bell', b, 0.128, gold, 40, 24)
    torus('bellr', 0.131, 0.0125, gold, b, 40).rotation_euler = (0, 0, 0)
    box('slit', (0, b[1] - 0.105, b[2] - 0.062), (0.020, 0.07, 0.075), black)
    sphere('slot', (0, b[1] - 0.118, b[2] - 0.022), 0.022, black, 14, 10)
    lathe('loop', [(0.0, 0), (0.04, 0), (0.04, 0.05), (0, 0.05)], gold, 20, (0, b[1], b[2] + 0.115))
