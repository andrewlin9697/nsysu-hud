#!/usr/bin/env python3
"""Deep space for the 星球軌道 style: art/orbit-sky-*.jpg.

    python3 scripts/art/orbit.py                      # all of them into art/
    python3 scripts/art/orbit.py gold red --out /tmp  # only some, somewhere else
    python3 scripts/art/orbit.py gold --scale 1       # quick small look

The pictures are 915 × 913, exactly the pixels of the canvas the widget paints on (draw.js SCALE).

How it works (own formulas): the nebula is a real volume. Slices of 3D noise, from the front to the
back, hold glowing gas and dark dust; both are lit by the star in the lower left corner and by a second
light, and that light is dimmed on its way through the dust, so clouds get bright edges, shadows and
shafts of light by themselves. The star is a textured ball with limb darkening, magnetic loops along its
edge and a streaming corona. The upper left stays dark (the title is there), and so does the strip
behind the buttons.
"""
import argparse
import os
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L  # noqa: E402

PT_W, PT_H = 352, 351
STAR = (6.0, 354.0)  # centre of the star in widget points; src/widget/styles/orbit.js uses the same
STAR_R = 100.0


# ---------------------------------------------------------------- 3D noise

_G = {}


def _lattice(seed):
    if seed not in _G:
        r = np.random.default_rng(seed)
        g = r.normal(size=(512, 3))
        _G[seed] = (r.permutation(512).astype(np.int32), (g / np.linalg.norm(g, axis=1, keepdims=True)).astype(np.float32))
    return _G[seed]


def noise3(x, y, z, seed=0):
    """Gradient noise in space, about −1…1, one feature per unit."""
    p, g = _lattice(seed)
    x, y, z = np.broadcast_arrays(np.asarray(x, np.float32), np.asarray(y, np.float32), np.asarray(z, np.float32))
    x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z)
    fx, fy, fz = x - x0, y - y0, z - z0
    xi, yi, zi = x0.astype(np.int32) & 511, y0.astype(np.int32) & 511, z0.astype(np.int32) & 511
    u, v, w = (f * f * f * (f * (f * 6 - 15) + 10) for f in (fx, fy, fz))
    a = [p[zi], p[(zi + 1) & 511]]
    out = 0
    for k in (0, 1):
        rows = []
        for j in (0, 1):
            b = p[(a[k] + yi + j) & 511]
            q = []
            for i in (0, 1):
                h = g[p[(b + xi + i) & 511]]
                q.append(h[..., 0] * (fx - i) + h[..., 1] * (fy - j) + h[..., 2] * (fz - k))
            rows.append(q[0] + u * (q[1] - q[0]))
        s = rows[0] + v * (rows[1] - rows[0])
        out = s * (1 - w) if k == 0 else out + s * w
    return out * 1.55


def fbm3(x, y, z, seed=0, octaves=5, gain=0.5, lac=2.07, ridged=False):
    """Layers of noise3, turned a little from one to the next so the grid never shows."""
    tot, amp, norm = 0, 1.0, 0
    for k in range(octaves):
        n = noise3(x, y, z, seed + k)
        tot = tot + amp * ((1 - 2 * np.abs(n)) if ridged else n)
        norm += amp
        amp *= gain
        x, y, z = (lac * (0.80 * x + 0.60 * y) + 3.1, lac * (-0.48 * x + 0.64 * y + 0.60 * z) - 1.7, lac * (0.36 * x - 0.48 * y + 0.80 * z) + 5.3)
    return tot / norm


def worley3(x, y, z, seed=0):
    """Cells: distance to the nearest and second nearest random point."""
    p, g = _lattice(seed + 900)
    x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z)
    f1 = np.full(x.shape, 9, np.float32)
    f2 = np.full(x.shape, 9, np.float32)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1):
                xi, yi, zi = x0 + i, y0 + j, z0 + k
                h = p[(p[(p[zi.astype(np.int32) & 511] + yi.astype(np.int32)) & 511] + xi.astype(np.int32)) & 511]
                o = g[h] * 0.5 + 0.5
                d = (xi + o[..., 0] - x) ** 2 + (yi + o[..., 1] - y) ** 2 + (zi + o[..., 2] - z) ** 2
                f2 = np.where(d < f1, f1, np.minimum(f2, d))
                f1 = np.minimum(f1, d)
    return np.sqrt(f1), np.sqrt(f2)


# ---------------------------------------------------------------- frame

class Frame:
    """Pixel grid in widget points, plus polar coordinates around the star."""

    def __init__(self, scale):
        self.S = scale
        self.W, self.H = int(round(PT_W * scale)), int(round(PT_H * scale))
        y, x = np.mgrid[0:self.H, 0:self.W].astype(np.float32)
        self.x, self.y = (x + 0.5) / scale, (y + 0.5) / scale
        dx, dy = self.x - STAR[0], STAR[1] - self.y
        self.r = np.hypot(dx, dy)
        self.a = np.arctan2(dy, dx)  # 0 = to the right, π/2 = up


