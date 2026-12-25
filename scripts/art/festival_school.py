"""開學: a desk above 西子灣 on a bright morning. The view is the 西子灣 style's own morning picture; the desk and
what stands on it are a Blender render with a transparent background, put in front of it."""
import numpy as np

from festival_kit import *
from festival_type import flat, shape, solid

LENS = 66.5
F = 352 * LENS / 36       # points per unit at distance 1
HORIZON, EYE = 100.0, 2.14  # height of the horizon on the picture, of the eye above the desk
RENDER = {'transparent': True, 'bounces': 5}


def at(x, dist, z=0.0):
    """x on the picture (widget points) at a distance from the eye → a place on the desk, z above it."""
    return ((x - 176) / F * dist, dist - 13, z)


def paint(name, color, rough=0.38, coat=0.25, grain=0.0):
    m = mat(name, color, rough, coat=coat, coat_rough=0.15)
    if grain:
        n = Nodes(m)
        h = n('TexNoise', Vector=n('TexCoord').outputs['Object'], Scale=grain, Detail=3.0).outputs[0]
        n.set(bsdf(m), 'Normal', n.bump(h, 0.25, 0.012))
    return m


def build(tmp, variant=''):
    reset('#BFE1FF', 0.80)
    R = random.Random(4)
    camera((0, -13, EYE), (0, 0, EYE - 13 * (175.5 - HORIZON) / F), LENS)
    desk()
    words()
    books()
    clock()
    backpack()
    small(R)
    planes()
    light('SUN', (-7.5, -6.0, 7.2), 4.5, '#FFF0D2', size=1.8)
    light('AREA', (6, -8, 5), 170, '#FFFFFF', (0, 0, 0.8), 5.0)


def desk():
    top = mat('desk', '#3D98F0', 0.42, coat=0.35, coat_rough=0.22)
    n = Nodes(top)
    h = n('TexNoise', Vector=n('TexCoord').outputs['Object'], Scale=40.0, Detail=4.0).outputs[0]
    n.set(bsdf(top), 'Normal', n.bump(h, 0.03, 0.01))
    box('top', (0, -3.6, -0.11), (15, 17.4, 0.22), top, 0.05, 4)
    box('edge', (0, 5.12, -0.05), (15, 0.10, 0.24), paint('edge', '#FFFFFF'), 0.03, 3)


def words():
    """開學: white fronts on deep blue blocks."""
    body, front = paint('body', '#1C5FD6', 0.30, 0.6), mat('front', '#FFFFFF', 0.30, coat=0.6, emit='#FFFFFF', power=0.42)
    rim = paint('rim', '#0E3E9E', 0.35, 0.5)
    k = 1.60
    for i, ch in enumerate('開學'):
        g = shape(ch, 'round')
        x, y, _ = at(176 + (-1) ** (i + 1) * 45.5, 12.0)
        low = g.bounds[1] * k
        turn = 0.07 * (-1) ** i
        rot = (PI / 2, 0, turn)
        solid('body', g.buffer(0.036), body, 0.27, 0.040, loc=(x, y + 0.13, 0.058 - low), rot=rot, size=k)
        solid('front', g.buffer(-0.004), front, 0.05, 0.028, loc=(x + 0.17 * math.sin(turn), y - 0.140 * math.cos(turn), 0.058 - low), rot=rot, size=k)


def book(x, y, z, w, d, h, cover, words, turn, color='#FFFFFF'):
    with Made() as g:
        c, pages = paint('cover', cover, 0.45, 0.3, 90.0), mat('pages', '#FBF6EA', 0.8)
        t = 0.030
        box('low', (0, 0, t / 2), (w, d, t), c, 0.012)
        box('up', (0, 0, h - t / 2), (w, d, t), c, 0.012)
        box('spine', (0, -d / 2 + 0.022, h / 2), (w, 0.05, h), c, 0.022, 4)
        box('pages', (0, 0.03, h / 2), (w - 0.07, d - 0.09, h - 2 * t), pages)
        for i in range(5):
            box('leaf', (0, 0.03, t + (h - 2 * t) * (i + 0.5) / 5), (w - 0.066, d - 0.086, 0.004), mat('line', '#D9CFBB', 0.9))
        k = min(0.155, h * 0.72)
        x0 = 0
        for ch in words:
            q = shape(ch, 'roundb')
            flat('t', q, mat('ink', color, 0.5), (x0 - 0.5 * (len(words) - 1) * k * 1.08, -d / 2 - 0.0045, h / 2 - (q.bounds[1] + q.bounds[3]) / 2 * k), (PI / 2, 0, 0), k)
            x0 += k * 1.08
        for s in (-1, 1):
            box('band', (s * (w / 2 - 0.10), -d / 2 + 0.018, h / 2), (0.028, 0.05, h * 0.99), mat('band', color, 0.5), 0.004)
    group(g.objs, (x, y, z), (0, 0, turn))


