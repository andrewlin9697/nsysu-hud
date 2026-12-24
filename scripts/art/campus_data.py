#!/usr/bin/env python3
"""Cuts the campus out of the public map data and writes scripts/art/data/campus.json (run once).

    python3 scripts/art/campus_data.py <folder with the Overture JSON files> <folder with terrain tiles>

Sources
  Map: Overture Maps Foundation, release 2026-12-16.0 (overturemaps.org). It contains data from
       OpenStreetMap, © OpenStreetMap contributors, Open Database License (ODbL). The trimmed file is a
       derived database and stays under the ODbL. A few unnamed sheds: "East Asian Buildings",
       doi:10.5281/zenodo.8174931, CC BY 4.0.
  Heights: Terrain Tiles on AWS (Mapzen/Tilezen "terrarium", zoom 15), from SRTM and other public
       elevation data, https://registry.opendata.aws/terrain-tiles/

The input files are lists of { names, class, subtype, num_floors, geo } for the box 120.256–120.276 E,
22.617–22.638 N; the tiles are named 15_<x>_<y>.png. Everything in the output is in metres, x to the
east and y to the north of ORIGIN.
"""
import glob
import json
import math
import os
import sys

import numpy as np
from PIL import Image
from shapely import transform
from shapely.geometry import LineString, box, shape
from shapely.ops import unary_union

ORIGIN = (120.2660, 22.6270)  # the lawn between the library and the administration building
KX, KY = 111320 * math.cos(math.radians(ORIGIN[1])), 110570
WINDOW = (-1000, -900, 620, 1100)
ZOOM, STEP = 15, 20  # terrain: tile zoom, spacing of the height grid in metres

name = lambda r: (r.get('names') or {}).get('primary')
metres = lambda g: transform(g, lambda p: (p - np.array(ORIGIN)) * (KX, KY))
ring = lambda c: [[round(float(x), 1), round(float(y), 1)] for x, y in np.asarray(c)[:, :2]]


def polygons(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for p in getattr(g, 'geoms', []) for q in polygons(p)]


def heights(folder):
    tiles = {tuple(int(v) for v in os.path.basename(p)[:-4].split('_')[1:]): p for p in glob.glob(os.path.join(folder, f'{ZOOM}_*_*.png'))}
    xs, ys = sorted({x for x, _ in tiles}), sorted({y for _, y in tiles})
    big = np.zeros((256 * len(ys), 256 * len(xs)))
    for (x, y), p in tiles.items():
        a = np.asarray(Image.open(p).convert('RGB')).astype(float)
        big[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    gx, gy = np.meshgrid(np.arange(WINDOW[0], WINDOW[2] + 1, STEP), np.arange(WINDOW[1], WINDOW[3] + 1, STEP))
    lon, lat = ORIGIN[0] + gx / KX, ORIGIN[1] + gy / KY
    n = 2 ** ZOOM
    px = ((lon + 180) / 360 * n - xs[0]) * 256 - 0.5
    py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - ys[0]) * 256 - 0.5
    x0, y0 = np.floor(px).astype(int), np.floor(py).astype(int)
    fx, fy = px - x0, py - y0
    h = big[y0, x0] * (1 - fx) * (1 - fy) + big[y0, x0 + 1] * fx * (1 - fy) + big[y0 + 1, x0] * (1 - fx) * fy + big[y0 + 1, x0 + 1] * fx * fy
    return {'x0': WINDOW[0], 'y0': WINDOW[1], 'step': STEP, 'nx': gx.shape[1], 'ny': gx.shape[0], 'dm': np.rint(h * 10).astype(int).ravel().tolist()}


def main(src, tiles):
    load = lambda n: json.load(open(os.path.join(src, f'{n}.json')))
    win = box(*WINDOW)
    out = {'_source': 'Overture Maps 2026-12-16.0 (overturemaps.org), contains OpenStreetMap data © OpenStreetMap contributors, ODbL; East Asian Buildings doi:10.5281/zenodo.8174931, CC BY 4.0; heights: Terrain Tiles on AWS (Mapzen, SRTM). Metres east and north of 120.2660 E, 22.6270 N. Made by campus_data.py.',
           'buildings': [], 'roads': [], 'areas': [], 'lines': [], 'sea': []}
    for r in load('building'):
        for p in polygons(metres(shape(r['geo'])).buffer(0)):
            if not p.centroid.within(win) or p.area < 25: continue
            b = {'ring': ring(p.exterior.coords[:-1])}
            if name(r): b['name'] = name(r)
            if r.get('num_floors'): b['floors'] = r['num_floors']
            out['buildings'].append(b)
    for r in load('segment'):
        if r['subtype'] != 'road': continue
        g = metres(shape(r['geo']))
        if g.intersects(win): out['roads'].append({'kind': r['class'] or 'unknown', 'pts': ring(g.coords)})
    keep = {('recreation', None), ('pedestrian', None), ('park', None)}
    for f in ('land_use', 'land', 'water', 'infrastructure'):
        for r in load(f):
            if r['geo']['type'] not in ('Polygon', 'MultiPolygon'): continue
            kind = r['class']
            if f == 'land_use' and (r['subtype'], None) not in keep: continue
            if f == 'land' and kind != 'beach': continue
            if f == 'water' and kind not in ('basin', 'pond', 'swimming_pool'): continue
            if f == 'infrastructure' and kind != 'parking': continue
            for p in polygons(metres(shape(r['geo'])).buffer(0).intersection(win)):
                if p.area > 40: out['areas'].append({'kind': kind, 'ring': ring(p.exterior.coords[:-1]), **({'name': name(r)} if name(r) else {})})
    for r in load('infrastructure'):
        if r['class'] in ('breakwater',) and r['geo']['type'] == 'LineString':
            g = metres(shape(r['geo']))
            if g.intersects(win): out['lines'].append({'kind': r['class'], 'pts': ring(g.coords)})
    lonlat = box(*[v for i in (0, 2) for v in (ORIGIN[0] + WINDOW[i] / KX, ORIGIN[1] + WINDOW[i + 1] / KY)])
    ocean = unary_union([shape(r['geo']).buffer(0).intersection(lonlat) for r in load('water') if r['class'] in ('ocean', 'bay') and r['geo']['type'] == 'Polygon'])
    out['sea'] = [ring(p.exterior.coords[:-1]) for p in polygons(metres(ocean)) if p.area > 5000]
    out['height'] = heights(tiles)
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'campus.json')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, 'w') as fh:
        # one entry per line, so that a later change stays readable
        fh.write('{\n' + ',\n'.join(f'{json.dumps(k)}: ' + ('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in v) + '\n]' if isinstance(v, list) else json.dumps(v, ensure_ascii=False, separators=(',', ':'))) for k, v in out.items()) + '\n}\n')
    print(dst, os.path.getsize(dst), {k: len(v) for k, v in out.items() if isinstance(v, list)})


if __name__ == '__main__':
    main(*sys.argv[1:3])