def resize(img, W, H):
    """Smooth enlargement (cubic) of a float image."""
    h, w = img.shape[:2]
    y = (np.arange(H, dtype=np.float32) + 0.5) * h / H - 0.5
    x = (np.arange(W, dtype=np.float32) + 0.5) * w / W - 0.5

    def axis(a, t, ax):
        i = np.floor(t).astype(np.int32)
        f = (t - i).astype(np.float32)
        n = a.shape[ax]
        shape = [1] * a.ndim
        shape[ax] = -1
        out = 0
        for k, wgt in ((-1, -0.5 * f + f * f - 0.5 * f ** 3), (0, 1 - 2.5 * f * f + 1.5 * f ** 3), (1, 0.5 * f + 2 * f * f - 1.5 * f ** 3), (2, -0.5 * f * f + 0.5 * f ** 3)):
            out = out + np.take(a, np.clip(i + k, 0, n - 1), axis=ax) * wgt.reshape(shape)
        return out
    return axis(axis(img, y, 0), x, 1)


# ---------------------------------------------------------------- nebula

def shade(den, at, scale, reach=520, na=720, nr=360):
    """How much light from the point `at` (widget points) is left at every pixel, given the dust there."""
    H, W = den.shape
    ang = (np.arange(na) + 0.5) / na * 2 * np.pi
    rad = (np.arange(nr) + 0.5) / nr * reach
    px = (at[0] + rad[:, None] * np.cos(ang)[None, :]) * scale - 0.5
    py = (at[1] - rad[:, None] * np.sin(ang)[None, :]) * scale - 0.5
    inside = (px > -1) & (px < W) & (py > -1) & (py < H)
    s = L.sample(den, px, py) * inside
    tau = np.cumsum(s, axis=0) * (reach / nr)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = (x + 0.5) / scale - at[0], at[1] - (y + 0.5) / scale
    r = np.hypot(dx, dy) / reach * nr - 1.0
    a = (np.arctan2(dy, dx) % (2 * np.pi)) / (2 * np.pi) * na - 0.5
    tau = np.concatenate([tau, tau[:, :1]], axis=1)
    return L.sample(tau, np.where(a < 0, a + na, a), np.maximum(r, 0))


def nebula(o, scale, slices=26):
    """The lit volume → (light, see-through) at `scale` pixels per point.

    o: seed, size (points per feature), warp
       gas(x, y, z), dust(x, y, z) → 0…1: where they are
       ramp: colours of the gas; dirt: colour of the dust; thick: how dark the dust is
       lamps [{ at, hex, power, fall (points), z, dim }], own: how much the gas shines by itself
    """
    f = Frame(scale)
    W, H = f.W, f.H
    seed, k, q = o['seed'], 1 / o.get('size', 92), o.get('warp', 0.55)
    lw, lh = W // 5 + 2, H // 5 + 2
    ly, lx = np.mgrid[0:lh, 0:lw].astype(np.float32)
    lx, ly = lx * 5 / scale, ly * 5 / scale
    dz = 2.1 / slices
    dust, gas, tint = (np.empty((slices, H, W), np.float32) for _ in range(3))
    for i in range(slices):
        z = i * dz
        wx, wy, wz, t = (resize(fbm3(lx * k * 0.9 + 7 * j, ly * k * 0.9 - 4 * j, z * 0.9 + 2 * j, seed + 40 + 7 * j, 3), W, H) for j in range(4))
        X, Y, Z = f.x * k + q * wx, f.y * k + q * wy, z + 0.6 * q * wz
        body = fbm3(X * 1.1, Y * 1.1, Z * 1.1, seed, 6, 0.55)
        vein = fbm3(X * 1.9 + 9, Y * 1.9, Z * 1.9, seed + 17, 5, 0.55, ridged=True)
        e = np.clip(o['dust'](f.x, f.y, z / 2.1), 0, 1)
        v = 0.5 + 0.62 * body + 0.16 * (vein - 0.1)
        d = L.step(0, 0.26, v - (1 - 0.62 * e))
        dust[i] = np.clip(d - 0.42 * (1 - d) * np.clip(0.35 - vein, 0, 1), 0, 1)
        g = np.clip(o['gas'](f.x, f.y, z / 2.1), 0, 1)
        thin = 0.5 + 0.55 * fbm3(X * 0.75 - 5, Y * 0.75, Z * 0.75, seed + 29, 4, 0.55) + 0.30 * (vein - 0.12)
        gas[i] = np.clip(thin - 0.26, 0, 1.2) ** 1.9 * g * (0.42 + 1.05 * np.clip(vein + 0.12, 0, 1) ** 1.2)
        tint[i] = t
    out = np.zeros((H, W, 3), np.float32)
    clear = np.ones((H, W, 3), np.float32)
    eat = np.array([0.74, 1.0, 1.30], np.float32) * o.get('thick', 9.0)  # blue is swallowed first
    low = max(0.5, scale / 2)
    dirt = L.rgb(o.get('dirt', '#7A5A4A'))
    lamps = [(L.rgb(m['hex']) * m['power'], m) for m in o['lamps']]
    for i in range(slices):
        near = dust[max(0, i - 2):min(slices, i + 3)].mean(0)
        small = resize(L.blur(near, 0.6), int(PT_W * low), int(PT_H * low))
        z = i / (slices - 1)
        light = np.zeros((H, W, 3), np.float32)
        for col, m in lamps:
            tau = resize(shade(small, m['at'], low), W, H)
            d2 = ((f.x - m['at'][0]) ** 2 + (f.y - m['at'][1]) ** 2) / m['fall'] ** 2 + (1.5 * (z - m.get('z', 0.4))) ** 2
            light += (np.exp(-m.get('dim', 0.06) * tau) / (0.12 + d2))[..., None] * col
        hue = L.gradient(o['ramp'], np.clip(0.5 + 0.85 * tint[i] + o.get('drift', 0.35) * (f.r / 420 - 0.45), 0, 1))
        g, d = gas[i][..., None], dust[i][..., None]
        src = g * hue * (o.get('own', 0.9) + 1.5 * light) + d * light * (2.6 * dirt + 0.5 * hue) + d * dirt * 0.03
        out += clear * src * dz * o.get('gain', 1.0)
        clear *= np.exp(-(eat * d + 0.25 * g) * dz)
    return out, clear