STACK = at(47, 13.35)


def books():
    x, y, _ = STACK
    book(x, y, 0.0, 1.62, 1.15, 0.30, '#16357F', '普通物理', 0.05)
    book(x + 0.03, y + 0.02, 0.30, 1.52, 1.08, 0.27, '#12A07A', '微積分', -0.10)
    book(x - 0.02, y, 0.57, 1.40, 1.02, 0.23, '#FF7A2E', '數位設計', 0.08)


def clock():
    """Ten past eight."""
    red, steel, white, black = paint('red', '#F0343C', 0.22, 0.8), mat('steel', '#E3E9F0', 0.16, 1.0), mat('dial', '#FFFFFF', 0.35), mat('hand', '#1B2030', 0.4)
    x, y, _ = STACK
    with Made() as g:
        lathe('body', [(0, 0.24), (1.06, 0.24), (1.17, 0.20), (1.25, 0.10), (1.27, 0.0), (1.25, -0.12), (1.16, -0.24), (1.06, -0.27), (1.03, -0.24), (1.02, -0.20)], red, 96, rot=(-PI / 2, 0, 0))
        cyl('dial', (0, -0.18, 0), 1.03, 0.03, white, 72, rot=(PI / 2, 0, 0))
        for i in range(60):
            a = i * PI / 30
            big = i % 5 == 0
            box('t', (0.90 * math.sin(a), -0.20, 0.90 * math.cos(a)), (0.055 if big else 0.020, 0.012, 0.16 if big else 0.07), black, rot=(0, a, 0))
        for n, a in (('12', 0), ('3', 90), ('6', 180), ('9', 270)):
            t = math.radians(a)
            text('n', n, 0.36, black, (0.63 * math.sin(t), -0.205, 0.63 * math.cos(t)), (PI / 2, 0, 0), 0.002, 0.0, 'round')
        for deg, L, w in ((245, 0.50, 0.105), (60, 0.76, 0.070)):
            a = math.radians(deg)
            box('h', (L * 0.42 * math.sin(a), -0.232, L * 0.42 * math.cos(a)), (w, 0.022, L), black, 0.02, rot=(0, a, 0))
        cyl('pin', (0, -0.24, 0), 0.085, 0.05, red, 24, rot=(PI / 2, 0, 0), b=0.01)
        for s in (-1, 1):
            o = lathe('bell', [(0.0, 0.34)] + [(0.46 * math.sin(t), 0.34 * math.cos(t)) for t in np.linspace(0.15, PI / 2, 12)] + [(0.47, -0.05), (0.42, -0.05)], steel, 48, (s * 0.74, 0, 1.17), (0, s * 0.60, 0))
            tube('leg', [(s * 0.72, 0, -0.95), (s * 1.0, -0.02, -1.42)], 0.085, steel, res=10)
            sphere('foot', (s * 1.0, -0.02, -1.42), 0.10, red, 16, 10)
        tube('handle', [(-0.42, 0, 1.52), (-0.26, 0, 1.82), (0.26, 0, 1.82), (0.42, 0, 1.52)], 0.050, steel, smooth=True, res=10)
        cyl('hammer', (0, 0, 1.42), 0.075, 0.24, steel, 16, b=0.02)
    group(g.objs, (x + 0.05, y - 0.06, 0.80 + 0.36 * 1.50), (0, 0, 0.16), 0.36)


