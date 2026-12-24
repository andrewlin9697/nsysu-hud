#!/usr/bin/env python3
"""校園夜景地圖: the real campus of NSYSU as a lit model at night, seen from above the bay.

    python3 scripts/art/campus.py render pos moon dusk windows lamps EC CM IL --spp 80   # linear light, one file per group
    python3 scripts/art/campus.py render moon windows lamps EC CM IL --wet      # the same on a rainy evening
    python3 scripts/art/campus.py ships                                         # → art/campus-ship-*.png
    python3 scripts/art/campus.py finish                                        # → art/campus-*.jpg, campus-map.json

The files in between go to --work (default /tmp/campus). About 40 minutes on three cores.

Needs: pip install bpy numpy pillow scipy shapely
Map data © OpenStreetMap contributors (ODbL) by way of Overture Maps, heights from Terrain Tiles on AWS;
see campus_data.py. Positions, footprints and paths are real; floors are partly estimated, everything
is a little taller than life, and the windows, trees and lamps are made up.
"""
import argparse
import math
import os
import random
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import campus_geo as G  # noqa: E402

SIZE = (915, 913)      # exactly the canvas of the widget (draw.js SCALE 2.6)
VERSION = 1            # part of the file names: the phone keeps a picture for ever under its name
ART = os.path.join(HERE, '..', '..', 'art')
U = 0.1                # one Blender unit is ten metres
FLOOR = 4.6            # metres; taller than life, so that the windows can be seen
VIEW = {'az': 206.0, 'el': 28.5, 'width': 655.0, 'x': -238.0, 'y': 42.0, 'z': 0.0, 'lens': 70.0}


def options():
    p = argparse.ArgumentParser()
    p.add_argument('what', choices=['render', 'look', 'ships', 'finish'])
    p.add_argument('groups', nargs='*')
    p.add_argument('--work', default='/tmp/campus')
    p.add_argument('--pct', type=int, default=100)
    p.add_argument('--spp', type=int, default=96)
    p.add_argument('--limit', type=float, default=0)
    p.add_argument('--threads', type=int, default=2)
    p.add_argument('--trees', type=float, default=1.0)
    p.add_argument('--tag', default='')
    p.add_argument('--wet', action='store_true', help='after the rain: shiny ground, no moon')
    for k, v in VIEW.items(): p.add_argument(f'--{k}', type=float, default=v)
    return p.parse_args()


# ---------------------------------------------------------------- camera

class View:
    """A long lens above the bay. Projects metres to pixels of the finished picture."""

    def __init__(self, o):
        az, el = math.radians(o.az), math.radians(o.el)
        self.to_cam = np.array([math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)])
        self.flat = np.array([math.cos(az), math.sin(az)])
        self.target = np.array([o.x, o.y, o.z])
        self.dist = o.width * o.lens / 36
        self.pos = self.target + self.to_cam * self.dist
        self.right = np.array([-math.sin(az), math.cos(az), 0])
        self.up = np.cross(self.to_cam, self.right)
        self.lens = o.lens

    def px(self, x, y, z):
        d = np.stack(np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)), -1) - self.pos
        depth = -(d @ self.to_cam)
        k = self.lens / 36 / depth * SIZE[0]
        return SIZE[0] / 2 + d @ self.right * k, SIZE[1] / 2 - d @ self.up * k

    def sees(self, x, y, z, margin=30):
        a, b = self.px(x, y, z)
        return (a > -margin) & (a < SIZE[0] + margin) & (b > -margin) & (b < SIZE[1] + margin)


# ---------------------------------------------------------------- the model