# ---------------------------------------------------------------- stars

def spot(img, x, y, s, col):
    """Adds a small round light at pixel (x, y)."""
    R = int(3.6 * s) + 2
    cx, cy = int(x), int(y)
    H, W = img.shape[:2]
    x0, x1, y0, y1 = max(0, cx - R), min(W, cx + R + 1), max(0, cy - R), min(H, cy + R + 1)
    if x0 >= x1 or y0 >= y1:
        return
    gy, gx = np.mgrid[y0:y1, x0:x1]
    img[y0:y1, x0:x1] += np.exp(-((gx + 0.5 - x) ** 2 + (gy + 0.5 - y) ** 2) / (2 * s * s))[..., None].astype(np.float32) * col


def temperature(t):
    """−1 = cool and red … 1 = hot and blue."""
    return np.array([1 - 0.20 * max(t, 0) + 0.10 * max(-t, 0), 1 - 0.05 * abs(t) - 0.10 * max(-t, 0), 1 + 0.22 * max(t, 0) - 0.42 * max(-t, 0)], np.float32)


def star_field(f, seed, n=1500, gain=1.0, crowd=None):
    """Mostly specks, a few that stand out, gathered in loose clouds like the Milky Way."""
    r = np.random.default_rng(seed)
    img = np.zeros((f.H, f.W, 3), np.float32)
    x, y = r.random(n * 5) * PT_W, r.random(n * 5) * PT_H
    keep = np.clip(0.30 + 1.1 * L.fbm2(x / 70, y / 70, seed + 3, 3), 0.05, 1)
    if crowd is not None:
        keep = keep * crowd(x, y)
    ok = np.where(r.random(n * 5) < keep)[0][:n]
    for i in ok:
        b = min(0.020 * (1 - r.random()) ** -0.86, 1.5)
        spot(img, x[i] * f.S, y[i] * f.S, max(0.50, (0.20 + 0.17 * min(1, b)) * f.S), temperature(np.clip(r.normal(0.05, 0.6), -1, 1)) * b * gain)
    return img


def bright_star(f, img, x, y, power, t, spikes=0.0, turn=0.0):
    """One star close to us: core, two halos and, for the brightest, thin diffraction spikes."""
    col = temperature(t) * power
    X, Y = f.x - x, f.y - y
    r = np.hypot(X, Y)
    core = np.exp(-(r / 0.62) ** 2) * 1.6 + 0.10 * np.exp(-(r / 1.9) ** 2) + 0.016 / (1 + (r / 2.4) ** 2.6)
    img += core[..., None] * col
    if spikes:
        for k in range(2):
            a = np.radians(turn + 90 * k)
            u, v = X * np.cos(a) + Y * np.sin(a), -X * np.sin(a) + Y * np.cos(a)
            img += (0.42 * np.exp(-np.abs(u) / (3.6 * spikes)) * np.exp(-(v / 0.26) ** 2))[..., None] * col
    return img


def cluster(f, img, cx, cy, spread, n, power, seed, t=0.6):
    r = np.random.default_rng(seed)
    for _ in range(n):
        x, y = cx + r.normal() * spread, cy + r.normal() * spread * 0.8
        b = power * min(1.0, 0.10 * (1 - r.random()) ** -0.9)
        spot(img, x * f.S, y * f.S, (0.26 + 0.16 * min(b, 1)) * f.S, temperature(np.clip(r.normal(t, 0.35), -1, 1)) * b)
    return img


# ---------------------------------------------------------------- the star in the corner

