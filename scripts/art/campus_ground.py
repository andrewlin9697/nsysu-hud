"""What lies on the ground, painted from above for campus.py: lawns, roads, paths, courts, sand, surf.

Two pictures in sRGB, PX pixels per metre, y up: the land and the sea. Map data © OpenStreetMap
contributors (ODbL), see campus_data.py.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter
from shapely import contains_xy
from shapely.geometry import LineString, Polygon

import campus_geo as G

X0, Y0, X1, Y1 = -760, -600, 620, 960
PX = 2          # pixels per metre while drawing
OUT = 1.6       # pixels per metre of the finished picture
ROAD = {'steps': 3.0, 'footway': 2.6, 'service': 5.6, 'path': 1.6, 'pedestrian': 4, 'tertiary': 11, 'secondary': 12, 'primary': 13, 'residential': 6, 'unclassified': 8, 'living_street': 6, 'track': 3, 'cycleway': 2.5, 'unknown': 4}


def pt(p): return ((p[0] - X0) * PX, (Y1 - p[1]) * PX)


def noise(shape, cell, seed, octaves=4):
    """Soft noise 0…1 with features of `cell` pixels."""
    r, out, amp, total = np.random.default_rng(seed), 0, 1.0, 0
    for _ in range(octaves):
        h, w = max(2, int(shape[0] / cell) + 2), max(2, int(shape[1] / cell) + 2)
        a = Image.fromarray(r.random((h, w)).astype(np.float32)).resize((shape[1], shape[0]), Image.BICUBIC)
        out = out + np.asarray(a) * amp; total += amp; amp *= 0.55; cell = max(1.5, cell / 2)
    return np.clip(out / total, 0, 1)


def rect_of(poly):
    """Centre, long axis, half length, half width of a court."""
    r = poly.minimum_rotated_rectangle
    c = np.array(r.exterior.coords)[:4]
    e = [np.linalg.norm(c[(i + 1) % 4] - c[i]) for i in (0, 1)]
    i = int(e[1] > e[0])
    u = (c[i + 1] - c[i]) / e[i]
    return c.mean(axis=0), u, e[i] / 2, e[1 - i] / 2


def court(d, poly, n, fill, line, kind):
    c, u, a, b = rect_of(poly)
    v = np.array([-u[1], u[0]])
    P = lambda s, t: pt(c + u * s + v * t)
    d.polygon([P(-a, -b), P(a, -b), P(a, b), P(-a, b)], fill=fill)
    w = 2 * a / n
    for k in range(n):  # n courts side by side
        m = -a + w * (k + 0.5); p, q = w * 0.40, b * 0.80
        d.line([P(m - p, -q), P(m + p, -q), P(m + p, q), P(m - p, q), P(m - p, -q)], fill=line, width=1)
        d.line([P(m - p, 0), P(m + p, 0)], fill=line, width=1)
        if kind == 'basket':
            r = p * 0.42
            for t in (-q, q): d.ellipse([*(np.array(P(m, t)) - r * PX), *(np.array(P(m, t)) + r * PX)], outline=line)


def oval(cx, cy, length, width, n=40):
    pts = []
    for i in range(n + 1): a = math.pi * i / n; pts.append((cx + width / 2 * math.cos(a), cy + (length - width) / 2 + width / 2 * math.sin(a)))
    for i in range(n + 1): a = math.pi + math.pi * i / n; pts.append((cx + width / 2 * math.cos(a), cy - (length - width) / 2 + width / 2 * math.sin(a)))
    return pts


def land():
    W, H = (X1 - X0) * PX, (Y1 - Y0) * PX
    im = Image.new('RGB', (W, H), '#1d3320')
    d = ImageDraw.Draw(im)
    ring = lambda p: [pt(q) for q in p.exterior.coords]
    # the paved middle of the campus, with lawns between the buildings
    d.polygon([pt(p) for p in ((-172, 118), (134, 118), (134, -120), (72, -196), (62, -400), (-40, -400), (-105, -320), (-205, -320), (-205, -130), (-232, 40))], fill='#3a4a33')
    for box, c in (((-100, -195, 68, 98), '#76695b'), ((-104, -300, 62, -198), '#6d6257'), ((72, -118, 182, 78), '#5f5a52'), ((-39, -100, 7, 5), '#2f5a35'), ((-150, -20, -100, 66), '#2d5333'), ((-158, 70, -100, 100), '#2d5333')):
        d.rectangle([*pt((box[0], box[3])), *pt((box[2], box[1]))], fill=c)
    for b in G.BUILDINGS:  # a paved strip around every building
        d.polygon([pt(q) for q in b.poly.buffer(5 if b.known else 2.5, join_style='mitre').exterior.coords], fill='#7a6f63' if b.known else '#565149')
    for kind, name, p in G.AREAS:
        if kind == 'parking': d.polygon(ring(p), fill='#3a3c41')
        elif kind in ('plaza', 'pedestrian'): d.polygon(ring(p), fill='#8a7d6d')
        elif kind == 'park' and p.area < 9000: d.polygon(ring(p), fill='#2f5a35')
    # the roads: kerb first, then the surface
    for grow, colour in ((1.6, {'path': None, 'steps': '#8d8172', 'footway': '#7d7365'}), (0, {'path': '#6f5d45', 'steps': '#b9ab98', 'footway': '#a29582', 'pedestrian': '#a29582', 'cycleway': '#a29582'})):
        for kind, pts in G.ROADS:
            if kind == 'path' and grow: continue
            c = colour.get(kind, '#8b8378' if grow else '#33363c')
            w = (ROAD.get(kind, 5) + grow) * PX
            q = [pt(p) for p in pts]
            d.line(q, fill=c, width=int(round(w)), joint='curve')
            for x, y in q: d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=c)
    for kind, pts in G.ROADS:
        if kind in ('tertiary', 'secondary', 'primary', 'unclassified'):
            line = LineString(pts)
            for s in np.arange(0, line.length, 9): a, b = line.interpolate(s), line.interpolate(s + 4.5); d.line([pt((a.x, a.y)), pt((b.x, b.y))], fill='#e9d9a8', width=1)
        if kind == 'steps':  # treads
            line = LineString(pts)
            for s in np.arange(0, line.length, 1.6):
                a, b = line.interpolate(s), line.interpolate(min(line.length, s + 0.5)); u = np.array([b.x - a.x, b.y - a.y]); n = np.linalg.norm(u)
                if n > 0: u = u / n * 1.5; d.line([pt((a.x - u[1], a.y + u[0])), pt((a.x + u[1], a.y - u[0]))], fill='#7d7263', width=1)
    # sports
    for kind, name, p in G.AREAS:
        if kind == 'track' and '操場' in name:
            cx, cy = -111, -449; L, Wd = 181, 98
            d.polygon([pt(q) for q in oval(cx, cy, L, Wd)], fill='#a8432f')
            for k in range(1, 8): d.line([pt(q) for q in oval(cx, cy, L - k * 2.9, Wd - k * 2.9)] + [pt(oval(cx, cy, L - k * 2.9, Wd - k * 2.9)[0])], fill='#e9c9b8', width=1)
            for k, c in ((0, '#2f6b38'),): d.polygon([pt(q) for q in oval(cx, cy, L - 23.5, Wd - 23.5)], fill=c)
            for i, s in enumerate(np.arange(-66, 66, 12)): d.rectangle([*pt((cx - 34, cy + s + 12)), *pt((cx + 34, cy + s))], fill='#37793f' if i % 2 else '#2f6b38')
            for box in ((-32, -58, 32, 58), (-32, 0, 32, 0), (-16, 44, 16, 58), (-16, -58, 16, -44)): d.rectangle([*pt((cx + box[0], cy + box[3])), *pt((cx + box[2], cy + box[1]))], outline='#dfe8dc', width=1)
            x, y = pt((cx, cy)); d.ellipse([x - 9 * PX, y - 9 * PX, x + 9 * PX, y + 9 * PX], outline='#dfe8dc')
        elif kind == 'pitch' and '籃球' in name: court(d, p, max(2, round(p.area / 520)), '#2c5570', '#dfe6ea', 'basket')
        elif kind == 'pitch' and '網球' in name: court(d, p, max(1, round(p.area / 760)), '#2d6550', '#dfe6ea', 'net')
        elif kind == 'pitch' and '排球' in name: court(d, p, 4, '#8a5136', '#e9ded2', 'net')
        elif kind == 'pitch' and '棒壘' in name:
            d.polygon(ring(p), fill='#2f6b38')
            hx, hy = -292, -492; x, y = pt((hx, hy)); r = 34 * PX; d.pieslice([x - r, y - r, x + r, y + r], 180 + 8, 270 + 8, fill='#8f6a45')
    # the emblem on the lawn: a white sun with twelve rays on blue
    cx, cy, r = -15, -28.5, 10.5
    x, y = pt((cx, cy)); d.ellipse([x - r * PX, y - r * PX, x + r * PX, y + r * PX], fill='#e6e2d6'); d.ellipse([x - r * PX * .92, y - r * PX * .92, x + r * PX * .92, y + r * PX * .92], fill='#1f4aa8')
    star = []
    for i in range(24): a = math.pi * i / 12 + math.pi / 2; q = r * (0.80 if i % 2 == 0 else 0.46); star.append(pt((cx + q * math.cos(a), cy + q * math.sin(a))))
    d.polygon(star, fill='#f4f2ea'); d.ellipse([x - r * PX * .42, y - r * PX * .42, x + r * PX * .42, y + r * PX * .42], fill='#1f4aa8'); d.ellipse([x - r * PX * .37, y - r * PX * .37, x + r * PX * .37, y + r * PX * .37], fill='#f4f2ea')
    for kind, name, p in G.AREAS:
        if kind in ('basin', 'pond', 'swimming_pool'): d.polygon(ring(p), fill='#0d2c3a' if kind != 'swimming_pool' else '#1c7f98')
    a = np.asarray(im, np.float32) / 255
    # sand, darker where the waves reach it
    yy, xx = np.mgrid[0:H, 0:W]
    sand = rasterize(G.BEACH, (H, W))
    wet = np.exp(-distance_transform_edt(~rasterize(G.SEA, (H, W))) / PX / 9.0)[..., None]
    n = noise((H, W), 24, 5)[..., None]
    dry = np.array([0.72, 0.60, 0.43]) * (0.86 + 0.28 * n); soaked = np.array([0.30, 0.25, 0.20])
    m = gaussian_filter(sand.astype(np.float32), 1.2)[..., None]
    a = a * (1 - m) + (dry * (1 - wet) + soaked * wet) * m
    a = a * (0.90 + 0.20 * noise((H, W), 60, 9)[..., None])
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return im.resize((round((X1 - X0) * OUT), round((Y1 - Y0) * OUT)), Image.LANCZOS)


def rasterize(geom, shape):
    im = Image.new('1', (shape[1], shape[0]), 0)
    d = ImageDraw.Draw(im)
    for p in getattr(geom, 'geoms', [geom]):
        if p.is_empty: continue
        d.polygon([pt(q) for q in p.exterior.coords], fill=1)
        for i in p.interiors: d.polygon([pt(q) for q in i.coords], fill=0)
    return np.asarray(im)


def sea():
    """RGB + foam (alpha): how shallow the water is, and lines of surf that follow the shore."""
    W, H = (X1 - X0) * PX, (Y1 - Y0) * PX
    water = rasterize(G.SEA, (H, W))
    d = distance_transform_edt(water) / PX
    # surf only in front of sand
    beach = distance_transform_edt(~rasterize(G.BEACH, (H, W))) / PX
    near = np.exp(-np.maximum(0, beach - d - 6) / 14)
    warp = (noise((H, W), 90, 3) - 0.5) * 22 + (noise((H, W), 22, 4) - 0.5) * 7
    breakup = noise((H, W), 60, 8)
    foam = np.zeros((H, W), np.float32)
    for at, wide, strength, gap in ((3.5, 2.3, 0.95, 0.10), (12, 1.5, 0.80, 0.34), (25, 1.2, 0.62, 0.44), (44, 1.0, 0.42, 0.52)):
        t = d - at - warp * (0.25 + at / 34)
        foam = np.maximum(foam, np.exp(-(t / wide) ** 2) * strength * np.clip((breakup - gap) * 5, 0, 1))
    foam *= near * water * (0.55 + 0.45 * noise((H, W), 7, 2))
    shallow = np.exp(-d / 34) * (0.35 + 0.65 * near)
    deep = np.array([0.010, 0.100, 0.165]); light = np.array([0.055, 0.33, 0.37])
    rgb = deep * (1 - shallow[..., None]) + light * shallow[..., None]
    a = np.dstack([rgb, foam])
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA')
    return im.resize((round((X1 - X0) * OUT), round((Y1 - Y0) * OUT)), Image.LANCZOS)


if __name__ == '__main__':
    import sys
    land().save(sys.argv[1] + '/land.png'); s = sea(); s.save(sys.argv[1] + '/sea.png')
