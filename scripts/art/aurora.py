#!/usr/bin/env python3
"""Backgrounds for the 極光 style: art/aurora-1.jpg … (1056 × 1053, ≤ 130 KB each).

    python3 scripts/art/aurora.py                 # all of them into art/
    python3 scripts/art/aurora.py 2 4 --out /tmp  # only some, somewhere else
    python3 scripts/art/aurora.py 1 --scale 1.5   # quick half-size look

How it works (own formulas): an aurora is a thin, folded curtain of light 100–300 km up. Its foot is a
winding line on the map; every point of it is a vertical ray that is bright at the bottom and fades
upwards. Millions of points on those sheets are projected through a wide-angle camera and added up, so
folds, perspective and overlaps come out by themselves. Land is a real height map seen from the ground.
The lower part stays dark on purpose: the widget writes the name, the timer and the buttons there.
"""
import argparse
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L  # noqa: E402

PT_W, PT_H = L.PT_W, L.PT_H


class View:
    """Wide-angle camera standing on the ground and looking up a little. Horizon at `hz` points."""

    def __init__(self, S, hz=214, pitch=24, focal=0.74, cx=0.5):
        self.S, self.W, self.H = S, int(round(PT_W * S)), int(round(PT_H * S))
        self.f = focal * self.W
        self.p = np.radians(pitch)
        self.hz = hz * S
        self.cx = cx * self.W
        self.cy = self.hz - self.f * np.tan(self.p)
        self.y, self.x = np.mgrid[0:self.H, 0:self.W].astype(np.float32)

    def project(self, X, Y, Z):
        c, s = np.cos(self.p), np.sin(self.p)
        d = Z * c + Y * s
        return self.cx + self.f * X / d, self.cy - self.f * (Y * c - Z * s) / d, d


# ---------------------------------------------------------------- sky

