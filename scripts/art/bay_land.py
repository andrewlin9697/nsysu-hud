"""西子灣 backgrounds, part 3: everything solid — the hill with the lighthouse, ships, the breakwater,
tetrapods, the seawall and who sits on it. Shapes are drawn in points; a Light says how bright each side is.
"""
import numpy as np
from PIL import Image, ImageDraw

import lib as L
from bay_sky import HZ, WALL


class Light:
    """key: sunlight or moonlight (hex, gain), amb: light from the sky (hex, gain), faces: how much of the key
    falls on each side of things, to: direction of the light (right, up, away from us)."""

    def __init__(self, key, amb, left, front, right, top, to, air=('#8899AA', 0.2)):
        self.key, self.amb = L.rgb(key[0]) * key[1], L.rgb(amb[0]) * amb[1]
        self.faces = dict(left=left, front=front, right=right, top=top)
        self.to = np.asarray(to, np.float32) / np.linalg.norm(to)
        self.haze = L.rgb(air[0])
        self.air = air[1]

    def on(self, hex_, face='front', ao=1.0, far=0.0, dim=1.0):
        c = L.rgb(hex_) * (self.amb * ao + self.key * (self.faces[face] if isinstance(face, str) else face)) * dim
        a = min(1, self.air * far)
        return c * (1 - a) + self.haze * a


class Ink:
    """Antialiased shapes in points, drawn into a window of the picture."""
    AA = 6

    def __init__(self, v, x0, y0, x1, y1):
        S = v.S
        self.a, self.b = max(0, int(x0 * S)), max(0, int(y0 * S))
        self.c, self.d = min(v.W, int(np.ceil(x1 * S))), min(v.H, int(np.ceil(y1 * S)))
        self.k = S * self.AA
        self.all = np.zeros((self.d - self.b, self.c - self.a), np.float32)
        self._new()

    def _new(self):
        self.im = Image.new('L', ((self.c - self.a) * self.AA, (self.d - self.b) * self.AA), 0)
        self.dr = ImageDraw.Draw(self.im)

    def _p(self, pts):
        return [(x * self.k - self.a * self.AA, y * self.k - self.b * self.AA) for x, y in pts]

    def poly(self, pts, v=255):
        self.dr.polygon(self._p(pts), fill=v)
        return self

    def blob(self, pts, n=12, v=255):
        """Closed smooth outline through the points."""
        return self.poly(L.curve([*pts, pts[0]], n), v)

    def ellipse(self, x, y, rx, ry=None, v=255, turn=0):
        ry = rx if ry is None else ry
        t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
        return self.poly([(x + rx * np.cos(q) * c - ry * np.sin(q) * s, y + rx * np.cos(q) * s + ry * np.sin(q) * c) for q in t], v)

    def rect(self, x, y, w, h):
        return self.poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])

    def limb(self, pts, w0, w1):
        """A line that gets thinner, with round ends."""
        for i in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            a, b = (w0 + (w1 - w0) * q / (len(pts) - 1) for q in (i, i + 1))
            d = max(1e-6, np.hypot(x1 - x0, y1 - y0))
            nx, ny = -(y1 - y0) / d / 2, (x1 - x0) / d / 2
            self.poly([(x0 + nx * a, y0 + ny * a), (x1 + nx * b, y1 + ny * b), (x1 - nx * b, y1 - ny * b), (x0 - nx * a, y0 - ny * a)])
            self.ellipse(x0, y0, a / 2).ellipse(x1, y1, b / 2)
        return self

    def paint(self, img, col, alpha=1.0):
        h, w = self.d - self.b, self.c - self.a
        m = np.asarray(self.im, np.float32).reshape(h, self.AA, w, self.AA).mean((1, 3)) / 255 * alpha
        self._new()
        win = img[self.b:self.d, self.a:self.c]
        img[self.b:self.d, self.a:self.c] = L.over(win, col, m)
        self.all = np.maximum(self.all, m)
        return m

    def rim(self, v, img, col, dx, dy, width=0.6):
        """Light on the edges that face (dx, dy) on the picture, over everything painted so far."""
        n = np.hypot(dx, dy)
        gy, gx = np.mgrid[0:self.all.shape[0], 0:self.all.shape[1]].astype(np.float32)
        away = L.sample(self.all, gx + dx / n * width * v.S, gy + dy / n * width * v.S)
        m = np.clip(self.all - away, 0, 1)
        img[self.b:self.d, self.a:self.c] += m[..., None] * col


