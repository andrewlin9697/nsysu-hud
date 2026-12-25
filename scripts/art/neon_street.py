"""What stands in the streets of 雨夜霓虹: signs, old houses, air conditioners, scooters, people, wet ground.
No shop names anywhere: signs in the background carry one plain character at most."""
import math
import os
import random
import tempfile

import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from neon_kit import HUES, Pile, bevel, box, bsdf, col, cyl, glow, image_map, link, mat, mesh, only_reflected, pipe, sphere, text, tube_glass

WARM = ['#FFB45E', '#FF9E44', '#FFC98A', '#D9E6FF', '#FFBE70']
TMP = tempfile.mkdtemp(prefix='neon-')


def materials():
    M = {
        'conc': mat('conc', '#4C4B50', 0.6), 'dark': mat('dark', '#0D0E12', 0.45), 'metal': mat('metal', '#8D9299', 0.32, 0.9), 'rust': mat('rust', '#5A4034', 0.55, 0.5), 'glass': mat('glass', '#0A0D14', 0.05, spec=0.9),
        'ac': mat('ac', '#B4B7BB', 0.42), 'shutter': mat('shutter', '#5A5E66', 0.4, 0.6), 'rubber': mat('rubber', '#0B0B0D', 0.5), 'panel': mat('panel', '#0A090F', 1.0, spec=0.0), 'case': mat('case', '#23222B', 0.38, 0.6),
        'wire': mat('wire', '#08080B', 0.55), 'leaf': mat('leaf', '#2C4F2C', 0.5), 'pot': mat('pot', '#7A3F28', 0.6), 'white': mat('white', '#C9CCD2', 0.45), 'wood': mat('wood', '#4B3426', 0.55), 'steel': mat('steel', '#C4C8CE', 0.16, 1.0),
    }
    M['facade'] = [tiles('f0', '#8C7A70', '#7B6A62'), tiles('f1', '#77838A', '#68747C'), tiles('f2', '#9A8F80', '#877D70'), tiles('f3', '#6F5F66', '#5E5058')]
    M['hood'] = [mat(f'hood{i}', c, 0.45) for i, c in enumerate(('#2C5A4A', '#6A2E2E', '#39465A', '#5C5648'))]
    return M


def _rgba(n): return [k for k in n.inputs if k.type == 'RGBA'][:2]
def _out(n): return [k for k in n.outputs if k.type == 'RGBA'][0]


def tiles(name, a, b, scale=9.0):
    """Small mosaic tiles with grime running down."""
    m = mat(name, a, 0.42); t = m.node_tree; N, L = t.nodes.new, t.links.new
    tc, mp, br, ns, st, m2, mx, mx2 = [N(n) for n in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexBrick', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeMapping', 'ShaderNodeMix', 'ShaderNodeMix')]
    i = br.inputs; i['Scale'].default_value = scale; i['Color1'].default_value = (*col(a), 1); i['Color2'].default_value = (*col(b), 1); i['Mortar'].default_value = (*[c * 0.35 for c in col(a)], 1); i['Mortar Size'].default_value = 0.03; br.offset = 0
    mp.inputs['Rotation'].default_value = (math.pi / 2, 0, math.pi / 2); L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], br.inputs['Vector'])
    ns.inputs['Scale'].default_value = 0.9; ns.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], ns.inputs['Vector'])
    m2.inputs['Scale'].default_value = (3.2, 3.2, 0.22); L(tc.outputs['Object'], m2.inputs[0]); L(m2.outputs[0], st.inputs['Vector']); st.inputs['Detail'].default_value = 4
    for n, k in ((mx, 0.75), (mx2, 0.7)): n.data_type = 'RGBA'; n.blend_type = 'MULTIPLY'; n.inputs[0].default_value = k
    L(br.outputs[0], _rgba(mx)[0]); L(ns.outputs[0], _rgba(mx)[1]); L(_out(mx), _rgba(mx2)[0]); L(st.outputs[0], _rgba(mx2)[1]); L(_out(mx2), bsdf(m).inputs['Base Color'])
    return m


def worn_paint(name, color):
    """Road markings, scuffed."""
    m = mat(name, color, 0.22, spec=0.6); t = m.node_tree; N, L = t.nodes.new, t.links.new; n, r, x, tc = [N(k) for k in ('ShaderNodeTexNoise', 'ShaderNodeValToRGB', 'ShaderNodeMix', 'ShaderNodeTexCoord')]
    n.inputs['Scale'].default_value = 21; n.inputs['Detail'].default_value = 10; L(tc.outputs['Object'], n.inputs['Vector']); r.color_ramp.elements[0].position = 0.30; r.color_ramp.elements[1].position = 0.45; L(n.outputs[0], r.inputs[0])
    x.data_type = 'RGBA'; a, b = _rgba(x); a.default_value = (*col('#26262A'), 1); b.default_value = (*col(color), 1); L(r.outputs[0], x.inputs[0]); L(_out(x), bsdf(m).inputs['Base Color'])
    return m


# ---------------------------------------------------------------- the signs the widget writes on

