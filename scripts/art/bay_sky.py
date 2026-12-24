"""西子灣 backgrounds, part 1: the camera, the sky, sun, moon, stars, clouds and rain.

Positions are widget points (352 × 351), colours are linear light. The camera stands on the seawall and
looks west; the horizon is at HZ and one point is about 0.2°.
"""
import numpy as np

import lib as L

HZ = 198.0    # the horizon
WALL = 273.0  # top edge of the seawall
F = 286.0     # focal length
CX = 176.0


class View:
    def __init__(self, S):
        self.S, self.W, self.H = S, int(round(L.PT_W * S)), int(round(L.PT_H * S))
        y, x = np.mgrid[0:self.H, 0:self.W].astype(np.float32)
        self.x, self.y = (x + 0.5) / S, (y + 0.5) / S


def glow(v, cx, cy, rx, ry=None, power=1.0):
    """1 at the centre, falling off like exp(-r^power)."""
    r = np.hypot((v.x - cx) / rx, (v.y - cy) / (ry or rx))
    return np.exp(-r ** power)


def direction(x, y):
    """Unit vector (right, up, away) towards a point of the picture."""
    d = np.array([(x - CX) / F, (HZ - y) / F, 1.0])
    return d / np.linalg.norm(d)


# ---------------------------------------------------------------- gradient, stars, moon, sun

def sky(v, o):
    """Two vertical ramps, `far` from the light and `near` it, plus additive glows.

    far, near: [(height 0 = horizon … 1 = top, hex)]; at: centre and radii of the `near` ramp;
    glows: [(x, y, rx, ry, power, hex, gain)]
    """
    t = np.clip((HZ - v.y[:, 0]) / HZ, 0, 1)
    img = np.broadcast_to(L.gradient(o['far'], t)[:, None], (v.H, v.W, 3)).copy()
    if 'near' in o:
        cx, cy, rx, ry = o['at']
        w = np.exp(-np.hypot((v.x - cx) / rx, (v.y - cy) / ry) ** 2)[..., None]
        img = img * (1 - w) + L.gradient(o['near'], t)[:, None] * w
    for cx, cy, rx, ry, p, hex_, g in o.get('glows', []):
        img += L.rgb(hex_) * (glow(v, cx, cy, rx, ry, p) * g)[..., None]
    return img


def stars(v, seed, n, gain=1.0, clear=None):
    """Point stars, most of them faint. clear: (x, y, r) keeps the sky round the moon empty."""
    r = np.random.default_rng(seed)
    x, y = r.random(n) * L.PT_W, r.random(n) ** 1.25 * (HZ - 4)
    b = np.minimum(0.055 * (1 - r.random(n)) ** -0.70, 1.5)
    hue = np.clip(r.normal(0, 1, n), -1.6, 1.8)
    img = np.zeros((v.H, v.W, 3), np.float32)
    for i in range(n):
        s = (0.21 + 0.13 * min(1, b[i])) * max(1, 1.5 / v.S)
        R = 4 * s + 1
        a, c, d, e = [int(max(0, q)) for q in ((x[i] - R) * v.S, (x[i] + R) * v.S + 1, (y[i] - R) * v.S, (y[i] + R) * v.S + 1)]
        px, py = v.x[d:e, a:c], v.y[d:e, a:c]
        d2 = (px - x[i]) ** 2 + (py - y[i]) ** 2
        g = np.exp(-d2 / (2 * s * s)) + (0.06 * np.exp(-d2 / (2 * (2.8 * s) ** 2)) if b[i] > 0.55 else 0)
        img[d:e, a:c] += (g * b[i])[..., None] * np.array([1 + 0.16 * hue[i], 1, 1 - 0.2 * hue[i]], np.float32)
    fade = L.step(HZ - 8, HZ - 70, v.y)
    if clear:
        fade = fade * L.step(clear[2] * 0.75, clear[2] * 1.8, np.hypot(v.x - clear[0], v.y - clear[1]))
    return img * (fade * gain)[..., None]