def backpack():
    yel, dark, navy, zipm = paint('yel', '#FFC21A', 0.68, 0.0, 120.0), paint('dark', '#F2A100', 0.68, 0.0, 120.0), paint('navy', '#17357C', 0.55, 0.1, 100.0), mat('zip', '#F4F7FB', 0.3, 0.6)
    x, y, _ = at(303, 13.5)
    with Made() as g:
        o = box('main', (0, 0, 0.72), (1.36, 0.70, 1.44), yel, 0.30, 8)
        box('pocket', (0, -0.36, 0.42), (1.10, 0.26, 0.66), dark, 0.10, 6)
        box('flap', (0, -0.405, 0.70), (1.14, 0.22, 0.20), yel, 0.075, 5)
        tube('zip', [(-0.60, -0.30, 0.86), (-0.57, -0.335, 1.12), (-0.38, -0.33, 1.30), (0, -0.33, 1.345), (0.38, -0.33, 1.30), (0.57, -0.335, 1.12), (0.60, -0.30, 0.86)], 0.020, navy, smooth=True)
        tube('zip2', [(-0.60, -0.31, 0.86), (-0.565, -0.352, 1.12), (-0.375, -0.350, 1.295), (0, -0.350, 1.338), (0.375, -0.350, 1.295), (0.565, -0.352, 1.12), (0.60, -0.31, 0.86)], 0.008, zipm, smooth=True)
        box('pull', (0.52, -0.375, 1.16), (0.045, 0.02, 0.14), zipm, 0.008, rot=(0, 0.35, 0))
        tube('loop', [(-0.17, 0, 1.42), (-0.15, 0, 1.60), (0, 0, 1.66), (0.15, 0, 1.60), (0.17, 0, 1.42)], 0.040, navy, smooth=True, res=10)
        for s in (-1, 1):
            tube('strap', [(s * 0.42, 0.34, 1.36), (s * 0.80, 0.42, 1.10), (s * 0.86, 0.38, 0.55), (s * 0.60, 0.34, 0.14)], 0.060, navy, smooth=True, res=10)
            box('side', (s * 0.695, -0.02, 0.36), (0.10, 0.46, 0.46), dark, 0.045, 4)
        text('name', 'NSYSU', 0.205, mat('print', '#FFFFFF', 0.5), (0, -0.4935, 0.385), (PI / 2, 0, 0), 0.002, 0.0, 'round', spacing=1.06)
        box('buckle', (0, -0.52, 0.665), (0.15, 0.03, 0.10), navy, 0.012)
        # out of the top: a ruler and pencils
        mint = mat('mint', '#7FE3C0', 0.2, coat=1.0)
        with Made() as r:
            box('ruler', (0, 0, 0), (0.24, 0.03, 1.5), mint, 0.01)
            for i in range(27):
                box('m', (0.085 if i % 5 else 0.065, -0.017, 0.72 - i * 0.05), (0.055 if i % 5 else 0.10, 0.004, 0.008), navy)
        group(r.objs, (-0.33, 0.16, 1.30), (0.08, -0.16, 0))
        pencil((0.12, 0.18, 1.52), (0.05, 0.10, 0.4), 0.25, '#F0343C')
        pencil((0.36, 0.14, 1.44), (0.05, 0.26, 0.2), 0.25, '#2F80F0')
    group([o for o in g.objs if o.parent is None], (x, y, 0), (-0.05, 0, -0.20), 1.04)


def pencil(loc, rot, k, color='#FFC21A'):
    """Tip towards +z."""
    wood, tip, steel, pink = mat('wood', '#F3CC9A', 0.6), mat('tip', '#23262E', 0.4), mat('ferrule', '#DDE3EA', 0.2, 1.0), mat('rubber', '#FF7C9C', 0.6)
    with Made() as g:
        lathe('p', [(0.30, -1.8), (0.30, 1.8)], paint('lack', color, 0.25, 0.7), 6, smooth=False)
        lathe('w', [(0.30, 1.8), (0.10, 2.42)], wood, 6, smooth=False)
        lathe('t', [(0.10, 2.42), (0.0, 2.72)], tip, 12)
        cyl('f', (0, 0, -1.95), 0.315, 0.32, steel, 32, b=0.03)
        cyl('e', (0, 0, -2.28), 0.29, 0.38, pink, 32, b=0.09)
    return group(g.objs, loc, rot, k)


