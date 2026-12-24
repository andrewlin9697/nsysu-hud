"""12/25: a snow globe on a dark table at night, with the lighthouse of 西子灣 lit inside."""
import numpy as np

from festival_kit import *
from festival_type import shape, solid

GLOBE = Vector((0, 0, 2.08))
RAD = 1.72


def lights_behind():
    """Out of focus: a Christmas tree on the left, a string of lights on the right. 16 × 16 units."""
    n = 1600
    r = np.random.default_rng(11)
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32)
    x, z = X / 100 - 8, 13 - Y / 100
    t = np.clip((z - 0.2) / 7, 0, 1)[..., None]
    a = np.array(lin('#1B1420')) * (1 - t) + np.array(lin('#0A1228')) * t
    a = a * 0.40 + np.array(lin('#23406E')) * (0.27 * np.exp(-((x - 0.4) / 2.6) ** 2 - ((z - 3.4) / 2.0) ** 2))[..., None]
    # the tree is only a darker, greener shape
    w = np.clip((6.6 - z) / 6.0, 0, 1) * 2.7
    tree = np.clip((w - np.abs(x + 4.6)) / 2.0 + 0.5, 0, 1)[..., None]
    tree = tree * tree * (3 - 2 * tree)
    a = a * (1 - 0.6 * tree) + np.array(lin('#0F2A1C')) * 0.20 * tree
    def disc(cx, cz, rad, c, p):
        i0, i1, j0, j1 = int((13 - cz - rad) * 100) - 3, int((13 - cz + rad) * 100) + 3, int((cx - rad + 8) * 100) - 3, int((cx + rad + 8) * 100) + 3
        i0, j0 = max(i0, 0), max(j0, 0)
        d = np.hypot(x[i0:i1, j0:j1] - cx, z[i0:i1, j0:j1] - cz) / rad
        k = np.clip((1 - d) * rad * 100 / 2.2, 0, 1) * (0.72 + 0.42 * d ** 5)
        a[i0:i1, j0:j1] += k[..., None] * np.array(lin(c)) * p
    warm = ['#FF9A30', '#FFAE4A', '#FF8420', '#FFC070']
    for i in range(46):
        z_ = r.uniform(0.5, 6.2)
        half = (6.6 - z_) / 6.0 * 2.5
        c = r.choice(warm) if r.random() < 0.72 else r.choice(['#FF4A3A', '#46C87A', '#5AA0FF'])
        disc(-4.6 + r.uniform(-half, half), z_, r.uniform(0.17, 0.30), c, r.uniform(0.22, 0.75))
    for s, (x0, x1, top, dip) in enumerate(((1.4, 7.4, 6.9, 1.5), (1.9, 7.2, 5.0, 1.25), (2.2, 7.4, 3.0, 0.8))):
        for i in range(11):
            u = (i + r.uniform(-0.15, 0.15)) / 10
            disc(x0 + (x1 - x0) * u, top - dip * 4 * u * (1 - u) + r.uniform(-0.08, 0.08), r.uniform(0.20, 0.31), r.choice(warm), r.uniform(0.22, 0.70))
    return a


def wood(name, a, b, scale=1.0, rough=0.3, coat=0.25, axis=(0.5, 6.0, 6.0)):
    m = mat(name, a, rough, coat=coat, coat_rough=0.12)
    n = Nodes(m)
    c = n('TexCoord').outputs['Object']
    p = n('Mapping', Vector=c, Scale=[q * scale for q in axis]).outputs[0]
    g = n('TexNoise', Vector=p, Scale=2.2, Detail=9.0, Roughness=0.62, Distortion=1.1).outputs[0]
    f = n('TexNoise', Vector=n('Mapping', Vector=c, Scale=[q * scale * 5 for q in axis]).outputs[0], Scale=3.0, Detail=4.0).outputs[0]
    h = n.math('ADD', n.math('MULTIPLY', g, 0.75), n.math('MULTIPLY', f, 0.25))
    s = bsdf(m)
    n.set(s, 'Base Color', n.ramp(h, [(0.30, a), (0.52, b), (0.72, a)]))
    n.set(s, 'Roughness', n.math('ADD', n.math('MULTIPLY', h, 0.28), rough - 0.12))
    n.set(s, 'Normal', n.bump(h, 0.12, 0.02))
    return m


