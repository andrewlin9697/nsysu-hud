"""Chinese characters as clean solid shapes. Fonts draw a character from overlapping strokes, which Blender's
own text object turns into spikes and stray edges, so the strokes are merged first (fontTools + shapely)."""
import bpy
import numpy as np
import shapely
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from shapely import affinity
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union

import os
from festival_kit import FONT, FONT_DIR, link, mesh

_fonts = {}


def shape(ch, font='round', steps=10):
    """One character as a shapely polygon, 1 = one em, baseline at y = 0, x centred."""
    if font not in _fonts:
        f = TTFont(os.path.join(FONT_DIR, FONT.get(font, font)))
        _fonts[font] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    f, glyphs, cmap, em = _fonts[font]
    pen = DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord(ch)]].draw(pen)
    rings, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo':
            cur = [a[0]]
        elif op == 'lineTo':
            cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a)
            if pts[-1] is None:  # a closed curve without an on-curve point
                pts = pts[:-1]
                p0 = ((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)
                cur, pts = [p0], pts + [p0]
            for i in range(len(pts) - 1):
                c = pts[i]
                e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                s = cur[-1]
                for t in np.linspace(0, 1, steps + 1)[1:]:
                    cur.append(((1 - t) ** 2 * s[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]))
        elif op == 'curveTo':
            s, (c1, c2, e) = cur[-1], a
            for t in np.linspace(0, 1, steps + 1)[1:]:
                u = 1 - t
                cur.append(tuple(u ** 3 * s[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * e[k] for k in (0, 1)))
        elif op in ('closePath', 'endPath') and len(cur) > 2:
            rings.append(cur)
            cur = []
    area = lambda r: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2
    sign = np.sign(max((area(r) for r in rings), key=abs))
    outer = [Polygon(r).buffer(0) for r in rings if np.sign(area(r)) == sign]
    for h in (Polygon(r).buffer(0) for r in rings if np.sign(area(r)) != sign):
        k = min((i for i, o in enumerate(outer) if o.contains(h.representative_point())), key=lambda i: outer[i].area, default=None)
        if k is not None:
            outer[k] = outer[k].difference(h)
    g = affinity.scale(unary_union(outer), 1 / em, 1 / em, origin=(0, 0)).simplify(0.0006)
    x0, _, x1, _ = g.bounds
    return affinity.translate(g, -(x0 + x1) / 2, 0)


def polygons(g):
    return list(g.geoms) if isinstance(g, MultiPolygon) else [g] if not g.is_empty and isinstance(g, Polygon) else [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon)]


def solid(name, g, m, depth, b=0.0, seg=4, loc=(0, 0, 0), rot=(0, 0, 0), size=1.0):
    """A shape pushed out to `depth` on both sides, with round edges b wide that stay inside the outline."""
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions, c.fill_mode = '2D', 'BOTH'
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = max(0, depth - b), b, seg, -b
    for p in polygons(affinity.scale(g, size, size, origin=(0, 0)).segmentize(0.03)):
        for ring in [p.exterior, *p.interiors]:
            q = list(ring.coords)[:-1]
            if len(q) < 3:
                continue
            s = c.splines.new('POLY')
            s.points.add(len(q) - 1)
            s.points.foreach_set('co', np.array([(x, y, 0, 1) for x, y in q], np.float32).ravel())
            s.use_cyclic_u = True
            s.use_smooth = True
    if m is not None:
        c.materials.append(m)
    o = link(bpy.data.objects.new(name, c))
    o.location, o.rotation_euler = loc, rot
    return o


def flat(name, g, m, loc=(0, 0, 0), rot=(0, 0, 0), size=1.0):
    """The shape as a thin sheet, for lit or painted fronts."""
    v, f = [], []
    for t in shapely.constrained_delaunay_triangles(affinity.scale(g, size, size, origin=(0, 0))).geoms:
        q = list(shapely.geometry.polygon.orient(t).exterior.coords)[:3]
        f.append((len(v), len(v) + 1, len(v) + 2))
        v += [(x, y, 0) for x, y in q]
    o = mesh(name, v, f, m, loc=loc)
    o.rotation_euler = rot
    return o