def loops(f, o, seed):
    """Magnetic arches standing on the edge: tangled thin threads, many of them only partly lit."""
    r = np.random.default_rng(seed)
    img = np.zeros((f.H, f.W), np.float32)
    for deg, wide, high, power in o:
        for _ in range(46):
            c = np.radians(deg + r.normal() * wide * 0.34)
            w = np.radians(wide) * (0.30 + 0.80 * r.random())
            h = high * (0.30 + 0.85 * r.random() ** 1.5) * (0.6 + 0.4 * w / np.radians(wide))
            lean = r.normal() * 0.42 * w
            p = np.linspace(0, np.pi, 260)
            a = c - w * np.cos(p) + lean * np.sin(p) ** 2
            q = STAR_R - 1.5 + h * np.sin(p) ** (0.75 + 0.35 * r.random()) * (1 + 0.10 * np.sin(3 * p + 6 * r.random()))
            lit = np.exp(-((p - np.pi * r.random()) / (0.35 + 0.9 * r.random())) ** 2)  # where the hot gas is
            b = power * (0.25 + 0.75 * r.random()) * (0.18 + 0.82 * lit)
            x, y = (STAR[0] + q * np.cos(a)) * f.S, (STAR[1] - q * np.sin(a)) * f.S
            for dx in (0, 1):
                for dy in (0, 1):
                    xi, yi = np.floor(x).astype(int) + dx, np.floor(y).astype(int) + dy
                    ok = (xi >= 0) & (xi < f.W) & (yi >= 0) & (yi < f.H)
                    wgt = np.abs(1 - dx - (x - np.floor(x))) * np.abs(1 - dy - (y - np.floor(y)))
                    np.add.at(img, (yi[ok], xi[ok]), (b * wgt)[ok].astype(np.float32))
    return (L.blur(img, 0.20 * f.S) * 0.8 + L.blur(img, 0.9 * f.S) * 0.5) * f.S * 0.085


def star(f, o):
    """→ (light, coverage). o: ramp, seed, cell, spots, rim, corona {hex, inner, power, rays}, loops, flames"""
    seed, R = o['seed'], STAR_R
    n = f.r / R
    ball = L.step(1 + 0.5 / (R * f.S), 1 - 0.5 / (R * f.S), n)
    box = np.where(ball.max(1) > 0)[0].min(), np.where(ball.max(0) > 0)[0].max() + 1
    ys, xs = slice(box[0], f.H), slice(0, box[1])
    X, Y = (f.x[ys, xs] - STAR[0]) / R, (STAR[1] - f.y[ys, xs]) / R
    Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1))
    m = o.get('cell', 9.0)
    wob = [fbm3(X * m * 0.45 + 5 * j, Y * m * 0.45, Z * m * 0.45 - 3 * j, seed + 11 * j, 3) for j in range(3)]
    q = o.get('churn', 0.62)
    P = [c * m + q * w for c, w in zip((X, Y, Z), wob)]
    f1, f2 = worley3(*[np.asarray(p, np.float32) for p in P], seed)
    cells = L.step(0.02, 0.62, f2 - f1)  # bright islands, dark lanes
    fine = fbm3(*[p * 2.3 for p in P], seed + 60, 5, 0.56)
    veins = fbm3(*[p * 1.1 for p in P], seed + 70, 5, 0.55, ridged=True)
    big = fbm3(X * 2.1 + 3, Y * 2.1, Z * 2.1, seed + 80, 3)
    v = o.get('base', 0.50) + 0.20 * (cells - 0.55) + 0.30 * fine + 0.26 * (veins - 0.1) + 0.34 * big
    hot = L.step(0.16, 0.55, big + 0.35 * veins * 0.6)
    v = v + 0.20 * hot
    for ax, ay, ar, dark in o.get('spots', []):
        c = np.array([ax, ay, np.sqrt(max(0.0, 1 - ax * ax - ay * ay))])
        d = np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2) / ar + 0.32 * fine
        v = v - dark * L.step(1.15, 0.55, d) - 0.25 * dark * L.step(0.55, 0.35, d) + 0.10 * np.exp(-((d - 1.35) / 0.3) ** 2)
    limb = 1 - Z
    v = v - o.get('limb', 0.30) * limb ** 2.2
    col = L.gradient(o['ramp'], np.clip(v, 0, 1)) * o.get('power', 1.5)
    # A thin, bright skin of glowing gas on the very edge.
    col = col + L.rgb(o['rim'][0]) * (o['rim'][1] * np.exp(-Z / 0.13) * (0.7 + 0.6 * np.clip(fine + 0.3, 0, 1)))[..., None]
    if 'moon' in o:  # an eclipse: a dark moon in front, barely lit by the glow around it
        relief = 0.5 + 0.5 * fbm3(X * 5, Y * 5, Z * 5, seed + 90, 6, 0.6)
        col = L.rgb(o['moon'])[None, None, :] * (0.25 + 1.5 * relief + 1.1 * (1 - Z) ** 3)[..., None]
        col = col + L.rgb(o['rim'][0]) * (o['rim'][1] * np.exp(-Z / 0.045))[..., None]
    disc = np.zeros((f.H, f.W, 3), np.float32)
    disc[ys, xs] = col
    return disc, ball