def milky(v, seed, gain):
    """Faint band of the Milky Way standing on the sea, with dark dust in it."""
    a = np.radians(58)
    X, Y = (v.x - 205) / 200, (v.y - 90) / 200
    u, w = X * np.cos(a) + Y * np.sin(a), -X * np.sin(a) + Y * np.cos(a)
    w = w + 0.05 * L.fbm2(u * 3, w * 3, seed, 3)
    band = np.exp(-(w / 0.17) ** 2) * (0.8 + 0.7 * L.fbm2(u * 7, w * 10, seed + 1, 5))
    dust = np.clip(1 - 1.3 * np.exp(-((w - 0.01) / 0.055) ** 2) * (0.6 + 0.9 * L.fbm2(u * 6, w * 15, seed + 2, 5)), 0.15, 1)
    col = L.gradient([(0, '#8EA4DA'), (0.55, '#C4B8DA'), (1, '#E6C6A4')], np.clip(0.5 + 0.8 * u, 0, 1))
    return col * (np.clip(band * dust, 0, None) * gain * L.step(HZ - 6, HZ - 90, v.y))[..., None]


def moon(v, img, o):
    """Crescent: x, y, r, lit (fraction), turn (degrees the lit side points, 0 = right, 90 = down), hex, gain."""
    x, y, r, a = o['x'], o['y'], o['r'], np.radians(o['turn'])
    dx, dy = v.x - x, v.y - y
    u, w = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
    e = 0.7 / v.S + 0.12
    disc = L.step(r + e, r - e, np.hypot(dx, dy))
    limb = np.sqrt(np.clip(r * r - w * w, 0, None))
    edge = limb * (1 - 2 * o['lit'])
    lit = L.step(-e * 1.5, e * 3.5, u - edge) * disc
    shade = 0.80 + 0.20 * L.step(0, r * 0.5, u - edge) + 0.07 * L.fbm2(dx / 3.1 + 5, dy / 3.1, 4, 4)
    col = L.rgb(o['hex']) * o.get('gain', 1.0)
    bx, by = x + np.cos(a) * r * 0.55, y + np.sin(a) * r * 0.55  # the bright side is the middle of the halo
    halo = 0.26 * glow(v, bx, by, r * 1.5) + 0.17 * glow(v, bx, by, r * 3.6) + 0.05 * glow(v, x, y, r * 8)
    img = img + L.rgb(o.get('halo', o['hex'])) * (halo * o.get('air', 1.0))[..., None]
    img = img + L.rgb('#9DB4DC') * (disc * (1 - lit) * o.get('ash', 0.045) * (1 + 0.5 * L.fbm2(dx / 4.2 + 2, dy / 4.2, 5, 3)))[..., None]
    return L.over(img, col * shade[..., None], lit)


def sun(v, img, o):
    """The disc: x, y, r, top and low colour (hex, gain)."""
    e = 0.6 / v.S + 0.1
    d = np.hypot(v.x - o['x'], v.y - o['y'])
    t = np.clip((v.y - o['y']) / o['r'] * 0.5 + 0.5, 0, 1)[..., None]
    col = L.rgb(o['top'][0]) * o['top'][1] * (1 - t) + L.rgb(o['low'][0]) * o['low'][1] * t
    return L.over(img, col, L.step(o['r'] + e, o['r'] - e, d))


# ---------------------------------------------------------------- flat clouds, high up

def deck(v, img, o):
    """A layer of thin clouds seen from below, in perspective: bands that run together at the horizon.

    seed, size (patches per unit across and away: small first number = long bands), turn (degrees),
    cover (threshold), soft, puff (how much the bands break up into little heaps), e0 (flattens the far end),
    light (screen point the light comes from), lit, glow, dark: (hex, gain) far from the light, near it, in shadow,
    alpha, relief, where: [(x, y, rx, ry, amount)] more or less cloud in places, wide: how far the glow reaches
    """
    e = np.maximum(HZ - v.y, 0) / F + o.get('e0', 0.055)
    Z = 1 / e
    X = (v.x - CX) / F * Z
    a = np.radians(o.get('turn', 10))
    fx, fz = o['size']
    warp, puff = o.get('warp', 0.35), o.get('puff', 0.30)

    def noise(dx=0.0, dz=0.0):
        x, z = X + dx, Z + dz
        p, q = (x * np.cos(a) + z * np.sin(a)) * fx, (-x * np.sin(a) + z * np.cos(a)) * fz
        wx, wz = warp * L.fbm2(p * 0.8 + 3.1, q * 0.8, o['seed'] + 50, 3), warp * L.fbm2(p * 0.8, q * 0.8 + 8.4, o['seed'] + 51, 3)
        n = L.fbm2(p + wx, q + wz, o['seed'], 6, o.get('gain', 0.50))
        if puff:
            n = n + puff * (0.32 - np.abs(L.fbm2(x * fz * 2.3 + wx, z * fz * 2.0 + wz, o['seed'] + 70, 4, 0.55))) * 1.5
        return n
    n = noise()
    bias = sum(amt * np.exp(-((v.x - x) / rx) ** 2 - ((v.y - y) / ry) ** 2) for x, y, rx, ry, amt in o.get('where', []))
    c = o['cover']
    d = L.step(c, c + o.get('soft', 0.35), n + bias)
    lx, lz = (o['light'][0] - CX) / F, 1.0
    k = o.get('reach', 0.10) * Z ** 0.55
    lit = L.smooth(np.clip(0.5 + o.get('relief', 3.2) * (n - noise(lx * k, lz * k)) + o.get('thin', 0.35) * (0.6 - d), 0, 1))
    at = np.exp(-np.hypot((v.x - o['light'][0]) / o.get('wide', 150), (v.y - o['light'][1]) / (0.6 * o.get('wide', 150))))[..., None]
    paint = lambda q: L.rgb(q[0]) * q[1]
    hot = paint(o['lit']) * (1 - at) + paint(o.get('glow', o['lit'])) * at
    col = paint(o['dark']) * (1 - lit[..., None]) + hot * lit[..., None]
    low = L.step(0, o.get('low', 10), HZ - v.y)  # melts into the haze right above the sea
    return L.over(img, col, d * o.get('alpha', 0.9) * low)


