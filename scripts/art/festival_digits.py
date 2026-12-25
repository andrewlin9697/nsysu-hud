"""The digits 0 to 9 written into the night with a sparkler, for the year above the fireworks: art/fest-digit-*.png.
Transparent, so they work over any picture and in any year."""
import io
import os

import numpy as np
from PIL import Image

import festival_post as P
from festival_night import S, Light

W, H = 60, 90      # one picture, in widget points
OX, OY = 10, 11    # where the 40 × 68 digit starts


def line(p, q):
    return np.linspace(p, q, 200)


def bez(a, b, c, d):
    t = np.linspace(0, 1, 300)[:, None]
    a, b, c, d = (np.array(v, float) for v in (a, b, c, d))
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d


def arc(cx, cy, rx, ry, a, b):
    """Degrees, clockwise from the right."""
    t = np.radians(np.linspace(a, b, 400))
    return np.stack([cx + rx * np.cos(t), cy + ry * np.sin(t)], 1)


SIX = [bez((31, 3), (15, 12), (3, 31), (3, 48)), arc(20, 48, 17, 18.5, 180, 540)]
DIGITS = {
    '0': [arc(20, 34, 17, 32, -90, 270)],
    '1': [line((8, 15), (22, 3)), line((22, 3), (22, 66))],
    '2': [arc(20, 19, 16, 16.5, 190, 395), bez((33.1, 28.5), (28, 37), (12, 50), (4, 65)), line((4, 65), (37, 65))],
    '3': [arc(19, 18.5, 14.5, 15.5, 205, 450), arc(19, 50, 17, 16, 270, 515)],
    '4': [line((29, 66), (29, 3)), line((29, 3), (3, 47)), line((3, 47), (38, 47))],
    '5': [line((34, 4), (10, 4)), line((10, 4), (6, 33)), arc(19, 45.5, 17, 20, 218, 505)],
    '6': SIX,
    '7': [line((4, 4), (37, 4)), bez((37, 4), (28, 22), (18, 44), (15, 66))],
    '8': [arc(20, 18.5, 14, 15.5, 90, 450), arc(20, 50, 17, 16, 270, 630)],
    '9': [np.array([40, 68]) - p for p in SIX],
}


def digit(ch):
    r = np.random.default_rng(40 + int(ch))
    core, sparks = Light(W, H), Light(W, H)
    path = np.concatenate(DIGITS[ch])
    step = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    n = int(step[-1] * 14)
    at = np.linspace(0, step[-1], n)
    p = np.stack([np.interp(at, step, path[:, k]) for k in (0, 1)], 1) + (OX, OY)
    for k in range(5):  # the wire is never quite steady
        w = sum(np.sin(at * f + r.uniform(0, 6.28)) * a for f, a in ((0.13, 0.42), (0.31, 0.30), (0.9, 0.16)))
        z = sum(np.sin(at * f + r.uniform(0, 6.28)) * a for f, a in ((0.11, 0.42), (0.37, 0.30), (0.8, 0.16)))
        core.add(p[:, 0] + w * (k > 0), p[:, 1] + z * (k > 0), np.array([1.0, 0.86, 0.58])[None] * (r.gamma(3, 1 / 3, n) * (2.6 if k == 0 else 1.2))[:, None])
    m = int(step[-1] * 9)
    o = p[r.integers(0, n, m)] + r.normal(0, 0.4, (m, 2))
    a = r.uniform(0, 2 * np.pi, m)
    L = 0.8 + r.exponential(3.6, m)
    t = np.linspace(0, 1, 60)[None]
    b = r.exponential(0.55, m)[:, None]
    x = o[:, :1] + np.cos(a)[:, None] * L[:, None] * t
    y = o[:, 1:] + np.sin(a)[:, None] * L[:, None] * t + 0.10 * L[:, None] * t * t
    hot = np.array([1.0, 0.70, 0.30]) * (1 - t[..., None]) + np.array([1.0, 0.42, 0.10]) * t[..., None]
    sparks.add(x, y, hot * (b * L[:, None] / 9 * (1 - 0.7 * t))[..., None])
    for i in np.where(r.random(m) < 0.22)[0]:  # some end in a tiny star
        q = r.uniform(0, 2 * np.pi, 5)
        u = np.linspace(0, 1, 14)[None]
        l = r.uniform(0.6, 1.7, 5)[:, None]
        sparks.add(x[i, -1] + np.cos(q)[:, None] * l * u, y[i, -1] + np.sin(q)[:, None] * l * u, np.array([1.0, 0.80, 0.46])[None, None] * (0.55 * (1 - 0.6 * u) * np.ones((5, 1)))[..., None])
    c, s = core.picture(1.9), sparks.picture(0.7)
    e = c * 2.6 + s + 0.95 * P.blur(c, 6) * np.array([1, 0.62, 0.26]) + 1.5 * P.blur(c, 17) * np.array([1, 0.42, 0.12])
    h, w = e.shape[:2]
    X, Y = (np.arange(w)[None] + 0.5) / 3, (np.arange(h)[:, None] + 0.5) / 3
    edge = np.clip(np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)) / 6, 0, 1)
    edge = (edge * edge * (3 - 2 * edge))[..., None]
    e = P.to_srgb(1 - np.exp(-1.5 * e * edge))
    dark = np.clip(P.blur(np.minimum(c.max(-1, keepdims=True), 1), 11) * 1.5, 0, 0.42) * edge  # a little shade behind the light
    alpha = 1 - (1 - e.max(-1, keepdims=True)) * (1 - dark)
    out = np.concatenate([np.where(alpha > 1e-3, e / np.maximum(alpha, 1e-3), 0), alpha], -1)
    im = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').resize((156, 234), Image.LANCZOS)
    q = np.asarray(im).astype(np.int32)
    rgb = np.clip((q[..., :3] + 8) // 16 * 16, 0, 255)  # fewer shades, half the bytes
    a8 = np.clip((q[..., 3:] + 4) // 8 * 8, 0, 255)
    rgb = np.where(a8 < 4, 0, rgb)
    return Image.fromarray(np.concatenate([rgb, a8], -1).astype(np.uint8), 'RGBA')


def save(art, version):
    total = 0
    for ch in DIGITS:
        b = io.BytesIO()
        digit(ch).save(b, 'PNG', optimize=True)
        open(os.path.join(art, f'fest-digit-{ch}-{version}.png'), 'wb').write(b.getvalue())
        total += b.tell()
    print(f'10 digits, {total // 1024} KB')