def rounded(w, h, r, n=7):
    o = []
    for sx, sy, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): o += [(sx * (w / 2 - r) + r * math.cos(math.radians(a + 90 * i / n)), sy * (h / 2 - r) + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return o


KEEP = []  # (view, sign, distance): nothing may stand in front of these


def in_the_way(x0, x1, y0, y1, z0, z1):
    for V, s, d in KEEP:
        if y0 > d: continue
        p = [V.px(x, y, z) for x in (x0, x1) for y in (max(0.5, y0), y1) for z in (z0, z1)]; a, b = [q[0] for q in p], [q[1] for q in p]
        if max(a) > s['x'] - 3 and min(a) < s['x'] + s['w'] + 3 and max(b) > s['y'] - 3 and min(b) < s['y'] + s['h'] + 3: return True
    return False


def scribble(x, y, z, w, h, hue, power, cells=1, seed=1):
    """Strokes like those of some characters, one below the other, seen only as a reflection."""
    R = random.Random(seed); g = glow(HUES.get(hue, hue), power); ch = h / cells; t = min(w, ch) * 0.075
    for i in range(cells):
        cz = z + h / 2 - ch * (i + 0.5); s = min(w, ch) * 0.78; n = max(1, round(w / ch * 0.9))
        for j in range(n):
            cx = x - w / 2 + w * (j + 0.5) / n
            for q in range(3): only_reflected(box('ref', (cx, y, cz + s * (q / 2.4 - 0.40)), (s * R.uniform(0.5, 0.95), 0.02, t), g))
            for q in range(2): only_reflected(box('ref', (cx + s * R.uniform(-0.32, 0.32), y, cz), (t, 0.02, s * R.uniform(0.5, 0.95)), g))


def board(V, M, sign, d, power=13, thick=0.2, lit=2.6):
    """An empty sign with its lit frame. Its words exist only as light on the street and as a reflection."""
    u = V.unit(d); w, h = sign['w'] * u, sign['h'] * u; x, y, z = V.at(sign['x'] + sign['w'] / 2, sign['y'] + sign['h'] / 2, d); led = sign['hue'] == 'amber'
    bevel(box('board', (x, y + thick / 2 + 0.012, z), (w, thick, h), M['case']), 0.02 + 0.6 * u, 3)
    box('face', (x, y + 0.006, z), (w - 1.6 * u, 0.02, h - 1.6 * u), M['panel'])
    r = min(5.2, min(sign['w'], sign['h']) * 0.24)
    if led: pipe('rim', [(x + a, y - 0.012, z + b) for a, b in rounded(w - 3.0 * u, h - 3.0 * u, 3 * u)], 0.35 * u, tube_glass(sign['hue'], 1.1), closed=True)
    else: pipe('tube', [(x + a, y - 0.035, z + b) for a, b in rounded(w - 5.0 * u, h - 5.0 * u, r * u)], 0.80 * u, tube_glass(sign['hue'], power), closed=True, res=8)
    o = box('light', (x, y - 0.34, z), (w * 0.78, 0.01, h * 0.78), glow(HUES[sign['hue']], lit * (0.3 if led else 1))); o.visible_camera = o.visible_glossy = o.visible_shadow = False
    scribble(x, y - 0.06, z, w * 0.8, h * 0.86, sign['hue'], 6, max(1, round(sign['h'] / 26)) if sign.get('v') else 1, len(sign['hue']))
    return x, y, z, w, h


def bracket(P, M, x, y, z, w, h, wall):
    """Steel arms from a sign to the wall."""
    side = 1 if wall > x else -1; a = x + side * w / 2
    if side * (wall - a) <= 0.02: return
    for q in (-0.32, 0.32): P.box(M['rust'], ((a + wall) / 2, y + 0.14, z + h * q), (abs(wall - a) + 0.05, 0.05, 0.05))


def reflection(V, px, py, w, h, d, hue, power, cells=1, seed=0):
    """A sign's mirror image at a chosen spot of the wet ground (px, py: where it shows, below the horizon)."""
    z = (py - V.hy) * d / V.f - V.z; x = (px - V.hx) * d / V.f; u = V.unit(d); scribble(x, d, z, w * u * 0.8, h * u * 0.86, hue, power, cells, seed)
    only_reflected(pipe('ref', [(x + a, d, z + b) for a, b in rounded(w * u, h * u, 4 * u)], 0.9 * u, glow(HUES.get(hue, hue), power), closed=True))


def blade(P, M, x, y, z, w, h, hue, char, wall, power=2.2, neon=True):
    """A shop sign further down the street."""
    P.box(M['case'], (x, y + 0.10, z), (w, 0.2, h)); c = HUES.get(hue, hue)
    if neon: P.box(M['panel'], (x, y - 0.005, z), (w - 0.05, 0.02, h - 0.05)); pipe('blade', [(x + a, y - 0.035, z + b) for a, b in rounded(w - 0.16, h - 0.16, 0.10)], 0.026, tube_glass(hue, power * 5), closed=True)
    else: P.box(glow(c, power * 0.45), (x, y - 0.005, z), (w - 0.10, 0.02, h - 0.10))
    n = len(char)
    for i, t in enumerate(char): text('char', t, min(w * 0.72, h / n * 0.78), glow('#FFFFFF' if not neon else c, power * (2.6 if neon else 2.0)), (x, y - 0.03, z + (h - 0.12) * (0.5 - (i + 0.5) / n)))
    if wall is not None: bracket(P, M, x, y, z, w, h, wall)


# ---------------------------------------------------------------- shops: small pictures of lit shelves

def shelf_picture(kind, seed):
    W, H = 640, 384; R = random.Random(f'{kind}{seed}'); im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); base = {'books': (150, 104, 60), 'tea': (120, 74, 38), 'goods': (190, 168, 140), 'cool': (150, 178, 190), 'kitchen': (190, 130, 70)}[kind]
    for y in range(H): k = 0.45 + 0.75 * (1 - y / H); d.line([(0, y), (W, y)], fill=tuple(min(255, int(c * k)) for c in base))
    pal = {'books': [(170, 50, 40), (40, 80, 120), (200, 160, 60), (60, 110, 80), (220, 210, 190), (110, 50, 90)], 'tea': [(190, 130, 50), (120, 40, 30), (60, 90, 60), (220, 190, 130)], 'goods': [(210, 60, 50), (240, 190, 60), (60, 140, 90), (60, 110, 190), (240, 240, 235), (230, 120, 40), (190, 80, 140)],
           'cool': [(80, 190, 200), (240, 250, 255), (90, 200, 120), (250, 210, 80), (230, 80, 90)], 'kitchen': [(210, 210, 215), (150, 150, 160), (200, 80, 40), (90, 60, 40)]}[kind]
    rows = 5; rh = (H - 40) / rows; tint = lambda c, k: tuple(min(255, int(v * k)) for v in c)
    for r in range(rows):
        y1 = 40 + rh * (r + 1) - 8; x = 6; light = 1.02 - 0.12 * r; soft = lambda c: tuple(int(v * 0.5 + b * 0.5) for v, b in zip(c, base))
        while x < W - 8:
            w = R.uniform(8, 18) if kind == 'books' else R.uniform(16, 46); h = rh * R.uniform(0.55, 0.86)
            if R.random() < 0.88: c = soft(R.choice(pal)); d.rectangle([x, y1 - h, x + w - 2, y1], fill=tint(c, light * R.uniform(0.75, 1.15))); d.rectangle([x, y1 - h, x + w - 2, y1 - h + 4], fill=tint(c, light * 1.35))
            x += w + (0 if kind == 'books' else R.uniform(0, 8))
        d.rectangle([0, y1, W, y1 + 5], fill=tint(base, 0.3))
    d.rectangle([0, 0, W, 16], fill=(255, 250, 236))
    for k in range(4): d.ellipse([W * (k + 0.5) / 4 - 46, -18, W * (k + 0.5) / 4 + 46, 34], fill=(255, 255, 250))
    p = os.path.join(TMP, f'shop-{kind}-{seed}.png'); im.filter(ImageFilter.GaussianBlur(1.6)).save(p); return p


def lightbox_picture(color):
    """The glowing front of a shop board: brighter in the middle, a frame, soft shapes instead of a name."""
    W, H = 768, 96; p = os.path.join(TMP, f'box-{color.strip("#")}.png'); R = random.Random(color); c = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], np.float32); v = 1 - np.abs(np.linspace(-1, 1, H)) ** 2 * 0.62
    im = Image.fromarray(np.clip(c[None, None] * v[:, None, None] * np.ones((1, W, 1)), 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); lite = tuple(int(k * 0.35 + 165) for k in c); d.rectangle([10, 9, W - 11, H - 10], outline=lite, width=3); x = R.randrange(60, 180)
    while x < W - 130:
        if R.random() < 0.8: d.rounded_rectangle([x, 28, x + 38, 66], 9, fill=lite); d.rectangle([x + 9, 40, x + 29, 45], fill=tuple(int(k * 0.8) for k in c)); d.rectangle([x + 17, 34, x + 22, 62], fill=tuple(int(k * 0.8) for k in c))
        x += 58
    im.filter(ImageFilter.GaussianBlur(3)).save(p); return p


_shops = {}


def shop_light(kind, seed, power):
    k = (kind, seed % 3, round(power, 1)); path_ = (lambda: lightbox_picture(kind)) if kind[0] == '#' else (lambda: shelf_picture(kind, seed % 3))
    if k not in _shops:
        m = bpy.data.materials.new(f'shop{len(_shops)}'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o, e, i = [t.nodes.new(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeEmission', 'ShaderNodeTexImage')]
        i.image = image_map(path_(), True); t.links.new(i.outputs[0], e.inputs[0]); e.inputs[1].default_value = power; t.links.new(e.outputs[0], o.inputs[0]); _shops[k] = m
    return _shops[k]


def uv_quad(name, pts, m):
    """pts: bottom left, bottom right, top right, top left as seen from the street."""
    o = mesh(name, pts, [(0, 1, 2, 3)], m); uv = o.data.uv_layers.new(name='uv')
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
    return o


# ---------------------------------------------------------------- houses

def air_conditioner(P, M, R, x, y, z, s, k=1.0, fine=True):
    """Outdoor unit on a bracket; s: side of the street the wall is on. The camera sees its finned end."""
    w, d, h = 0.40 * k, 0.86 * k, 0.62 * k
    if not fine: P.box(M['ac'], (x, y, z), (w, d, h)); return
    bevel(box('ac', (x, y, z), (w, d, h), M['ac']), 0.03, 2)
    for i in range(11): P.box(M['dark'], (x + s * 0.02, y - d / 2 - 0.002, z - h * 0.36 + i * h * 0.072), (w * 0.74, 0.012, h * 0.028))
    cyl('fan', (x - s * (w / 2 + 0.004), y, z), 0.24 * k, 0.02, M['dark'], 24, rot=(0, math.pi / 2, 0))
    for r in (0.23, 0.16, 0.09): pipe('guard', [(x - s * (w / 2 + 0.022), y + r * k * math.cos(a), z + r * k * math.sin(a)) for a in [2 * math.pi * i / 20 for i in range(20)]], 0.008, M['ac'], closed=True, res=3)
    P.box(M['rust'], (x + s * 0.02, y, z - h / 2 - 0.03), (w + 0.10, d * 0.8, 0.04)); P.box(M['rust'], (x + s * 0.12, y - d * 0.3, z - h / 2 - 0.16), (0.03, 0.03, 0.26))
    pipe('hose', [(x + s * 0.10, y - d / 2 + 0.05, z - h * 0.35), (x + s * 0.16, y - d / 2 - 0.06, z - h * 0.75), (x + s * 0.20, y - d / 2, z - h * 1.7 - R.uniform(0, 0.8))], 0.018, M['white'], smooth=True)


def cage(P, M, R, fx, s, cy, z, w, h=1.45, d=0.46, plants=True):
    """The iron window cage every old house has, usually with plants in it."""
    x1 = fx - s * d; n = max(5, round(w / 0.19)); m = M['metal'] if R.random() < 0.6 else M['rust']
    for i in range(n + 1): P.box(m, (x1, cy - w / 2 + w * i / n, z + h / 2), (0.022, 0.022, h))
    for q in (0, 0.33, 0.66, 1): P.box(m, (x1, cy, z + h * q), (0.024, w, 0.024))
    for e in (-1, 1):
        for i in range(4): P.box(m, (fx - s * d * (i + 0.5) / 4, cy + e * w / 2, z + h / 2), (0.02, 0.02, h))
        for q in (0, 0.33, 0.66, 1): P.box(m, (fx - s * d / 2, cy + e * w / 2, z + h * q), (d, 0.022, 0.022))
    P.box(M['dark'], (fx - s * d / 2, cy, z - 0.02), (d, w, 0.03))
    for i in range(R.randrange(1, 4) if plants else 0):
        px, py = fx - s * d * R.uniform(0.35, 0.8), cy + w * R.uniform(-0.4, 0.4); cyl('pot', (px, py, z + 0.10), 0.075, 0.17, M['pot'], 14, r2=0.10)
        for k in range(7): sphere('leaf', (px + R.uniform(-0.11, 0.11), py + R.uniform(-0.11, 0.11), z + R.uniform(0.22, 0.50)), R.uniform(0.05, 0.10), M['leaf'], 8, 6, (1, 1, R.uniform(0.5, 1.2)))


def awning(P, M, R, fx, s, cy, z, w, d=0.75):
    x1, z1 = fx - s * d, z - 0.24; P.quad(R.choice(M['hood']), [(fx, cy - w / 2, z), (fx, cy + w / 2, z), (x1, cy + w / 2, z1), (x1, cy - w / 2, z1)]); P.box(M['metal'], (x1, cy, z1 - 0.02), (0.03, w, 0.05))


def house(P, M, R, s, y0, w, h, k, wall=3.55, lit=None, power=1.0, near=None, kinds=('books', 'tea', 'goods', 'goods', 'cool', 'kitchen')):
    """An old three to five storey house over an arcade. s = -1 left, +1 right; its front stands at x = wall·s."""
    fx = wall * s; f = M['facade'][k % 4]; yc = y0 + w / 2; near = y0 < 15 if near is None else near; box('body', (fx + s * 3.0, yc, 3.2 + (h - 3.2) / 2), (6.0, w - 0.05, h - 3.2), f)
    for y in (y0 + 0.24, y0 + w - 0.20): box('pillar', (fx + s * 0.28, y, 1.6), (0.52, 0.42, 3.2), f); P.box(M['conc'], (fx + s * 0.28, y, 0.18), (0.58, 0.48, 0.36))
    P.box(M['conc'], (fx + s * 1.5, yc, 3.17), (3.0, w, 0.10)); P.box(M['conc'], (fx + s * 1.62, yc, 0.05), (3.1, w, 0.11)); P.box(M['conc'], (fx - s * 0.04, yc, 3.86), (0.12, w - 0.05, 0.10))
    sx = fx + s * 2.7; lit = R.random() < 0.78 if lit is None else lit; a, b = (sx, y0 + 0.35), (sx, y0 + w - 0.1); q = [a, b] if s < 0 else [b, a]; pts = [(*q[0], 0.12), (*q[1], 0.12), (*q[1], 2.95), (*q[0], 2.95)]
    if lit:
        uv_quad('shop', pts, shop_light(R.choice(kinds), R.randrange(9), power * R.uniform(0.6, 1.15)))
        for i in range(R.randrange(2, 5)): P.box(R.choice([M['dark'], M['wood'], M['white']]), (sx - s * R.uniform(0.3, 1.1), y0 + 0.6 + R.random() * (w - 1.2), 0.42), (0.55, R.uniform(0.4, 0.9), R.uniform(0.5, 0.9)))
        if y0 > 9 or s > 0: P.box(glow('#EAF4FF', 14), (fx + s * 1.35, yc, 3.08), (0.05, w * 0.55, 0.035))
    else:
        mesh('shutter', pts, [(0, 1, 2, 3)], M['shutter'])
        for i in range(24): P.box(M['dark'], (sx - s * 0.012, yc, 0.2 + i * 0.115), (0.02, w - 0.5, 0.012))
    if R.random() < 0.85:  # a lit board along the front
        c = R.choice(['#FF3B6B', '#19C8D8', '#FFB400', '#28D07A', '#E85AC0', '#FF6A2B', '#5E74FF', '#FFC98A', '#FFE0B0']); P.box(M['case'], (fx - s * 0.10, yc + 0.1, 3.50), (0.20, w - 0.6, 0.62)); a, b = (fx - s * 0.215, y0 + 0.47), (fx - s * 0.215, y0 + w - 0.27); q = [a, b] if s < 0 else [b, a]; uv_quad('front', [(*q[0], 3.26), (*q[1], 3.26), (*q[1], 3.74), (*q[0], 3.74)], shop_light(c, 0, R.uniform(0.3, 0.7) * power))
    fl = 0
    while 4.1 + fl * 3.0 + 2.2 < h:
        z = 4.35 + fl * 3.0; wy = (w - 0.7) / 2
        for q in range(2):
            cy = y0 + 0.4 + wy * (q + 0.5); hides = in_the_way(fx - s * 0.5, fx, cy - wy / 2, cy + wy / 2, z - 0.1, z + 1.45); on = R.random() < 0.46 and not hides; P.box(M['white'], (fx - s * 0.02, cy, z + 0.70), (0.05, wy - 0.22, 1.46)); pane = glow(R.choice(WARM), round(R.uniform(0.5, 1.7), 1) * power) if on else M['glass']
            for e in (-1, 1): P.box(pane, (fx - s * 0.05, cy + e * (wy - 0.3) / 4, z + 0.70), (0.03, (wy - 0.3) / 2 - 0.05, 1.32))
            ax, az, ak = fx - s * 0.30, z - 0.52, R.uniform(0.85, 1.05); ay = cy + R.uniform(-0.3, 0.3)
            if R.random() < 0.62 and not hides: cage(P, M, R, fx, s, cy, z - 0.06, wy - 0.12, plants=near)
            elif not in_the_way(fx - s * 0.74, fx, cy - wy / 2, cy + wy / 2, z - 0.15, z + 0.8): P.box(M['conc'], (fx - s * 0.36, cy, z - 0.07), (0.72, wy - 0.06, 0.10)); P.box(f, (fx - s * 0.69, cy, z + 0.36), (0.07, wy - 0.06, 0.78))
            if R.random() < 0.7 and not in_the_way(fx - s * 0.78, fx, cy - wy / 2, cy + wy / 2, z + 1.5, z + 1.8): awning(P, M, R, fx, s, cy, z + 1.78, wy - 0.02)
            if R.random() < 0.62 and not in_the_way(ax - 0.24, ax + 0.24, ay - 0.5, ay + 0.5, az - 1.2, az + 0.34): air_conditioner(P, M, R, ax, ay, az, s, ak, fine=near)
        fl += 1
    for y in (y0 + 0.10, y0 + w - 0.35): pipe('drain', [(fx - s * 0.09, y, 3.3), (fx - s * 0.09, y, h)], R.uniform(0.03, 0.055), M['white'] if R.random() < 0.4 else M['rust'], res=5)
    box('shed', (fx + s * 2.0, yc + 0.4, h + 0.9), (3.0, w - 1.2, 1.8), R.choice(M['hood']))


def sky(V, stops, clouds=0.45, d=320, scale=1.0):
    """What is above the roofs: a colour gradient with low clouds lit by the town. stops: [(height in the picture 0–1, colour)]."""
    m = bpy.data.materials.new('sky'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes.new, t.links.new; o, e, tc, sp, rp, ns, mr, mx, mp = [N(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeEmission', 'ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeValToRGB', 'ShaderNodeTexNoise', 'ShaderNodeMapRange', 'ShaderNodeMath', 'ShaderNodeMapping')]
    r = rp.color_ramp; (a, ca), *mid, (b, cb) = stops; r.elements[0].position, r.elements[0].color = a, (*col(ca), 1); r.elements[1].position, r.elements[1].color = b, (*col(cb), 1)
    for p, c in mid: r.elements.new(p).color = (*col(c), 1)
    mp.inputs['Scale'].default_value = (3.2 * scale, 1, 7.5 * scale); L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], rp.inputs[0]); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], ns.inputs['Vector']); ns.inputs['Detail'].default_value = 7; ns.inputs['Roughness'].default_value = 0.6
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value, mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.35, 0.70, 1 - clouds, 1 + clouds * 1.6; L(ns.outputs[0], mr.inputs[0]); L(rp.outputs[0], e.inputs[0]); L(mr.outputs[0], e.inputs[1]); L(e.outputs[0], o.inputs[0]); t.nodes.remove(mx)
    x0, _, z0 = V.at(-30, 351, d); x1, _, z1 = V.at(382, -20, d); mesh('sky', [(x0, d, z0), (x1, d, z0), (x1, d, z1), (x0, d, z1)], [(0, 1, 2, 3)], m)


def water(color='#04181C', wave=0.5, ripple=0.25, drops=300, meters=8.0):
    """Harbour water at night: long low waves across, rings of rain near us."""
    m = mat('water', color, 0.03, spec=0.7); t = m.node_tree; N, L = t.nodes.new, t.links.new; tc, m1, m2, n1, n2, b1, b2, b3, mp, im = [N(n) for n in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeMapping', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeBump', 'ShaderNodeBump', 'ShaderNodeBump', 'ShaderNodeMapping', 'ShaderNodeTexImage')]
    m1.inputs['Scale'].default_value = (0.55, 1.5, 1); m2.inputs['Scale'].default_value = (2.2, 5.0, 1); mp.inputs['Scale'].default_value = (1 / meters,) * 3; im.image = image_map(ripple_map(drops, meters, 9)); im.interpolation = 'Cubic'
    for a in (m1, m2, mp): L(tc.outputs['Object'], a.inputs[0])
    L(m1.outputs[0], n1.inputs['Vector']); L(m2.outputs[0], n2.inputs['Vector']); L(mp.outputs[0], im.inputs[0]); n1.inputs['Detail'].default_value = 3; n2.inputs['Detail'].default_value = 3
    for b, h, st, ds in ((b1, n1, wave, 0.16), (b2, n2, wave * 0.7, 0.045), (b3, im, ripple, 0.02)): b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = ds; L(h.outputs[0], b.inputs['Height'])
    L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], b3.inputs['Normal']); L(b3.outputs[0], bsdf(m).inputs['Normal']); return m