def corona(f, o):
    """Light around the star: a tight glow, wide streamers that follow the angle, and small flames."""
    R = STAR_R
    n = np.maximum(f.r / R, 1.0)
    h = n - 1
    seed = o['seed']
    ca, sa = np.cos(f.a), np.sin(f.a)
    lr = np.log(n)
    ray = fbm3(ca * 5.2, sa * 5.2, lr * 1.1, seed + 1, 5, 0.6)
    broad = fbm3(ca * 1.7 + 4, sa * 1.7, lr * 0.5, seed + 2, 3)
    stream = np.clip(1 + o.get('rays', 0.8) * (0.9 * ray + 1.1 * broad), 0.12, None)
    tight = np.exp(-h / 0.055) * 1.15 + np.exp(-h / 0.20) * 0.42
    wide = n ** -o.get('fall', 3.6) * stream * 0.42 * (1 - np.exp(-h / 0.03) * 0.3)
    col = L.gradient(o['ramp'], np.clip(h / 1.5, 0, 1))
    img = col * ((tight + wide) * o['power'])[..., None]
    # Flames licking off the edge.
    a = f.a * R / 7.5
    hh = h * R / 6.0
    w = fbm3(a * 0.8, hh * 0.5, 0.3, seed + 5, 3)
    t = fbm3(a + 0.9 * w, hh * 0.75 - 0.6 * np.abs(w), 1.7, seed + 6, 5, 0.55)
    tall = 2.2 + 4.6 * np.clip(fbm3(a * 0.22, 0 * a, 4.2, seed + 7, 2) + 0.25, 0, 1)
    flame = L.step(0.05, 0.75, 0.62 + 0.85 * t - h * R / tall) * np.exp(-h * R / (1.4 * tall))
    img += L.rgb(o['flame'][0]) * (flame * o['flame'][1])[..., None]
    out = L.step(1 - 0.4 / (R * f.S), 1 + 0.8 / (R * f.S), f.r / R)
    return img * out[..., None]


# ---------------------------------------------------------------- finishing

def film(x, sat=1.06):
    """Film-like curve (own fit): deep blacks, soft highlights that drift towards white."""
    lum = L.luminance(x)[..., None]
    x = np.maximum(lum + (x - lum) * sat, 0)
    x = x + np.maximum(lum - 0.8, 0) * 0.22
    return x * (1 + x / 7.5) / (1 + x * 0.92)


def bloom(img, S, amount=(0.16, 0.10, 0.06)):
    hot = np.maximum(img - 0.55, 0)
    small = hot[::2, ::2]
    H, W = img.shape[:2]
    out = img
    for s, a in zip((5, 16, 52), amount):
        out = out + a * resize(L.blur(small, s * S / 2), W, H)
    return out


def calm(f, o):
    """Darker where words go: the title block, and a little along the bottom and the edges."""
    title = np.exp(-(np.maximum(f.x - 150, 0) / 95) ** 2) * L.step(118, 40, f.y)
    k = 1 - o.get('title', 0.55) * title
    bar = L.step(292, 330, f.y) * L.step(118, 190, f.x)
    k = k * (1 - o.get('bar', 0.5) * bar)
    k = k * (1 - 0.64 * L.step(52, 16, f.y) * L.step(205, 262, f.x))  # date and temperature
    vig = L.step(330, 150, np.hypot(f.x - 170, (f.y - 178) * 0.96))
    return k * (0.80 + 0.20 * vig)


SKIES = {}


def sky(name):
    def deco(fn):
        SKIES[name] = fn
        return fn
    return deco


def blob(x, y, cx, cy, rx, ry, turn=0.0):
    a = np.radians(turn)
    u, v = (x - cx) * np.cos(a) - (y - cy) * np.sin(a), (x - cx) * np.sin(a) + (y - cy) * np.cos(a)
    return np.exp(-((u / rx) ** 2 + (v / ry) ** 2))


def compose(f, o):
    """Stars, nebula, star, corona → finished picture (linear)."""
    base = L.gradient(o['space'], np.clip((f.x / PT_W + 1 - f.y / PT_H) / 2, 0, 1))
    half = min(1.5, f.S)
    neb, clear = nebula(o['nebula'], half)
    neb, clear = resize(neb, f.W, f.H), np.clip(resize(clear, f.W, f.H), 0, 1)
    # Fine grain in the clouds that the half-size volume can't hold.
    fine = L.fbm2(f.x / 5.5, f.y / 5.5, o['nebula']['seed'] + 300, 4, 0.6)
    neb = np.maximum(neb, 0) * (1 + 0.34 * fine)[..., None]
    img = base + star_field(f, o['seed'], o.get('stars', 1500), o.get('starlight', 1.0), o.get('crowd'))
    for s in o.get('far', []):
        img = cluster(f, img, *s)
    img = img * clear + neb * o.get('mist', 1.0)
    for s in o.get('near', []):
        img = bright_star(f, img, *s)
    img = img * calm(f, o)[..., None]
    c = corona(f, o['corona'])
    disc, ball = star(f, o['star'])
    arch = loops(f, o.get('loops', []), o['seed'] + 5)[..., None] * L.rgb(o['corona']['flame'][0]) * o.get('arch', 2.0)
    img = img * (1 - ball[..., None]) + c + disc * ball[..., None]
    img = img + arch * (0.25 + 0.75 * (1 - ball[..., None]))
    if 'diamond' in o:  # the last bead of sunlight between two mountains of the moon
        a, p = np.radians(o['diamond'][0]), o['diamond'][1]
        img = bright_star(f, img, STAR[0] + (STAR_R + 0.6) * np.cos(a), STAR[1] - (STAR_R + 0.6) * np.sin(a), p * 1.5, -0.12, 2.4, 47)
        r = np.hypot(f.x - STAR[0] - STAR_R * np.cos(a), f.y - STAR[1] + STAR_R * np.sin(a))
        img = img + L.rgb('#FFE8C8') * (p * (0.9 * np.exp(-(r / 3.4) ** 2) + 0.10 * np.exp(-r / 11)))[..., None]
    img = bloom(img, f.S, o.get('bloom', (0.16, 0.10, 0.06)))
    return film(img * o.get('exposure', 1.0), o.get('sat', 1.08))