def curtain(v, o):
    """One sheet of light → linear (H, W, 3).

    o: seed, z (distance km), tilt, bow, half (half length km), folds [(size km, wavelength km, phase, depth ratio)],
       foot (altitude km), tail (km), rays (0–1.5 contrast), patch (length km, how much is dark 0–1), gain,
       layers [(hex, kind, reach, gain)] with kind foot | main | mid | top
    """
    n, half = int(o.get('n', 18000) * v.S / 3), o.get('half', 760)
    seed = o['seed']
    s = np.linspace(-half, half, n)
    X = s + o.get('x', 0)
    Z = o['z'] + o.get('tilt', 0) * s + o.get('bow', 0) * (s / half) ** 2 * 100
    for a, wl, ph, zr in o.get('folds', []):
        k = 2 * np.pi / wl
        wob = 1 + 0.5 * L.noise1(s / wl * 0.6 + 3.1, seed + 77)
        X = X + a * wob * np.sin(k * s + ph)
        Z = Z + a * zr * wob * np.cos(k * s + ph + 0.35 * L.noise1(s / wl, seed + 78))
    Z = Z + 16 * L.fbm1(s / 95, seed + 5, 3)
    X = X + 5 * L.fbm1(s / 40, seed + 6, 3)
    Z = np.maximum(Z, 60)
    ds = np.hypot(np.gradient(X), np.gradient(Z))
    u = np.cumsum(ds)

    c = o.get('rays', 1.0)
    fine = np.exp(c * (0.62 * L.noise1(u / 11, seed + 20) + 0.55 * L.noise1(u / 4.1, seed + 21) + 0.42 * L.noise1(u / 1.7, seed + 22)))
    broad = np.exp(0.75 * L.noise1(u / 60, seed + 23) + 0.4 * L.noise1(u / 24, seed + 24))
    length, dark = o.get('patch', (260, 0.35))
    patch = L.step(dark - 0.55, dark + 0.45, 0.5 + 0.9 * L.fbm1(u / length, seed + 30, 2))
    patch = patch * L.step(-half, -half * 0.86, s) * L.step(half, half * 0.86, s)
    reach = np.exp(0.42 * L.noise1(u / 34, seed + 40) + 0.26 * L.noise1(u / 9, seed + 41) + 0.16 * L.noise1(u / 3, seed + 42))
    foot = o.get('foot', 100) + 3.0 * L.fbm1(u / 45, seed + 50, 3)
    dX, dZ = np.gradient(X), np.gradient(Z)

    img = np.zeros((v.H * v.W, 3), np.float64)
    tail = o.get('tail', 34)
    top = o.get('top', 420) - 100
    lo, hi, dy = -7.0, top, o.get('dy', 0.42) * 3 / v.S
    ys = np.arange(lo, hi, dy)
    rng = np.random.default_rng(seed + 60)
    cols = [(L.rgb(h).astype(np.float64), kind, r, g) for h, kind, r, g in o['layers']]
    area = v.f ** 2 * ds * dy
    for part in np.array_split(ys, max(1, len(ys) // 60)):
        d = part[:, None] + (rng.random((len(part), n), np.float32) - 0.5) * dy
        j = rng.random((len(part), n), np.float32) - 0.5
        Y = foot[None, :] + d
        sx, sy, zc = v.project(X[None, :] + j * dX, Y, Z[None, :] + j * dZ)
        fade = L.step(1.0, 0.45, d / (top * np.clip(reach, 0.75, 1.0)[None, :]))
        e = np.zeros((3,) + d.shape)
        rise = 1 / (1 + np.exp(-np.clip(d / 1.5, -30, 30)))
        for col, kind, r, g in cols:
            t = tail * r * reach[None, :]
            if kind == 'main':
                w = rise * np.exp(-np.maximum(d, 0) / t) * fine
            elif kind == 'foot':
                w = np.exp(-((d - 1.5) / (4.6 * r)) ** 2) * fine
            elif kind == 'mid':
                q = np.maximum(d, 0) / t
                w = rise * q * np.exp(1 - q) * np.sqrt(fine)
            else:  # top: the slow red or violet glow, hardly any rays
                q = np.maximum(d, 0) / t
                w = rise * (q * np.exp(1 - q)) ** 1.6 * fine ** 0.3
            w = w * (g * broad * patch)[None, :] * fade
            e += col[:, None, None] * w[None]
        w = area[None, :] / zc ** 2 * o.get('gain', 1.0) * 0.012
        xi = np.floor(sx).astype(np.int64)
        fx = sx - xi
        yi = np.floor(sy).astype(np.int64)
        for dx, wx in ((0, 1 - fx), (1, fx)):
            ok = (xi + dx >= 0) & (xi + dx < v.W) & (yi >= 0) & (yi < v.H) & (zc > 1)
            idx = (yi * v.W + xi + dx)[ok]
            ww = (w * wx)[ok]
            for ch in range(3):
                img[:, ch] += np.bincount(idx, (e[ch][ok] * ww), v.H * v.W)
    img = img.reshape(v.H, v.W, 3).astype(np.float32)
    return L.blur(img, o.get('soft', 0.75) * v.S * 0.6)


def stars(v, seed, n=900, gain=1.0, band=None):
    """Point stars with real brightness statistics, colours, and small halos on the brightest."""
    r = np.random.default_rng(seed)
    img = np.zeros((v.H, v.W, 3), np.float32)
    x, y = r.random(n) * v.W, r.random(n) ** 1.15 * v.hz
    b = np.minimum(0.05 * (1 - r.random(n)) ** -0.72, 1.6)
    hue = r.normal(0, 1, n)
    k = max(1, v.S / 3)
    for i in range(n):
        t = np.clip(hue[i], -1.6, 1.8)
        col = np.array([1 + 0.16 * t, 1.0, 1 - 0.22 * t], np.float32)
        s = (0.62 + 0.42 * min(1, b[i])) * k * 1.15
        R = int(4 * s) + 2
        cx, cy = int(x[i]), int(y[i])
        x0, x1, y0, y1 = max(0, cx - R), min(v.W, cx + R + 1), max(0, cy - R), min(v.H, cy + R + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        gy, gx = np.mgrid[y0:y1, x0:x1]
        d2 = (gx - x[i]) ** 2 + (gy - y[i]) ** 2
        g = np.exp(-d2 / (2 * s * s)) + (0.05 * np.exp(-d2 / (2 * (2.6 * s) ** 2)) if b[i] > 0.5 else 0)
        img[y0:y1, x0:x1] += (g * b[i])[..., None] * col
    fade = L.step(1.02, 0.72, v.y / v.hz)
    return img * fade[..., None] * gain


def milky(v, seed, angle=62, x=0.72, width=0.13, gain=0.05):
    """Faint band of unresolved stars with dark dust lanes."""
    a = np.radians(angle)
    u = (v.x / v.W - x) * np.cos(a) + (v.y / v.H - 0.2) * np.sin(a)
    w = -(v.x / v.W - x) * np.sin(a) + (v.y / v.H - 0.2) * np.cos(a)
    w = w + 0.03 * L.fbm2(u * 5, w * 5, seed, 3)
    glow = np.exp(-(w / width) ** 2) * (0.75 + 0.7 * L.fbm2(u * 9, w * 16, seed + 1, 5))
    dust = np.clip(1 - 1.5 * np.exp(-((w - 0.012) / (width * 0.36)) ** 2) * (0.62 + 0.9 * L.fbm2(u * 7, w * 20, seed + 2, 5)), 0.12, 1)
    grain = 0.75 + 0.5 * np.random.default_rng(seed).random((v.H, v.W), np.float32)
    col = L.gradient([(0, '#8FA6D8'), (0.5, '#C9BFD8'), (1, '#E8C9A8')], 0.5 + 0.5 * np.sin(u * 4 + 1))
    return (np.clip(glow * dust * grain, 0, None) * gain * L.step(1.0, 0.6, v.y / v.hz))[..., None] * col


def tonemap(x, white=1.0):
    """Film-like shoulder; very bright light drifts towards white instead of clipping."""
    lum = L.luminance(x)[..., None]
    x = x + np.maximum(lum - 0.55, 0) * 0.35
    return 1 - np.exp(-x * white)


def bloom(img, S, amount=(0.30, 0.20, 0.16)):
    k = S / 3
    return img + amount[0] * L.blur(img, 9 * k) + amount[1] * L.blur(img, 34 * k) + amount[2] * L.blur(img, 110 * k)


# ---------------------------------------------------------------- land

def heightmap(n, seed, freq=5.0, sharp=1.0, octaves=8, warp=0.25):
    """Ridged mountains on an n × n map, 0…1."""
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n
    wx = warp * L.fbm2(x * freq * 0.7, y * freq * 0.7, seed + 90, 4)
    wy = warp * L.fbm2(x * freq * 0.7 + 9.2, y * freq * 0.7 + 3.7, seed + 91, 4)
    px, py = x * freq + wx * freq * 0.35, y * freq + wy * freq * 0.35
    h = np.zeros((n, n), np.float32)
    w, amp, tot = 1.0, 1.0, 0
    for k in range(octaves):
        r = (1 - np.abs(np.clip(L.noise2(px * 2.04 ** k + 3.3 * k, py * 2.04 ** k + 5.1 * k, seed + k) * 1.25, -1, 1))) ** (2 * sharp)
        h += amp * r * w
        w = np.clip(r * 1.5, 0, 1)
        tot += amp
        amp *= 0.47
    return L.blur(h / tot, 1.5 * n / 1500)


def terrain(v, hm, o):
    """Height map → (colour, coverage, depth) as seen from the camera. Everything in km.

    o: near, far, width (km covered at `far`), peak (km), base (km below the eye), cam (km), light (dx, up, dz),
       snow, rock (hex), key, fill (linear RGB light), snowline (0–1), relief
    """
    n = hm.shape[0]
    near, far, width = o['near'], o['far'], o['width']
    size = width
    K = int(o.get('steps', 900) * max(1, v.S / 3))
    z = near * (far / near) ** (np.arange(K) / (K - 1))
    col = np.arange(v.W, dtype=np.float32)
    X = (col - v.cx)[None, :] / v.f * z[:, None]
    gx = (X / size + 0.5 + o.get('ox', 0)) * (n - 1)
    gz = ((z - near) / (far - near))[:, None] * (n - 1) * o.get('zspan', 1.0) + np.zeros_like(X)
    env = o['shape'](X, z[:, None]) if 'shape' in o else 1.0
    h = L.sample(hm, gx % (n - 1), np.minimum(gz, n - 1.01)) * o['peak'] * env - o.get('base', 0)
    ys = v.hz - v.f * (h - o.get('cam', 0)) / z[:, None]
    # Nearest slope wins: running minimum from near to far, then the first depth that reaches each pixel.
    m = np.minimum.accumulate(ys, axis=0)
    rows = np.arange(v.H, dtype=np.float32)
    depth = np.full((v.H, v.W), K, np.int32)
    for c in range(v.W):
        depth[:, c] = K - np.searchsorted(m[::-1, c], rows + 0.5, side='right')
    seen = depth < K
    k = np.clip(depth, 0, K - 1)
    cc = np.broadcast_to(np.arange(v.W), k.shape)
    # Shading on the map, with small gullies and rock bands that are too fine for the outline.
    my, mx = np.mgrid[0:n, 0:n].astype(np.float32) / n
    rough = sum(a * (1 - np.abs(L.noise2(mx * q + 5 * i, my * q * 1.15 - 3 * i, o.get('seed', 0) + 70 + i))) for i, (q, a) in enumerate(((44, 0.10), (90, 0.055), (180, 0.030))))
    dy, dx = np.gradient(hm * o['peak'] * o.get('relief', 1.0) + rough * o.get('rough', 1.0) * L.step(0.05, 0.35, hm), size / n)
    nl = 1 / np.sqrt(dx ** 2 + dy ** 2 + 1)
    lx, ly, lz = np.array(o['light'], np.float64) / np.linalg.norm(o['light'])
    lam = np.clip((-dx * lx + ly - dy * lz) * nl, 0, None)
    steep = 1 - nl
    detail = L.fbm2(mx * 70, my * 70, o.get('seed', 0) + 5, 5, gain=0.62)
    snow = L.step(o.get('snowline', 0.25) + 0.12, o.get('snowline', 0.25) + 0.30, hm + 0.20 * detail) * L.step(o.get('steep', 0.5) + 0.03, o.get('steep', 0.5) - 0.05, steep + 0.24 * detail)
    alb = L.over(np.broadcast_to(L.rgb(o['rock']), hm.shape + (3,)) * (1 + 0.5 * detail[..., None]), L.rgb(o['snow']), snow)
    lit = alb * (lam[..., None] ** 1.25 * np.asarray(o['key'], np.float32) + (0.35 + 0.65 * nl)[..., None] * np.asarray(o['fill'], np.float32))
    u, w = gx[k, cc] % (n - 1), np.minimum(gz[k, cc], n - 1.01)
    return L.sample(lit.astype(np.float32), u, w), seen, z[k]


def pines(v, o):
    """Spruces along a line as a mask, in clumps with gaps, tall ones among small ones.

    o: seed, n, base(x_pt) → y, size (lo, hi) in pt, x (from, to), grow(x) → factor, clump (points)
    """
    r = np.random.default_rng(o['seed'])
    sh = L.Shapes(v.W, v.H, v.S)
    x0, x1 = o.get('x', (-8, PT_W + 8))
    grid = np.linspace(x0, x1, 2000)
    dens = np.clip(0.5 + 1.1 * L.fbm1(grid / o.get('clump', 34), o['seed'] + 3, 3), 0.06, 1) ** 1.6
    cum = np.cumsum(dens) / dens.sum()
    xs = np.interp((np.arange(o['n']) + r.random(o['n'])) / o['n'], cum, grid)
    tall = np.clip(0.75 + 0.9 * L.fbm1(xs / (o.get('clump', 34) * 0.8), o['seed'] + 4, 2), 0.45, 1.25)
    lo, hi = o['size']
    for x, k in zip(xs, tall):
        h = (lo + (hi - lo) * r.random() ** 1.7) * k * (o['grow'](x) if 'grow' in o else 1)
        spruce(sh, r, x, o['base'](x) + r.random() * 1.2, h)
    return sh.mask()


def spruce(sh, r, x, y, h):
    """A spruce with uneven, drooping branches; (x, y) is its foot, h its height in points."""
    hw = h * (0.13 + 0.06 * r.random())
    lean = (r.random() - 0.5) * 0.03 * h
    top = y - h
    sh.poly([(x + lean - 0.10, top - h * 0.025), (x + lean + 0.10, top - h * 0.025), (x + max(0.35, h * 0.016), y + 1), (x - max(0.35, h * 0.016), y + 1)])
    n = max(9, int(h * 0.85))
    for i in range(n):
        t = (i + 0.4) / n
        yy = top + h * t * 0.97
        cx = x + lean * (1 - t)
        for side in (-1, 1):
            w = hw * (0.05 + t ** 0.86) * (0.62 + 0.55 * r.random())
            droop = h * (0.018 + 0.035 * t) * (0.5 + r.random())
            th = h * (0.020 + 0.022 * t)
            sh.poly([(cx, yy - th), (cx + side * w * 0.55, yy + droop * 0.35), (cx + side * w, yy + droop), (cx + side * w * 0.62, yy + droop + th * 0.55), (cx, yy + th * 1.5)])


# ---------------------------------------------------------------- pictures

def base_sky(v, top, low, glow=None, gy=1.0):
    t = np.clip(v.y / v.hz, 0, 1.2) / 1.2
    img = L.gradient([(0, top), (0.55, low), (1, low)], t)
    if glow is not None:
        img = img + L.rgb(glow) * (np.exp(-((v.y - v.hz) / (0.16 * v.H)) ** 2) * gy)[..., None]
    return img


def curtains(v, specs):
    """Several sheets; `peak` is how bright each one gets (0–1.5), whatever its geometry."""
    tot = 0
    for o in specs:
        c = curtain(v, o)
        tot = tot + c * (o.get('peak', 1.0) / max(np.percentile(L.luminance(c), 99.5), 1e-6))
    return tot


def finish_land(v, img, start=222, end=300, floor=0.30):
    """Everything below the horizon gets darker towards the bottom, where the text and buttons are."""
    y = v.y / v.S
    return img * (1 - (1 - floor) * L.step(start, end, y))[..., None]


def mountains(v, img, light, o, fog='#1A4A52', fogd=34, fogmax=0.85):
    """Snowy range under the sky; `light` is the colour that falls on it."""
    N = 2400 if v.S > 2 else 1500
    hm = heightmap(N, o['seed'], freq=o.get('freq', 5), sharp=o.get('sharp', 0.8), octaves=9, warp=0.35)
    near, z0, z1 = o.get('near', 3), *o.get('rise', (5, 17))
    if 'horn' in o:  # one steep pyramid with knife-edge ridges: (x km, z km, radius km, height 0–1, turn)
        hx, hz, hr, hh, turn = o['horn']
        gz, gx = np.mgrid[0:N, 0:N].astype(np.float32) / (N - 1)
        dx, dz = (gx - 0.5) * 60 - hx, near + gz * (44 - near) - hz
        r, th = np.hypot(dx, dz) / hr, np.arctan2(dz, dx) + turn
        r = r * (1 + 0.24 * np.abs(np.sin(1.5 * th)) + 0.10 * L.fbm2(gx * 60, gz * 60, o['seed'] + 31, 4))
        cone = np.clip(1 - r, 0, 1)
        cone = cone * (0.72 + 0.28 * cone) * hh
        hm = np.maximum(hm * (0.6 + 0.4 * L.step(0.6, 1.5, r)), cone * (0.62 + 0.62 * hm) + 0.10 * hm)
    keep = o.get('shape', lambda X, z: 1.0)
    col, seen, z = terrain(v, hm, dict(near=near, far=44, width=60, peak=o.get('peak', 4.6), base=0.10, cam=0.0, shape=lambda X, d: L.step(z0, z1, d) * (1 - 0.2 * L.step(26, 42, d)) * keep(X, d),
                                       light=o.get('dir', (-0.6, 0.7, 0.35)), rock=o.get('rock', '#30343C'), snow=o.get('snow', '#E6EEF6'), key=light, fill=light * 0.22,
                                       snowline=o.get('snowline', 0.02), steep=o.get('steep', 0.42), seed=o['seed'], steps=4200, relief=o.get('relief', 1.0), rough=o.get('rough', 1.0)))
    f = (1 - np.exp(-(z / fogd) ** 2))[..., None] * fogmax
    # Mist lies in the valleys.
    low = np.exp(-np.maximum(v.hz - v.y, 0) / (9 * v.S))[..., None] * o.get('mist', 0.35)
    land = col * (1 - f) + L.rgb(fog) * f
    land = land * (1 - low) + L.rgb(fog) * low
    a = L.blur(seen.astype(np.float32), 0.35 * v.S / 1.5)
    return L.over(img, land, a), seen


def ridge(v, base, amp, scale, seed, octaves=5):
    """Smooth silhouette line in points for every column."""
    x = np.arange(v.W) / v.S
    return base - amp * L.fbm1(x / scale + seed * 3.7, seed, octaves, 0.48)


def under(v, line, soft=0.5):
    return L.step(-soft, soft, v.y / v.S - line[None, :])


SCENES = {}


def scene(name):
    def deco(fn):
        SCENES[name] = fn
        return fn
    return deco


def water(v, img, shore, o):
    """Still water below `shore` (points): the picture above it, mirrored with soft ripples and dimmed."""
    y0 = shore * v.S
    d = np.maximum(v.y - y0, 0.0)
    near = d / (v.H - y0)
    zz = 1 / (near + 0.035)
    xx = (v.x - v.cx) / v.W * zz
    calm = o.get('calm', 1.0)
    s1 = L.fbm2(xx * 1.6, zz * 5.2, o['seed'], 4)
    s2 = L.fbm2(xx * 5.5, zz * 15, o['seed'] + 9, 3)
    fade = L.step(0.0, 0.10, near)
    wob = (s1 * 0.75 + s2 * 0.5 * L.step(0.02, 0.2, near)) * fade / calm
    acc = 0
    for k, w in ((-1.0, 0.25), (0.0, 0.5), (1.0, 0.25)):  # a little vertical smear, as real water has
        yr = y0 - d * (1.0 + 0.10 * k * fade + 0.62 * wob) - 1.0
        acc = acc + w * L.sample(img, v.x + wob * d * 0.10, np.abs(yr))
    refl = o.get('top', 0.72) + (o.get('low', 0.30) - o.get('top', 0.72)) * L.smooth(near * 1.35)
    out = acc * refl[..., None] * np.asarray(o.get('tint', (0.86, 1.0, 1.0)), np.float32) + L.rgb(o.get('deep', '#04121A')) * (1 - refl)[..., None]
    a = L.step(-0.4, 0.4, v.y / v.S - shore)
    return L.over(img, out, a)


def forest(v, img, line, size, count, color, seed, fogc=None, grow=None, x=None, clump=34):
    """Spruces standing on a ridge line, plus the ground below them."""
    xs = np.arange(v.W) / v.S
    base = lambda q: float(np.interp(q, xs, line))
    line = line - 0.5 * np.abs(L.fbm1(xs / 2.2, seed + 9, 3)) * min(4, size[0])  # undergrowth
    o = dict(seed=seed, n=count, base=base, size=size, clump=clump)
    if grow:
        o['grow'] = grow
    if x:
        o['x'] = x
    m = np.maximum(pines(v, o), under(v, line))
    col = L.rgb(color)
    if fogc is not None:  # mist rising between the trunks
        k = np.exp(-np.maximum(line[None, :] + 4 - v.y / v.S, 0) / 7.0) * L.step(line.max() + 22, line.max() - 6, v.y / v.S)
        col = col * (1 - 0.45 * k)[..., None] + L.rgb(fogc) * (0.45 * k)[..., None]
    return L.over(img, col, m)


def snowfield(v, img, layers, light, deep, seed):
    """Wind-shaped drifts, far to near. layers: [(line y, amplitude, scale, brightness)] in points."""
    y = v.y / v.S
    x = v.x / v.S
    for i, (base, amp, scale, bright) in enumerate(layers):
        line = ridge(v, base, amp, scale, seed + i * 7, 3)
        d = y - line[None, :]
        k = i + 1
        ripples = L.fbm2(x / (26 * k) + d * 0.02, d / (3.2 * k), seed + 40 + i, 4)
        sheen = np.exp(-np.maximum(d, 0) / (7 + 9 * k)) * (0.72 + 0.5 * L.fbm2(x / (50 * k), d / (18 * k), seed + 60 + i, 3))
        lit = bright * (0.34 + 0.95 * sheen + 0.30 * ripples * np.exp(-np.maximum(d, 0) / 40))
        col = L.rgb(deep) + np.clip(lit, 0, None)[..., None] * light
        img = L.over(img, col, L.step(-0.35, 0.35, d))
    return img


def cabin(v, img, x, y, k, light, window='#FFB24D', power=2.4):
    """Log cabin with a snowy roof, two lit windows, smoke from the chimney; (x, y) is its lower left."""
    sh = lambda: L.Shapes(v.W, v.H, v.S)
    P = lambda pts: [(x + a * k, y - b * k) for a, b in pts]
    glow = lamp(v, x + 6.4 * k, y - 3.6 * k, window, 2.6 * k, 0.55)
    spill = np.exp(-((v.x / v.S - x - 6.4 * k) / (7 * k)) ** 2 - ((v.y / v.S - y - 1.6 * k) / (1.9 * k)) ** 2)[..., None] * L.rgb(window) * 0.20
    img = img + (glow + spill * L.step(-0.2, 0.6, v.y / v.S - y)[..., None])
    img = L.over(img, L.rgb('#0C0D14'), sh().poly(P([(0.6, 0), (0.6, 6.0), (5.2, 10.6), (9.8, 6.0), (9.8, 0)])).mask())
    img = L.over(img, L.rgb('#12131B'), sh().poly(P([(9.8, 0), (9.8, 6.0), (18.4, 6.0), (18.4, 0)])).mask())
    img = L.over(img, L.rgb('#0A0A10'), sh().poly(P([(13.2, 9), (13.2, 13.4), (15.2, 13.4), (15.2, 9)])).mask())
    img = L.over(img, light * 0.60, sh().poly(P([(5.2, 11.6), (4.4, 10.9), (9.2, 5.6), (19.2, 5.6), (15.4, 11.4)])).mask())
    img = L.over(img, light * 0.36, sh().poly(P([(5.2, 11.6), (-0.6, 5.4), (0.4, 4.9), (5.2, 9.9), (10, 4.9), (10.6, 5.6)])).mask())
    img = L.over(img, light * 0.8, sh().poly(P([(12.9, 13.2), (12.9, 14.1), (15.5, 14.1), (15.5, 13.2)])).mask())
    win = sh()
    for a, b, w, h in ((3.6, 2.2, 3.0, 2.9), (12.2, 2.2, 3.2, 2.5)):
        win.rect(x + a * k, y - (b + h) * k, w * k, h * k)
    img = L.over(img, L.rgb(window) * power, win.mask())
    bars = sh()
    for a, b, w, h in ((4.95, 2.2, 0.32, 2.9), (13.65, 2.2, 0.32, 2.5)):
        bars.rect(x + a * k, y - (b + h) * k, w * k, h * k)
    img = L.over(img, L.rgb('#20140C'), bars.mask() * 0.9)
    # Smoke drifts and thins out.
    q = np.clip((y - 14 * k - v.y / v.S) / (30 * k), 0, 1)
    cx = x + 14.2 * k + 7 * k * q ** 1.4 + 2.2 * k * q * np.sin(q * 9)
    wid = (0.7 + 4.6 * q) * k
    smoke = np.exp(-((v.x / v.S - cx) / wid) ** 2) * L.step(0, 0.05, q) * L.step(1, 0.25, q) * (0.72 + 0.6 * L.fbm2(v.x / v.S / (3 * k), v.y / v.S / (4 * k), 5, 3))
    return img + np.clip(smoke, 0, None)[..., None] * light * 0.20


def village(v, img, houses, y0, seed):
    """Small fishing village on the shore. houses: x positions; returns the picture and its lights."""
    r = np.random.default_rng(seed)
    sh = lambda: L.Shapes(v.W, v.H, v.S)
    lights = []
    paint = [('#7A231C', 0.30), ('#8A6A2A', 0.24), ('#7A231C', 0.26), ('#6E7680', 0.20)]
    for i, x in enumerate(houses):
        far = r.random() < 0.35
        k = (0.72 if far else 1.0) * (0.85 + 0.3 * r.random())
        y = y0 - (2.4 + 1.6 * r.random() if far else 0.2 + 0.5 * r.random())
        w, h = 4.6 * k, 2.7 * k
        col, bright = paint[int(r.integers(len(paint)))]
        img = L.over(img, L.rgb(col) * bright, sh().poly([(x, y), (x, y - h), (x + w / 2, y - h - 2.3 * k), (x + w, y - h), (x + w, y)]).mask())
        roof = sh().poly([(x - 0.5 * k, y - h + 0.25), (x + w / 2, y - h - 2.9 * k), (x + w + 0.5 * k, y - h + 0.25), (x + w + 0.2 * k, y - h + 0.75 * k), (x + w / 2, y - h - 1.9 * k), (x - 0.2 * k, y - h + 0.75 * k)])
        img = L.over(img, L.rgb('#A9BEC2') * 0.20, roof.mask())
        for q in ((0.5,) if r.random() < 0.55 else (0.28, 0.70)):
            if r.random() < 0.86:
                lights.append((x + w * q, y - h * 0.52, 0.42 * k, 0.8 + 0.5 * r.random()))
    x = 262.5  # the church
    img = L.over(img, L.rgb('#C9CED2') * 0.22, sh().poly([(x, y0), (x, y0 - 3.4), (x + 3.1, y0 - 5.8), (x + 6.2, y0 - 3.4), (x + 6.2, y0)]).mask())
    img = L.over(img, L.rgb('#D6DADD') * 0.26, sh().poly([(x - 2.0, y0), (x - 2.0, y0 - 6.6), (x + 0.4, y0 - 6.6), (x + 0.4, y0)]).mask())
    img = L.over(img, L.rgb('#1A2024'), sh().poly([(x - 2.3, y0 - 6.5), (x - 0.8, y0 - 11.8), (x + 0.7, y0 - 6.5)]).mask())
    lights += [(x + 1.9, y0 - 2.0, 0.34, 0.9), (x + 4.2, y0 - 2.0, 0.34, 0.9), (x - 0.8, y0 - 4.6, 0.30, 0.6)]
    for x in (226.5, 252.5, 281, 306.5):  # street lamps
        lights.append((x, y0 - 3.4, 0.30, 1.3))
    win = 0
    for x, y, s, p in lights:
        win = win + lamp(v, x, y, '#FFB866', s, 2.6 * p) + lamp(v, x, y, '#FF9A3C', 3.2, 0.045 * p)
    return img + win, lights


def streaks(v, img, lights, shore):
    """Reflections of small lights: broken vertical streaks."""
    y = v.y / v.S - shore
    x = v.x / v.S
    rip = L.fbm2(x / 5, y / 1.1, 71, 3)
    for lx, ly, s, p in lights:
        w = 0.42 + 0.05 * np.maximum(y, 0)
        a = np.exp(-((x - lx + rip * 0.9) / w) ** 2) * np.exp(-np.maximum(y - 1, 0) / 5.5) * L.step(0, 0.8, y) * (0.55 + 0.9 * np.clip(rip + 0.35, 0, 1))
        img = img + a[..., None] * L.rgb('#FFA850') * 0.34 * p
    return img


def scrim(v, amount, head=0.5, x=155, y=98, sx=172, sy=58):
    """Takes some light out from behind the big number so its thin strokes stay readable."""
    q = np.exp(-(((v.x / v.S - x) / sx) ** 2) ** 1.5 - (((v.y / v.S - y) / sy) ** 2) ** 1.5)
    head = L.step(50, 24, v.y / v.S) * head  # the date line sits at the very top
    return ((1 - amount * q) * (1 - head))[..., None]


def lamp(v, x, y, color, r, power):
    """Small warm light with a halo (points)."""
    d2 = (v.x / v.S - x) ** 2 + (v.y / v.S - y) ** 2
    return (np.exp(-d2 / (r * r)) + 0.10 * np.exp(-d2 / (r * r * 16)) + 0.022 * np.exp(-d2 / (r * r * 150)))[..., None] * L.rgb(color) * power


STARS = 0.5

# Chosen by eye from a few hundred random shapes: the camera, then each sheet of light.
PICKS = {
    '1': (dict(hz=207, pitch=17, focal=0.638), [
        dict(seed=1130, z=450, tilt=-0.26, folds=[(114.64, 468.64, 0.28, 1.05), (41.58, 242.1, 1.8, 0.76), (7.51, 86.26, 5.16, 0.94)], tail=44.4, rays=1.19, patch=(206, 0.55), peak=1.05),
        dict(seed=1131, z=601, tilt=0.43, folds=[(113.96, 715.68, 3.15, 1.19), (50.07, 174.03, 5.09, 0.95), (8.35, 99.98, 5.15, 1)], tail=34, rays=0.86, patch=(223, 0.33), peak=0.5),
        dict(seed=1132, z=286, tilt=0.06, folds=[(124.51, 484.99, 1.93, 0.94), (25.33, 281.7, 0.61, 0.98), (8.44, 90.2, 2.66, 0.88)], tail=32.8, rays=1.1, patch=(255, 0.33), peak=0.4),
    ]),
    '4': (dict(hz=207, pitch=29, focal=0.834), [
        dict(seed=1180, z=379, tilt=0.29, folds=[(133.99, 862.63, 2.75, 1.14), (26.63, 270.39, 4.27, 0.87), (9.29, 80.47, 3.16, 0.88)], tail=39.8, rays=1.25, patch=(301, 0.44), peak=1.05),
        dict(seed=1181, z=683, tilt=0.24, folds=[(119.01, 729.48, 0.97, 1.02), (35.22, 257.58, 2.56, 1.04), (12.64, 73.82, 5.86, 0.77)], tail=38.9, rays=1.01, patch=(190, 0.52), peak=0.5),
    ]),
    '2': (dict(hz=207, pitch=25.2, focal=0.718), [
        dict(seed=1280, z=413, tilt=-0.17, folds=[(161.26, 818.29, 3.21, 0.91), (55.31, 201.94, 5.15, 0.98), (5.97, 62.56, 6.14, 0.71)], tail=28.4, rays=1.25, patch=(315, 0.43), peak=1.05),
        dict(seed=1281, z=619, tilt=-0.28, folds=[(123.86, 507.13, 2.36, 0.89), (57.32, 264.71, 0.09, 1.05), (13.06, 59.5, 2.45, 0.86)], tail=30.1, rays=1.09, patch=(198, 0.54), peak=0.5),
        dict(seed=1282, z=304, tilt=0.17, folds=[(132.25, 890.81, 0.53, 1.03), (49.67, 244.22, 1.86, 0.98), (10.81, 64.06, 0.99, 0.96)], tail=42, rays=1.1, patch=(255, 0.46), peak=0.4),
    ]),
    '3': (dict(hz=207, pitch=24.9, focal=0.674), [
        dict(seed=1210, z=445, tilt=0.1, folds=[(108.9, 581.15, 1.35, 0.71), (52.05, 250.78, 5.92, 0.87), (12.41, 79.9, 4.51, 0.78)], tail=28.5, rays=1.11, patch=(225, 0.5), peak=1.05),
    ]),
    '5': (dict(hz=207, pitch=16.1, focal=0.835), [
        dict(seed=1260, z=516, tilt=-0.02, folds=[(149.88, 868.97, 3.33, 0.76), (52.07, 165.38, 0.65, 0.89), (6.61, 64.53, 0.72, 0.92)], tail=40.8, rays=0.95, patch=(315, 0.53), peak=1.05),
        dict(seed=1261, z=618, tilt=0.08, folds=[(108.52, 848.54, 4.95, 0.81), (52.59, 204.78, 0.13, 0.97), (13.93, 90.14, 4.04, 0.78)], tail=31.3, rays=1.16, patch=(229, 0.34), peak=0.5),
        dict(seed=1262, z=306, tilt=0.05, folds=[(128.37, 682.23, 2.35, 1), (26.73, 261.66, 0.36, 1), (8.69, 72.24, 4.38, 0.75)], tail=43.5, rays=1.01, patch=(207, 0.37), peak=0.4),
    ]),
}



@scene('1')
def green_teal_violet(S):
    """Curls of green light over a snowy range, dark forest in front."""
    vp, sp = PICKS['1']
    v = View(S, **vp)
    lay = [('#1DF08A', 'main', 1.0, 1.0), ('#0FC2CF', 'mid', 1.2, 0.17), ('#7038FF', 'top', 2.1, 0.19), ('#B4FFD2', 'foot', 1.0, 0.16)]
    a = curtains(v, [dict(q, layers=lay) for q in sp])
    img = base_sky(v, '#070719', '#0A1A33', '#0F4448', 0.40) + bloom(a, S, (0.18, 0.13, 0.12)) * scrim(v, 0.50, 0.55) + stars(v, 3, 700) * STARS
    img, _ = mountains(v, img, np.array([0.05, 0.30, 0.25], np.float32) * 0.52, dict(seed=200, peak=4.4, mist=0.55, dir=(0.75, 0.55, 0.30)), fog='#0D3A42')
    img = finish_land(v, img, 198, 256, 0.35)
    img = forest(v, img, ridge(v, 219, 9, 110, 5), (4, 10), 210, '#061716', 41, fogc='#0C3438')
    img = forest(v, img, ridge(v, 243, 13, 130, 9), (9, 22), 90, '#030B0E', 42, fogc='#082024')
    img = forest(v, img, ridge(v, 300, 10, 150, 12), (16, 40), 26, '#01050A', 43)
    return v, tonemap(img)


@scene('2')
def pink_violet(S):
    """Rose and violet light through a spruce forest."""
    vp, sp = PICKS['2']
    v = View(S, **vp)
    lay = [('#FF4A9E', 'main', 1.0, 1.0), ('#A548FF', 'mid', 1.15, 0.34), ('#5230F0', 'top', 2.2, 0.27), ('#FFC6DE', 'foot', 1.0, 0.16)]
    a = curtains(v, [dict(q, layers=lay) for q in sp])
    img = base_sky(v, '#0A0620', '#1A1240', '#4A2458', 0.40) + bloom(a, S, (0.18, 0.13, 0.12)) * scrim(v, 0.58, 0.70) + stars(v, 12, 680) * STARS
    img, _ = mountains(v, img, np.array([0.34, 0.10, 0.34], np.float32) * 0.34, dict(seed=206, peak=2.9, mist=0.6, dir=(0.6, 0.6, 0.35)), fog='#331D48')
    img = finish_land(v, img, 198, 256, 0.4)
    img = forest(v, img, ridge(v, 213, 8, 90, 15), (4, 10), 230, '#170C24', 61, fogc='#33204A')
    img = forest(v, img, ridge(v, 238, 12, 120, 19), (10, 25), 92, '#0B0615', 62, fogc='#1E1230')
    side = lambda q: 0.5 + 1.9 * (np.clip((q - 262) / 90, 0, 1) ** 1.3 + 0.7 * np.clip((40 - q) / 48, 0, 1) ** 1.3)
    img = forest(v, img, ridge(v, 292, 10, 150, 23), (28, 46), 34, '#04020A', 63, grow=side)
    return v, tonemap(img)


@scene('3')
def icy_blue(S):
    """Cold blue light on open snow, one cabin with its lamp on."""
    vp, sp = PICKS['3']
    v = View(S, **vp)
    lay = [('#58D4FF', 'main', 1.0, 1.0), ('#3580FF', 'mid', 1.2, 0.30), ('#3340E0', 'top', 2.2, 0.24), ('#E4FBFF', 'foot', 1.0, 0.16)]
    a = curtains(v, [dict(q, layers=lay) for q in sp])
    img = base_sky(v, '#030818', '#0A1E3C', '#12405E', 0.42) + bloom(a, S, (0.18, 0.13, 0.12)) * scrim(v, 0.46, 0.42) + stars(v, 17, 720) * STARS
    light = np.array([0.10, 0.30, 0.50], np.float32)
    img, _ = mountains(v, img, light * 0.52, dict(seed=209, peak=2.9, mist=0.5, dir=(-0.6, 0.6, 0.35), snowline=-0.1, steep=0.55), fog='#0F3350')
    img = snowfield(v, img, [(202, 5, 120, 0.42), (209, 8, 160, 0.40)], light, '#04101E', 9)
    img = cabin(v, img, 214, 206.5, 1.1, light)
    img = snowfield(v, img, [(222, 9, 190, 0.30), (246, 12, 240, 0.20), (280, 10, 260, 0.10)], light, '#030B16', 31)
    return v, tonemap(finish_land(v, img, 226, 318, 0.45))


@scene('4')
def emerald_gold(S):
    """Emerald light with golden tips above a still lake and one sharp peak."""
    vp, sp = PICKS['4']
    v = View(S, **vp)
    lay = [('#1FE57E', 'main', 1.0, 1.0), ('#E6B93C', 'mid', 1.15, 0.24), ('#D9702A', 'top', 2.1, 0.13), ('#D9FFC0', 'foot', 1.0, 0.16)]
    a = curtains(v, [dict(q, layers=lay) for q in sp])
    img = base_sky(v, '#05070F', '#08191F', '#123F2C', 0.42) + bloom(a, S, (0.18, 0.13, 0.12)) * scrim(v, 0.58, 0.70) + stars(v, 8, 640) * STARS
    img, _ = mountains(v, img, np.array([0.12, 0.21, 0.10], np.float32) * 0.42, dict(seed=203, peak=3.7, mist=0.5, dir=(0.75, 0.55, 0.25), horn=(5.2, 19, 6.5, 1.25, 0.6)), fog='#0D2C22')
    # A dense wood on the far shore: only its uneven top edge can be seen from here.
    x = np.arange(v.W) / v.S
    wood = np.clip(1.0 + 7.0 * L.fbm1(x / 42, 77, 2), 0.5, 5.2) * (0.62 + 0.5 * np.abs(L.noise1(x / 0.9, 78)) + 0.25 * L.noise1(x / 3.1, 79))
    img = L.over(img, L.rgb('#020B09'), under(v, 206.9 - wood, 0.35))
    img = water(v, img, 207, dict(seed=5, top=0.60, low=0.14, deep='#020A0B', tint=(1.0, 1.0, 0.94)))
    return v, tonemap(finish_land(v, img, 206, 262, 0.27))


@scene('5')
def red_green(S):
    """High-latitude red above green, over a fjord with a small village."""
    vp, sp = PICKS['5']
    v = View(S, **vp)
    lay = [('#2CEB74', 'main', 0.72, 1.0), ('#E8202E', 'top', 2.7, 0.42), ('#B02058', 'mid', 1.7, 0.10), ('#C8FFC8', 'foot', 1.0, 0.16)]
    a = curtains(v, [dict(q, layers=lay) for q in sp])
    img = base_sky(v, '#0B0512', '#160F22', '#143A32', 0.40) + bloom(a, S, (0.18, 0.13, 0.12)) * scrim(v, 0.56, 0.68) + stars(v, 21, 640) * STARS
    wall = lambda X, z: 0.30 + 1.25 * L.smooth(np.abs(X / z - 0.02) / 0.62) ** 1.2
    img, _ = mountains(v, img, np.array([0.17, 0.17, 0.13], np.float32) * 0.36, dict(seed=212, peak=5.4, mist=0.4, shape=wall, dir=(0.5, 0.6, 0.35)), fog='#152826')
    shore = 207.5
    img = L.over(img, L.rgb('#060A0B'), under(v, np.full(v.W, shore - 0.9) - 1.4 * L.step(196, 230, np.arange(v.W) / v.S)))
    img, lights = village(v, img, [205, 213.5, 219.5, 232, 238, 246, 271.5, 276.5, 285, 291, 299, 311, 318], shore - 1.6, 4)
    img = water(v, img, shore, dict(seed=8, top=0.60, low=0.14, deep='#04080B', tint=(1.0, 0.96, 0.94), calm=1.1))
    img = streaks(v, img, lights, shore)
    return v, tonemap(finish_land(v, img, 214, 284, 0.28))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('which', nargs='*')
    ap.add_argument('--scale', type=float, default=3)
    ap.add_argument('--out', default=None)
    ap.add_argument('--kb', type=int, default=128)
    ap.add_argument('--png', action='store_true', help='also save a lossless copy next to it')
    a = ap.parse_args()
    for k in a.which or SCENES:
        t = time.time()
        v, img = SCENES[k](a.scale)
        path, size, q = L.save(img, f'aurora-{k}.jpg', a.kb, a.out, seed=int(k))
        if a.png:
            from PIL import Image
            Image.fromarray(L.finish(img)).save(path.replace('.jpg', '.png'))
        print(f'{path}  {size / 1000:.0f} KB  q×{q:.2f}  {time.time() - t:.1f}s')


if __name__ == '__main__':
    main()