def snow_mat():
    m = mat('snow', '#F2F6FF', 0.55, sss=0.25, sss_radius=(0.5, 0.7, 1.0), sss_scale=0.06, spec=0.35)
    n = Nodes(m)
    c = n('TexCoord').outputs['Object']
    h = n.math('ADD', n('TexNoise', Vector=c, Scale=9.0, Detail=5.0).outputs[0], n.math('MULTIPLY', n('TexNoise', Vector=c, Scale=70.0, Detail=2.0).outputs[0], 0.25))
    n.set(bsdf(m), 'Normal', n.bump(h, 0.35, 0.03))
    return m


def build(tmp):
    reset('#0B1430', 0.35)
    R = random.Random(5)
    camera((0, -13, 2.83), (0, 0, 0.93), lens=66.5)
    screen('back', float_picture('back', lights_behind(), 1.0, tmp), -8, 8, -3, 13, 7)

    # ---- table
    plank = wood('plank', '#1C0E08', '#4A2917', 0.55, 0.30, 0.35)
    for i in range(8):
        o = box('plank', (R.uniform(-3, 3), -6.3 + i * 1.95, -0.1), (30, 1.93, 0.2), plank, 0.015, 2)

    # ---- the glass ball and its foot
    snow = snow_mat()
    gold = mat('gold', '#F2B650', 0.20, 1.0)
    brass = mat('brass', '#D9A04A', 0.26, 1.0)
    dark = wood('foot', '#2A120A', '#5E2C18', 1.4, 0.26, 0.6, (1.2, 1.2, 9.0))
    glass = ball_glass('glass', gain=1.0)
    sphere('ball', GLOBE, RAD, glass, 128, 72)
    lathe('foot', [(0, 0), (1.50, 0), (1.54, 0.03), (1.54, 0.10), (1.50, 0.14), (1.42, 0.17), (1.34, 0.24), (1.27, 0.36), (1.24, 0.50), (1.25, 0.58), (1.20, 0.63), (0, 0.63)], dark, 128)
    lathe('ring', [(1.17, 0.62), (1.21, 0.62), (1.225, 0.65), (1.22, 0.70), (1.17, 0.73), (1.10, 0.76), (1.02, 0.80), (0.98, 0.84), (0.94, 0.84)], brass, 128)
    tube('bead', [(1.505 * math.cos(q), 1.505 * math.sin(q), 0.155) for q in np.linspace(0, 2 * PI, 97)[:-1]], 0.022, brass, closed=True, res=8)

    # ---- the ground inside: a bowl of snow with a knoll on the left
    def ground(x, y):
        d = math.hypot((x + 0.52) / 0.62, (y - 0.18) / 0.60)
        e = math.hypot((x - 0.62) / 0.55, (y - 0.05) / 0.5)
        return GLOBE.z - 1.00 + 0.36 * math.exp(-d ** 2.4) + 0.10 * math.exp(-e * e) + 0.022 * math.sin(3.1 * x + 1) * math.cos(2.7 * y) - 0.10 * (x * x + y * y) / 2
    v, f, seg = [(0, 0, ground(0, 0))], [], 160
    rim = 1.375
    rings = [rim * (i / 60) for i in range(1, 61)]
    for r in rings:
        v += [(r * math.cos(2 * PI * j / seg), r * math.sin(2 * PI * j / seg), ground(r * math.cos(2 * PI * j / seg), r * math.sin(2 * PI * j / seg))) for j in range(seg)]
    for i in range(1, 9):  # down along the glass
        for j in range(seg):
            x, y, z = v[1 + 59 * seg + j]
            q = z + (0.80 - z) * i / 8
            k = math.sqrt(max(0, (RAD - 0.03) ** 2 - (q - GLOBE.z) ** 2))
            v.append((k * math.cos(2 * PI * j / seg), k * math.sin(2 * PI * j / seg), q))
    f += [(0, 1 + j, 1 + (j + 1) % seg) for j in range(seg)]
    for i in range(67):
        f += [(1 + i * seg + j, 1 + (i + 1) * seg + j, 1 + (i + 1) * seg + (j + 1) % seg, 1 + i * seg + (j + 1) % seg) for j in range(seg)]
    mesh('ground', v, f, snow, True)

    lighthouse(-0.50, 0.16, ground, snow, R)
    fir(0.64, 0.02, ground, snow, gold, R)
    snowman(0.10, -0.80, ground, snow, R)
    sign(-0.66, -0.86, ground, snow)
    flake = emission('flake', '#EAF2FF', 1.1)
    f0 = hide(sphere('flake', (0, 0, -5), 1, flake, 8, 6))
    n = 0
    while n < 230:
        p = Vector([R.uniform(-RAD, RAD) for _ in range(3)])
        q = GLOBE + p
        if p.length < RAD - 0.06 and q.z > ground(q.x, q.y) + 0.05:
            o = inst(f0, q, scale=R.uniform(0.0055, 0.0155))
            o.visible_shadow = False
            n += 1

    letters(gold, snow, R)
    around(snow, gold, R)

    # ---- light
    window(tmp)
    light('AREA', (5.5, -4.5, 5.0), 150, '#FFB26B', (0, -0.6, 1.0), 2.4)
    light('AREA', (-5.5, 4.5, 5.0), 260, '#6E9CFF', (0, 0, 2.0), 3.0)
    light('AREA', (4.5, 4.0, 4.0), 90, '#FF9E5A', (0, 0, 2.0), 2.0)
    light('SPOT', (-1.2, -5.0, 8.0), 620, '#FFF1DC', (0, 0, 2.0), 0.25, angle=23, blend=0.7)