def lamps(v, img, spots):
    """Points of light with a halo: [(x, y, size, hex, gain, halo size, halo gain)]."""
    for x, y, r, hex_, g, hr, hg in spots:
        R = max(r * 4, hr * 5)
        a, b, c, d = [int(np.clip(q * v.S, 0, m)) for q, m in ((x - R, v.W), (y - R, v.H), (x + R, v.W), (y + R, v.H))]
        q = np.hypot(v.x[b:d, a:c] - x, v.y[b:d, a:c] - y)
        img[b:d, a:c] += L.rgb(hex_) * (g * np.exp(-(q / max(r, 0.5 / v.S)) ** 2) + hg * np.exp(-q / hr))[..., None]
    return img


# ---------------------------------------------------------------- the hill at the harbour mouth

HILL = [(-8, 178.5), (6, 174.5), (20, 171.2), (34, 172.8), (48, 171.6), (60, 172.0), (76, 172.2), (88, 173.8), (99, 177.6), (108, 183.4), (118, 189.2), (130, 193.6), (146, 197.0), (168, 199.6)]
SPUR = [(-8, 187.0), (6, 184.6), (20, 185.4), (34, 189.4), (48, 192.2), (62, 195.4), (78, 199.6), (96, 203.0), (112, 205.4)]


def shore(x):
    return np.interp(x, [-8, 60, 168], [207.6, 204.6, 199.7])