def ferry(M, R, x0, x1, y0, y1, sea):
    """A small harbour ferry with two lit decks, seen from behind and from its left side."""
    P = Pile(); hull, white, dark = mat('hull', '#1C6E62', 0.3), M['white'], M['dark']; cx, cy, w, L = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0; z0, h = sea + 1.15, 2.0; z1 = z0 + h; z2 = z1 + 2.25
    P.box(hull, (cx, cy, sea + 0.35), (w, L, 1.0)); P.box(white, (cx, cy, sea + 0.98), (w + 0.05, L + 0.05, 0.34)); P.box(dark, (cx, cy, sea + 0.74), (w + 0.18, L + 0.18, 0.10))
    P.box(glow('#FFE2B2', 1.7), (cx, cy, z0 + h * 0.74), (w - 1.3, L - 1.3, h * 0.42)); P.box(glow('#F0A85C', 0.75), (cx, cy, z0 + h * 0.28), (w - 1.32, L - 1.32, h * 0.50)); P.box(white, (cx, cy, z1 + 0.04), (w + 0.24, L + 0.24, 0.14)); P.box(white, (cx, cy, z2), (w + 0.34, L + 0.34, 0.12)); P.box(hull, (cx, cy, z2 + 0.02), (w + 0.38, L + 0.38, 0.07))
    n = round(L / 1.1)  # the side: a parapet, posts, a beam; people behind them
    P.box(white, (x0 + 0.06, cy, z0 + 0.36), (0.08, L, 0.72)); P.box(hull, (x0 + 0.01, cy, z0 + 0.50), (0.03, L, 0.12)); P.box(white, (x0 + 0.06, cy, z1 - 0.14), (0.08, L, 0.28))
    for i in range(n + 1): y = y0 + L * i / n; P.box(white, (x0 + 0.06, y, z0 + h / 2), (0.10, 0.13, h)); P.box(white, (x0 + 0.02, y, z1 + 1.2), (0.05, 0.05, 2.2))
    m = 4
    for i in range(m + 1): x = x0 + w * i / m; P.box(white, (x, y0 + 0.05, z0 + h / 2), (0.14, 0.10, h)); P.box(white, (x, y0, z1 + 1.2), (0.05, 0.05, 2.2))
    for i in (0, 1, 3): P.box(white, (x0 + w * (i + 0.5) / m, y0 + 0.05, z0 + 0.36), (w / m, 0.08, 0.72))
    P.box(white, (cx, y0 + 0.05, z1 - 0.14), (w, 0.08, 0.28))
    for q in (0.30, 0.62, 0.98): P.box(white, (x0 + 0.02, cy, z1 + q), (0.035, L, 0.035)); P.box(white, (cx, y0, z1 + q), (w, 0.035, 0.035))
    seats = [(x0 + 0.38, y0 + L * q, z0) for q in (0.09, 0.17, 0.30, 0.46, 0.52, 0.70, 0.86)] + [(x0 + w * q, y0 + 0.38, z0) for q in (0.16, 0.42, 0.80)] + [(R.uniform(x0 + 0.4, x1 - 0.5), R.uniform(y0 + 0.4, y1 - 1), z1) for _ in range(11)]
    for a, b, t in seats: sphere('head', (a, b, t + 1.52), 0.12, dark, 12, 8); P.box(dark, (a, b, t + 1.0), (0.40, 0.24, 0.78))
    for x in (cx - w * 0.25, cx + w * 0.25): P.box(glow('#FFEBC8', 9), (x, cy, z2 - 0.09), (0.09, L - 0.8, 0.04))
    k = 0
    for i in range(round(L / 0.55)): k += 1; sphere('bulb', (x0 - 0.17, y0 + 0.55 * i, z2 - 0.13), 0.055, glow(('#FFB45E', '#35E3C6')[k % 2], 16), 10, 8)
    for i in range(round(w / 0.55)): k += 1; sphere('bulb', (x0 + 0.55 * i, y0 - 0.17, z2 - 0.13), 0.055, glow(('#FFB45E', '#35E3C6')[k % 2], 16), 10, 8)
    buoy = mat('buoy', '#F0641A', 0.4); circle = [2 * math.pi * j / 24 for j in range(24)]
    for x in (x0 + w * 0.13, x0 + w * 0.87): pipe('buoy', [(x + 0.27 * math.cos(a), y0 - 0.07, z1 + 0.62 + 0.27 * math.sin(a)) for a in circle], 0.075, buoy, closed=True)
    for i in range(1, n, 3): pipe('buoy', [(x0 - 0.06, y0 + L * (i + 0.5) / n + 0.27 * math.cos(a), z1 + 0.62 + 0.27 * math.sin(a)) for a in circle], 0.075, buoy, closed=True)
    P.box(white, (cx, y1 - 2.6, z2 + 0.95), (w * 0.55, 2.2, 1.7)); P.box(glow('#BFEFFF', 0.8), (cx, y1 - 3.72, z2 + 1.15), (w * 0.45, 0.03, 0.7)); cyl('mast', (cx, y1 - 2.6, z2 + 3.0), 0.05, 2.6, white, 10); sphere('light', (cx, y1 - 2.6, z2 + 4.4), 0.10, glow('#FF4030', 20), 12, 8); P.build()