def window(tmp):
    """Four panes, only seen as a mirror image in the glass, the gold and the varnish."""
    m = emission('pane', '#DCE8FF', 4.6)
    c = Vector((-5.2, -7.5, 6.8))
    d = (GLOBE - c).normalized()
    r = d.cross(Vector((0, 0, 1))).normalized()
    u = r.cross(d)
    for i in (-1, 1):
        for j in (-1, 1):
            p = c + r * i * 0.92 + u * j * 1.15
            o = mesh('pane', [p + r * a * 0.84 + u * b * 1.06 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], m)
            o.visible_camera = o.visible_shadow = False


def lighthouse(cx, cy, ground, snow, R):
    """White, eight-sided, black dome, with the keeper's house: 高雄燈塔, as seen from 西子灣."""
    z = ground(cx, cy) - 0.02
    white = mat('white', '#F4F0E6', 0.55)
    black = mat('black', '#0E1013', 0.25, coat=0.5)
    lamp = emission('lamp', '#FFD48A', 34)
    lit = emission('lit', '#FFB858', 5.0)
    P = lambda name, prof, m, seg=8: lathe(name, prof, m, seg, (cx, cy, z), (0, 0, PI / 8), smooth=False)
    bevel(P('tower', [(0, 0), (0.265, 0), (0.265, 0.07), (0.235, 0.09), (0.165, 0.98), (0.19, 1.01), (0.215, 1.05), (0, 1.05)], white), 0.006, 2, 0.3)
    P('deck', [(0, 1.05), (0.235, 1.05), (0.235, 1.075), (0, 1.075)], white)
    lathe('drum', [(0, 1.07), (0.115, 1.07), (0.115, 1.13), (0, 1.13)], white, 32, (cx, cy, z))
    lathe('lampglass', [(0, 1.13), (0.095, 1.13), (0.095, 1.29), (0, 1.29)], lamp, 24, (cx, cy, z))
    for i in range(8):
        a = 2 * PI * i / 8
        cyl('bar', (cx + 0.108 * math.cos(a), cy + 0.108 * math.sin(a), z + 1.21), 0.0065, 0.17, black, 8)
    lathe('dome', [(0.0, 1.285), (0.135, 1.285), (0.138, 1.30)] + [(0.128 * math.cos(t), 1.30 + 0.125 * math.sin(t)) for t in np.linspace(0, PI / 2 * 0.96, 12)] + [(0.0, 1.426)], black, 40, (cx, cy, z))
    sphere('knob', (cx, cy, z + 1.445), 0.026, black, 16, 10)
    cyl('rod', (cx, cy, z + 1.52), 0.005, 0.14, black, 8)
    lathe('cap', [(0.092, 1.394), (0.075, 1.418), (0.045, 1.437), (0.0, 1.446)], snow, 32, (cx, cy, z))
    # railing
    for k in (1.12, 1.16):
        tube('rail', [(cx + 0.222 * math.cos(q), cy + 0.222 * math.sin(q), z + k) for q in np.linspace(0, 2 * PI, 33)[:-1]], 0.0045, black, closed=True)
    for i in range(16):
        a = 2 * PI * i / 16
        cyl('post', (cx + 0.222 * math.cos(a), cy + 0.222 * math.sin(a), z + 1.115), 0.0045, 0.09, black, 6)
    # windows and door, on the side facing the viewer
    for h in (0.40, 0.72):
        r = 0.235 + (0.165 - 0.235) * (h - 0.09) / 0.89
        box('win', (cx, cy - r * math.cos(PI / 8) - 0.002, z + h), (0.055, 0.02, 0.085), lit, 0)
        box('frame', (cx, cy - r * math.cos(PI / 8) - 0.004, z + h - 0.05), (0.075, 0.03, 0.012), white, 0)
    box('door', (cx, cy - 0.225, z + 0.15), (0.095, 0.02, 0.17), mat('door', '#7A1C16', 0.4), 0.004)
    # a wreath over the door, and a string of lights winding up the tower
    green = mat('wreath', '#1F5A2C', 0.7)
    w = Vector((cx, cy - 0.245, z + 0.275))
    for i in range(26):
        a = 2 * PI * i / 26
        sphere('leaf', w + Vector((0.046 * math.cos(a), R.uniform(-0.006, 0.006), 0.046 * math.sin(a))), 0.0145, green, 8, 6)
    red = mat('ribbon', '#D3121C', 0.35)
    for s in (-1, 1):
        sphere('bow', w + Vector((s * 0.022, -0.016, -0.046)), 0.017, red, 12, 8, (1.25, 0.6, 0.8), (0, s * 0.5, 0))
    bulb = emission('tiny', '#FFC060', 26)
    b0 = hide(sphere('tiny', (0, 0, -5), 0.0115, bulb, 10, 8))
    pts = []
    for q in np.linspace(0, 1, 150):
        h = 0.33 + q * 0.62
        r = 0.235 + (0.165 - 0.235) * (h - 0.09) / 0.89 + 0.012
        a = 1.2 + q * 2 * PI * 3.2
        k = math.cos(PI / 8) / math.cos((a % (PI / 4)) - PI / 8)
        pts.append((cx + r * k * math.cos(a), cy + r * k * math.sin(a), z + h))
    tube('wire', pts, 0.0035, mat('wirem', '#1B2A1E', 0.6), res=4)
    for p in pts[::4]:
        inst(b0, p)
    # keeper's house, half behind the tower
    hx, hy = cx - 0.44, cy + 0.02
    hz = ground(hx, hy) - 0.05
    box('house', (hx, hy, hz + 0.17), (0.44, 0.34, 0.34), white, 0.004)
    t = 0.05
    for s in (-1, 1):
        v = [(-0.27, 0, 0.21), (0.27, 0, 0.21), (0.27, s * 0.225, 0), (-0.27, s * 0.225, 0)]
        v += [(x, y * 1.02, q + t) for x, y, q in v]
        o = mesh('roof', v, BOXF if s < 0 else [tuple(reversed(q)) for q in BOXF], snow, loc=(hx, hy, hz + 0.325))
        bevel(o, 0.022, 3)
    mesh('gable', [(x, y, q) for x in (-0.219, 0.219) for y, q in ((-0.165, 0), (0.165, 0), (0, 0.165))], [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], white, loc=(hx, hy, hz + 0.335))
    for x in (-0.12, 0.05):
        box('hw', (hx + x, hy - 0.171, hz + 0.19), (0.085, 0.012, 0.105), lit)
        box('hb', (hx + x, hy - 0.178, hz + 0.19), (0.008, 0.012, 0.105), white)
        box('hb', (hx + x, hy - 0.178, hz + 0.19), (0.085, 0.012, 0.008), white)
    box('chim', (hx - 0.12, hy + 0.06, hz + 0.56), (0.07, 0.07, 0.16), mat('brick', '#7A3A2A', 0.8), 0.004)
    # the beam, both ways, ending at the glass
    m = glow('beam', '#FFDFA6', 0.95)
    o = Vector((cx, cy, z + 1.21))
    for ang, tilt in ((-0.42, 0.055), (PI - 0.42, 0.045)):
        d = Vector((math.cos(ang), math.sin(ang), tilt)).normalized()
        c = o - GLOBE
        far = -c.dot(d) + math.sqrt(c.dot(d) ** 2 - c.length_squared + (RAD - 0.03) ** 2)
        u = d.cross(Vector((0, 0, 1))).normalized()
        k = d.cross(u)
        v, f, fade = [], [], []
        for i in range(25):
            s = i / 24
            rad = 0.05 + 0.17 * s * far
            for j in range(40):
                a = 2 * PI * j / 40
                v.append(o + d * (0.10 + (far - 0.10) * s) + (u * math.cos(a) + k * math.sin(a)) * rad)
                fade.append((1 - s) ** 1.5 * 0.95 + 0.05)
        for i in range(24):
            f += [(i * 40 + j, i * 40 + (j + 1) % 40, (i + 1) * 40 + (j + 1) % 40, (i + 1) * 40 + j) for j in range(40)]
        b = mesh('beam', v, f, m, True)
        at = b.data.attributes.new('fade', 'FLOAT', 'POINT')
        at.data.foreach_set('value', fade)
        b.visible_shadow = False
    light('POINT', o + Vector((0.0, -0.2, 0.05)), 7, '#FFC36B', size=0.06)


