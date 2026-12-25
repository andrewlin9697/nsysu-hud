#!/usr/bin/env python3
"""Pictures for the 雨夜霓虹 style: wet streets full of neon signs whose panels are empty, because the
widget writes today's data on them (positions: src/widget/styles/neon-boards.json).

    python3 scripts/art/neon.py alley --out /tmp/alley.exr                 # full size, some minutes on two cores
    python3 scripts/art/neon.py alley --pct 35 --spp 24 --out /tmp/t.exr   # quick look
    python3 scripts/art/neon_finish.py alley art/neon-alley-1.jpg /tmp/alley.exr [more passes, made with --seed]

Needs Blender as a module (pip install bpy numpy pillow) and Noto Sans TC Bold (NEON_FONTS=folder).
The phone keeps a picture for ever under its name: raise the number in neon-boards.json after changing one.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neon_kit import *  # noqa: E402,F401,F403
from neon_street import *  # noqa: E402,F401,F403
import neon_kit as K  # noqa: E402

which = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'alley'
SIGNS = BOARDS[which]['signs']


def alley():
    """Day 0: a side street in the rain, violet, cyan and pink."""
    R = random.Random(21); V = View(lens=26, hx=176, hy=226, height=1.30); reset(); world((0.007, 0.008, 0.024)); M = materials(); P = Pile()
    mesh('ground', [(-30, -4, 0), (30, -4, 0), (30, 140, 0), (-30, 140, 0)], [(0, 1, 2, 3)], wet_ground())
    paint, red = worn_paint('paint', '#A9ABAA'), worn_paint('red', '#8E2A22')
    for s, m in ((-1, red), (1, paint)): mesh('line', [(s * 2.62 - 0.06, 0, 0.004), (s * 2.62 + 0.06, 0, 0.004), (s * 2.62 + 0.06, 90, 0.004), (s * 2.62 - 0.06, 90, 0.004)], [(0, 1, 2, 3)], m)
    for k in range(9): x = -2.2 + k * 0.55; mesh('zebra', [(x - 0.17, 4.0, 0.004), (x + 0.17, 4.0, 0.004), (x + 0.17, 5.9, 0.004), (x - 0.17, 5.9, 0.004)], [(0, 1, 2, 3)], paint)
    where = (('time', 6.6, 3.55), ('led', 6.65, 3.55), ('name', 5.4, -3.55), ('type', 7.0, -3.55), ('room', 5.8, -3.55), ('item1', 8.2, 3.55), ('item2', 12.0, 3.55), ('weather', 8.8, -3.55)); KEEP.extend((V, SIGNS[n], d) for n, d, _ in where)
    for s, y, k in ((-1, 2.2, 0), (1, 1.0, 5)):
        while y < 58: w = R.uniform(4.0, 5.2); house(P, M, R, s, y, w, R.uniform(10.5, 15.5), k); y += w; k += 1
    box('end', (0, 64, 9), (16, 4, 18), M['facade'][1])
    for i in range(44): P.box(glow(R.choice(WARM), round(R.uniform(1.0, 3.0), 1)), (R.uniform(-3.4, 3.4), 61.9, R.uniform(2, 17)), (0.8, 0.05, 1.1))
    for name, d, wall in where: bracket(P, M, *board(V, M, SIGNS[name], d), wall)
    for x, y, z, w, h, hue, char, neon in ((-2.95, 15.5, 6.2, 1.0, 1.9, 'green', '藥', False), (2.9, 19.0, 7.4, 1.1, 2.2, 'red', '豆', True), (-2.8, 21.5, 8.6, 1.2, 3.0, 'orange', '麵', True), (2.8, 25, 4.9, 1.0, 1.9, 'blue', '書', False), (-2.6, 28, 5.2, 1.3, 1.3, 'teal', '茶', True), (2.7, 33, 8.0, 1.4, 2.8, 'violet', '花', True),
                                           (-2.6, 38, 9.0, 1.6, 3.2, 'pink', '冰', True), (2.6, 41, 5.4, 1.5, 2.2, 'yellow', '湯', False), (-2.7, 18.2, 4.6, 0.9, 0.9, 'pink', '糖', True), (-2.6, 33, 6.6, 1.2, 2.4, 'cyan', '魚', True), (2.7, 22, 9.6, 1.0, 2.6, 'cyan', '米', True), (2.6, 47, 9.4, 1.7, 3.4, 'red', '飯', True), (-2.5, 47, 7.2, 1.7, 2.8, 'yellow', '果', True)):
        blade(P, M, x, y, z, w, h, hue, char, 3.55 if x > 0 else -3.55, neon=neon)
    wires(M, R, 9, 3.6, 8, 30, 7.6, 11.5)
    for s in (-1, 1):  # cable bundles along the fronts
        for i in range(4): pipe('bundle', [(s * (3.42 - 0.02 * i), y, 3.98 + 0.05 * i + 0.09 * math.sin(y * 1.3 + i)) for y in range(2, 60)], 0.022, M['wire'], res=3)
    walker(M, -0.02, 7.6)
    for x, y, c, u, s in ((1.15, 17.5, '#3A2430', '#FFC3DD', 0.97), (-1.3, 24, '#202A38', '#BFE8FF', 1.0), (0.5, 33, '#2A2430', '#FFE0B0', 1.0)): walker(M, x, y, s, coat=c, pack=None, umbrella=u, step=0.1)
    for i, c in enumerate(('#2B7F8C', '#1E6FB8', '#B51E2B', '#D8D3C8', '#2A2D33', '#C9A13B')): scooter(M, 2.82 + 0.05 * (i % 2), 5.6 + i * 0.92, math.radians(-64 + (i * 37) % 9), c)
    for i, c in enumerate(('#C9CDD2', '#7A1620', '#D8D4C8', '#1D4E89')): scooter(M, -2.95, 9.6 + i * 0.95, math.radians(62 + (i * 23) % 9), c)
    reflection(V, 214, 292, 112, 46, 12, 'red', 2.6, 1, 1); reflection(V, 106, 290, 28, 66, 12, 'pink', 2.6, 3, 2); reflection(V, 60, 294, 30, 78, 12, 'cyan', 2.6, 4, 3)  # the big signs in the puddles
    P.build()
    for y, c, a in ((9.0, '#2A2140', 0.05), (14.5, '#33284E', 0.09), (20, '#41305C', 0.13), (27, '#553A6C', 0.18), (36, '#6E4478', 0.24), (48, '#8A5080', 0.32)): haze(y, c, a)
    area((0, 3, 12), (0, 8, 0), 6, 60, '#7C8CFF'); area((-1.2, 1.2, 3.2), (0.4, 8, 0.6), 1.2, 28, '#8FD8FF')
    V.camera(focus=6.8, fstop=arg('f', 2.0))


def harbour():
    """Day 1: a ferry pier in the rain, the sea beside it, teal and orange."""
    R = random.Random(12); V = View(lens=26, hx=170, hy=228, height=1.30); reset(); world((0.004, 0.013, 0.019)); M = materials(); P = Pile(); edge, sea = 3.72, -0.95
    M['facade'] = [tiles('b0', '#8E5140', '#7A4334', 11), tiles('b1', '#7C8884', '#6A7672'), tiles('b2', '#9C8F78', '#887C68'), tiles('b3', '#80503E', '#6E4434', 11)]
    sky(V, [(0.0, '#3BA39A'), (0.36, '#2B8A88'), (0.50, '#165260'), (1.0, '#061722')], 0.55)
    # across the water: a hill with its lighthouse, the lights along the shore
    hill = [(100, 240), (120, 224), (150, 214), (174, 204), (193, 199), (214, 200), (240, 206), (300, 212), (340, 217), (380, 222), (380, 240)]; mesh('hill', [V.at(a, b, 300) for a, b in hill], [tuple(range(len(hill)))], glow('#0B2C34', 0.8))
    for i in range(90): a = R.uniform(105, 372); P.box(glow(R.choice(['#FFC070', '#FFE0B0', '#BFE8FF', '#FF9A50']), round(R.uniform(2, 6), 0)), V.at(a, R.choice([R.uniform(222, 229.5), R.uniform(212, 229)]), 296), (0.9, 0.05, R.uniform(0.6, 1.6)))
    x, _, z = V.at(193, 194.5, 290); cyl('tower', (x, 290, z), 1.6, 11, mat('tower', '#D8DDE0', 0.6, emit='#CFE8E8', power=0.35), 24, r2=1.2); sphere('beacon', (x, 290, z + 6.9), 1.5, glow('#FFF4D0', 34))
    mesh('sea', [(edge - 0.2, 1, sea), (400, 1, sea), (400, 299, sea), (-60, 299, sea), (-60, 62, sea), (edge - 0.2, 62, sea)], [(0, 1, 2, 3, 4, 5)], water(wave=0.24, ripple=0.3))
    # the quay, its houses, its rail and lamps
    mesh('quay', [(-30, -4, 0), (edge, -4, 0), (edge, 62, 0), (-30, 62, 0)], [(0, 1, 2, 3)], wet_ground('quay', '#1B1E20', scale=0.5)); P.box(M['conc'], (edge - 0.12, 30, -0.45), (0.3, 68, 1.0)); stripe = worn_paint('stripe', '#C8901E')
    mesh('line', [(edge - 0.75, 0, 0.004), (edge - 0.60, 0, 0.004), (edge - 0.60, 60, 0.004), (edge - 0.75, 60, 0.004)], [(0, 1, 2, 3)], stripe)
    where = [('time', 6.1), ('led', 6.05), ('name', 6.0), ('type', 6.0), ('weather', 5.95), ('room', 5.5), ('item1', 5.5), ('item2', 5.5)]; KEEP.extend((V, SIGNS[n], d) for n, d in where); y, k = 1.6, 0
    while y < 56: w = R.uniform(4.0, 5.0); house(P, M, R, -1, y, w, R.choice([7.6, 10.6, 10.6, 13.6]), k, wall=3.75, lit=k != 3, power=1.15, kinds=('tea', 'books', 'kitchen', 'tea', 'goods')); y += w; k += 1
    railing(M, edge - 0.16, 7.4, 60, 0)
    for y in (9.4, 16.5, 23.6, 33): lamp(M, edge - 0.45, y, 0, 3.3, '#FFD9A0', 24)
    for d, char, hue, z in ((13, '魚', 'orange', 5.2), (18, '茶', 'teal', 6.8), (24, '麵', 'yellow', 5.4), (31, '冰', 'cyan', 7.6), (40, '湯', 'orange', 6.4)): blade(P, M, -3.05, d, z, 1.0 + d * 0.012, 1.1 + d * 0.012, hue, char, -3.75)
    ferry(M, R, 4.55, 8.7, 11.8, 25, sea)
    # the gate with the signs
    pier_gate(M, (V.at(28, 0, 6.3)[0], V.at(327, 0, 6.3)[0]), 6.32, 6.7, (6.45, 5.0, 4.45, 3.35))
    for n, d in where: board(V, M, SIGNS[n], d, power=13, lit=2.4)
    cart(M, -1.75, 13.4, 0); walker(M, -0.20, 8.6)
    for x, y, c, u, s in ((1.5, 14.5, '#3A2A30', '#FFC98A', 0.97), (-0.5, 20, '#202A38', '#BFE8FF', 1.0), (1.0, 27, '#2A2430', '#FFE0B0', 1.0)): walker(M, x, y, s, coat=c, pack=None, umbrella=u, step=0.1)
    for i, c in enumerate(('#2B7F8C', '#D8D3C8', '#B51E2B', '#2A2D33')): scooter(M, -2.95, 7.6 + i * 0.95, math.radians(62 + (i * 23) % 9), c)
    reflection(V, 176, 290, 130, 44, 12, 'teal', 2.6, 1, 1); reflection(V, 96, 296, 96, 26, 12, 'orange', 2.4, 1, 2); reflection(V, 232, 297, 56, 26, 12, 'yellow', 2.0, 1, 3)
    P.build()
    for y, c, a in ((12, '#103A40', 0.05), (19, '#14505A', 0.10), (30, '#1B6A70', 0.16), (46, '#2A8284', 0.24)): haze(y, c, a)
    area((0, 3, 12), (0, 9, 0), 6, 60, '#6FD0E0'); area((1.2, 1.2, 3.2), (0, 9, 0.6), 1.2, 30, '#9FE8FF')
    V.camera(focus=7.4, fstop=arg('f', 2.0))


def roof():
    """Day 2: a roof above the city under a magenta sky: steel tanks, a tin hut, the tall tower far away."""
    R = random.Random(5); V = View(lens=26, hx=176, hy=236, height=1.45); reset(); world((0.040, 0.010, 0.050)); M = materials(); P = Pile(); far = 9.6
    sky(V, [(0.0, '#FF7AA8'), (0.30, '#F0559E'), (0.44, '#A8348E'), (0.66, '#4A1C6A'), (1.0, '#150A34')], 0.6, d=2800)
    # the city: further away means paler
    for d, n, lo, hi, wall, lit, pw in ((1500, 30, 206, 228, (128, 48, 112), 0.25, 0.75), (900, 26, 196, 226, (92, 34, 92), 0.30, 0.8), (460, 20, 186, 228, (54, 22, 66), 0.36, 0.85), (260, 13, 196, 236, (30, 13, 42), 0.40, 0.9)):
        x = -20.0
        while x < 372:  # low where the far tower and the monkey stand against the sky
            w = R.uniform(0.6, 1.5) * 392 / n; c = x + w / 2; low = 216 if 186 < c < 222 else 210 if c > 256 else 0; tower(V, x, x + w, max(low + R.uniform(0, 8), R.uniform(lo, hi)), d + R.uniform(0, 60), R.randrange(10 ** 6), lit, wall, pw); x += w * R.uniform(0.85, 1.15)
    big = lambda a, b, t, bot, seed: tower(V, 205 + a, 205 + b, t, 880, seed, 0.6, (74, 26, 92), 1.1, bot)  # the 85-storey tower: two legs, a gap, a stepped body and a spire
    big(-11, -4.5, 211, 240, 1); big(4.5, 11, 211, 240, 2); big(-10.5, 10.5, 200, 212, 3); big(-7.5, 7.5, 188, 201, 4); big(-5, 5, 181, 189, 5); big(-2.6, 2.6, 176.5, 182, 6); x, y, z = V.at(205, 169, 878); pipe('spire', [V.at(205, 177, 878), (x, y, z)], 1.4, glow('#5A2168', 1.0)); sphere('beacon', (x, y, z), 3.6, glow('#FF3040', 34))
    for a, t, c in ((44, 214, '#35E3C6'), (108, 206, '#FFB45E'), (262, 212, '#62D6FF'), (322, 204, '#FF4F6E'), (150, 214, '#FFD27A')): x, y, z = V.at(a, t, 168); P.box(glow(c, 5), (x, y, z), (5.5, 0.2, 2.4))
    # the roof: green waterproof paint, wet; a parapet with pots
    mesh('floor', [(-30, -4, 0), (30, -4, 0), (30, far, 0), (-30, far, 0)], [(0, 1, 2, 3)], wet_ground('roof', '#16241F', scale=0.6, puddle=(0.50, 0.66))); P.box(M['facade'][3], (0, far + 0.1, 0.45), (60, 0.2, 0.9)); P.box(M['conc'], (0, far + 0.1, 0.93), (60, 0.32, 0.07))
    for x in (-0.9, 1.3, 1.75, 5.2, 5.7): cyl('pot', (x, far - 0.25, 0.16), 0.13, 0.32, M['pot'], 16, r2=0.17); [sphere('leaf', (x + R.uniform(-0.2, 0.2), far - 0.25 + R.uniform(-0.15, 0.15), 0.42 + R.uniform(0, 0.42)), R.uniform(0.07, 0.15), M['leaf'], 9, 7, (1, 1, R.uniform(0.6, 1.4))) for _ in range(12)]
    # a hut of corrugated iron with its light on
    hut = mat('tin', '#5C7A86', 0.35, 0.6); hx, hy, hw, hh = -4.55, 8.2, 3.9, 2.05; P.box(M['dark'], (hx, hy + 1.3, hh / 2), (hw, 2.5, hh)); n = 26
    for i in range(n): a = hx - hw / 2 + hw * (i + 0.5) / n; P.box(hut, (a, hy + (0.03 if i % 2 else 0), hh / 2), (hw / n, 0.05, hh)) if not (hx + 0.55 < a < hx + 1.42) else None
    P.quad(mat('tinroof', '#7A3B4A', 0.4, 0.4), [(hx - hw / 2 - 0.2, hy - 0.45, hh + 0.02), (hx + hw / 2 + 0.25, hy - 0.45, hh + 0.02), (hx + hw / 2 + 0.25, hy + 2.6, hh + 0.42), (hx - hw / 2 - 0.2, hy + 2.6, hh + 0.42)]); P.box(M['metal'], (hx, hy - 0.45, hh), (hw + 0.45, 0.05, 0.08))
    uv_quad('door', [(hx + 0.55, hy + 0.02, 0.05), (hx + 1.42, hy + 0.02, 0.05), (hx + 1.42, hy + 0.02, 1.92), (hx + 0.55, hy + 0.02, 1.92)], glow('#FFB05A', 1.15)); P.box(glow('#FFDCA0', 2.4), (hx + 0.98, hy + 0.01, 1.62), (0.80, 0.02, 0.50)); P.box(M['dark'], (hx + 1.18, hy, 0.48), (0.30, 0.02, 0.05)); P.box(M['dark'], (hx + 1.31, hy, 0.62), (0.04, 0.02, 0.70)); [P.box(M['dark'], (hx + a, hy, 0.26), (0.03, 0.02, 0.44)) for a in (1.05, 1.31)]; P.box(glow('#FFC878', 26), (hx + 0.98, hy - 0.28, 1.98), (0.12, 0.12, 0.12))
    air_conditioner(P, M, R, 0.95, far - 0.6, 0.36, 1, 1.0); air_conditioner(P, M, R, 2.15, 8.6, 0.36, 1, 1.0); tank(3.25, 7.7, 0.15, M, 0.60, 1.45); tank(4.62, 8.2, 0.15, M, 0.60, 1.45); monkey(M, 3.22, 7.62, 2.29, 1.25); antenna(M, -1.55, 9.2, 0, 2.7)
    pipe('pipes', [(2.5, 7.9, 0.12), (-2.4, 7.9, 0.12)], 0.05, M['metal']); pipe('pipes', [(3.25, 7.1, 0.7), (3.25, 6.9, 0.12), (6.5, 6.9, 0.12)], 0.045, M['metal'])
    # signs: the big one on a frame, the upright ones on a mast
    where = (('time', 7.0), ('led', 6.95), ('room', 6.9), ('weather', 6.9), ('item1', 6.8), ('item2', 6.8), ('name', 6.6), ('type', 6.8)); pier_gate(M, (V.at(30, 0, 7.3)[0], V.at(226, 0, 7.3)[0]), 7.32, 7.4, (7.2, 5.1, 4.45, 3.3)); pier_gate(M, (V.at(262, 0, 7.1)[0], V.at(312, 0, 6.95)[0]), 7.05, 7.3, (7.1, 5.6, 3.9))
    for n, d in where: board(V, M, SIGNS[n], d, power=13, lit=2.4)
    walker(M, -0.42, 8.2, pack='#1F5A8A', umbrella='#FFD9EC', step=0.03)
    reflection(V, 128, 292, 150, 40, 8.9, 'cyan', 2.8, 1, 1); reflection(V, 312, 293, 26, 60, 8.9, 'yellow', 2.4, 3, 2); reflection(V, 264, 291, 24, 50, 8.9, 'pink', 2.4, 3, 3)
    P.build()
    for y, c, a in ((140, '#7A2A78', 0.12), (300, '#A83C88', 0.24), (700, '#D85498', 0.34), (1200, '#F06AA4', 0.42)): haze(y, c, a, top=0.5, low=0.02, width=y * 1.2, height=y * 0.55, base=-y * 0.12)
    area((0, 3, 12), (0, 9, 0), 6, 70, '#FF9AD0'); area((1.2, 1.2, 3.2), (0, 9, 0.6), 1.2, 34, '#C8A8FF')
    V.camera(focus=7.4, fstop=arg('f', 2.4))


SCENES = {'alley': alley, 'harbour': harbour, 'roof': roof}
if __name__ == '__main__':
    SCENES[which](); rg = arg('region', '')
    K.render(os.path.abspath(arg('out', f'{which}.exr')), pct=arg('pct', 100), samples=arg('spp', 72), limit=arg('limit', 0), seed=arg('seed', 0), threads=arg('threads', 2), region=[float(v) for v in rg.split(',')] if rg else None)