def build(o, view, group):
    import bpy
    import campus_ground as P
    import campus_lib as B
    from shapely.geometry import LineString
    from shapely.ops import unary_union
    B.reset()
    R = random.Random(7)
    ground = G.Ground()
    windows, city = group == 'windows', group == 'lamps'
    hot = group if group in ('EC', 'CM', 'IL') else None

    # --- materials
    wall = {k: B.mat(f'wall-{k}', c, 0.8) for k, c in {'brick': '#9a6350', 'white': '#b9b3a8', 'gray': '#8d9095', 'tan': '#b1987a'}.items()}
    slab, roof = B.mat('slab', '#cfc7bb', 0.75), B.mat('roof', '#575c64', 0.9)
    steel, dark, rock = B.mat('steel', '#c9d2da', 0.3, 0.9), B.mat('dark', '#1a1c20', 0.6), B.mat('rock', '#6f7378', 0.9)
    glass = B.mat('glass', '#0b121d', 0.15, spec=0.7)
    light = {k: B.emission(k, c, p, sampled=k == 'arcade') if windows else glass for k, (c, p) in {'warm': ('#ffb765', 2.6), 'warm2': ('#ff9a45', 2.2), 'cool': ('#c6dbff', 1.7), 'arcade': ('#ffa54f', 2.2)}.items()}
    light['dark'] = glass
    bulb = B.emission('bulb', '#ffb877', 34, sampled=False) if city else dark
    blaze = B.emission('blaze', '#ffb45c', 7.0)

    # --- ground and sea
    def painted(name, make, rough):
        m = B.mat(name, rough=rough); t = m.node_tree; n = t.nodes.new; b = B.bsdf(m)
        path = os.path.join(o.work, f'{name}.png')
        if not os.path.exists(path): make().save(path)
        tc, mp, im = n('ShaderNodeTexCoord'), n('ShaderNodeMapping'), n('ShaderNodeTexImage')
        im.image = bpy.data.images.load(path); im.extension = 'EXTEND'; im.interpolation = 'Cubic'
        w, h = (P.X1 - P.X0) * U, (P.Y1 - P.Y0) * U
        mp.inputs['Location'].default_value = (-P.X0 * U / w, -P.Y0 * U / h, 0); mp.inputs['Scale'].default_value = (1 / w, 1 / h, 1)
        t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], im.inputs[0]); t.links.new(im.outputs['Color'], b.inputs['Base Color'])
        return m, t, b, im
    land, t, b, im = painted('land', P.land, 0.92)
    if o.wet:  # paving and asphalt mirror the lamps, lawns and sand only a little
        n = t.nodes.new
        sep, puddle, ramp, mul = n('ShaderNodeSeparateColor'), n('ShaderNodeTexNoise'), n('ShaderNodeValToRGB'), n('ShaderNodeMath')
        sep.mode = 'HSV'; t.links.new(im.outputs['Color'], sep.inputs[0]); e = ramp.color_ramp.elements; e[0].position, e[1].position = 0.24, 0.42; e[0].color, e[1].color = (0.10, 0.10, 0.10, 1), (0.62, 0.62, 0.62, 1)
        puddle.inputs['Scale'].default_value = 0.9; puddle.inputs['Detail'].default_value = 3; mul.operation = 'MULTIPLY_ADD'; mul.inputs[1].default_value = 0.35; add = n('ShaderNodeMath'); add.operation = 'ADD'; add.inputs[1].default_value = -0.10
        t.links.new(sep.outputs[1], ramp.inputs[0]); t.links.new(puddle.outputs[0], mul.inputs[0]); t.links.new(ramp.outputs[0], mul.inputs[2]); t.links.new(mul.outputs[0], add.inputs[0]); t.links.new(add.outputs[0], b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value = 1.0
        B.bsdf(roof).inputs['Roughness'].default_value = 0.28
    iy, ix = np.where((ground.y >= P.Y0) & (ground.y <= P.Y1))[0], np.where((ground.x >= P.X0) & (ground.x <= P.X1))[0]
    X, Y, Z = (a[np.ix_(iy, ix)] for a in (ground.X, ground.Y, ground.z))
    ny, nx = X.shape
    a = np.arange(ny * nx).reshape(ny, nx)
    faces = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4)
    B.mesh('land', (np.stack([X, Y, Z], -1).reshape(-1, 3) * U).tolist(), faces.tolist(), land, smooth=True)
    water, t, b, im = painted('sea', P.sea, 0.13)
    n = t.nodes.new
    mix = n('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[7].default_value = (0.62, 0.74, 0.80, 1)
    t.links.new(im.outputs['Alpha'], mix.inputs[0]); t.links.new(im.outputs['Color'], mix.inputs[6]); t.links.new(mix.outputs[2], b.inputs['Base Color'])
    rough = n('ShaderNodeMapRange'); rough.inputs[3].default_value = 0.13; rough.inputs[4].default_value = 0.9
    t.links.new(im.outputs['Alpha'], rough.inputs[0]); t.links.new(rough.outputs[0], b.inputs['Roughness'])
    tc, mp = n('ShaderNodeTexCoord'), n('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = -math.radians(o.az); mp.inputs['Scale'].default_value = (2.4, 1, 1)
    wave, bump = n('ShaderNodeTexNoise'), n('ShaderNodeBump'); wave.inputs['Scale'].default_value = 0.42; wave.inputs['Detail'].default_value = 6; wave.inputs['Roughness'].default_value = 0.62; bump.inputs['Strength'].default_value = 0.55; bump.inputs['Distance'].default_value = 0.42
    t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], wave.inputs['Vector']); t.links.new(wave.outputs[0], bump.inputs['Height']); t.links.new(bump.outputs[0], b.inputs['Normal'])
    B.mesh('sea', [(-400, -400, 0), (200, -400, 0), (200, 400, 0), (-400, 400, 0)], [(0, 1, 2, 3)], water)

    # --- buildings
    walls, slabs, roofs = {k: B.Batch() for k in wall}, B.Batch(), B.Batch()
    panes = {k: B.Batch() for k in light}
    hotpanes, tanks = B.Batch(), B.Batch()
    ring = lambda p: [(x * U, y * U) for x, y in list(p.exterior.coords)[:-1]]
    ccw = lambda p: p if p.exterior.is_ccw else type(p)(list(p.exterior.coords)[::-1])
    MIX = {'white': ('cool', 'warm', 'cool', 'warm'), 'brick': ('warm', 'warm', 'warm2', 'cool'), 'tan': ('warm', 'warm2', 'warm'), 'gray': ('warm', 'cool', 'cool')}
    for q in G.BUILDINGS:
        p = ccw(q.poly.simplify(0.4))
        if p.geom_type != 'Polygon' or not view.sees(*q.c, q.z, 170): continue
        z0, h = q.z, q.floors * FLOOR
        dorm = q.id in ('wuling', 'cuiheng')
        r = random.Random(q.n * 31 + 5)
        walls[q.look].prism(ring(p), (z0 - 14) * U, (z0 + h) * U, cap=False)
        low = p.buffer(-0.3, join_style='mitre')
        roofs.prism(ring(ccw(low if low.geom_type == 'Polygon' else p)), (z0 + h - 0.6) * U, (z0 + h) * U)
        wide = ccw(p.buffer(0.55, join_style='mitre'))
        for i in range(1, q.floors + 1): slabs.prism(ring(wide), (z0 + i * FLOOR - 0.55) * U, (z0 + i * FLOOR + (0.9 if i == q.floors else 0.15)) * U, cap=i < q.floors)
        inner = p.buffer(-2.2)
        x0, y0, x1, y1 = p.bounds
        for _ in range(int(3 + p.area / 420) if q.known else 1):  # what stands on the roof
            x, y = r.uniform(x0, x1), r.uniform(y0, y1)
            if not inner.contains(G.points(x, y)): continue
            k = r.random()
            if k < 0.35: walls[q.look].box(x * U, y * U, (z0 + h) * U, r.uniform(4, 8) * U, r.uniform(4, 7) * U, r.uniform(2.6, 4.2) * U)
            elif k < 0.75: roofs.box(x * U, y * U, (z0 + h) * U, r.uniform(2, 5) * U, r.uniform(2, 4) * U, r.uniform(1, 2) * U)
            else: tanks.tube(x * U, y * U, (z0 + h) * U, (z0 + h + 2.6) * U, 1.3 * U)
        mixed = ('warm', 'warm2', 'warm', 'cool') if dorm else MIX[q.look]
        share = 0.60 if dorm else 0.42 if q.id == 'IL' else 0.24 if q.known else 0.45
        pts = list(p.exterior.coords)
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):  # windows, on the sides the camera sees
            L = math.hypot(bx - ax, by - ay)
            if L < 3: continue
            ux, uy = (bx - ax) / L, (by - ay) / L
            wx, wy = uy, -ux
            if wx * view.flat[0] + wy * view.flat[1] < 0.03: continue
            count = max(1, int((L - 1.0) / 4.3)); step = (L - 1.0) / count
            for fl in range(q.floors):
                run = r.random() < 0.3
                za = z0 + (fl + 0.28) * FLOOR; zb = za + 0.54 * FLOOR
                arcade = fl == 0 and q.known and not dorm and p.area > 1500
                for i in range(count):
                    s0 = 0.5 + i * step + step * 0.13; s1 = s0 + step * 0.74
                    kind = 'arcade' if arcade else r.choice(mixed) if r.random() < share * (1.7 if run else 0.75) else 'dark'
                    for e, batch in ((0.10, panes[kind]), (0.16, hotpanes if q.id == hot and r.random() < 0.94 else None)):
                        if batch is not None: batch.quad([((ax + ux * s + wx * e) * U, (ay + uy * s + wy * e) * U, z * U) for s, z in ((s0, za), (s1, za), (s1, zb), (s0, zb))])
    for k, x in walls.items(): x.build(f'walls-{k}', wall[k])
    for k, x in panes.items(): x.build(f'panes-{k}', light[k])
    slabs.build('slabs', slab); roofs.build('roofs', roof); tanks.build('tanks', steel, smooth=True)

    # --- where nothing may stand
    H, W = int((P.Y1 - P.Y0) * P.PX), int((P.X1 - P.X0) * P.PX)
    mask = lambda g: P.rasterize(g, (H, W))
    open_ = unary_union([p for k, _, p in G.AREAS if k in ('pitch', 'track', 'plaza', 'pedestrian', 'basin', 'pond', 'swimming_pool', 'parking')])
    roads = unary_union([LineString(p).buffer(P.ROAD.get(k, 5) / 2 + 1.6) for k, p in G.ROADS])
    houses = unary_union([b.poly.buffer(3) for b in G.BUILDINGS])
    blocked = mask(G.SEA) | mask(G.BEACH) | mask(open_) | mask(roads) | mask(houses)
    core = mask(G.Polygon([(-104, -300), (72, -300), (72, -196), (182, -118), (182, 78), (68, 98), (-100, 98)]))
    at = lambda m, x, y: m[np.clip(((P.Y1 - y) * P.PX).astype(int), 0, H - 1), np.clip(((x - P.X0) * P.PX).astype(int), 0, W - 1)]

    # --- trees
    leaf = B.mat('leaf', '#24512d', 0.9); t = leaf.node_tree
    info, ramp = t.nodes.new('ShaderNodeObjectInfo'), t.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*B.lin('#173820'), 1); ramp.color_ramp.elements[1].color = (*B.lin('#477436'), 1)
    t.links.new(info.outputs['Random'], ramp.inputs[0]); t.links.new(ramp.outputs[0], B.bsdf(leaf).inputs['Base Color'])
    kinds = []
    for k in range(5):
        c = B.Batch(); rr = random.Random(k)
        for i in range(3): c.ball(rr.uniform(-0.35, 0.35) * (i > 0), rr.uniform(-0.35, 0.35) * (i > 0), rr.uniform(-0.1, 0.35) * (i > 0), rr.uniform(0.62, 0.86) if i else 0.9, 9, 6)
        me = c.build(f'tree{k}', leaf)
        for v in me.data.vertices: v.co *= 0.86 + 0.26 * rr.random()
        me.hide_render = True; me.location.z = -50; kinds.append(me.data)
    rng = np.random.default_rng(3)
    N = int(52000 * o.trees)
    x, y = rng.uniform(P.X0, P.X1, N), rng.uniform(P.Y0, P.Y1, N)
    z = ground.at(x, y)
    inside = at(core, x, y)
    ok = ~at(blocked, x, y) & view.sees(x, y, z, 40) & (rng.random(N) < np.where(inside, 0.16, np.clip((z - 6) / 22, 0.22, 1.0)))
    size = np.where(inside, rng.uniform(2.2, 3.6, N), rng.uniform(3.6, 6.4, N))
    for i in np.where(ok)[0]:
        ob = bpy.data.objects.new('t', kinds[R.randrange(5)]); s = size[i]
        ob.location = (x[i] * U, y[i] * U, (z[i] + s * 0.62) * U)
        ob.scale = (s * U * R.uniform(0.85, 1.15), s * U * R.uniform(0.85, 1.15), s * U * R.uniform(0.8, 1.2)); ob.rotation_euler = (0, 0, R.uniform(0, 6.28)); B.link(ob)

    # --- lamps along every road and path
    posts, bulbs, lamps = B.Batch(), B.Batch(), []
    solid = mask(unary_union([b.poly for b in G.BUILDINGS])) | mask(G.SEA)
    for kind, pts in G.ROADS:
        if kind in ('path', 'track'): continue
        line = LineString(pts); gap = 24 if kind in ('footway', 'steps', 'pedestrian') else 27
        side = 1
        for d in np.arange(gap / 2, line.length, gap):
            p, q = line.interpolate(d), line.interpolate(min(line.length, d + 1)); ux, uy = q.x - p.x, q.y - p.y; m = math.hypot(ux, uy) or 1
            off = P.ROAD.get(kind, 5) / 2 + 0.6; side = -side
            lx, ly = p.x - uy / m * off * side, p.y + ux / m * off * side
            if any((lx - k[0]) ** 2 + (ly - k[1]) ** 2 < 225 for k in lamps) or at(solid, np.array([lx]), np.array([ly]))[0]: continue
            lz = ground.at(lx, ly)
            if view.sees(lx, ly, lz, 60): lamps.append((lx, ly, lz, 5.2 if kind in ('footway', 'steps') else 7.5))
    for lx, ly, lz, h in lamps:
        posts.box(lx * U, ly * U, lz * U, 0.022, 0.022, h * U); bulbs.ball(lx * U, ly * U, (lz + h) * U, 0.055)
        if city: B.lamp('POINT', (lx * U, ly * U, (lz + h - 0.8) * U), 15 if h > 6 else 9, '#ffb566', 0.05)
    print('trees', int(ok.sum()), 'lamps', len(lamps), flush=True)

    # --- the beach: floodlights along the promenade, umbrellas
    edge = LineString([(-243, 69), (-229, 1), (-225, -53), (-203, -101), (-192, -154), (-201, -217), (-202, -290)])
    for d in np.arange(14, edge.length, 34):
        p = edge.interpolate(d); z0 = ground.at(p.x, p.y)
        posts.box(p.x * U, p.y * U, z0 * U, 0.03, 0.03, 1.0); bulbs.ball(p.x * U, p.y * U, z0 * U + 1.0, 0.085)
        if city: B.lamp('SPOT', (p.x * U, p.y * U, z0 * U + 0.95), 150, '#ffb469', 0.10, target=((p.x - 42) * U, p.y * U, 0.1), spot_size=2.2, spot_blend=1.0)
    shade = {k: B.Batch() for k in 'ab'}
    for i in range(9):
        for j in range(3):
            x, y = -236 - j * 9 - i * 0.6, -92 - i * 9.5 + R.uniform(-1, 1); z0 = ground.at(x, y)
            posts.box(x * U, y * U, z0 * U, 0.012, 0.012, 0.24); shade['ab'[(i + j) % 2]].tube(x * U, y * U, (z0 + 2.1) * U, (z0 + 3.1) * U, 2.3 * U, 0.02, 8)
    shade['a'].build('shade-a', B.mat('shade-a', '#d8d2c4', 0.8)); shade['b'].build('shade-b', B.mat('shade-b', '#a8432f', 0.8))

    # --- breakwaters
    rocks = B.Batch()
    for pts in G.BREAKWATERS:
        line = LineString(pts)
        for d in np.arange(0, line.length, 1.6):
            q = line.interpolate(d)
            for _ in range(4): rocks.box((q.x + R.uniform(-5, 5)) * U, (q.y + R.uniform(-5, 5)) * U, -0.25, R.uniform(2, 4) * U, R.uniform(2, 4) * U, R.uniform(3.2, 5.2) * U, R.uniform(0, 1.5))
    rocks.build('rocks', rock)

    posts.build('posts', dark); bulbs.build('bulbs', bulb)

    # --- the town behind the hill, only as lights in the distance
    far = {k: B.Batch() for k in ('warm', 'cool', 'dark')}
    B.mesh('plain', [(P.X1 * U - 2, -160, 0.3), (420, -160, 0.3), (420, 200, 0.3), (P.X1 * U - 2, 200, 0.3)], [(0, 1, 2, 3)], B.mat('plain', '#1c2024', 0.9))
    c, s_ = math.cos(-0.62), math.sin(-0.62)
    for i in range(-8, 60):
        for j in range(-45, 45):
            x, y = i * 34 + R.uniform(-5, 5), j * 30 + R.uniform(-5, 5); x, y = 700 + x * c - y * s_, x * s_ + y * c
            if x < P.X1 - 10 or not view.sees(x, y, 5, 20): continue
            h = R.uniform(8, 26); far['dark'].box(x * U, y * U, 0.3, R.uniform(14, 24) * U, R.uniform(12, 20) * U, h * U, -0.62)
            for _ in range(5): far['warm' if R.random() < 0.72 else 'cool'].box((x + R.uniform(-13, 13)) * U, (y + R.uniform(-12, 12)) * U, R.uniform(4, h + 3) * U, 0.16, 0.16, 0.16)
    far['dark'].build('far', roof)
    if windows: far['warm'].build('far-warm', B.emission('far-warm', '#ffb565', 7, False)); far['cool'].build('far-cool', B.emission('far-cool', '#d5e4ff', 6, False))

    # --- cars on the shore road
    cars, front, back = B.Batch(), B.Batch(), B.Batch()
    for kind, pts in G.ROADS:
        if kind not in ('secondary', 'tertiary', 'primary', 'unclassified'): continue
        line = LineString(pts)
        for d in np.arange(R.uniform(5, 40), line.length, 58):
            way = 1 if R.random() < 0.5 else -1
            p, q = line.interpolate(d), line.interpolate(min(line.length, d + 1)); ux, uy = q.x - p.x, q.y - p.y; m = math.hypot(ux, uy)
            if m == 0: continue
            ux, uy = ux / m * way, uy / m * way; cx, cy = p.x + uy * 2.4, p.y - ux * 2.4; cz = ground.at(cx, cy)
            if not view.sees(cx, cy, cz, 20): continue
            rot = math.atan2(uy, ux); cars.box(cx * U, cy * U, (cz + 0.3) * U, 0.46, 0.20, 0.13, rot)
            for s in (-0.6, 0.6):
                front.box((cx + ux * 2.4 - uy * s) * U, (cy + uy * 2.4 + ux * s) * U, (cz + 0.8) * U, 0.05, 0.05, 0.04, rot); back.box((cx - ux * 2.4 - uy * s) * U, (cy - uy * 2.4 + ux * s) * U, (cz + 0.8) * U, 0.05, 0.05, 0.04, rot)
            if city: B.lamp('SPOT', ((cx + ux * 2.6) * U, (cy + uy * 2.6) * U, (cz + 0.9) * U), 9, '#fff1d6', 0.02, target=((cx + ux * 22) * U, (cy + uy * 22) * U, cz * U), spot_size=0.9, spot_blend=0.8)
    cars.build('cars', dark); front.build('front', B.emission('front', '#fff4dc', 60, False) if city else dark); back.build('back', B.emission('back', '#ff2a1f', 45, False) if city else dark)

    # --- light
    if group == 'moon' and o.wet: B.world('#3a4c63', 0.55)  # a low, grey sky
    elif group == 'dusk':  # half an hour after sunset: blue from above, the last pink from behind the camera
        B.world('#4468ad', 0.62)
        w = view.flat; B.lamp('SUN', (0, 0, 0), 0.62, '#ff9f86', math.radians(50), target=(-w[0], -w[1], -0.22))
    elif group == 'moon':
        B.world('#1b2f52', 0.75)
        m = math.radians(o.az + 128)  # high on the left, behind the hill: roofs and tree tops get an edge
        B.lamp('SUN', (0, 0, 0), 1.3, '#a9c3f2', math.radians(1.5), target=(-math.cos(m), -math.sin(m), -0.80))
        glint = B.lamp('SUN', (0, 0, 0), 0.055, '#c9dcff', math.radians(4), target=(view.flat[0] * math.cos(math.radians(o.el)), view.flat[1] * math.cos(math.radians(o.el)), -math.sin(math.radians(o.el))))
        glint.visible_diffuse = False
    else: B.world('#000000', 0)
    if hot:
        hotpanes.build('hotpanes', blaze)
        for q in G.buildings(hot):
            p = ccw(q.poly); top = q.z + q.floors * FLOOR
            line = LineString(p.buffer(7).exterior.coords)
            for d in np.arange(0, line.length, 16):
                a = line.interpolate(d); B.lamp('POINT', (a.x * U, a.y * U, (ground.at(a.x, a.y) + 5) * U), 20, '#ffa850', 0.25)
            B.lamp('POINT', (q.c[0] * U, q.c[1] * U, (top + 14) * U), 260, '#ffc27a', 0.3)
    B.camera(tuple(view.pos * U), tuple(view.target * U), o.lens)
    return B