def star_mesh(name, r, m, depth=0.05):
    v = [(0, -depth, 0), (0, depth, 0)]
    for i in range(10):
        a = PI / 2 + i * PI / 5
        k = r if i % 2 == 0 else r * 0.42
        v.append((k * math.cos(a), 0, k * math.sin(a)))
    f = []
    for i in range(10):
        j = (i + 1) % 10
        f += [(0, 2 + j, 2 + i), (1, 2 + i, 2 + j)]
    return mesh(name, v, f, m)


def fir(cx, cy, ground, snow, gold, R):
    z = ground(cx, cy)
    green = mat('fir', '#1E5A30', 0.6, spec=0.3)
    bark = mat('bark', '#4A2C1A', 0.9)
    tall = 1.36
    cyl('trunk', (cx, cy, z + 0.12), 0.045, 0.30, bark, 12)
    kinds = [hide(needles(f'tw{i}', 0.30, 95, green, R, 0.052, 0.0042, 0.10, 0.95, bark, 0.005, 0.25, -0.10)) for i in range(3)]
    red = mat('ballr', '#C8101A', 0.12, 0.2, coat=1.0)
    silver = mat('balls', '#E8EEF6', 0.12, 1.0)
    bulb = emission('treebulb', '#FFC466', 30)
    b0 = hide(sphere('tb', (0, 0, -5), 0.0125, bulb, 10, 8))
    o0 = [hide(sphere('or', (0, 0, -5), 0.036, m, 24, 14)) for m in (red, gold, red, silver)]
    s0 = hide(sphere('sn', (0, 0, -5), 1, snow, 14, 8))
    tiers = 15
    for i in range(tiers):
        t = i / (tiers - 1)
        h = 0.20 + t * (tall - 0.27)
        rad = 0.50 * (1 - t) ** 0.88 + 0.045
        n = max(5, int(22 * (1 - t) + 5))
        for j in range(n):
            a = 2 * PI * (j + 0.5 * (i % 2)) / n + R.uniform(-0.1, 0.1)
            L = rad * R.uniform(0.86, 1.08)
            tilt = 0.30 - 0.55 * t + R.uniform(-0.08, 0.08)  # hang below, reach up at the top
            o = inst(kinds[R.randrange(3)], (cx + 0.02 * math.cos(a), cy + 0.02 * math.sin(a), z + h), (R.uniform(-0.5, 0.5), tilt, a), (L / 0.30, 0.55 + L * 1.2, 0.55 + L * 1.2))
            tip = Vector((cx, cy, z + h)) + Vector((math.cos(a) * math.cos(tilt), math.sin(a) * math.cos(tilt), -math.sin(tilt))) * L
            if R.random() < 0.50:
                k = R.uniform(0.62, 0.92)
                q = Vector((cx, cy, z + h)).lerp(tip, k)
                inst(s0, q + Vector((0, 0, 0.014)), (0, tilt, a), (0.055 * R.uniform(0.7, 1.2), 0.026 * R.uniform(0.7, 1.3), 0.013))
            if R.random() < 0.34 and math.sin(a) < 0.45:
                inst(b0, tip + Vector((0, 0, 0.012)))
            elif R.random() < 0.20 and t < 0.9 and math.sin(a) < 0.3:
                inst(o0[R.randrange(4)], tip + Vector((0, 0, -0.040)), scale=R.uniform(0.8, 1.1))
    s = star_mesh('star', 0.105, emission('starm', '#FFD26A', 7.5), 0.03)
    s.location = (cx, cy, z + tall + 0.075)
    light('POINT', (cx, cy - 0.12, z + tall + 0.10), 1.6, '#FFCB66', size=0.05)