def small(R):
    """Around the words: calculator, chip, pencil, eraser, paper clips."""
    body, lcd, white, grey, orange = paint('calc', '#232733', 0.4, 0.3), mat('lcd', '#C3D9AE', 0.2, coat=0.8), paint('key', '#F7F8FA', 0.35), paint('key2', '#C6CFDA', 0.35), paint('key3', '#FF7A2E', 0.35)
    with Made() as g:
        box('b', (0, 0, 0), (1.9, 0.30, 2.8), body, 0.14, 5)
        box('s', (0, -0.16, 0.92), (1.52, 0.03, 0.60), lcd, 0.03)
        text('n', '3.14159', 0.36, mat('seg', '#20301F', 0.5), (0.06, -0.178, 0.92), (PI / 2, 0, 0), 0.002, 0.0, 'roundb', spacing=1.02)
        for r in range(4):
            for c in range(4):
                box('k', (-0.57 + c * 0.38, -0.17, 0.32 - r * 0.41), (0.29, 0.12, 0.28), orange if c == 3 else white if r else grey, 0.045, 4)
    group(g.objs, (*at(344, 12.2)[:2], 0.435), (-0.30, 0, -0.46), 0.305)
    steel = mat('pin', '#DDE3EA', 0.2, 1.0)
    with Made() as g:  # an IC on its legs
        box('c', (0, 0, 0.30), (2.3, 1.0, 0.36), paint('chip', '#1E222C', 0.45, 0.2), 0.04)
        q = 0
        for ch in 'C++':
            s = shape(ch, 'round')
            flat('t', s, white, (-0.44 + q * 0.44, -0.16, 0.482), (0, 0, 0), 0.52)
            q += 1
        for s in (-1, 1):
            for i in range(7):
                box('l', (-0.93 + i * 0.31, s * 0.56, 0.28), (0.13, 0.16, 0.05), steel)
                box('l', (-0.93 + i * 0.31, s * 0.63, 0.12), (0.10, 0.045, 0.32), steel)
        sphere('dot', (-0.98, -0.30, 0.480), 0.06, steel, 16, 8, (1, 1, 0.2))
    group(g.objs, at(286, 11.0), (0, 0, 0.30), 0.30)
    pencil((*at(40, 11.05)[:2], 0.078), (PI / 2, 0.0, -1.18), 0.26)
    with Made() as g:
        box('e1', (0.17, 0, 0), (0.34, 0.26, 0.15), mat('er', '#FFFFFF', 0.7), 0.03)
        box('e2', (-0.10, 0, 0), (0.36, 0.268, 0.158), paint('er2', '#2F80F0', 0.5), 0.012)
    group(g.objs, (*at(86, 10.6)[:2], 0.08), (0, 0, 0.45), 0.9)
    clip = paint('clip', '#F0343C', 0.3, 0.6)
    for x, d, a, m in ((262, 10.45, 0.7, clip), (104, 11.35, -0.4, paint('clip2', '#FFC21A', 0.3, 0.6)), (322, 10.75, 2.0, paint('clip3', '#12A07A', 0.3, 0.6))):
        pts = [(-0.16, 0.05), (0.13, 0.05), (0.19, 0.0), (0.13, -0.05), (-0.17, -0.05), (-0.24, 0.015), (-0.17, 0.085), (0.16, 0.085)]
        c, s = math.cos(a), math.sin(a)
        X, Y, _ = at(x, d)
        tube('clip', [(X + u * c - v * s, Y + u * s + v * c, 0.016) for u, v in pts], 0.0125, m, smooth=True, res=6)


def planes():
    """A paper plane and the dotted line it leaves."""
    sheet = mat('sheet', '#FFFFFF', 0.7, sss=0.15, sss_scale=0.05)
    shade = mat('sheet2', '#DCEBFA', 0.7)
    def plane(loc, rot, k):
        v = [(1.05, 0, 0.02), (-0.95, 0.055, 0.10), (-0.95, 0.66, 0.16), (-0.95, -0.055, 0.10), (-0.95, -0.66, 0.16), (-0.80, 0, -0.26)]
        a = mesh('wing', v, [(0, 1, 2), (0, 4, 3)], sheet)
        b = mesh('keel', v, [(0, 5, 1), (0, 3, 5)], shade)
        group([a, b], loc, rot, k)
    up = lambda x, y, d: (((x - 176) / F) * d, d - 13, EYE - (y - HORIZON) / F * d)
    plane(up(236, 62, 11.5), (0.62, -0.42, 0.34), 0.46)
    dot = mat('dot', '#FFFFFF', 0.6, emit='#FFFFFF', power=0.7)
    pts = [up(x, y, 11.6) for x, y in ((92, 122), (112, 119), (134, 112), (150, 98), (146, 84), (134, 84), (132, 97), (148, 106), (176, 98), (200, 83), (213, 73))]
    p = []
    ext = [Vector(q) for q in (pts[0], *pts, pts[-1])]
    for a, b, c, d in zip(ext, ext[1:], ext[2:], ext[3:]):
        for t in np.linspace(0, 1, 20)[:-1]:
            p.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    run, on = 0.0, 0
    for a, b in zip(p, p[1:]):
        run += (b - a).length
        if run > 0.105:
            run = 0.0
            sphere('dot', b, 0.0135 + 0.0045 * min(1, on / 26), dot, 10, 6)
            on += 1
