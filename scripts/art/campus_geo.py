"""The real campus for campus.py: buildings, ground heights and walking routes from data/campus.json.

Map data © OpenStreetMap contributors (ODbL) by way of Overture Maps; heights from Terrain Tiles on AWS.
See campus_data.py. Everything here is in metres, x east and y north of the lawn in front of the library.
"""
import heapq
import json
import math
import os

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, minimum_filter
from shapely import distance, points
from shapely.geometry import Polygon
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, 'data', 'campus.json')))

# Floors: the map only knows a few of them, the others are estimates. look: colour of the walls.
# id: the building codes of config/campus.json, and four places people meet at.
FLOORS = {
    '圖資大樓': (11, 'white', 'IL'), '電資大樓': (9, 'brick', 'EC'), '社會科學與管理學院': (4, 'brick', 'CM'), '理工學院': (4, 'brick', 'SC'), '行政大樓': (7, 'brick', 'ADM'),
    '逸仙館': (4, 'brick', 'YAT'), '中山大學體育館': (4, 'white', 'GM'), '學生活動中心': (6, 'brick', 'ACT'), '理工大樓': (6, 'tan', 'EN'), '材料大樓': (6, 'gray', None), '化學館': (5, 'tan', None),
    '物理館': (5, 'brick', None), '生科館': (5, 'tan', None), '國際研究大樓': (8, 'white', 'IR'), '西子灣沙灘會館': (2, 'white', 'BCH'), '海工館 & 通識中心': (5, 'white', 'GE'), '海洋資源館': (4, 'brick', None),
    '海洋科學學院': (4, 'brick', 'MA'), '造波池': (2, 'gray', None), '文學院': (5, 'brick', 'LA'), '藝術大樓': (4, 'brick', 'FA'), '武嶺一村': (5, 'tan', 'wuling'), '武嶺二村': (5, 'tan', 'wuling'),
    '武嶺三村': (5, 'tan', 'wuling'), '武嶺四村': (6, 'tan', 'wuling'), '翠亨山莊': (5, 'white', 'cuiheng'), '翠亨山莊H棟': (5, 'white', 'cuiheng'), '翠亨山莊L棟': (5, 'white', 'cuiheng'), '男生宿舍': (5, 'white', 'cuiheng'),
    '職員宿舍': (4, 'tan', None), '看臺': (2, 'gray', None), '蔣介石行館（蔣公行館）西灣藝廊': (2, 'white', None), '國立中山大學附設高雄市私立幼兒園': (2, 'tan', None), '中山貨櫃創業基地': (2, 'gray', None),
}


# ---------------------------------------------------------------- shapes

class Building:
    def __init__(self, b, n):
        self.poly = Polygon(b['ring']).buffer(0)
        if self.poly.geom_type != 'Polygon': self.poly = max(self.poly.geoms, key=lambda g: g.area)
        self.name = b.get('name', '')
        self.floors, self.look, self.id = FLOORS.get(self.name, (3 if self.poly.area > 260 else 2, ('tan', 'gray', 'white')[n % 3], None))
        self.known = self.name in FLOORS
        self.n = n
        self.c = (self.poly.centroid.x, self.poly.centroid.y)


BUILDINGS = [Building(b, n) for n, b in enumerate(DATA['buildings']) if b.get('name') != '中華民國國徽']
SEA = unary_union([Polygon(r).buffer(0) for r in DATA['sea']])
AREAS = [(a['kind'], a.get('name', ''), Polygon(a['ring']).buffer(0)) for a in DATA['areas']]
BEACH = unary_union([p for k, _, p in AREAS if k == 'beach'])
ROADS = [(r['kind'], r['pts']) for r in DATA['roads']]
BREAKWATERS = [r['pts'] for r in DATA['lines']]


def buildings(id_):
    return [b for b in BUILDINGS if b.id == id_]


# ---------------------------------------------------------------- ground

GRID = 5  # metres