def positions(B, o):
    """Where every pixel is, in metres: for haze and masks while finishing."""
    import bpy
    m = bpy.data.materials.new('pos'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = t.nodes.new
    out, em, geo, add = n('ShaderNodeOutputMaterial'), n('ShaderNodeEmission'), n('ShaderNodeNewGeometry'), n('ShaderNodeVectorMath')
    add.inputs[1].default_value = (100, 100, 100); t.links.new(geo.outputs['Position'], add.inputs[0]); t.links.new(add.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], out.inputs[0])
    bpy.context.view_layer.material_override = m
    bpy.context.scene.cycles.pixel_filter_type = 'BOX'; bpy.context.scene.cycles.filter_width = 0.3


# ---------------------------------------------------------------- finishing

def agx(v):
    """Film-like tone curve (AgX, polynomial fit by B. Wrensch), linear light → sRGB."""
    m = np.array([[0.842479062253094, 0.0784335999999992, 0.0792237451477643], [0.0423282422610123, 0.878468636469772, 0.0791661274605434], [0.0423756549057051, 0.0784336, 0.879142973793104]])
    v = np.clip((np.log2(np.maximum(v @ m.T, 1e-10)) + 12.47393) / 16.499999, 0, 1)
    v2 = v * v; v4 = v2 * v2
    v = np.maximum(15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232, 0)
    return np.clip(v @ np.linalg.inv(m).T, 0, 1)