def slope(v, img, pts, base, light, seed, tree=1.0, far=1.0, dim=1.0, green=('#24402A', '#47693A', '#7E8E4A'), rock='#8C7F6E', rocky=0.0):
    """A wooded hillside under the outline `pts`, down to the line `base`."""
    x = v.x[0]
    p = np.array(L.curve(pts, 24))
    line = np.interp(x, p[:, 0], p[:, 1])
    form = np.gradient(L.blur(np.repeat(line[None], 3, 0), 5 * v.S, 0)[1], 1 / v.S)
    line = line - tree * (1.5 * np.abs(L.noise1(x / 3.4, seed)) + 0.9 * np.abs(L.noise1(x / 1.5, seed + 1)) + 0.4 * np.abs(L.noise1(x / 0.7, seed + 2)))
    b = np.broadcast_to(base, x.shape)
    r0, r1 = int((line.min() - 1) * v.S), int((b.max() + 1) * v.S)
    X, Y = v.x[r0:r1], v.y[r0:r1]
    m = np.clip((Y - line) * v.S + 0.5, 0, 1) * np.clip((b - Y) * v.S + 0.5, 0, 1)
    bump = sum(g * (1 - np.abs(L.noise2(X / s + 7 * i, Y / s * 1.5 - 3 * i, seed + 10 + i)) * 1.6) for i, (s, g) in enumerate(((4.6, 1.0), (2.2, 0.55), (1.05, 0.30))))
    gy, gx = np.gradient(bump, 1 / v.S)
    n = np.stack([np.clip(form, -1.2, 1.2) * 0.8 - 0.42 * gx, 0.62 + 0.42 * gy, np.full_like(gx, -0.75)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    lam = np.clip(n @ light.to, 0, 1)
    tone = np.clip(0.5 + 0.55 * L.fbm2(X / 13, Y / 7, seed + 20, 4) + 0.10 * bump, 0, 1)
    alb = L.gradient([(0, green[0]), (0.5, green[1]), (1, green[2])], tone)
    if rocky:
        cliff = L.step(0.35, 0.75, (Y - line) / np.maximum(b - line, 1) + rocky * 0.35 * (X - 60) / 100 + 0.35 * L.fbm2(X / 6, Y / 14, seed + 30, 4) - 0.18)
        alb = L.over(alb, L.rgb(rock) * (0.75 + 0.5 * L.fbm2(X / 1.6, Y / 6, seed + 31, 4))[..., None], cliff * rocky)
    col = alb * (light.amb * (0.45 + 0.40 * np.clip(bump, 0, 1.6))[..., None] + light.key * (lam * 1.25)[..., None]) * dim
    a = np.clip(light.air * far * (0.65 + 0.7 * L.step(0, 1, (Y - line) / np.maximum(b - line, 1))), 0, 1)[..., None]
    img[r0:r1] = L.over(img[r0:r1], col * (1 - a) + light.haze * a, m)
    return img


def lighthouse(v, img, lt, lamp=0.0):
    """White, eight-sided, with a black dome, and the keeper's house next to it. lamp: how bright it burns."""
    k = Ink(v, 44, 144, 92, 178)
    cx, foot, neck = 67.0, 173.6, 159.4
    far = 0.45
    k.poly([(53.6, 173.8), (53.6, 168.9), (62.6, 168.9), (62.6, 173.8)]).paint(img, lt.on('#E9E3D4', 'front', far=far))
    k.poly([(52.8, 169.1), (54.8, 166.7), (61.6, 166.7), (63.4, 169.1)]).paint(img, lt.on('#8E4F3C', 'top', far=far))
    for x in (55.0, 57.6, 60.2):
        k.rect(x, 170.3, 1.1, 1.6)
    k.paint(img, L.rgb('#FFD48A') * 0.9 * lamp + lt.on('#3A4048', 'front', far=far) * (1 - 0.8 * lamp))
    wide = lambda y: 2.45 + (3.75 - 2.45) * (y - neck) / (foot - neck)
    for a, b, face in ((-1, -0.42, 'left'), (-0.42, 0.42, 'front'), (0.42, 1.0, 'right')):
        k.poly([(cx + a * wide(neck), neck), (cx + b * wide(neck), neck), (cx + b * wide(foot), foot), (cx + a * wide(foot), foot)]).paint(img, lt.on('#F6F3EA', face, far=far))
    k.rect(cx - 0.45, 163.4, 0.9, 1.5).rect(cx - 0.5, 168.2, 1.0, 1.7).paint(img, lt.on('#50565E', 'front', far=far))
    k.poly([(cx - 2.5, neck), (cx - 3.5, neck - 1.1), (cx + 3.5, neck - 1.1), (cx + 2.5, neck)]).paint(img, lt.on('#E6E1D6', 'front', 0.8, far))
    for i in range(6):
        k.rect(cx - 3.4 + i * 1.3, neck - 2.7, 0.22, 1.7)
    k.rect(cx - 3.5, neck - 2.8, 7.0, 0.26).paint(img, lt.on('#40464D', 'front', far=far), 0.85)
    y = neck - 1.1
    k.rect(cx - 1.95, y - 3.4, 3.9, 3.4).paint(img, L.rgb('#FFE9B0') * 1.5 * lamp + lt.on('#A9C2CC', 'front', far=far) * (1 - lamp))
    for x in (-1.95, -0.75, 0.55, 1.75):
        k.rect(cx + x, y - 3.4, 0.22, 3.4)
    k.paint(img, lt.on('#23272C', 'front', far=far))
    t = np.linspace(np.pi, 0, 20)
    k.poly([(cx + 2.65 * np.cos(q), y - 3.3 - 2.5 * np.sin(q)) for q in t]).rect(cx - 0.16, y - 8.0, 0.32, 2.6).ellipse(cx, y - 6.2, 0.55).paint(img, lt.on('#262B31', 'top', far=far))
    k.poly([(cx + 0.7 + 1.5 * np.cos(q), y - 3.5 - 1.9 * np.sin(q)) for q in t]).paint(img, lt.on('#59616A', 'right', far=far), 0.5)
    return cx, y - 1.7


# ---------------------------------------------------------------- ships

BOXES = ['#A8443A', '#2F6C8C', '#C98A3C', '#4C7A63', '#8B8F94', '#7B4B6A', '#C9C3B4']


def ship(v, img, lt, x, k, kind='box', flip=False, seed=1, far=1.0, night=0.0, y=HZ + 0.7):
    """A ship on the horizon, k × 46 points long, seen from the side. → lights to switch on."""
    s = -1 if flip else 1
    ink = Ink(v, x - 30 * k, y - 22 * k, x + 30 * k, y + 1)
    P = lambda pts: [(x + s * u * k, y - w * k) for u, w in pts]
    R = lambda u, w, a, b: P([(u, w), (u + a, w), (u + a, w + b), (u, w + b)])
    side = 'right' if flip else 'left'
    r = np.random.default_rng(seed)
    on = lambda c, f='front', ao=1.0: lt.on(c, f, ao, far)
    out = []
    if kind == 'box':
        top = 5.0
        for i, u in enumerate(np.arange(-11.6, 16.6, 3.1)):
            for j in range(int(r.integers(3, 6) if 1 < i < 7 else r.integers(1, 4))):
                ink.poly(R(u, top + j * 1.45, 2.9, 1.33)).paint(img, on(BOXES[r.integers(len(BOXES))], 'front', 0.9 + 0.2 * r.random()))
        ink.poly(R(-18.4, 4.6, 5.0, 8.0)).paint(img, on('#ECE9E1'))
        ink.poly(R(-19.4, 11.6, 7.0, 1.2)).paint(img, on('#F6F4EC', 'top'))
        ink.poly(R(-18.2, 10.5, 4.6, 0.8)).paint(img, L.rgb('#FFD890') * 1.3 * night + on('#2B3440') * (1 - night))
        ink.poly(R(-21.4, 4.6, 2.0, 5.6)).paint(img, on('#2F5D86', side))
        ink.poly(R(-16.0, 12.6, 0.3, 3.0)).poly(R(18.6, 5.0, 0.3, 5.4)).paint(img, on('#4A4F55'))
        ink.poly(P([(-22.2, 5.2), (-22.9, 1.2), (-21.8, 0), (19.4, 0), (21.2, 2.2), (24.4, 6.9), (20.0, 5.8), (15.8, 5.2)])).paint(img, on('#26384C'))
        ink.poly(P([(-22.8, 1.3), (-21.8, 0), (19.4, 0), (20.5, 1.3)])).paint(img, on('#7E3430'))
        spots = [(-15.8, 15.8, 1.0), (18.7, 10.6, 0.9), (-15.9, 10.9, 0.9)]
    elif kind == 'bulk':
        ink.poly(R(-19.0, 4.2, 4.8, 8.4)).paint(img, on('#ECE9E1'))
        ink.poly(R(-18.8, 10.4, 4.4, 0.8)).paint(img, L.rgb('#FFD890') * 1.3 * night + on('#2B3440') * (1 - night))
        ink.poly(R(-21.6, 4.2, 1.9, 5.2)).paint(img, on('#B0553A', side))
        for u in (-9.5, -2.0, 5.5, 13.0):
            ink.poly(R(u - 2.6, 4.2, 5.4, 1.2))
        ink.paint(img, on('#6F6A62', 'top'))
        for u in (-9.6, -2.1, 5.4, 12.9):
            ink.poly(R(u, 4.6, 0.95, 7.4)).limb(P([(u + 0.4, 11.4), (u + 6.0, 9.0)]), 0.75 * k, 0.4 * k)
        ink.paint(img, on('#D2A548'))
        ink.poly(P([(-22.4, 4.9), (-23.0, 1.2), (-22.0, 0), (19.6, 0), (21.4, 2.0), (24.0, 6.4), (19.8, 5.2), (16.0, 4.7)])).paint(img, on('#3A2F33'))
        ink.poly(P([(-22.9, 1.2), (-22.0, 0), (19.6, 0), (20.6, 1.2)])).paint(img, on('#7E3430'))
        spots = [(-16.6, 14.4, 1.0), (20.5, 8.0, 0.8), (-16.6, 10.8, 0.9)]
    else:  # a fishing boat, about 12 long, with lamps on a wire
        ink.poly(P([(-6.0, 2.6), (-6.2, 0), (4.6, 0), (7.4, 3.4), (3.6, 2.4)])).paint(img, on('#3E6E88'))
        ink.poly(R(-4.6, 2.2, 4.0, 2.7)).paint(img, on('#EDE9DF'))
        ink.poly(R(-2.0, 4.6, 0.3, 4.2)).poly(R(3.2, 2.6, 0.25, 4.4)).limb(P([(-2.0, 8.6), (3.3, 6.9)]), 0.2 * k, 0.2 * k).paint(img, on('#4A4F55'))
        spots = [(-1.8, 7.4, 1.5), (0.6, 7.0, 1.6), (2.8, 6.4, 1.4)]
    if night:
        warm = '#FFE2A8' if kind != 'boat' else '#E9FFE9'
        out = [(x + s * u * k, y - w * k, 0.42, warm, 1.3 * g * night, 1.5 + 1.2 * k, 0.30 * g * night) for u, w, g in spots]
    return out


# ---------------------------------------------------------------- breakwater and tetrapods

def tetrapod(ink, img, lt, x, y, r, a, dim=1.0, far=0.0):
    """Concrete armour block: three legs around a fourth one that points at us."""
    legs = sorted((a + q * 2 * np.pi / 3 for q in range(3)), key=lambda q: -np.sin(q))
    for q in legs:
        ux, uy = np.cos(q), np.sin(q)
        up = np.clip(-uy, 0, 1)
        side = lt.faces['right'] if ux > 0 else lt.faces['left']
        face = 0.55 * up * lt.faces['top'] + 0.35 * abs(ux) * side + 0.25 * lt.faces['front']
        ink.limb([(x, y), (x + ux * r, y + uy * r)], r * 0.74, r * 0.52).paint(img, lt.on('#8F8B84', face, 0.55 + 0.45 * up, far, dim))
        ink.ellipse(x + ux * r * 1.02, y + uy * r * 1.02, r * 0.25).paint(img, lt.on('#A09B92', face + 0.12 * lt.faces['top'], 0.75 + 0.4 * up, far, dim), 0.8)
    ink.ellipse(x, y + r * 0.04, r * 0.34).paint(img, lt.on('#A7A299', 0.8 * lt.faces['front'] + 0.15 * lt.faces['top'], 0.85, far, dim))


def headland(v, img, lt):
    """Far coast at the right edge, almost lost in the air."""
    pts = [(286, 198.4), (300, 196.2), (314, 192.8), (328, 191.6), (342, 188.2), (360, 186.4)]
    return slope(v, img, pts, HZ + 0.8, lt, 41, tree=0.35, far=3.0, green=('#3A5540', '#547055', '#73876A'))


TIP = 285.0  # where the red light stands


def breakwater(v, img, lt, seed=3, lamp=0.0):
    """Rubble mole coming in from the right, with a small red light at its end. → lights."""
    x0 = TIP - 271.0
    at = lambda *pts: [(x + x0, y) for x, y in pts]
    ink = Ink(v, TIP - 19, 180, L.PT_W, 228)
    r = np.random.default_rng(seed)
    ink.poly(at((263, 204.6), (268, 202.4), (300, 204.0), (356, 208.2), (356, 219.5), (300, 210.4), (262, 206.4))).paint(img, lt.on('#4F4D4B', 'front', 0.55, 0.5))
    n = 74
    for i in range(n):  # far and small first
        t = (i + r.random()) / n
        x = 262.5 + 94 * t ** 0.85
        lo, hi = np.interp(x, [262, 300, 356], [205.8, 209.6, 218.2]), np.interp(x, [262, 300, 356], [204.0, 205.6, 210.6])
        tetrapod(ink, img, lt, x + x0, hi + (lo - hi) * r.random(), 0.9 + 2.5 * t, r.random() * 6.28, 0.78, 0.6 * (1 - t))
    ink.poly(at((267.6, 203.6), (268, 202.2), (300, 203.4), (356, 207.0), (356, 209.6), (300, 205.2))).paint(img, lt.on('#B4AEA4', 'top', 1.0, 0.5))
    ink.poly(at((267.6, 203.7), (300, 205.2), (356, 209.6), (356, 210.6), (300, 205.9), (267.6, 204.2))).paint(img, lt.on('#77736D', 'front', 0.8, 0.5))
    cx, y = TIP, 203.4
    for a, b, face in ((-1.9, -0.6, 'left'), (-0.6, 0.7, 'front'), (0.7, 1.9, 'right')):
        q = lambda u, h: (cx + u * (1 - 0.028 * h), y - h)
        ink.poly([q(a, 0), q(b, 0), q(b, 11), q(a, 11)]).paint(img, lt.on('#C23B30', face, far=0.4))
        ink.poly([q(a, 4.1), q(b, 4.1), q(b, 7.1), q(a, 7.1)]).paint(img, lt.on('#F1EDE4', face, far=0.4))
    ink.rect(cx - 2.1, y - 11.7, 4.2, 0.8).paint(img, lt.on('#3B3F45', 'top', far=0.4))
    ink.rect(cx - 0.95, y - 13.9, 1.9, 2.3).paint(img, L.rgb('#FF5A48') * 1.6 * lamp + lt.on('#A8342B', 'front', far=0.4) * (1 - lamp))
    ink.poly([(cx - 1.3, y - 13.8), (cx + 1.3, y - 13.8), (cx, y - 15.4)]).paint(img, lt.on('#33373C', 'top', far=0.4))
    return [(cx, y - 12.8, 0.8, '#FF4A3A', 1.5 * lamp, 4.2, 0.55 * lamp)] if lamp else []


def armour(v, img, lt, seed=11):
    """Tetrapods at the foot of the seawall, bottom left."""
    ink = Ink(v, 0, 246, 152, WALL + 8)
    r = np.random.default_rng(seed)
    rows = [(262.5, 5.2, 0, 62, 0.72), (266.5, 6.0, -4, 92, 0.60), (271.0, 6.8, -2, 118, 0.48)]
    for y, size, x0, x1, dim in rows:
        x = x0 + r.random() * 4
        while x < x1:
            fall = L.smooth((x - x0) / (x1 - x0)) * 6.5
            tetrapod(ink, img, lt, x, y + fall + r.normal(0, 0.8), size * r.uniform(0.86, 1.1), r.random() * 6.28, dim)
            x += size * r.uniform(1.15, 1.5)
    return ink


# ---------------------------------------------------------------- the seawall and its guests

def seawall(v, img, face, edge, seed=9):
    """The dark band the widget writes on. face: (top hex, bottom hex), edge: light on the rim (hex, gain)."""
    r0 = int((WALL - 1) * v.S)
    y = v.y[r0:]
    t = np.clip((y - WALL) / (L.PT_H - WALL), 0, 1)
    col = L.gradient([(0, face[0]), (0.45, face[1]), (1, face[1])], t[:, 0])[:, None]
    col = col * (1 + 0.16 * L.fbm2(v.x[r0:] / 16, y / 5, seed, 5) + 0.10 * L.fbm2(v.x[r0:] / 2.4, y / 2, seed + 4, 3))[..., None]
    for x in (31.5, 90.2, 148.8, 207.5, 266.1, 324.8):  # joints in the concrete
        col = col * (1 - 0.30 * np.exp(-((v.x[r0:] - x) / 0.35) ** 2) * (1 - 0.6 * t))[..., None]
    line = L.step(2.4, 0.3, y - WALL - 0.25 * L.fbm2(v.x[r0:] / 9, y * 0, seed + 7, 4))
    col = col + L.rgb(edge[0]) * (edge[1] * line * (0.85 + 0.3 * L.fbm2(v.x[r0:] / 5, y / 2, seed + 8, 3)))[..., None]
    img[r0:] = L.over(img[r0:], col.astype(np.float32), np.clip((y - WALL) * v.S + 0.5, 0, 1))
    return img


def couple(v, img, lt, rim=None, x=301.0, pose='lean', dim=0.8, glow=None):
    """Two students on the wall, seen from behind. pose: 'lean' (her head on his shoulder), 'sit', 'umbrella'."""
    y0 = WALL + 0.6
    ink = Ink(v, x - 30, WALL - 42, x + 32, WALL + 3)
    P = lambda *pts: [(x + a, y0 - b) for a, b in pts]
    f = lambda c, face='front', ao=1.0: lt.on(c, face, ao, 0, dim)
    lean = pose != 'sit'
    # His back, arm, neck and head.
    ink.limb(P((10.0, 12.2), (13.3, 6.4), (13.2, 0.4)), 3.0, 1.9).paint(img, f('#2F5876', 'right'))
    ink.blob(P((0.6, -1), (0.9, 3.4), (0.0, 8.6), (0.5, 12.6), (3.6, 14.6), (7.0, 14.6), (10.4, 12.6), (11.0, 8.4), (10.4, 3.4), (10.9, -1))).paint(img, f('#3A6A8C'))
    ink.limb(P((5.3, 13.6), (5.2, 17.2)), 3.0, 2.8).paint(img, f('#C99474'))
    ink.ellipse(x + 5.1, y0 - 19.5, 2.95, 3.45, turn=4).ellipse(x + 2.2, y0 - 18.9, 0.6, 0.95).ellipse(x + 8.0, y0 - 18.9, 0.6, 0.95).paint(img, f('#C99474'))
    ink.blob(P((2.1, 18.6), (2.0, 21.4), (3.6, 23.5), (6.4, 23.7), (8.3, 21.6), (8.2, 18.6), (7.4, 17.0), (5.1, 16.5), (2.9, 17.0))).paint(img, f('#1D191B', 'top'))
    # Her back, arm, and long hair; the head tilts towards him.
    dx, dy = (1.5, -0.5) if lean else (-2.6, 0.7)
    ink.limb(P((-8.0, 10.8), (-11.0, 5.6), (-11.2, 0.4)), 2.5, 1.6).paint(img, f('#E2C3A6', 'left'))
    ink.blob(P((-10.6, -1), (-9.4, 3.6), (-9.3, 8.0), (-8.0, 11.2), (-4.9, 12.7), (-2.4, 12.8), (0.0 + dx * 0.4, 11.2), (0.2, 6.0), (-0.5, 3.0), (0.0, -1))).paint(img, f('#EFE6D6'))
    hx, hy = -3.6 + dx, 17.2 + dy
    ink.ellipse(x + hx, y0 - hy, 2.8, 3.2, turn=14 if lean else 0).paint(img, f('#D8A98A'))
    ink.blob(P((hx - 2.9, hy + 0.6), (hx - 1.7, hy + 3.2), (hx + 1.0, hy + 3.7), (hx + 3.0, hy + 1.6), (hx + 2.9, hy - 1.6), (hx + 1.6, hy - 5.2), (hx + 0.2, hy - 9.6), (hx - 2.6, hy - 9.9), (hx - 3.9, hy - 6.4), (hx - 3.6, hy - 2.6))).paint(img, f('#2B1D1A', 'top'))
    # A backpack on her side, a bubble tea on his.
    ink.blob(P((-18.6, -0.6), (-19.0, 4.6), (-17.6, 7.4), (-14.8, 7.4), (-13.6, 4.4), (-13.8, -0.6))).paint(img, f('#B8643A'))
    ink.blob(P((-18.0, 0.2), (-18.0, 2.8), (-14.7, 2.8), (-14.6, 0.2))).paint(img, f('#8F4A2B'))
    ink.poly(P((17.0, -0.6), (16.6, 3.8), (19.4, 3.8), (19.0, -0.6))).paint(img, f('#D8B48A'))
    ink.poly(P((17.0, -0.6), (16.9, 1.0), (19.1, 1.0), (19.0, -0.6))).paint(img, f('#3A2620'))
    ink.poly(P((16.4, 3.7), (16.4, 4.2), (19.6, 4.2), (19.6, 3.7))).limb(P((18.2, 4.0), (18.9, 7.0)), 0.5, 0.5).paint(img, f('#F4EFE6', 'top'))
    if pose == 'umbrella':
        ink.limb(P((9.6, 11.8), (7.4, 8.6), (3.2, 11.8)), 2.6, 1.7).paint(img, f('#3A6A8C'))
        ink.limb(P((3.0, 9.6), (1.6, 34.6)), 0.7, 0.55).paint(img, f('#3A3A3E'))
        t = np.linspace(np.pi, 0, 30)
        edge, topy, ex = 24.0, 11.4, 17.6
        dome = [(1.2 + ex * np.cos(q), edge + topy * np.sin(q) ** 0.82) for q in t]
        low = []
        for i in range(4):  # scalloped rim, right to left
            a, b = 1.2 + ex - i * ex / 2, 1.2 + ex - (i + 1) * ex / 2
            low += [(a + (b - a) * u, edge + 1.9 * np.sin(np.pi * u) * (1 if 0 < i < 3 else 0.8)) for u in np.linspace(0, 1, 10)]
        ink.poly(P(*dome, *low)).paint(img, lt.on('#E9A92F', 'top', 1.0, 0, dim * 1.15) + (0 if glow is None else glow * L.rgb('#FFB84A')))
        for i, u in enumerate((-ex / 2, 0.0, ex / 2)):
            ink.limb(P(*[(1.2 + u * q ** 0.7, edge + 0.2 + topy * (1 - q ** 2.2)) for q in np.linspace(0, 1, 9)]), 0.28, 0.28)
        ink.paint(img, lt.on('#8E5C12', 'front', 1.0, 0, dim), 0.7)
    if rim:
        for hex_, g, dx, dy, w in rim:
            ink.rim(v, img, L.rgb(hex_) * g, dx, dy, w)
    return ink


def macaque(v, img, lt, rim=None, x=214.0, dim=0.8):
    """One of the campus monkeys, hoping for the bubble tea."""
    y0 = WALL + 0.5
    ink = Ink(v, x - 18, WALL - 18, x + 14, WALL + 3)
    f = lambda c, face='front', ao=1.0: lt.on(c, face, ao, 0, dim)
    P = lambda *pts: [(x + a, y0 - b) for a, b in pts]
    ink.limb([(p[0], p[1]) for p in L.curve(P((-3.6, 1.0), (-7.0, 0.7), (-10.2, 1.5), (-12.2, 4.2)), 8)], 1.5, 0.9).paint(img, f('#6E5E49'))
    ink.blob(P((-4.2, -0.4), (-5.0, 2.6), (-4.2, 6.0), (-2.2, 8.4), (0.4, 8.8), (1.8, 7.0), (2.0, 3.6), (2.4, -0.4))).paint(img, f('#7D6C54'))
    ink.ellipse(x + 1.2, y0 - 2.4, 2.9, 2.2, turn=-28).paint(img, f('#86745B'))
    ink.limb(P((3.4, 3.6), (4.2, 0.4)), 1.5, 1.1).limb(P((4.2, 0.35), (5.6, 0.3)), 0.9, 0.8).limb(P((0.8, 6.6), (2.9, 4.6)), 1.6, 1.1).paint(img, f('#6E5E49'))
    ink.ellipse(x + 1.1, y0 - 10.4, 2.5, 2.35).ellipse(x - 0.9, y0 - 11.4, 0.8).paint(img, f('#86745B', 'top'))
    ink.ellipse(x + 2.7, y0 - 9.9, 1.35, 1.25).paint(img, f('#C98F78'))
    if rim:
        for hex_, g, dx, dy, w in rim:
            ink.rim(v, img, L.rgb(hex_) * g, dx, dy, w)


def street_lamp(v, img, lt, lamp=0.0, x=334.0):
    """A low lamp above the couple. → its light."""
    ink = Ink(v, x - 18, 200, x + 8, WALL + 2)
    arm = L.curve([(x, 224), (x - 0.3, 217.6), (x - 2.6, 214.2), (x - 6.4, 213.8)], 8)
    ink.limb([(x, WALL + 1), (x, 224)], 1.5, 1.0).rect(x - 1.5, WALL - 5, 3.0, 6).limb(arm, 1.0, 0.8).paint(img, lt.on('#2E3238', 'right', 1.0, 0, 0.7))
    ink.poly([(x - 10.2, 216.4), (x - 8.0, 213.4), (x - 5.4, 213.4), (x - 3.2, 216.4)]).paint(img, lt.on('#363B42', 'top', 1.0, 0, 0.8))
    ink.ellipse(x - 6.7, 216.6, 2.5, 0.95).paint(img, L.rgb('#FFE3A6') * 1.6 * lamp + lt.on('#C9CBC6', 'front', 1.0, 0, 0.8) * (1 - lamp))
    return [(x - 6.7, 217.2, 1.5, '#FFD58A', 0.9 * lamp, 8.0, 0.42 * lamp)] if lamp else []


def birds(v, img, flock, col, alpha=0.9):
    """Gulls: [(x, y, span, flap −1…1, turn)]."""
    for x, y, w, flap, turn in flock:
        ink = Ink(v, x - w, y - w, x + w, y + w)
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
        up = np.array([0.0, 0.17 + 0.10 * flap, 0.14 + 0.13 * flap, 0.02 + 0.22 * flap])
        out = np.array([0.0, 0.16, 0.30, 0.52])
        th = np.array([0.055, 0.050, 0.032, 0.0])
        top = [(-a, b + t) for a, b, t in zip(out[::-1], up[::-1], th[::-1])] + [(a, b + t) for a, b, t in zip(out[1:], up[1:], th[1:])]
        low = [(a, b - t) for a, b, t in zip(out[::-1], up[::-1], th[::-1])] + [(-a, b - t) for a, b, t in zip(out[1:], up[1:], th[1:])]
        pts = L.curve(top, 6) + L.curve(low, 6)
        ink.poly([(x + (a * c - b * s) * w, y - (a * s + b * c) * w) for a, b in pts]).paint(img, col, alpha)