LOOPS = [(71, 6.5, 9, 1.0), (27, 5.0, 11, 1.0)]


@sky('gold')
def gold():
    """A sun like ours, a plum and rose nebula, a cold blue light behind the clouds in the far corner."""
    def dust(x, y, z):
        return 0.92 * blob(x, y, 338, 120, 96, 62, 30) + 0.70 * blob(x, y, 330, 262, 110, 46, -14) + 0.42 * blob(x, y, 250, 60, 90, 34, 18)

    def gas(x, y, z):
        return 1.05 * blob(x, y, 318, 78, 135, 92, 28) + 0.75 * blob(x, y, 300, 270, 150, 62, -12) + 0.34 * blob(x, y, 160, 210, 150, 60, 30) + 0.05
    return dict(
        seed=11, stars=1500, space=[(0, '#0A060C'), (0.6, '#06060F'), (1, '#080C22')],
        nebula=dict(seed=21, size=96, warp=0.62, dust=dust, gas=gas, own=0.55, drift=0.7, gain=1.0, dirt='#8A5A48',
                    ramp=[(0, '#FF8A4A'), (0.28, '#E23E62'), (0.5, '#8E2F9C'), (0.75, '#3E4FE0'), (1, '#3FA6FF')],
                    lamps=[dict(at=STAR, hex='#FFAE68', power=0.55, fall=140, z=0.3), dict(at=(318, 42), hex='#6F9CFF', power=0.42, fall=58, z=0.75)]),
        far=[(318, 46, 15, 60, 0.9, 5)], near=[(299, 57, 0.9, 0.7, 1.0, 12), (232, 96, 0.35, -0.3), (196, 262, 0.22, 0.4)],
        star=dict(seed=5, ramp=[(0, '#6B1503'), (0.28, '#C93E06'), (0.52, '#FF8A1E'), (0.76, '#FFC95A'), (1, '#FFF3C8')], power=1.35, rim=('#FFC070', 1.0), spots=[(0.50, 0.785, 0.060, 0.42), (0.585, 0.735, 0.038, 0.32)]),
        corona=dict(seed=9, ramp=[(0, '#FFC27A'), (0.18, '#FF8A3C'), (0.5, '#E0482A'), (1, '#7A1F3C')], power=0.95, rays=0.85, fall=3.4, flame=('#FF8A3A', 1.5)),
        loops=LOOPS,
    )


@sky('red')
def red():
    """A red giant with cells as big as orbits, against cold teal gas."""
    def dust(x, y, z):
        return 0.98 * blob(x, y, 356, 214, 62, 120, 10) + 0.55 * blob(x, y, 352, 60, 60, 60)

    def gas(x, y, z):
        return 1.0 * blob(x, y, 330, 170, 110, 130, 20) + 0.62 * blob(x, y, 270, 60, 130, 50, 20) + 0.22 * blob(x, y, 180, 230, 150, 60, 20) + 0.04
    return dict(
        seed=31, stars=1400, space=[(0, '#0B0508'), (0.5, '#05070C'), (1, '#04141A')],
        nebula=dict(seed=57, size=104, warp=0.75, dust=dust, gas=gas, own=0.34, drift=0.9, gain=1.0, dirt='#5E4A44',
                    ramp=[(0, '#FF6A3A'), (0.25, '#B8324A'), (0.45, '#2F5E78'), (0.7, '#1C9AA0'), (1, '#6FF0D8')],
                    lamps=[dict(at=STAR, hex='#FF7A48', power=0.62, fall=150, z=0.3), dict(at=(330, 118), hex='#58E0D0', power=0.24, fall=66, z=0.8)]),
        far=[(330, 120, 13, 40, 0.8, 7)], near=[(322, 126, 0.75, 0.9, 0.9, 38), (214, 128, 0.32, -0.8), (262, 282, 0.25, 0.2)],
        star=dict(seed=41, cell=4.6, churn=0.85, base=0.44, ramp=[(0, '#2E0303'), (0.26, '#7E0F06'), (0.5, '#D2330F'), (0.74, '#FF7A33'), (1, '#FFD49A')], power=1.20, limb=0.42, rim=('#FF7A4A', 0.8), spots=[(0.55, 0.72, 0.09, 0.24)]),
        corona=dict(seed=44, ramp=[(0, '#FF8A5A'), (0.2, '#F04A2C'), (0.55, '#A31B2A'), (1, '#3C1028')], power=0.90, rays=0.6, fall=3.0, flame=('#FF5A30', 1.3)),
        loops=[(62, 9, 14, 0.9), (22, 5, 9, 0.8)], arch=1.6,
    )