def grade(v, power=1.22, sat=1.28):
    luma = lambda c: (c @ [0.2126, 0.7152, 0.0722])[..., None]
    v = v ** power
    return np.clip(luma(v) + (v - luma(v)) * sat, 0, 1)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


MOODS = {  # name → light groups, gains, colour of the air, colour of the water
    'night': {'sky': 'moon', 'wet': '', 'gain': 1.0, 'windows': 1.0, 'lamps': 0.80, 'air': (0.0045, 0.0095, 0.022), 'sea': (0.0016, 0.0062, 0.0165), 'path': 2.6, 'expose': 1.35},
    'dusk': {'sky': 'dusk', 'wet': '', 'gain': 3.4, 'windows': 0.95, 'lamps': 0.70, 'air': (0.085, 0.105, 0.190), 'sea': (0.0020, 0.0070, 0.0180), 'path': 0.5, 'expose': 1.25},
    'rain': {'sky': 'moon', 'wet': '-wet', 'gain': 4.2, 'windows': 1.05, 'lamps': 1.35, 'air': (0.040, 0.066, 0.080), 'sea': (0.0034, 0.0088, 0.0130), 'path': 0.5, 'expose': 1.30},
}


class Finish:
    def __init__(self, o, view, mood='night'):
        import campus_lib as B
        from scipy.ndimage import gaussian_filter
        self.view, self.o, self.ground, self.m = view, o, G.Ground(), MOODS[mood]
        self.mood = mood
        self.load = lambda g: B.load(os.path.join(o.work, f'{g}{o.tag}.exr'))[..., :3].astype(np.float64)
        self.blur = lambda a, r: np.stack([gaussian_filter(a[..., i], r) for i in range(a.shape[-1])], -1)
        self.pos = (self.load('pos') - 100) / U
        self.H, self.W = self.pos.shape[:2]
        self.k = self.W / SIZE[0]
        self.yy, self.xx = np.mgrid[0:self.H, 0:self.W] / (self.k * 2.6)  # widget points
        self.away = (self.pos[..., :2] - view.target[:2]) @ -view.flat
        self.water = gaussian_filter((self.pos[..., 2] < 0.05).astype(float), 0.8 * self.k)[..., None]
        self.sky, self.city = self.load(self.m['sky'] + self.m['wet']), self.load('windows' + self.m['wet']) * self.m['windows'] + self.load('lamps' + self.m['wet']) * self.m['lamps']

    def air(self, v):
        """A little haze between here and the far side; the rain brings the clouds down on the hill."""
        far = 1 - np.exp(-np.maximum(0, self.away - 300) / (1500 if self.mood != 'rain' else 620))
        if self.mood == 'rain':
            from campus_ground import noise
            soft = noise((self.H, self.W), 210 * self.k, 12, 3) * np.exp(-((self.yy - 66) / 44) ** 2) + 0.6 * noise((self.H, self.W), 260 * self.k, 21, 3) * np.exp(-((self.yy - 128) / 26) ** 2)
            far = 1 - (1 - far) * (1 - np.clip((soft - 0.22) * 1.5, 0, 0.72))
        return v * (1 - far[..., None]) + np.array(self.m['air']) * far[..., None]

    def base(self):
        """The softly lit campus in linear light."""
        m = self.sky.copy()
        path = np.exp(-((self.xx - 268 - (self.yy - 230) * 0.05) / 55) ** 2)[..., None]  # moonlight on the water, beside the words
        wave = m.mean(axis=-1, keepdims=True); wave = wave / (self.blur(wave, 24 * self.k) + 1e-4)
        sea = m * (0.35 + self.m['path'] * path) + np.array(self.m['sea']) * (0.45 + 0.55 * np.clip(wave, 0, 1.9)) * (1 + 0.5 * path)
        grey = sea @ [0.2126, 0.7152, 0.0722]; sea = 0.30 * sea + 0.70 * grey[..., None] * np.array([0.52, 0.99, 2.35] if self.mood != 'rain' else [0.62, 1.06, 1.55])  # no coloured specks in the surf
        m = m * (1 - self.water) + sea * self.water
        c = self.city; grey = c.mean(axis=-1, keepdims=True)
        c = c * (1 - self.water) + (c * 0.45 + grey * np.array([0.10, 0.16, 0.24])) * self.water  # no brown water
        return m * self.m['gain'] + c

    def shade(self, v):
        """Darker corners, and a quiet place for the words."""
        x, y = self.xx, self.yy
        spot = lambda cx, cy, rx, ry, a: 1 - a * np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) ** 1.5)
        dark = 0.42 if self.mood != 'dusk' else 0.72
        f = spot(74, 262, 150, 66, dark) * spot(56, 22, 86, 34, 0.86) * spot(318, 20, 62, 32, 0.86) * (1 - 0.40 * (1 - smooth(0, 40, y))) * (1 - 0.32 * smooth(0.78, 1.38, np.hypot((x - 176) / 176, (y - 176) / 176)))
        f = f * (1 - (0.35 if self.mood != 'dusk' else 0.55) * smooth(285, 351, y))
        return v * f[..., None]

    def lens(self, v):
        """Tilt-shift: sharp from the beach to the last dormitory, soft lights on the far side."""
        from scipy.ndimage import convolve
        def disc(r):
            n = int(math.ceil(r)); y, x = np.mgrid[-n:n + 1, -n:n + 1]; d = np.clip(r + 0.5 - np.hypot(x, y), 0, 1); return d / d.sum()
        size = (np.clip((self.away - 520) / 420, 0, 1) * 4.6 + np.clip((-self.away - 160) / 420, 0, 1) * 1.6) * self.k
        steps = [0, 1.2 * self.k, 2.6 * self.k, 4.6 * self.k]
        layers = [v] + [np.stack([convolve(v[..., i], disc(r), mode='nearest') for i in range(3)], -1) for r in steps[1:]]
        out = v.copy()
        for a, b, p, q in zip(steps, steps[1:], layers, layers[1:]):
            t = np.clip((size - a) / (b - a), 0, 1)[..., None]
            out = np.where((size > a)[..., None], p * (1 - t) + q * t, out)
        return out

    def bloom(self, v):
        hi = np.minimum(np.maximum(v - 0.55, 0), 14.0); k = self.k; far = 1.7 if self.mood == 'rain' else 1.0
        return v + 0.20 * self.blur(hi, 1.6 * k) + 0.12 * self.blur(hi, 5 * k) + far * (0.07 * self.blur(hi, 16 * k) + 0.045 * self.blur(hi, 46 * k))

    def foot(self, id_):
        """Middle of a building's roof in widget points."""
        q = max(G.buildings(id_), key=lambda b: b.poly.area)
        cx, cy = q.c if id_ != 'CM' else (-52.0, -52.0)
        x, y = self.view.px(cx, cy, q.z + q.floors * FLOOR)
        return float(x) / 2.6, float(y) / 2.6

    def beam(self, id_):
        """Light rising from the roof, as linear light to add."""
        x0, y0 = self.foot(id_)
        up = np.maximum(0, y0 - self.yy); wide = 1 + up / 210
        d = np.abs(self.xx - x0) / wide
        start = smooth(-1.4, 1.4, y0 - self.yy + 1.5 * np.sqrt(np.maximum(0, 1 - (d / 5.5) ** 2)))
        core = np.exp(-(d / 1.9) ** 2) * 6.5 * (0.30 + 0.70 * np.exp(-up / 80)) + np.exp(-(d / 4.6) ** 2) * 1.5 * (0.35 + 0.65 * np.exp(-up / 90)) + np.exp(-(d / 13) ** 2) * 0.16
        pool = np.exp(-(((self.xx - x0) / 7.5) ** 2 + ((self.yy - y0) / 3.4) ** 2)) * 7.0
        return (core * start + pool)[..., None] * np.array([1.0, 0.63, 0.29])

    def drops(self, a):
        """Rain in front of the lens."""
        from scipy.ndimage import gaussian_filter, map_coordinates
        r = np.random.default_rng(5); out = np.zeros((self.H, self.W))
        for n, long, bright in ((760, 30, 0.17), (420, 58, 0.24), (90, 120, 0.22)):
            layer = np.zeros((self.H, self.W))
            for x, y in zip(r.uniform(0, self.W, int(n)), r.uniform(-60, self.H, int(n))):
                t = np.arange(0, long * self.k); xs, ys = (x - t * 0.16).astype(int), (y + t).astype(int); ok = (xs >= 0) & (xs < self.W) & (ys >= 0) & (ys < self.H); layer[ys[ok], xs[ok]] = np.maximum(layer[ys[ok], xs[ok]], (np.sin(np.pi * t / t[-1]) * r.uniform(0.4, 1))[ok])
            out += gaussian_filter(layer, 0.6 * self.k) * bright
        quiet = 1 - 0.75 * np.exp(-(((self.xx - 80) / 130) ** 2 + ((self.yy - 262) / 52) ** 2))
        return np.clip(a + (out * quiet)[..., None] * np.array([0.72, 0.86, 1.0]) * (1 - a), 0, 1)

    def picture(self, lit=None):
        v = self.base()
        if lit: v = v * 0.86 + self.load(lit + self.m['wet']) * 1.3
        v = self.lens(self.air(v))
        if lit: v = v + self.beam(lit)
        out = grade(agx(self.bloom(self.shade(v)) * self.m['expose']))
        return self.drops(out) if self.mood == 'rain' else out