class Ground:
    """Heights in metres. The measured surface includes roofs, so bumps are taken off; under every
    building and on the flat middle of the campus the ground is level."""

    def __init__(self, x0=-1000, y0=-900, x1=620, y1=1100):
        h = DATA['height']
        a = np.array(h['dm'], float).reshape(h['ny'], h['nx']) / 10
        k = h['step'] / GRID
        low = gaussian_filter(minimum_filter(a, 3), 1.0)
        t = np.clip((a - 25) / 25, 0, 1)  # on the hill the shape matters more than the roofs
        a = low * (1 - t) + gaussian_filter(a, 0.7) * t
        ny, nx = int((h['ny'] - 1) * k) + 1, int((h['nx'] - 1) * k) + 1
        gy, gx = np.meshgrid(np.arange(ny) / k, np.arange(nx) / k, indexing='ij')
        z = map_coordinates(a, [gy, gx], order=3, mode='nearest')
        self.x = h['x0'] + np.arange(nx) * GRID
        self.y = h['y0'] + np.arange(ny) * GRID
        X, Y = np.meshgrid(self.x, self.y)
        self.X, self.Y = X, Y
        P = points(X, Y)
        z = np.maximum(z, 4.0)
        # the middle of the campus: a gentle slope from the shore road up to the foot of the hill
        core = 6.0 + np.clip((X + 165) / 250, 0, 1) * 7.0
        w = np.clip(1 - distance(P, Polygon([(-170, -330), (62, -330), (62, 96), (-170, 96)])) / 40, 0, 1)
        z = z * (1 - w) + core * w
        self.z = z
        for b in sorted(BUILDINGS, key=lambda b: -b.poly.area if b.known else 1): self.level(b, P)
        d = distance(P, SEA)
        sand = distance(P, BEACH)
        on = np.clip(1 - sand / 12, 0, 1)
        self.z = self.z * (1 - on) + np.minimum(self.z, 0.25 + d * 0.045) * on
        self.z = np.where(d <= 0, -3.0, np.minimum(self.z, 1.5 + d * 0.9))

    def level(self, b, P):
        if b.poly.area < 200: b.z = self.at(*b.c); return
        x0, y0, x1, y1 = b.poly.buffer(18).bounds
        i0, i1 = np.searchsorted(self.x, [x0, x1]); j0, j1 = np.searchsorted(self.y, [y0, y1])
        i0, j0 = max(0, i0 - 1), max(0, j0 - 1)
        s = np.s_[j0:j1 + 1, i0:i1 + 1]
        if self.z[s].size == 0: b.z = 5.0; return
        d = distance(P[s], b.poly)
        inside = d < 4
        b.z = float(np.quantile(self.z[s][inside], 0.4)) if inside.any() else self.at(*b.c)
        w = np.clip(1 - (d - 3) / 14, 0, 1)
        w = w * w * (3 - 2 * w)
        self.z[s] = self.z[s] * (1 - w) + b.z * w

    def at(self, x, y):
        x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
        out = map_coordinates(self.z, [(np.atleast_1d(y) - self.y[0]) / GRID, (np.atleast_1d(x) - self.x[0]) / GRID], order=1, mode='nearest')
        return out if x.ndim else float(out[0])


# ---------------------------------------------------------------- walking

WALK = {'footway', 'service', 'steps', 'path', 'residential', 'living_street', 'tertiary', 'unclassified', 'track', 'pedestrian', 'cycleway', 'unknown'}
SLOW = {'steps': 1.9, 'path': 1.12}


def _graph():
    g = {}
    for kind, pts in ROADS:
        if kind not in WALK: continue
        for a, b in zip(pts, pts[1:]):
            u, v = tuple(a), tuple(b)
            d = math.dist(u, v)
            if d == 0: continue
            # long pieces get points in between, so that a door can join the road where it is
            n = max(1, round(d / 6))
            p = [(round(u[0] + (v[0] - u[0]) * i / n, 2), round(u[1] + (v[1] - u[1]) * i / n, 2)) for i in range(n + 1)]
            for s, t in zip(p, p[1:]):
                w = d / n * SLOW.get(kind, 1.0)
                g.setdefault(s, []).append((t, w)); g.setdefault(t, []).append((s, w))
    seen, best = {}, []
    for k in g:  # only the part that hangs together
        if k in seen: continue
        stack, group = [k], []
        seen[k] = 1
        while stack:
            u = stack.pop(); group.append(u)
            for v, _ in g[u]:
                if v not in seen: seen[v] = 1; stack.append(v)
        if len(group) > len(best): best = group
    keep = set(best)
    return {k: v for k, v in g.items() if k in keep}


GRAPH = _graph()


def route(start, end):
    """Shortest walk between two buildings (shapely polygons), from door to door along the real paths."""
    nodes = list(GRAPH)
    P = points(nodes)
    ds, de = distance(P, start), distance(P, end)
    q, dist, prev = [], {}, {}
    for i in np.argsort(ds)[:12]:
        if ds[i] < 45: dist[nodes[i]] = float(ds[i]) * 1.6; heapq.heappush(q, (dist[nodes[i]], nodes[i]))
    goal = {nodes[i]: float(de[i]) * 1.6 for i in np.argsort(de)[:40] if de[i] < 45}
    best = (1e9, None)
    while q:
        d, u = heapq.heappop(q)
        if d > dist.get(u, 1e9): continue
        if u in goal and d + goal[u] < best[0]: best = (d + goal[u], u)
        if d > best[0]: break
        for v, w in GRAPH[u]:
            if d + w < dist.get(v, 1e9): dist[v] = d + w; prev[v] = u; heapq.heappush(q, (d + w, v))
    u, out = best[1], []
    while u is not None: out.append(u); u = prev.get(u)
    return out[::-1]