def snowman(cx, cy, ground, snow, R):
    z = ground(cx, cy)
    coal = mat('coal', '#0B0B0D', 0.5)
    for h, r in ((0.15, 0.185), (0.375, 0.135), (0.565, 0.10)):
        sphere('body', (cx, cy, z + h), r, snow, 40, 24, (1, 1, 0.95))
    for s in (-1, 1):
        sphere('eye', (cx + s * 0.034, cy - 0.090, z + 0.592), 0.0125, coal, 12, 8)
        tube('arm', [(cx + s * 0.11, cy - 0.01, z + 0.41), (cx + s * 0.20, cy - 0.03, z + 0.47), (cx + s * 0.27, cy - 0.03, z + 0.57)], 0.009, mat('twig', '#3A2214', 0.9), smooth=True)
    cyl('nose', (cx, cy - 0.135, z + 0.560), 0.017, 0.10, mat('carrot', '#FF7A1E', 0.5), 14, 0.002, (PI / 2, 0, 0))
    for h in (0.33, 0.40):
        sphere('btn', (cx, cy - 0.137, z + h), 0.0115, coal, 10, 8)
    red = mat('scarf', '#D3121C', 0.85, sheen=0.4)
    tube('scarf', [(cx + 0.093 * math.cos(q), cy + 0.093 * math.sin(q), z + 0.484 + 0.012 * math.sin(q)) for q in np.linspace(0, 2 * PI, 25)[:-1]], 0.032, red, closed=True, res=10)
    box('tail', (cx + 0.070, cy - 0.120, z + 0.40), (0.055, 0.022, 0.17), red, 0.008, rot=(-0.10, -0.16, 0.1))
    hat = mat('hat', '#15171C', 0.45)
    cyl('brim', (cx, cy, z + 0.652), 0.105, 0.014, hat, 32, rot=(0.06, 0.10, 0), b=0.005)
    cyl('top', (cx + 0.006, cy, z + 0.715), 0.066, 0.115, hat, 32, 0.071, (0.06, 0.10, 0), 0.008)
    cyl('band', (cx + 0.003, cy, z + 0.675), 0.0685, 0.026, red, 32, 0.069, (0.06, 0.10, 0))