def look(o, view):
    """python3 campus.py look night:EC dusk rain:IL → pictures to judge"""
    from PIL import Image
    for g in o.groups:
        mood, _, lit = g.partition(':')
        a = Finish(o, view, mood).picture(lit or None)
        Image.fromarray((a * 255 + 0.5).astype(np.uint8)).save(os.path.join(o.work, f'look-{mood}{lit}{o.tag}.png'))


# ---------------------------------------------------------------- ships

def ships(o, view):
    """Three little ships with the same light and from the same angle, drawn on the water by the widget."""
    import campus_lib as B
    from PIL import Image
    from scipy.ndimage import gaussian_filter
    K, W, H = 4, 112, 76  # rendered four times as large; size of the finished sprite in canvas pixels
    for n in (1, 2, 3):
        B.reset(); R = random.Random(n)
        hull, keel, white, red, dark = B.mat('hull', ('#1d3f63', '#e6e2d8', '#2c6a63')[n - 1], 0.45), B.mat('keel', '#7a2a22', 0.6), B.mat('white', '#dcd8cf', 0.5), B.mat('red', '#a8402f', 0.6), B.mat('dark', '#20242a', 0.6)
        win, lampm, port = B.emission('win', '#ffb765', 3.4), B.emission('lamp', '#ffe2b0', 34), B.emission('port', '#ff3b30', 34)
        L, half = (6.6, 5.2, 4.2)[n - 1] / 2, (0.62, 0.66, 0.52)[n - 1]
        side = [(-L, -half * .8), (L * .62, -half), (L, 0), (L * .62, half), (-L, half * .8)]
        for z0, z1, k, m in ((-0.1, 0.16, 0.90, keel), (0.16, 0.62, 1.0, hull)): q = B.Batch(); q.prism([(x * k, y * k) for x, y in side], z0, z1); q.build('h', m)
        b, w, l, p = B.Batch(), B.Batch(), B.Batch(), B.Batch()
        def cabin(x, z, lx, ly, lz, rows, step=0.30):
            b.box(x, 0, z, lx, ly, lz)
            for r in range(rows):
                za = z + lz * (r + 0.35) / rows; h = lz / rows * 0.45
                for i in range(max(1, int(lx / step))):
                    a = x - lx / 2 + step * (i + 0.22); w.quad([(a, -ly / 2 - .01, za), (a + step * .6, -ly / 2 - .01, za), (a + step * .6, -ly / 2 - .01, za + h), (a, -ly / 2 - .01, za + h)]); w.quad([(a + step * .6, ly / 2 + .01, za), (a, ly / 2 + .01, za), (a, ly / 2 + .01, za + h), (a + step * .6, ly / 2 + .01, za + h)])
                w.quad([(x - lx / 2 - .01, ly * .4, za), (x - lx / 2 - .01, -ly * .4, za), (x - lx / 2 - .01, -ly * .4, za + h), (x - lx / 2 - .01, ly * .4, za + h)])
        if n == 1:  # container ship
            cabin(-L * .74, 0.62, 0.75, 0.95, 1.35, 4, 0.25); colours = [B.mat(f'c{i}', c, 0.7) for i, c in enumerate(('#b5483a', '#2f6f8f', '#c9a24a', '#5b7f5a', '#8d8a86'))]
            for i in range(6):
                for j in range(3):
                    for k in range(R.choice((1, 2, 2, 3))): c = B.Batch(); c.box(-L * .48 + i * 0.72, (j - 1) * 0.36, 0.64 + k * 0.33, 0.68, 0.33, 0.31); c.build('c', colours[R.randrange(5)])
            l.ball(-L * .74, 0, 2.25, 0.09); l.ball(L * .86, 0, 1.0, 0.07); p.ball(-L * .5, -half, 1.2, 0.05)
        elif n == 2:  # ferry
            cabin(-0.15, 0.62, 3.9, 1.05, 0.55, 1, 0.27); cabin(-0.35, 1.19, 3.1, 0.92, 0.50, 1, 0.27); cabin(0.75, 1.71, 0.8, 0.7, 0.42, 1, 0.2)
            q = B.Batch(); q.tube(-1.2, 0, 1.7, 2.35, 0.22, 0.18, 12); q.build('funnel', red); l.ball(0.75, 0, 2.5, 0.08); l.ball(-L * .9, 0, 1.0, 0.07); p.ball(1.0, -0.5, 1.8, 0.05)
        else:  # boat with a string of lamps, fishing for squid
            cabin(-0.55, 0.62, 1.15, 0.72, 0.72, 1, 0.26); q = B.Batch(); q.box(-0.55, 0, 1.34, 0.05, 0.05, 0.95); q.box(1.45, 0, 0.62, 0.05, 0.05, 0.95); q.box(-1.7, 0, 0.62, 0.05, 0.05, 0.95); q.build('m', dark)
            for i in range(9):
                t = i / 8
                for y in (-0.42, 0.42): l.ball(-1.7 + 3.15 * t, y, 1.52 - 0.32 * math.sin(math.pi * t), 0.075)
            p.ball(-0.55, 0, 2.3, 0.06)
        for q, m in ((b, white), (w, win), (l, lampm), (p, port)): q.build('part', m)
        B.world('#22385c', 0.9); f = view.flat
        turn = math.radians(o.az) + math.pi / 2 + math.radians(24)
        for ob in list(B.bpy.context.scene.collection.objects):
            if ob.type == 'MESH': ob.rotation_euler[2] = turn
        B.lamp('SUN', (0, 0, 0), 1.4, '#a9c3f2', 0.03, target=(-math.cos(math.radians(o.az + 128)), -math.sin(math.radians(o.az + 128)), -0.8))
        B.lamp('POINT', (f[0] * 1.5, f[1] * 1.5, 2.6), 15, '#ffd9a0', 0.4); B.lamp('POINT', (-1.2, 0, 3.0), 8, '#ffd9a0', 0.4)
        metres = W / SIZE[0] * o.width * view.dist / view.dist  # same scale as the campus
        c = np.array([0, 0, 0.55]); d = metres * U * 200 / 36
        B.camera(tuple(c + view.to_cam * d), tuple(c), 200)
        path = os.path.join(o.work, f'ship{n}.exr'); B.render(path, (W * K, H * K), 100, 64, o.threads, 0, transparent=True)
        a = B.load(path).astype(float); a = a.reshape(H, K, W, K, 4).mean(axis=(1, 3))
        rgb, alpha = a[..., :3], np.clip(a[..., 3:], 0, 1)
        body = grade(agx(rgb / np.maximum(alpha, 1e-3) * 1.35)) * (alpha > 0.01)
        # light around the lamps, and long reflections on the water below the hull
        hi = np.minimum(np.maximum(rgb - 0.6, 0), 8); glow = sum(g * np.stack([gaussian_filter(hi[..., i], r) for i in range(3)], -1) for g, r in ((0.35, 1.6), (0.30, 4.5)))
        low = np.zeros_like(rgb); line = int(H / 2 + 7)
        for i in range(H - line):
            y = line - 1 - int(i * 0.8)
            if y >= 0: low[line + i] = np.minimum(rgb[y] * alpha[y], 3) * math.exp(-i / 11)
        rows = np.arange(H)[:, None, None]; low = np.stack([gaussian_filter(low[..., i], (2.6, 1.1)) for i in range(3)], -1) * (0.62 + 0.38 * np.sin(rows * 1.9)) * 0.55
        light = agx((glow + low * (1 - alpha)) * 1.2); extra = light.max(axis=-1, keepdims=True); extra = np.where(extra < 0.03, 0, extra)
        fade = np.minimum(1, np.minimum(np.minimum(np.arange(W), np.arange(W)[::-1])[None, :], np.minimum(np.arange(H), np.arange(H)[::-1])[:, None]) / 9)[..., None]; extra = extra * fade
        out_a = alpha + extra * (1 - alpha); out = (body * alpha + light * (1 - alpha) * fade) / np.maximum(out_a, 1e-3) + light * 0.5 * alpha
        Image.fromarray((np.clip(np.dstack([out, out_a]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(ART, f'campus-ship-{n}-{VERSION}.png'), optimize=True)


# ---------------------------------------------------------------- what the widget needs to know

STARTS = {'wuling': '武嶺二村', 'cuiheng': '翠亨山莊'}
LIT = {'EC': 'ec', 'CM': 'cm', 'IL': 'il'}
BOX = {'EC': (150, 0, 352, 150), 'CM': (140, 0, 352, 206), 'IL': (118, 0, 330, 166)}  # what lights up with a building, in widget points


def chart(o, view, foot):
    """campus-map.json: tenths of a widget point for roofs, routes, the shore; canvas pixels for the pictures."""
    import json
    from shapely import contains_xy
    from shapely.geometry import LineString
    ground = G.Ground(); tall = [(b, b.z + b.floors * FLOOR) for b in G.BUILDINGS]
    pt = lambda x, y, z: tuple(float(v) / 2.6 for v in view.px(x, y, z))
    ten = lambda p: [round(p[0] * 10), round(p[1] * 10)]
    tan = math.tan(math.radians(o.el))

    def behind(x, y, z):
        """Is there a building between this spot and the camera?"""
        for d in np.arange(3, 110, 3.0):
            a, b = x + view.flat[0] * d, y + view.flat[1] * d
            if any(top > z + d * tan and contains_xy(q.poly, a, b) for q, top in tall if abs(q.c[0] - a) < 150 and abs(q.c[1] - b) < 150): return True
        return False

    out = {'_source': 'made by scripts/art/campus.py; map data © OpenStreetMap contributors (ODbL)', 'roof': {}, 'dorm': {}, 'routes': {}, 'lit': {}, 'shore': [], 'shapes': []}
    ids = ['EC', 'CM', 'IL', 'SC', 'EN', 'GE', 'MA', 'IR', 'LA', 'FA', 'GM', 'ACT', 'ADM', 'YAT', 'BCH']
    for i in ids: out['roof'][i] = ten(foot(i))
    for dorm, name in STARTS.items():
        homes = [b for b in G.BUILDINGS if b.name == name]
        home = max(homes, key=lambda b: b.poly.area)
        out['dorm'][dorm] = ten(pt(*home.c, home.z + home.floors * FLOOR)); out['routes'][dorm] = {}
        for i in ids:
            way = LineString(G.route(home.poly, max(G.buildings(i), key=lambda b: b.poly.area).poly)).simplify(1.0)
            fine = [way.interpolate(d) for d in np.arange(0, way.length + 0.5, 1.0)]
            xyz = [(p.x, p.y, ground.at(p.x, p.y) + 1.0) for p in fine]; px = [pt(*q) for q in xyz]
            dots, last, gone = [], None, 0.0
            for q, a in zip(xyz, px):
                gone += math.dist(a, last) if last else 5.2; last = a
                if gone < 5.2: continue
                gone -= 5.2
                if not (5 < a[0] < 347 and 5 < a[1] < 300): break
                dots.append(ten(a) + ([1] if behind(*q) else []))
            out['routes'][dorm][i] = dots
            print(dorm, i, f'{way.length:.0f} m', len(dots), 'dots')
    coast = [pt(x, y, 0) for x, y in max(G.SEA.geoms, key=lambda g: g.area).exterior.coords] if hasattr(G.SEA, 'geoms') else [pt(x, y, 0) for x, y in G.SEA.exterior.coords]
    line = LineString(coast)
    for y in range(200, 305, 5):  # the water's edge right of the words
        hit = line.intersection(LineString([(185, y), (420, y)])); xs = [g.x for g in getattr(hit, 'geoms', [hit]) if not g.is_empty and g.geom_type == 'Point']
        out['shore'].append([round(min(xs + [352]) * 10), y * 10])
    # roofs and the coast as lines, for the first minutes without a picture
    out['coast'] = [ten(p) for p in coast if -60 < p[0] < 420 and -60 < p[1] < 420]
    for b, top in sorted(tall, key=lambda q: -((np.array(q[0].c) - view.target[:2]) @ -view.flat)):
        c = pt(*b.c, top)
        if b.known and -15 < c[0] < 367 and 20 < c[1] < 215: out['shapes'].append([ten(pt(x, y, top)) for x, y in list(b.poly.simplify(4).exterior.coords)[:-1]])
    return out


def finish(o, view):
    """Everything the phone gets: art/campus-*.jpg and src/widget/styles/campus-map.json."""
    import json
    from PIL import Image
    chosen = o.groups or list(MOODS); boxes = {}
    img = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

    def save(a, name, limit):
        for q in range(91, 60, -1):
            img(a).save(os.path.join(ART, name), quality=q, optimize=True, progressive=True, subsampling=2)
            if os.path.getsize(os.path.join(ART, name)) <= limit * 1024: break
        print(name, a.shape[1], '×', a.shape[0], os.path.getsize(os.path.join(ART, name)) // 1024, 'KB, quality', q, flush=True)
    for mood in chosen:
        f = Finish(o, view, mood); base = f.picture()
        save(base, f'campus-{mood}-{VERSION}.jpg', 134)
        for id_, short in LIT.items():
            x0, y0, x1, y1 = [round(v * 2.6) for v in BOX[id_]]; x1, y1 = min(x1, SIZE[0]), min(y1, SIZE[1]); boxes[id_] = [x0, y0, x1 - x0, y1 - y0]
            # fades into the base picture along its sides, except where the picture itself ends
            xs, ys = np.arange(x0, x1), np.arange(y0, y1); edge = 46.0
            wx = np.minimum(np.ones(len(xs)) if x0 == 0 else smooth(0, edge, xs - x0), np.ones(len(xs)) if x1 >= SIZE[0] else smooth(0, edge, x1 - 1 - xs)); wy = smooth(0, edge, y1 - 1 - ys)
            w = (wx[None, :] * wy[:, None])[..., None]; part = np.s_[y0:y1, x0:x1]
            save(base[part] * (1 - w) + f.picture(id_)[part] * w, f'campus-{mood}-{short}-{VERSION}.jpg', 48)
    m = chart(o, view, Finish(o, view).foot); m['lit'] = {k: boxes.get(k) for k in LIT}
    path = os.path.join(HERE, '..', '..', 'src', 'widget', 'styles', 'campus-map.json')
    with open(path, 'w') as fh: fh.write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in m.items()) + '\n}\n')
    print(os.path.getsize(path), 'bytes', {k: v for k, v in m['roof'].items()}, m['dorm'])


def main():
    o = options(); view = View(o); os.makedirs(o.work, exist_ok=True)
    if o.what == 'render':
        for g in o.groups:
            B = build(o, view, g)
            if g == 'pos': positions(B, o)
            B.render(os.path.join(o.work, f'{g}{"-wet" if o.wet else ""}{o.tag}.exr'), SIZE, o.pct, 4 if g == 'pos' else o.spp, o.threads, o.limit, denoise=g != 'pos')
    else: {'look': look, 'ships': ships, 'finish': finish}[o.what](o, view)


if __name__ == '__main__':
    main()