# ---------------------------------------------------------------- cumulus: a real volume, lit from the sun

def _spline(c, lam):
    u = c / lam
    i = np.floor(u).astype(int)
    f = (u - i).astype(np.float32)
    lo = i.min() - 1
    A = np.zeros((len(c), i.max() - lo + 3), np.float32)
    for k, w in enumerate(((1 - f) ** 3, 3 * f ** 3 - 6 * f ** 2 + 4, -3 * f ** 3 + 3 * f ** 2 + 3 * f + 1, f ** 3)):
        A[np.arange(len(c)), i - lo - 1 + k] = w / 6
    return A


def _noise3(ax, ay, az, lam, seed):
    """Smooth random field on a grid (y, x, z), variance 1; one matrix product per axis."""
    Ax, Ay, Az = _spline(ax, lam), _spline(ay, lam), _spline(az, lam)
    R = np.random.default_rng(seed).standard_normal((Ay.shape[1], Ax.shape[1], Az.shape[1]), np.float32)
    T = np.matmul(Ax, R @ Az.T)
    T = (Ay @ T.reshape(len(T), -1)).reshape(len(ay), len(ax), len(az))
    return T / T.std()


def _shift(a, dy, dx):
    """a moved by a fraction of a cell along both axes; empty outside."""
    for axis, d in ((0, dy), (1, dx)):
        n, f = int(np.floor(d)), d - np.floor(d)
        out = np.zeros_like(a)
        for m, w in ((n, 1 - f), (n + 1, f)):
            if w == 0 or abs(m) >= a.shape[axis]:
                continue
            src, dst = [slice(None)] * 2, [slice(None)] * 2
            src[axis], dst[axis] = (slice(0, a.shape[axis] - m), slice(m, None)) if m >= 0 else (slice(-m, None), slice(0, m))
            out[tuple(dst)] += a[tuple(src)] * w
        a = out
    return a


def _depth_to_light(d, l, g):
    """Optical depth from every cell towards the light l = (x, y up, z away), by sweeping slices away from it."""
    vec = (-l[1], l[0], l[2])  # axes are (y down, x, z)
    ax = int(np.argmax(np.abs(vec)))
    m = np.moveaxis(d, ax, 0)
    others = [vec[i] / abs(vec[ax]) for i in range(3) if i != ax]
    step = g / abs(vec[ax])
    tau = np.zeros_like(m)
    order = range(m.shape[0] - 2, -1, -1) if vec[ax] > 0 else range(1, m.shape[0])
    back = 1 if vec[ax] > 0 else -1
    for k in order:
        tau[k] = _shift(tau[k + back] + m[k + back] * step, -others[0], -others[1])
    return np.moveaxis(tau, 0, ax)


