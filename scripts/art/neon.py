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
    hill = [(100, 240), (120, 222), (150, 214), (180, 206), (206, 197), (232, 193), (262, 199), (300, 210), (340, 217), (380, 222), (380, 240)]; mesh('hill', [V.at(a, b, 300) for a, b in hill], [tuple(range(len(hill)))], glow('#0B2C34', 0.8))
    for i in range(90): a = R.uniform(105, 372); P.box(glow(R.choice(['#FFC070', '#FFE0B0', '#BFE8FF', '#FF9A50']), round(R.uniform(2, 6), 0)), V.at(a, R.choice([R.uniform(222, 229.5), R.uniform(212, 229)]), 296), (0.9, 0.05, R.uniform(0.6, 1.6)))
    x, _, z = V.at(226, 189, 290); cyl('tower', (x, 290, z), 1.7, 10, mat('tower', '#D8DDE0', 0.6, emit='#CFE8E8', power=0.35), 24, r2=1.2); sphere('beacon', (x, 290, z + 6.3), 1.5, glow('#FFF4D0', 30))
    mesh('sea', [(edge - 0.2, 1, sea), (400, 1, sea), (400, 299, sea), (-60, 299, sea), (-60, 62, sea), (edge - 0.2, 62, sea)], [(0, 1, 2, 3, 4, 5)], water(wave=0.24, ripple=0.3))
    # the quay, its houses, its rail and lamps
    mesh('quay', [(-30, -4, 0), (edge, -4, 0), (edge, 62, 0), (-30, 62, 0)], [(0, 1, 2, 3)], wet_ground('quay', '#1B1E20', scale=0.5)); P.box(M['conc'], (edge - 0.12, 30, -0.45), (0.3, 68, 1.0)); stripe = worn_paint('stripe', '#C8901E')
    mesh('line', [(edge - 0.75, 0, 0.004), (edge - 0.60, 0, 0.004), (edge - 0.60, 60, 0.004), (edge - 0.75, 60, 0.004)], [(0, 1, 2, 3)], stripe)
    where = [('time', 6.1), ('led', 6.05), ('name', 6.0), ('type', 6.0), ('weather', 5.95), ('room', 5.5), ('item1', 5.5), ('item2', 5.5)]; KEEP.extend((V, SIGNS[n], d) for n, d in where); y, k = 1.6, 0
    while y < 56: w = R.uniform(4.0, 5.0); house(P, M, R, -1, y, w, R.choice([7.6, 10.6, 10.6, 13.6]), k, wall=3.75, lit=k != 3, power=1.15, kinds=('tea', 'books', 'kitchen', 'tea', 'goods')); y += w; k += 1
    railing(M, edge - 0.16, 7.4, 60, 0)
    for y in (9.4, 16.5, 25, 36): lamp(M, edge - 0.45, y, 0, 3.3, '#FFD9A0', 24)
    for d, char, hue, z in ((13, '魚', 'orange', 5.2), (18, '茶', 'teal', 6.8), (24, '麵', 'yellow', 5.4), (31, '冰', 'cyan', 7.6), (40, '湯', 'orange', 6.4)): blade(P, M, -3.05, d, z, 1.0 + d * 0.012, 1.1 + d * 0.012, hue, char, -3.75)
    ferry(M, R, 4.55, 8.7, 11.8, 25, sea)
    # the gate with the signs
    pier_gate(M, (V.at(28, 0, 6.3)[0], V.at(327, 0, 6.3)[0]), 6.32, 6.7, (6.45, 5.0, 4.45, 3.35))
    for n, d in where: board(V, M, SIGNS[n], d, power=13, lit=2.4)
    cart(M, -1.55, 13.4, 0); walker(M, 0.12, 8.6)
    for x, y, c, u, s in ((1.5, 14.5, '#3A2A30', '#FFC98A', 0.97), (-0.5, 20, '#202A38', '#BFE8FF', 1.0), (1.0, 27, '#2A2430', '#FFE0B0', 1.0)): walker(M, x, y, s, coat=c, pack=None, umbrella=u, step=0.1)
    for i, c in enumerate(('#2B7F8C', '#D8D3C8', '#B51E2B', '#2A2D33')): scooter(M, -2.95, 7.6 + i * 0.95, math.radians(62 + (i * 23) % 9), c)
    reflection(V, 176, 290, 130, 44, 12, 'teal', 2.6, 1, 1); reflection(V, 96, 296, 96, 26, 12, 'orange', 2.4, 1, 2); reflection(V, 232, 297, 56, 26, 12, 'yellow', 2.0, 1, 3)
    P.build()
    for y, c, a in ((12, '#103A40', 0.05), (19, '#14505A', 0.10), (30, '#1B6A70', 0.16), (46, '#2A8284', 0.24)): haze(y, c, a)
    area((0, 3, 12), (0, 9, 0), 6, 60, '#6FD0E0'); area((1.2, 1.2, 3.2), (0, 9, 0.6), 1.2, 30, '#9FE8FF')
    V.camera(focus=7.4, fstop=arg('f', 2.0))


SCENES = {'alley': alley, 'harbour': harbour}
if __name__ == '__main__':
    SCENES[which](); rg = arg('region', '')
    K.render(os.path.abspath(arg('out', f'{which}.exr')), pct=arg('pct', 100), samples=arg('spp', 72), limit=arg('limit', 0), seed=arg('seed', 0), threads=arg('threads', 2), region=[float(v) for v in rg.split(',')] if rg else None)