@sky('blue')
def blue():
    """A hot blue star; its light turns the near dust electric, old gold gas glows far away."""
    def dust(x, y, z):
        return 0.80 * blob(x, y, 300, 96, 130, 40, 34) + 0.80 * blob(x, y, 345, 275, 80, 52, -20) + 0.40 * blob(x, y, 180, 150, 70, 26, 40)

    def gas(x, y, z):
        return 1.0 * blob(x, y, 325, 90, 120, 70, 30) + 0.80 * blob(x, y, 320, 262, 130, 70, -20) + 0.40 * blob(x, y, 170, 190, 160, 70, 35) + 0.05
    return dict(
        seed=61, stars=1700, space=[(0, '#040812'), (0.6, '#040614'), (1, '#0A0A20')],
        nebula=dict(seed=83, size=88, warp=0.66, dust=dust, gas=gas, own=0.50, drift=0.85, gain=1.0, dirt='#6A6E8E',
                    ramp=[(0, '#3FD8FF'), (0.3, '#2F74F5'), (0.55, '#4A32C8'), (0.78, '#B0487E'), (1, '#FFB45A')],
                    lamps=[dict(at=STAR, hex='#7CC0FF', power=0.60, fall=150, z=0.3), dict(at=(326, 66), hex='#FFC070', power=0.30, fall=52, z=0.8)]),
        far=[(322, 70, 14, 50, 0.8, 9, -0.2)], near=[(306, 74, 0.7, -0.5, 0.8, 24), (246, 122, 0.4, 0.9), (208, 268, 0.25, 0.7)],
        star=dict(seed=65, cell=10.5, base=0.56, ramp=[(0, '#0B2A9C'), (0.28, '#2367EC'), (0.52, '#5FB4FF'), (0.76, '#BFE8FF'), (1, '#FFFFFF')], power=1.25, rim=('#A8DCFF', 1.1), spots=[(0.56, 0.74, 0.05, 0.20)]),
        corona=dict(seed=69, ramp=[(0, '#CDEBFF'), (0.16, '#6FB8FF'), (0.5, '#2A62E8'), (1, '#1C2280')], power=0.92, rays=1.1, fall=3.2, flame=('#7CC8FF', 1.2)),
        loops=LOOPS, arch=1.6,
    )


@sky('violet')
def violet():
    """A pale rose star inside a big violet cloud."""
    def dust(x, y, z):
        return 0.95 * blob(x, y, 330, 60, 80, 90, 40) + 0.66 * blob(x, y, 300, 288, 150, 38, -8) + 0.50 * blob(x, y, 350, 190, 60, 40)

    def gas(x, y, z):
        return 1.05 * blob(x, y, 318, 82, 120, 100, 30) + 0.66 * blob(x, y, 310, 270, 150, 58, -8) + 0.28 * blob(x, y, 150, 200, 160, 70, 25) + 0.05
    return dict(
        seed=91, stars=1500, space=[(0, '#0C0412'), (0.6, '#080414'), (1, '#0C0824')],
        nebula=dict(seed=117, size=92, warp=0.7, dust=dust, gas=gas, own=0.55, drift=0.5, gain=1.0, dirt='#6A4A78',
                    ramp=[(0, '#FF7AB8'), (0.3, '#D03ABF'), (0.55, '#7A3AE8'), (0.8, '#4A6AFF'), (1, '#5FE0FF')],
                    lamps=[dict(at=STAR, hex='#FF9AD0', power=0.55, fall=150, z=0.3), dict(at=(312, 100), hex='#A98AFF', power=0.42, fall=60, z=0.75)]),
        far=[(312, 100, 16, 60, 0.9, 3)], near=[(286, 112, 0.7, 0.6, 0.8, 8), (232, 74, 0.35, 0.2), (250, 246, 0.25, 0.9)],
        star=dict(seed=95, cell=9, base=0.55, ramp=[(0, '#5C0C62'), (0.28, '#B32A9E'), (0.52, '#FF6FBE'), (0.76, '#FFB9DE'), (1, '#FFF5FB')], power=1.22, rim=('#FFB0E0', 1.0), spots=[(0.54, 0.755, 0.055, 0.3)]),
        corona=dict(seed=99, ramp=[(0, '#FFD0EC'), (0.16, '#FF7CC8'), (0.5, '#B033C8'), (1, '#3C1A80')], power=0.88, rays=0.9, fall=3.2, flame=('#FF7CC8', 1.2)),
        loops=LOOPS, arch=1.6,
    )