def cumulus(banks, light, seed=1, g=0.4, sigma=0.55, rough=1.0):
    """Renders heaped clouds. banks: [(x, y of the flat base, width, height, depth)] in points.

    → maps on a grid: coverage, sunlight and skylight reaching the eye, plus the grid's origin.
    """
    depth = max(b[4] for b in banks) + 34.0
    top = min(b[1] - 1.35 * b[3] for b in banks) - 14
    low = max(b[1] for b in banks) + 3
    ax, ay, az = np.arange(-8, L.PT_W + 8, g, np.float32), np.arange(top, low, g, np.float32), np.arange(0, depth, g, np.float32)
    f = np.full((len(ay), len(ax), len(az)), -99, np.float32)
    rng = np.random.default_rng(seed)
    for x, y, w, h, z in banks:
        n = max(5, int(w / 7))
        for i in range(n):
            u = (i + 0.5) / n * 2 - 1 + rng.normal(0, 0.06)
            hh = h * (1 - min(1, abs(u)) ** 1.7) * rng.uniform(0.74, 1.0) + 0.16 * h
            r = max(3.0, min(0.72 * hh + 2.5, w * 0.34)) * rng.uniform(0.85, 1.15)
            cx, cz = x + u * w / 2 * 0.86, max(z + rng.normal(0, 0.10) * w, r + 9)
            i0, i1 = np.searchsorted(ax, [cx - r * 1.9, cx + r * 1.9])
            k0, k1 = np.searchsorted(az, [cz - r * 1.9, cz + r * 1.9])
            j0, j1 = np.searchsorted(ay, [y - hh * 1.6 - 6, y + 3])
            if i0 >= i1 or k0 >= k1:
                continue
            q = ((ax[i0:i1] - cx) / r)[None, :, None] ** 2 + ((az[k0:k1] - cz) / r)[None, None, :] ** 2 + (np.maximum(y - ay[j0:j1], 0) / hh)[:, None, None] ** 2
            s = (1 - np.sqrt(q)) * min(r, hh)
            s -= np.maximum(ay[j0:j1] - y, 0)[:, None, None] * 3
            np.maximum(f[j0:j1, i0:i1, k0:k1], s, out=f[j0:j1, i0:i1, k0:k1])
    size = np.median([b[3] for b in banks])
    lam, amp = 15.0 * min(1, size / 30) ** 0.5, 4.4 * rough * min(1, size / 30) ** 0.7
    for k in range(5):
        if lam < 1.6 * g:
            break
        f += amp * (np.abs(_noise3(ax, ay, az, lam, seed * 31 + k)) - 0.72)  # bulges with sharp creases between them
        lam, amp = lam * 0.5, amp * 0.44
    d = np.clip(f / 1.7, 0, 1)
    del f
    tau = _depth_to_light(d, light, g) * sigma * 0.62
    up = np.cumsum(d, 0) * g * sigma * 0.35
    a = 1 - np.exp(-sigma * d * g)
    T = np.exp(-sigma * g * (np.cumsum(d, 2) - d))
    w = a * T
    cover = w.sum(2)
    lit = (w * (0.80 * np.exp(-tau) + 0.20 * np.exp(-0.22 * tau))).sum(2)
    amb = (w * (0.35 + 0.65 * np.exp(-up))).sum(2)
    # The surface we look at: how it is turned towards the light, and hollows that see less of the sky.
    z = L.blur(((w * az).sum(2) + 1e-3 * 32) / (cover + 1e-3), 1.25 / g)
    zy, zx = np.gradient(z, g)
    n = np.stack([zx, -zy, np.full_like(z, -0.75)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    turned = np.clip(0.46 + 0.72 * (n @ np.asarray(light, np.float32)), 0, 1)
    front = np.clip(-light[2] * 1.6 + 0.55, 0, 1)  # with the sun behind the cloud only its rim is lit
    hollow = np.clip(1 - 0.055 * (z - L.blur(z, 6 / g)), 0.55, 1.15)
    lit = lit * (1 - front + front * L.smooth(turned) * 1.15) * np.clip(hollow, 0, 1.1)
    amb = amb * hollow
    return dict(cover=cover, lit=lit.astype(np.float32), amb=amb.astype(np.float32), x0=ax[0], y0=ay[0], g=g)


def add_cumulus(v, img, m, o):
    """Colours the maps: lit, top, low: (hex, gain); haze: (hex, amount); silver: (x, y, gain) for a sun behind;
    first: (y0, y1) only the parts above y0 still (or already) get the sun."""
    X, Y = (v.x - m['x0']) / m['g'], (v.y - m['y0']) / m['g']
    inside = (Y > 0) & (Y < m['cover'].shape[0] - 1)
    pack = np.stack([m['cover'], m['lit'], m['amb']], -1)
    c = L.sample(pack, X, Y) * inside[..., None]
    a, lit, amb = c[..., 0], c[..., 1], c[..., 2]
    if 'first' in o:
        lit = lit * L.step(o['first'][0], o['first'][1], v.y)
    key = lit
    if 'silver' in o:
        sx, sy, k = o['silver']
        key = lit * (0.55 + k * np.exp(-np.hypot(v.x - sx, v.y - sy) / 46))
    rgbg = lambda q: L.rgb(q[0]) * q[1]
    col = key[..., None] * rgbg(o['lit']) + amb[..., None] * rgbg(o['top']) + (a - amb)[..., None] * rgbg(o['low'])
    fade = o.get('alpha', 1.0) * L.step(0.0, 0.03, a)
    if 'haze' in o:
        hz = np.clip(o['haze'][1] * np.exp(-(HZ - v.y) / o.get('hazeh', 26)), 0, 1)[..., None]
        col = col * (1 - hz) + L.rgb(o['haze'][0]) * hz * a[..., None]
    return img * (1 - (a * fade)[..., None]) + col * fade[..., None]


# ---------------------------------------------------------------- weather

def stratus(v, img, o):
    """Heavy layered cloud over the whole sky: `dark` folds, `light` between them, brighter towards `gap`."""
    e = np.maximum(HZ - v.y, 0) / F + 0.10
    X, Z = (v.x - CX) / F / e, 1 / e
    p, q = X * 1.15 + 0.35 * Z, Z * 1.5
    w = 0.7 * L.fbm2(p * 0.8, q * 0.8, o['seed'] + 9, 4)
    n = L.fbm2(p + w, q + w * 0.8, o['seed'], 6, 0.5)
    m = L.fbm2(p + w + 0.10, q + w * 0.8 + 0.22, o['seed'], 6, 0.5)
    fold = L.smooth(np.clip(0.5 + 1.15 * n + o.get('relief', 1.7) * (n - m), 0, 1))
    t = np.clip((HZ - v.y) / HZ, 0, 1)
    dark, light = L.gradient(o['dark'], t), L.gradient(o['light'], t)
    return dark * (1 - fold[..., None]) + light * fold[..., None]


def curtains(v, img, specs, hex_):
    """Rain falling far out at sea: [(x, width, top y, lean, amount)]."""
    c = L.rgb(hex_)
    for i, (x, w, top, lean, amt) in enumerate(specs):
        q = (v.x - x - (v.y - top) * lean) / w
        s = np.exp(-np.abs(q) ** 2.6) * L.step(top, top + 34, v.y)
        s = s * (0.72 + 0.42 * L.fbm2((v.x - (v.y - top) * lean) / 5.5, v.y / 90, 60 + i, 4))
        img = L.over(img, c, np.clip(s * amt, 0, 1))
    return img


def rain(v, seed, n, length, slant, width=0.42):
    """Falling drops as short streaks → brightness map."""
    r = np.random.default_rng(seed)
    out = np.zeros((v.H, v.W), np.float32)
    from PIL import Image, ImageDraw
    k = v.S * 2
    for part in range(3):  # near drops are longer, wider and rarer
        im = Image.new('L', (v.W * 2, v.H * 2), 0)
        d = ImageDraw.Draw(im)
        z = (0.55, 0.8, 1.25)[part]
        for _ in range(int(n * (0.55, 0.32, 0.13)[part])):
            x, y, ln = r.random() * 380 - 10, r.random() * 370 - 20, length * z * r.uniform(0.6, 1.3)
            d.line([(x * k, y * k), ((x - ln * slant) * k, (y + ln) * k)], fill=int(255 * r.uniform(0.35, 1)), width=max(1, int(round(width * z * k))))
        a = np.asarray(im, np.float32).reshape(v.H, 2, v.W, 2).mean((1, 3)) / 255
        out += a * (0.55, 0.8, 1.0)[part]
    return out


def beam(v, x, y, turn, spread, reach, seed=5):
    """The lighthouse's beam in slightly hazy air → brightness map. turn: degrees up from the horizontal."""
    dx, dy = v.x - x, y - v.y
    r = np.hypot(dx, dy)
    a = np.arctan2(dy, dx) - np.radians(turn)
    s = np.radians(spread)
    core = 0.65 * np.exp(-(a / (s * 0.45)) ** 2) + 0.55 * np.exp(-np.abs(a / s) ** 3)
    dust = 0.88 + 0.20 * L.fbm2(v.x / 60, v.y / 16, seed, 4)
    return core * (dx > 0) * dust * np.exp(-r / reach) * L.step(1.5, 9, r)
