"""From rendered light to a .jpg for the phone: average the passes, bloom, tone curve, grading, size limit.
numpy + Pillow only."""
import io

import numpy as np
from PIL import Image

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)


def blur(a, r):
    """Gaussian, by three box blurs with a fractional radius. a: (H, W, C) float."""
    if r <= 0:
        return a
    x = a.astype(np.float32)
    half = (np.sqrt(4 * r * r + 1) - 1) / 2  # three boxes of width 2h+1 have the variance h(h+1)
    k = int(half)
    e = half - k
    for ax in (0, 1):
        n = x.shape[ax]
        for _ in range(3):
            pad = [(k + 2, k + 2) if q == ax else (0, 0) for q in range(3)]
            c = np.cumsum(np.pad(x, pad, mode='edge').astype(np.float64), axis=ax)
            t = lambda i: np.take(c, np.arange(i, i + n), axis=ax)
            inner = t(2 * k + 2) - t(1)
            outer = t(2 * k + 3) - t(0)
            x = ((inner * (1 - e) + outer * e) / (2 * k + 1 + 2 * e)).astype(np.float32)
    return x


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def small_blur(a, r):
    """Wide blurs at a fraction of the size."""
    f = max(1, int(r / 6))
    if f == 1:
        return blur(a, r)
    h, w = a.shape[:2]
    H, W = -(-h // f) * f, -(-w // f) * f
    p = np.pad(a, ((0, H - h), (0, W - w), (0, 0)), mode='edge').reshape(H // f, f, W // f, f, -1).mean((1, 3))
    p = blur(p, r / f)
    yy = np.clip((np.arange(h) + 0.5) / f - 0.5, 0, p.shape[0] - 1.001)
    xx = np.clip((np.arange(w) + 0.5) / f - 0.5, 0, p.shape[1] - 1.001)
    y0, x0 = yy.astype(int), xx.astype(int)
    fy, fx = (yy - y0)[:, None, None].astype(np.float32), (xx - x0)[None, :, None].astype(np.float32)
    top = p[y0][:, x0] * (1 - fx) + p[y0][:, x0 + 1] * fx
    bot = p[y0 + 1][:, x0] * (1 - fx) + p[y0 + 1][:, x0 + 1] * fx
    return top * (1 - fy) + bot * fy


def bloom(x, amount=0.12, knee=1.0, radii=(3, 9, 26, 70), weights=(0.4, 0.3, 0.2, 0.1), tint=(1, 1, 1), top=12.0):
    """Light that spills over around everything brighter than `knee`."""
    k = x.shape[1] / 1056
    lum = x.max(-1, keepdims=True)
    hi = np.minimum(x * np.clip((lum - knee) / np.maximum(lum, 1e-6), 0, 1), top)
    g = sum(w * small_blur(hi, r * k) for r, w in zip(radii, weights))
    return x + amount * g * np.array(tint, np.float32)


# AgX, as in Blender, by the polynomial of Benjamin Wrensch (MIT licence).
_IN = np.array([[0.842479062253094, 0.0784335999999992, 0.0792237451477643], [0.0423282422610123, 0.878468636469772, 0.0791661274605434], [0.0423756549057051, 0.0784336, 0.879142973793104]], np.float32)
_OUT = np.array([[1.19687900512017, -0.0980208811401368, -0.0990297440797205], [-0.0528968517574562, 1.15190312990417, -0.0989611768448433], [-0.0529716355144438, -0.0980434501171241, 1.15107367264116]], np.float32)


def agx(x, exposure=0.0, slope=1.0, power=1.0, sat=1.0):
    x = np.maximum(x * 2 ** exposure, 0) @ _IN.T
    x = np.clip((np.log2(np.maximum(x, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0, 1)
    x2, x4 = x * x, (x * x) ** 2
    y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232
    y = np.maximum(y * slope, 0) ** power
    l = (y * LUMA).sum(-1, keepdims=True)
    y = l + (y - l) * sat
    return np.clip(np.maximum(y, 0) @ _OUT.T, 0, 1)  # display values: already sRGB-encoded


def to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((np.maximum(c, 0) + 0.055) / 1.055) ** 2.4).astype(np.float32)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055).astype(np.float32)


def grid(h, w):
    """Widget points of every pixel's middle."""
    return ((np.arange(w) + 0.5) * 352 / w)[None, :].astype(np.float32), ((np.arange(h) + 0.5) * 351 / h)[:, None].astype(np.float32)


def shade(y, spots):
    """Darkens soft ovals: (x, y, rx, ry, amount) in widget points."""
    h, w = y.shape[:2]
    X, Y = grid(h, w)
    for cx, cy, rx, ry, a in spots:
        y = y * (1 - a * np.exp(-((X - cx) / rx) ** 2 - ((Y - cy) / ry) ** 2))[..., None]
    return y


def to_jpeg(y, limit=150 * 1024, best=93, chroma=2, seed=1):
    """display values → bytes under the limit, with a trace of noise so dark gradients don't band."""
    y = np.clip(y, 0, 1) * 255
    y = y + np.random.default_rng(seed).uniform(-0.5, 0.5, y.shape[:2] + (1,))
    im = Image.fromarray(np.clip(y + 0.5, 0, 255).astype(np.uint8))
    for q in range(best, 40, -1):
        b = io.BytesIO()
        im.save(b, 'JPEG', quality=q, optimize=True, progressive=True, subsampling=chroma)
        if b.tell() <= limit:
            return b.getvalue(), q
    raise SystemExit('picture too detailed for the limit')


def contrast(y, hexes=('#FFFFFF',), box=None):
    """Lowest WCAG contrast of text colours over a region (x0, y0, x1, y1 in points), over 97% of its pixels."""
    h, w = y.shape[:2]
    x0, y0, x1, y1 = box
    p = y[int(y0 * h / 351):int(y1 * h / 351), int(x0 * w / 352):int(x1 * w / 352)]
    l = np.quantile((to_lin(p) * LUMA).sum(-1), 0.97)
    out = []
    for q in hexes:
        t = (to_lin(np.array([int(q[i:i + 2], 16) / 255 for i in (1, 3, 5)])) * LUMA).sum()
        out.append(round(float((max(t, l) + 0.05) / (min(t, l) + 0.05)), 1))
    return out