@sky('jade')
def jade():
    """A young, almost white star; green and turquoise gas like an aurora between the stars."""
    def dust(x, y, z):
        return 0.90 * blob(x, y, 320, 150, 130, 40, -30) + 0.60 * blob(x, y, 345, 60, 70, 40, 20) + 0.45 * blob(x, y, 300, 290, 120, 34)

    def gas(x, y, z):
        return 1.0 * blob(x, y, 320, 120, 130, 80, -24) + 0.60 * blob(x, y, 310, 260, 130, 60, -10) + 0.34 * blob(x, y, 170, 180, 160, 60, 35) + 0.05
    return dict(
        seed=121, stars=1500, space=[(0, '#050A08'), (0.6, '#040A10'), (1, '#04121C')],
        nebula=dict(seed=139, size=96, warp=0.7, dust=dust, gas=gas, own=0.42, drift=0.7, gain=1.0, dirt='#5A6A50',
                    ramp=[(0, '#E8E04A'), (0.28, '#4FD06A'), (0.52, '#12A08A'), (0.78, '#1F62B8'), (1, '#6A7CFF')],
                    lamps=[dict(at=STAR, hex='#F0F0A0', power=0.46, fall=150, z=0.3), dict(at=(316, 96), hex='#6FF0C8', power=0.36, fall=58, z=0.78)]),
        far=[(316, 96, 15, 50, 0.8, 13)], near=[(334, 84, 0.7, 0.4, 0.8, 30), (238, 112, 0.35, -0.6), (214, 258, 0.25, 0.5)],
        star=dict(seed=125, cell=10, base=0.60, ramp=[(0, '#7A4206'), (0.28, '#DB9222'), (0.52, '#FFCF63'), (0.76, '#FFF0C0'), (1, '#FFFFFA')], power=1.22, rim=('#FFF0C8', 1.0), spots=[(0.52, 0.77, 0.055, 0.36)]),
        corona=dict(seed=129, ramp=[(0, '#FFF2CC'), (0.14, '#FFD873'), (0.42, '#8FB050'), (1, '#0C6A5E')], power=0.84, rays=0.9, fall=3.2, flame=('#FFDC90', 1.2)),
        loops=LOOPS, arch=1.5,
    )


@sky('eclipse')
def eclipse():
    """A total eclipse: a dark moon, the white corona streaming out behind it, one diamond of sunlight."""
    def dust(x, y, z):
        return 0.80 * blob(x, y, 330, 80, 120, 50, 26) + 0.50 * blob(x, y, 330, 280, 120, 40, -12)

    def gas(x, y, z):
        return 0.75 * blob(x, y, 320, 80, 140, 80, 26) + 0.45 * blob(x, y, 310, 270, 150, 60, -12) + 0.20 * blob(x, y, 170, 200, 160, 70, 30) + 0.04
    return dict(
        seed=151, stars=2100, starlight=1.15, space=[(0, '#07080C'), (0.6, '#05070F'), (1, '#0A1024')],
        nebula=dict(seed=163, size=96, warp=0.6, dust=dust, gas=gas, own=0.42, drift=0.5, gain=1.0, dirt='#6A6470',
                    ramp=[(0, '#FFC890'), (0.3, '#A87890'), (0.55, '#4F5C9C'), (0.8, '#3470B8'), (1, '#7CC0E8')],
                    lamps=[dict(at=STAR, hex='#FFE6C8', power=0.50, fall=150, z=0.3), dict(at=(314, 60), hex='#8CB4FF', power=0.30, fall=58, z=0.75)]),
        far=[(314, 60, 15, 50, 0.8, 23)], near=[(292, 70, 0.6, 0.6, 0.7, 16), (240, 110, 0.35, -0.4), (228, 270, 0.25, 0.3)],
        star=dict(seed=155, ramp=[(0, '#000000'), (1, '#111111')], moon='#0B0B10', rim=('#FFD9B0', 0.55)),
        corona=dict(seed=159, ramp=[(0, '#FFFAF0'), (0.12, '#FFE9CC'), (0.4, '#C9B8C8'), (1, '#5A6AA0')], power=1.25, rays=1.5, fall=2.9, flame=('#FF7A9A', 0.9)),
        loops=[(66, 3.0, 6, 0.9), (24, 2.6, 5, 0.9)], arch=1.8, diamond=(47, 3.2),
    )


def render(name, scale):
    f = Frame(scale)
    return compose(f, SKIES[name]())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--out', default=None)
    ap.add_argument('--scale', type=float, default=2.6)
    ap.add_argument('--kb', type=int, default=92)
    a = ap.parse_args()
    for name in a.names or SKIES:
        t = time.time()
        img = render(name, a.scale)
        lum = L.luminance(img)
        zone = lambda x0, y0, x1, y1: float(np.percentile(lum[int(y0 * a.scale):int(y1 * a.scale), int(x0 * a.scale):int(x1 * a.scale)], 97))
        print(f'{name}: light behind title {zone(18, 14, 200, 84):.3f}, date {zone(225, 14, 340, 34):.3f}, names {zone(18, 90, 336, 190):.3f}, weather {zone(150, 290, 336, 306):.3f} (0.09 is the most small text can take)')
        path, size, q = L.save(img, f'orbit-sky-{name}.jpg', a.kb, a.out, seed=3, grain=0.45)
        print(f'{path}  {size / 1000:.0f} KB  q {q:.2f}  {time.time() - t:.0f} s')


if __name__ == '__main__':
    main()