def sign(cx, cy, ground, snow):
    """「西子灣」 on a wooden signpost."""
    z = ground(cx, cy)
    board = wood('board', '#6A3E20', '#A8703C', 5.0, 0.6, 0.0)
    cyl('post', (cx, cy + 0.02, z + 0.16), 0.022, 0.42, board, 12)
    with Made() as g:
        box('board', (0, 0, 0), (0.60, 0.045, 0.235), board, 0.012)
        text('name', '西子灣', 0.182, mat('paint', '#FFF6E2', 0.5, emit='#FFF0D0', power=0.35), (0, -0.026, -0.006), (PI / 2, 0, 0), 0.003, 0.0, 'roundb', spacing=1.02)
        v = [(-0.29, 0.03), (-0.26, 0.055), (-0.15, 0.05), (-0.03, 0.064), (0.10, 0.050), (0.21, 0.060), (0.285, 0.035)]
        tube('snowcap', [(x, 0.004, 0.112 + h * 0.18) for x, h in v], 0.030, snow, res=12, smooth=True)
    group(g.objs, (cx, cy, z + 0.36), (0.0, -0.05, -0.10))


def letters(gold, snow, R):
    """聖誕快樂, standing on the table in front of the globe: lit faces in golden frames."""
    face = mat('face', '#FFE9BC', 0.35, emit='#FFBC5C', power=2.1, coat=0.6)
    for i, ch in enumerate('聖誕快樂'):
        g = shape(ch, 'round')
        k, low = 0.94, g.bounds[1] * 0.94
        x, y, turn = (i - 1.5) * 0.965, -1.98 + 0.045 * (i - 1.5) ** 2, -0.035 * (i - 1.5)
        solid('ch', g.buffer(0.016), gold, 0.11, 0.028, loc=(x, y, -low + 0.016), rot=(PI / 2, 0, turn), size=k)
        solid('face', g.buffer(-0.010), face, 0.012, 0.010, loc=(x, y - 0.112, -low + 0.016), rot=(PI / 2, 0, turn), size=k)


