#!/usr/bin/env python3
"""校園夜景地圖: the real campus of NSYSU as a lit model at night, seen from above the bay.

    python3 scripts/art/campus.py render moon city EC CM IL --work /tmp/campus   # linear light, one file per group
    python3 scripts/art/campus.py finish --work /tmp/campus                      # → art/campus-*.jpg, campus-map.json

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
U = 0.1                # one Blender unit is ten metres
FLOOR = 4.6            # metres; taller than life, so that the windows can be seen
VIEW = {'az': 205.0, 'el': 35.0, 'width': 690.0, 'x': -95.0, 'y': 55.0, 'z': 10.0, 'lens': 95.0}


def options():
    p = argparse.ArgumentParser()
    p.add_argument('what', choices=['render', 'finish'])
    p.add_argument('groups', nargs='*')
    p.add_argument('--work', default='/tmp/campus')
    p.add_argument('--pct', type=int, default=100)
    p.add_argument('--spp', type=int, default=96)
    p.add_argument('--limit', type=float, default=0)
    p.add_argument('--threads', type=int, default=2)
    p.add_argument('--trees', type=float, default=1.0)
    p.add_argument('--tag', default='')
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
    city = group == 'city'
    hot = group if group in ('EC', 'CM', 'IL') else None

    # --- materials
    wall = {k: B.mat(f'wall-{k}', c, 0.8) for k, c in {'brick': '#9a6350', 'white': '#b9b3a8', 'gray': '#8d9095', 'tan': '#b1987a'}.items()}
    slab, roof = B.mat('slab', '#cfc7bb', 0.75), B.mat('roof', '#575c64', 0.9)
    steel, dark, rock = B.mat('steel', '#c9d2da', 0.3, 0.9), B.mat('dark', '#1a1c20', 0.6), B.mat('rock', '#6f7378', 0.9)
    glass = B.mat('glass', '#0b121d', 0.15, spec=0.7)
    light = {k: B.emission(k, c, p, sampled=k == 'arcade') if city else glass for k, (c, p) in {'warm': ('#ffb765', 2.6), 'warm2': ('#ff9a45', 2.2), 'cool': ('#c6dbff', 1.7), 'arcade': ('#ffa54f', 2.2)}.items()}
    light['dark'] = glass
    bulb = B.emission('bulb', '#ffc98a', 55, sampled=False) if city else dark
    blaze = B.emission('blaze', '#ffb156', 7.5)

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
    land = painted('land', P.land, 0.92)[0]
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
    wave, bump = n('ShaderNodeTexNoise'), n('ShaderNodeBump'); wave.inputs['Scale'].default_value = 0.85; wave.inputs['Detail'].default_value = 6; wave.inputs['Roughness'].default_value = 0.62; bump.inputs['Strength'].default_value = 0.42; bump.inputs['Distance'].default_value = 0.30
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
                    kind = 'arcade' if arcade else r.choice(MIX[q.look]) if r.random() < share * (1.7 if run else 0.75) else 'dark'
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
        posts.box(lx * U, ly * U, lz * U, 0.022, 0.022, h * U); bulbs.ball(lx * U, ly * U, (lz + h) * U, 0.060)
        if city: B.lamp('POINT', (lx * U, ly * U, (lz + h - 0.8) * U), 15 if h > 6 else 9, '#ffb566', 0.05)
    posts.build('posts', dark); bulbs.build('bulbs', bulb)
    print('trees', int(ok.sum()), 'lamps', len(lamps), flush=True)

    # --- breakwaters
    rocks = B.Batch()
    for pts in G.BREAKWATERS:
        line = LineString(pts)
        for d in np.arange(0, line.length, 1.6):
            q = line.interpolate(d)
            for _ in range(4): rocks.box((q.x + R.uniform(-5, 5)) * U, (q.y + R.uniform(-5, 5)) * U, -0.25, R.uniform(2, 4) * U, R.uniform(2, 4) * U, R.uniform(3.2, 5.2) * U, R.uniform(0, 1.5))
    rocks.build('rocks', rock)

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
    if group == 'moon':
        B.world('#16305c', 0.9)
        m = math.radians(o.az + 128)
        B.lamp('SUN', (0, 0, 0), 1.15, '#8fb4ff', math.radians(1.5), target=(-math.cos(m), -math.sin(m), -0.92))
    else: B.world('#000000', 0)
    if hot:
        hotpanes.build('hotpanes', blaze)
        for q in G.buildings(hot):
            p = ccw(q.poly); top = q.z + q.floors * FLOOR
            line = LineString(p.buffer(7).exterior.coords)
            for d in np.arange(0, line.length, 16):
                a = line.interpolate(d); B.lamp('POINT', (a.x * U, a.y * U, (ground.at(a.x, a.y) + 7) * U), 30, '#ffa850', 0.25)
            B.lamp('POINT', (q.c[0] * U, q.c[1] * U, (top + 14) * U), 260, '#ffc27a', 0.3)
    B.camera(tuple(view.pos * U), tuple(view.target * U), o.lens)
    return B


def main():
    o = options(); view = View(o); os.makedirs(o.work, exist_ok=True)
    if o.what == 'render':
        for g in o.groups:
            B = build(o, view, g)
            B.render(os.path.join(o.work, f'{g}{o.tag}.exr'), SIZE, o.pct, o.spp, o.threads, o.limit)


if __name__ == '__main__':
    main()