def windows_picture(seed, cols, rows, lit, wall):
    """The front of a tall building at night."""
    p = os.path.join(TMP, f'city-{seed}.png'); R = random.Random(seed); im = Image.new('RGB', (cols * 14, rows * 18), wall); d = ImageDraw.Draw(im); tone = R.choice([[(255, 196, 120), (255, 224, 176)], [(255, 214, 150), (190, 220, 255)], [(255, 180, 150), (255, 236, 210)]])
    for i in range(cols):
        for j in range(rows):
            if R.random() < lit: c = R.choice(tone); k = R.uniform(0.45, 1); d.rectangle([i * 14 + 3, j * 18 + 4, i * 14 + 10, j * 18 + 13], fill=tuple(int(v * k) for v in c))
    im.save(p); return p


def tower(V, x0, x1, top, d, seed, lit=0.35, wall=(30, 16, 44), power=0.9, base=300):
    """A building of the skyline, given by where it stands in the picture."""
    R = random.Random(seed); w, h = (x1 - x0) * d / V.f, (base - top) * d / V.f; m = bpy.data.materials.new('city'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o, e, i = [t.nodes.new(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeEmission', 'ShaderNodeTexImage')]
    i.image = image_map(windows_picture(seed, max(4, round(w / 2.5)), max(4, round(h / 3.1)), lit, wall), True); t.links.new(i.outputs[0], e.inputs[0]); e.inputs[1].default_value = power; t.links.new(e.outputs[0], o.inputs[0])
    uv_quad('tower', [V.at(x0, base, d), V.at(x1, base, d), V.at(x1, top, d), V.at(x0, top, d)], m)


def antenna(M, x, y, z0, h):
    pipe('mast', [(x, y, z0), (x, y, z0 + h)], 0.022, M['dark'])
    for k, (z, w) in enumerate(((h - 0.1, 0.9), (h - 0.75, 1.2))):
        pipe('boom', [(x - w / 2, y, z0 + z), (x + w / 2, y, z0 + z)], 0.014, M['dark'])
        for i in range(8): a = x - w / 2 + w * i / 7; l = 0.16 + 0.03 * i; pipe('rod', [(a, y - l, z0 + z), (a, y + l, z0 + z)], 0.008, M['dark']); pipe('rod', [(a, y, z0 + z - l * 0.5), (a, y, z0 + z + l * 0.5)], 0.008, M['dark'])


def monkey(M, x, y, z, s=1.0):
    """One of the macaques of 西子灣, sitting in the rain and looking at the city (to the left)."""
    fur = mat('fur', '#3A2C22', 0.8); at = lambda a, b, c: (x + a * s, y + b * s, z + c * s)
    sphere('body', at(0.03, 0, 0.20), 0.165 * s, fur, scale=(0.84, 0.80, 1.22), rot=(0, math.radians(-14), 0)); sphere('neck', at(-0.03, 0, 0.36), 0.085 * s, fur); sphere('head', at(-0.07, 0, 0.475), 0.105 * s, fur, scale=(1.02, 0.95, 0.98)); sphere('muzzle', at(-0.165, 0, 0.440), 0.052 * s, mat('face', '#8A5E50', 0.6), scale=(1.1, 0.9, 0.8)); sphere('ear', at(-0.02, -0.095, 0.49), 0.034 * s, fur, 12, 8)
    for q in (-1, 1): pipe('leg', [at(0.03, q * 0.09, 0.09), at(-0.17, q * 0.11, 0.25), at(-0.15, q * 0.11, 0.02)], 0.046 * s, fur, smooth=True); sphere('foot', at(-0.18, q * 0.11, 0.02), 0.04 * s, fur, 12, 8, (1.6, 1, 0.6)); pipe('arm', [at(0.0, q * 0.12, 0.33), at(-0.11, q * 0.15, 0.24), at(-0.20, q * 0.12, 0.27)], 0.031 * s, fur, smooth=True)
    pipe('tail', [at(0.14, 0, 0.05), at(0.27, -0.02, 0.03), at(0.33, -0.04, -0.16), at(0.27, -0.06, -0.40)], 0.022 * s, fur, smooth=True)


def railing(M, x, y0, y1, z0, step=1.6):
    P = Pile(); y = y0
    while y < y1: P.box(M['white'], (x, y, z0 + 0.5), (0.07, 0.07, 1.0)); y += step
    for q in (0.38, 0.70, 0.98): P.box(M['metal'], (x, (y0 + y1) / 2, z0 + q), (0.04, y1 - y0, 0.04))
    P.build()


def pier_gate(M, xs, y, top, beams):
    """Two lattice posts with beams between them, for signs to hang on."""
    P = Pile(); a, b = xs
    for x in xs:
        for e in (-0.17, 0.17):
            for g in (0, 0.34): P.box(M['rust'], (x + e, y + g, top / 2), (0.07, 0.07, top))
        for i in range(int(top / 0.42)): z = 0.2 + i * 0.42; e = 0.17 if i % 2 else -0.17; pipe('brace', [(x - e, y, z), (x + e, y, z + 0.42)], 0.022, M['rust'], res=3)
    for z in beams:
        for g in (0, 0.34): P.box(M['rust'], ((a + b) / 2, y + g, z), (b - a, 0.08, 0.08))
        n = round((b - a) / 0.5)
        for i in range(n): x = a + (b - a) * i / n; pipe('brace', [(x, y + (0 if i % 2 else 0.34), z), (x + (b - a) / n, y + (0.34 if i % 2 else 0), z)], 0.02, M['rust'], res=3)
    P.build()


def lamp(M, x, y, z0, h=3.5, color='#FFD9A0', power=22):
    cyl('post', (x, y, z0 + h / 2), 0.05, h, M['dark'], 12); cyl('foot', (x, y, z0 + 0.2), 0.11, 0.4, M['dark'], 12); sphere('globe', (x, y, z0 + h + 0.14), 0.19, glow(color, power), 20, 12)


def cart(M, x, y, z0):
    """A snack cart with a striped roof and a warm bulb."""
    P = Pile(); P.box(M['metal'], (x, y, z0 + 0.62), (1.7, 0.8, 0.85)); P.box(M['wood'], (x, y - 0.05, z0 + 1.08), (1.9, 1.0, 0.06))
    for a in (-0.85, 0.85): P.box(M['metal'], (x + a, y - 0.35, z0 + 1.5), (0.04, 0.04, 1.5)); cyl('wheel', (x + a * 0.6, y - 0.42, z0 + 0.22), 0.22, 0.06, M['rubber'], 20, rot=(math.pi / 2, 0, 0))
    for i in range(8): P.quad(mat('stripe', '#B3261E' if i % 2 else '#D9D2C4', 0.5), [(x - 1.12 + i * 0.28, y - 0.85, z0 + 2.02), (x - 0.84 + i * 0.28, y - 0.85, z0 + 2.02), (x - 0.84 + i * 0.28, y + 0.5, z0 + 2.45), (x - 1.12 + i * 0.28, y + 0.5, z0 + 2.45)])
    for i in range(6): P.box(M['steel'], (x - 0.65 + i * 0.26, y - 0.1, z0 + 1.2), (0.2, 0.3, 0.16))
    P.box(glow('#FFC878', 30), (x, y - 0.2, z0 + 1.95), (0.14, 0.14, 0.14)); P.build(); uv_quad('front', [(x - 0.8, y - 0.415, z0 + 0.35), (x + 0.8, y - 0.415, z0 + 0.35), (x + 0.8, y - 0.415, z0 + 0.95), (x - 0.8, y - 0.415, z0 + 0.95)], shop_light('#E8641E', 1, 0.8))


def tank(x, y, z, M, r=0.52, h=1.3):
    """A stainless steel water tank, the landmark of every Taiwanese roof."""
    steel = M['steel']; cyl('tank', (x, y, z + 0.5 + h / 2), r, h, steel, 48); cyl('lid', (x, y, z + 0.5 + h + 0.10), r, 0.20, steel, 48, r2=r * 0.35)
    for q in (0.08, 0.36, 0.64, 0.92): pipe('hoop', [(x + (r + 0.006) * math.cos(a), y + (r + 0.006) * math.sin(a), z + 0.5 + h * q) for a in [2 * math.pi * i / 40 for i in range(40)]], 0.016, steel, closed=True, res=4)
    for a in (0.8, 2.36, 3.93, 5.5): box('leg', (x + r * 0.8 * math.cos(a), y + r * 0.8 * math.sin(a), z + 0.25), (0.05, 0.05, 0.5), M['rust'])


def wires(M, R, n, x, y0, y1, z0, z1):
    """Cables across the street."""
    for i in range(n):
        a, b = R.uniform(y0, y1), R.uniform(y0, y1); p, q = R.uniform(z0, z1), R.uniform(z0, z1); sag = R.uniform(0.4, 1.1)
        pipe('wire', [(-x + 2 * x * t / 20, a + (b - a) * t / 20, p + (q - p) * t / 20 - sag * math.sin(math.pi * t / 20)) for t in range(21)], R.choice((0.010, 0.014, 0.02)), M['wire'], res=3)


# ---------------------------------------------------------------- people and scooters

def walker(M, x, y, s=1.0, coat='#20242E', pack='#A63A2B', umbrella='#CFE4FF', step=0.16, holds=0.12, z0=0.0):
    """Somebody walking away from us under a clear umbrella."""
    coat, jean, hair, skin, shoe = mat('coat', coat, 0.55), mat('jean', '#1A2233', 0.7), mat('hair', '#0A0909', 0.4), mat('skin', '#B98B6E', 0.5), mat('shoe', '#C9C6BF', 0.5); at = lambda a, b, c: (x + a * s, y + b * s, z0 + c * s)
    for sd, fw in ((-1, step), (1, -step - 0.02)):
        back = fw < 0; pipe('leg', [at(sd * 0.085, 0, 0.86), at(sd * 0.09, fw * 0.45, 0.48), at(sd * 0.09, fw + (-0.10 if back else 0), 0.10)], 0.068 * s, jean, res=10, smooth=True); sphere('shoe', at(sd * 0.09, fw + (-0.05 if back else 0.03), 0.05), 0.075 * s, shoe, 16, 10, (0.75, 1.7, 0.7))
    sphere('torso', at(0, 0, 1.13), 0.21 * s, coat, 24, 16, (0.98, 0.70, 1.50)); sphere('head', at(0, 0.02, 1.60), 0.115 * s, hair, 24, 16, (0.92, 1.05, 1.12)); cyl('neck', at(0, 0.01, 1.46), 0.05 * s, 0.10 * s, skin, 16)
    if pack: p = mat('pack', pack, 0.5); bevel(box('pack', at(0, -0.17, 1.17), (0.29 * s, 0.17 * s, 0.40 * s), p), 0.06 * s, 4); bevel(box('pocket', at(0, -0.265, 1.08), (0.21 * s, 0.05 * s, 0.16 * s), p), 0.02 * s)
    pipe('arm', [at(0.19, 0, 1.33), at(0.27, 0.06, 1.14), at(holds + 0.07, 0.20, 1.24)], 0.050 * s, coat, smooth=True); pipe('arm2', [at(-0.20, 0, 1.33), at(-0.26, -0.02, 1.08), at(-0.25, 0.08, 0.86)], 0.050 * s, coat, smooth=True)
    hx, hy = holds, 0.16; cyl('stick', at(hx, hy, 1.62), 0.009 * s, 0.86 * s, M['metal'], 8); um = mat('umbrella', umbrella, 0.08, alpha=0.52, spec=0.8, emit=umbrella, power=0.30)
    v = [at(hx, hy, 2.06)]; f = []; n, rg, rad = 8, 6, 0.60; m = n * 6
    for j in range(1, rg + 1):
        for i in range(m): a = 2 * math.pi * i / m; q = j / rg; c = 0.5 - 0.5 * math.cos(n * a); sc = 1 - 0.055 * q * q * c; v.append(at(hx + rad * q * sc * math.cos(a), hy + rad * q * sc * math.sin(a), 2.06 - 0.30 * q ** 2.1 + 0.03 * q * q * c))
    for i in range(m): f.append((0, 1 + i, 1 + (i + 1) % m))
    for j in range(rg - 1):
        for i in range(m): a0, b0 = 1 + j * m + i, 1 + j * m + (i + 1) % m; f.append((a0, a0 + m, b0 + m, b0))
    mesh('umbrella', v, f, um, smooth=True)
    for i in range(n): a = 2 * math.pi * i / n; pipe('rib', [at(hx + rad * q * math.cos(a), hy + rad * q * math.sin(a), 2.065 - 0.30 * q ** 2.1) for q in (0, .25, .5, .75, 1)], 0.006 * s, M['metal'], res=4)


def scooter(M, x, y, rot, color, z0=0.0):
    e = link(bpy.data.objects.new('scooter', None)); e.location = (x, y, z0); e.rotation_euler = (0, 0, rot); body, black, metal, rub = mat('paint', color, 0.16, 0.2, coat=1.0), mat('black', '#15161A', 0.4), M['metal'], M['rubber']; o = []
    for wy in (-0.62, 0.62): o += [pipe('tyre', [(0, wy + 0.20 * math.cos(a), 0.24 + 0.20 * math.sin(a)) for a in [2 * math.pi * i / 24 for i in range(24)]], 0.055, rub, closed=True, res=8), cyl('hub', (0, wy, 0.24), 0.11, 0.07, metal, 20, rot=(0, math.pi / 2, 0))]
    b = lambda n, l, s, m, r=0.0, seg=3, rot=(0, 0, 0): o.append(box(n, l, s, m, r, seg, rot))
    o += [sphere('tail', (0, -0.42, 0.62), 0.30, body, 28, 18, (0.62, 1.45, 0.62)), sphere('nose', (0, 0.55, 0.80), 0.17, body, 24, 16, (1.05, 0.7, 1.15))]
    b('seat', (0, -0.36, 0.83), (0.27, 0.72, 0.11), black, 0.05, 4); b('floor', (0, 0.16, 0.34), (0.30, 0.50, 0.10), black, 0.03); b('shield', (0, 0.46, 0.66), (0.38, 0.12, 0.62), body, 0.055, 4, (math.radians(-14), 0, 0)); b('fender', (0, 0.62, 0.47), (0.17, 0.40, 0.10), body, 0.045, 4); b('dash', (0, 0.44, 1.09), (0.24, 0.13, 0.10), body, 0.04, 4)
    b('light', (0, -0.86, 0.66), (0.20, 0.03, 0.055), glow('#FF1E1E', 5.0), 0.01); b('plate', (0, -0.885, 0.50), (0.24, 0.012, 0.13), M['white']); b('mud', (0, -0.80, 0.40), (0.16, 0.10, 0.30), black, 0.03)
    o += [cyl('stem', (0, 0.42, 0.98), 0.035, 0.26, black, 12, rot=(math.radians(12), 0, 0)), pipe('bar', [(-0.34, 0.33, 1.05), (-0.16, 0.41, 1.10), (0.16, 0.41, 1.10), (0.34, 0.33, 1.05)], 0.018, black, smooth=True), cyl('exhaust', (0.17, -0.55, 0.27), 0.055, 0.42, metal, 16, rot=(math.pi / 2, 0, 0))]
    for q in (-1, 1): o += [pipe('stalk', [(q * 0.22, 0.38, 1.10), (q * 0.27, 0.36, 1.28)], 0.008, black), sphere('mirror', (q * 0.28, 0.35, 1.32), 0.055, black, 16, 10, (1.0, 0.35, 0.72))]
    for p in o: p.parent = e


# ---------------------------------------------------------------- rain on the ground

def ripple_map(n, meters, seed=4, size=2048):
    """Rings of falling drops as a height map, `meters` wide."""
    p = os.path.join(TMP, f'ripples-{n}-{seed}.png'); g = np.random.default_rng(seed); a = np.zeros((size, size), np.float32); k = size / meters
    for _ in range(n):
        cx, cy = g.uniform(0, size, 2); r0 = g.uniform(0.03, 0.26) * k; w = (0.012 + 0.05 * r0 / k) * k; R = int(r0 + 3 * w) + 2; xs, ys = np.arange(int(cx) - R, int(cx) + R), np.arange(int(cy) - R, int(cy) + R); d = np.hypot(xs[None] - cx, ys[:, None] - cy)
        a[np.ix_(ys % size, xs % size)] += g.uniform(0.4, 1.0) * np.exp(-r0 / k * 5) * np.cos((d - r0) / w * 2.2) * np.exp(-((d - r0) / w) ** 2)
    Image.fromarray((np.clip(0.5 + a * 0.42, 0, 1) * 65535).astype(np.uint16)).save(p); return p


def wet_ground(name='ground', color='#17181C', puddle=(0.42, 0.62), rough=(0.035, 0.24), scale=0.55, meters=9.0, ripple=0.3, drops=260, wavy=0.05, grit=0.28):
    """Asphalt with puddles: mirror-like where the noise is low, a dull sheen elsewhere, rings of rain on both."""
    m = mat(name, color, 0.2, spec=0.6); t = m.node_tree; N, L = t.nodes.new, t.links.new; b = bsdf(m)
    tc, n1, n2, n3, rp, mul, b1, b2, b3, mp, im = [N(n) for n in ('ShaderNodeTexCoord', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB', 'ShaderNodeMath', 'ShaderNodeBump', 'ShaderNodeBump', 'ShaderNodeBump', 'ShaderNodeMapping', 'ShaderNodeTexImage')]
    n1.inputs['Scale'].default_value = scale; n1.inputs['Detail'].default_value = 3; n2.inputs['Scale'].default_value = 42; n2.inputs['Detail'].default_value = 4; n3.inputs['Scale'].default_value = 5.5; n3.inputs['Detail'].default_value = 2
    e0, e1 = rp.color_ramp.elements; e0.position, e0.color = puddle[0], (rough[0],) * 3 + (1,); e1.position, e1.color = puddle[1], (rough[1],) * 3 + (1,)
    for n in (n1, n2, n3): L(tc.outputs['Object'], n.inputs['Vector'])
    L(n1.outputs[0], rp.inputs[0]); L(rp.outputs[0], b.inputs['Roughness']); mul.operation = 'MULTIPLY'; L(n2.outputs[0], mul.inputs[0]); L(rp.outputs[0], mul.inputs[1])
    mp.inputs['Scale'].default_value = (1 / meters,) * 3; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], im.inputs[0]); im.image = image_map(ripple_map(drops, meters)); im.interpolation = 'Cubic'
    for n, h, st, ds in ((b1, n3, wavy, 0.05), (b2, mul, grit, 0.012), (b3, im, ripple, 0.02)): n.inputs['Strength'].default_value = st; n.inputs['Distance'].default_value = ds; L(h.outputs[0], n.inputs['Height'])
    L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], b3.inputs['Normal']); L(b3.outputs[0], b.inputs['Normal'])
    return m