def around(snow, gold, R):
    """On the table: fir twigs, cones, berries, glass balls and a string of lights; two strings above."""
    green = mat('pine', '#17442A', 0.5, spec=0.35)
    bark = mat('bark2', '#3E2414', 0.9)
    twigs = [hide(needles(f'pine{i}', 1.25, 420, green, R, 0.20, 0.0075, 0.06, 0.95, bark, 0.018, 0.35, R.uniform(-0.05, 0.12))) for i in range(3)]
    for s in (-1, 1):
        for i in range(17):
            a = PI / 2 + s * R.uniform(0.2, 1.9)
            x, y = s * R.uniform(2.75, 3.9), R.uniform(-1.9, 1.0)
            o = inst(twigs[i % 3], (x, y, R.uniform(0.05, 0.24)), (R.uniform(-1, 1), R.uniform(-0.28, 0.0), (0 if s < 0 else PI) + R.uniform(-1.3, 1.3)), R.uniform(0.75, 1.05))
    cone = hide(pine_cone('cone', mat('conem', '#5A3420', 0.75), R, 0.50))
    for p, r, k in (((-2.62, -1.45, 0.20), (1.1, 0.3, 0.4), 1.0), ((2.95, -0.75, 0.26), (0.9, -0.5, 1.0), 1.05), ((-3.35, -0.35, 0.34), (0.7, 0.6, 2.0), 0.85)):
        inst(cone, p, r, k)
    ball = [mat('gr', '#B00E18', 0.10, 0.35, coat=1.0, coat_rough=0.02), gold]
    for p, r, k in (((2.62, -1.62, 0.30), 0.30, 0), ((-3.05, -1.75, 0.24), 0.24, 1), ((3.42, -1.55, 0.21), 0.21, 1), ((-2.55, -0.35, 0.27), 0.27, 0)):
        sphere('ball', p, r, ball[k], 48, 28)
        cyl('neck', (p[0] + r * 0.42, p[1], p[2] + r * 0.94), 0.055, 0.07, gold, 20, rot=(0, 0.42, 0), b=0.01)
    berry = mat('berry', '#D0101A', 0.18, coat=1.0)
    b0 = hide(sphere('berry', (0, 0, -5), 0.062, berry, 20, 12))
    for s in (-1, 1):
        for _ in range(6):
            x, y = s * R.uniform(2.45, 3.6), R.uniform(-2.0, -0.6)
            for _ in range(3):
                inst(b0, (x + R.uniform(-0.09, 0.09), y + R.uniform(-0.09, 0.09), 0.10 + R.uniform(0, 0.16)))
    warm = emission('bulb', '#FFB55A', 24)
    b1 = hide(sphere('bulb', (0, 0, -5), 0.040, warm, 16, 10, (1, 1, 1.35)))
    wire = mat('wire', '#3A2A18', 0.5, 0.6)
    # around the foot and through the twigs
    for s in (-1, 1):
        pts = [Vector((s * 1.2, -1.35, 0.02)), Vector((s * 1.75, -1.05, 0.03)), Vector((s * 2.15, -1.55, 0.06)), Vector((s * 2.55, -1.10, 0.30)), Vector((s * 2.95, -1.45, 0.40)), Vector((s * 3.35, -0.95, 0.42)), Vector((s * 3.85, -1.25, 0.40))]
        string(pts, wire, b1, 0.29, 0.05, R)
        # hanging, from the corner to behind the globe
        top = [Vector((s * 4.6, 1.4, 4.42)), Vector((s * 3.6, 1.4, 3.72)), Vector((s * 2.5, 1.4, 3.52)), Vector((s * 1.5, 1.4, 3.85)), Vector((s * 0.4, 1.4, 4.6))]
        string(top, wire, b1, 0.42, -0.10, R, 1.15)


def string(pts, wire, bulb, every, up, R, size=1.0):
    """A wire through the points with a bulb every so often."""
    p = []
    ext = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    for a, b, c, d in zip(ext, ext[1:], ext[2:], ext[3:]):  # Catmull-Rom
        for t in np.linspace(0, 1, 24)[:-1]:
            p.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    p.append(pts[-1])
    tube('wire', p, 0.0095, wire)
    run = every * 0.5
    for a, b in zip(p, p[1:]):
        run += (b - a).length
        if run >= every:
            run -= every
            inst(bulb, b + Vector((0, 0, up)), (R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), 0), size * R.uniform(0.9, 1.1))
