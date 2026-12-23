"""Shared helpers for the widget's background pictures. numpy + Pillow only, all formulas our own.

Pictures are painted in linear light as float arrays (H, W, 3) and only become 8-bit sRGB when saved.
Coordinates in the scene files are widget points (352 × 351); `S` is pixels per point.
"""
import io
import os

import numpy as np
from PIL import Image, ImageDraw

PT_W, PT_H = 352, 351
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')


# ---------------------------------------------------------------- colour

def to_lin(c):
    c = np.asarray(c, np.float32)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4).astype(np.float32)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055).astype(np.float32)


def rgb(hex_):
    """'#1A2B3C' → linear RGB."""
    h = hex_.lstrip('#')
    return to_lin(np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255)


_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], np.float32)
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]], np.float32)
_I1, _I2 = np.linalg.inv(_M1), np.linalg.inv(_M2)


def to_oklab(c):
    return np.cbrt(np.maximum(c, 0) @ _M1.T) @ _M2.T


def from_oklab(c):
    return np.maximum(((c @ _I2.T) ** 3) @ _I1.T, 0).astype(np.float32)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def step(a, b, x):
    """0 at a, 1 at b, eased."""
    return smooth((x - a) / (b - a))


def gradient(stops, t):
    """Smooth colour ramp mixed in OKLab. stops: [(position, '#hex'), …]; t: any array → (…, 3) linear."""
    p = np.array([s[0] for s in stops], np.float64)
    lab = np.stack([to_oklab(rgb(s[1])) for s in stops]).astype(np.float64)
    t = np.asarray(t, np.float64)
    # Monotone cubic (Fritsch–Carlson) per channel, so the ramp has no visible kinks at the stops.
    out = np.empty(t.shape + (3,), np.float32)
    h = np.diff(p)
    i = np.clip(np.searchsorted(p, t, 'right') - 1, 0, len(p) - 2)
    u = np.clip((t - p[i]) / h[i], 0, 1)
    for c in range(3):
        y = lab[:, c]
        d = np.diff(y) / h
        m = np.empty(len(p))
        m[0], m[-1] = d[0], d[-1]
        if len(p) > 2:
            same = d[:-1] * d[1:] > 0
            w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]
            with np.errstate(divide='ignore', invalid='ignore'):
                hm = (w1 + w2) / (w1 / d[:-1] + w2 / d[1:])
            m[1:-1] = np.where(same, hm, 0)
        u2, u3 = u * u, u * u * u
        out[..., c] = (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h[i] * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h[i] * m[i + 1]
    return from_oklab(out)


def luminance(lin):
    return lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)


# ---------------------------------------------------------------- noise

def _tables(seed):
    r = np.random.default_rng(seed)
    return r.permutation(512).astype(np.int32), r.random(512) * 2 * np.pi, r.random(512).astype(np.float32) * 2 - 1


def noise1(x, seed=0):
    """Smooth 1D value noise, about −1…1, one feature per unit."""
    _, _, v = _tables(seed)
    i = np.floor(x).astype(np.int64)
    f = (x - i).astype(np.float32)
    f = f * f * f * (f * (f * 6 - 15) + 10)
    return v[i & 511] * (1 - f) + v[(i + 1) & 511] * f


def fbm1(x, seed=0, octaves=4, gain=0.5):
    out, a, n = 0, 1.0, 0
    for k in range(octaves):
        out = out + a * noise1(x * 2 ** k + 17.3 * k, seed + k)
        n += a
        a *= gain
    return out / n


def noise2(x, y, seed=0):
    """Gradient noise, about −1…1, one feature per unit."""
    p, ang, _ = _tables(seed)
    gx, gy = np.cos(ang).astype(np.float32), np.sin(ang).astype(np.float32)
    x0, y0 = np.floor(x), np.floor(y)
    fx, fy = (x - x0).astype(np.float32), (y - y0).astype(np.float32)
    xi, yi = x0.astype(np.int64), y0.astype(np.int64)
    del x0, y0
    u = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
    v = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    a, b = p[xi & 511], p[(xi + 1) & 511]
    y0i, y1i = yi & 511, (yi + 1) & 511

    def corner(q, yy, dx, dy):
        h = p[(q + yy) & 511]
        return gx[h] * dx + gy[h] * dy
    top = corner(a, y0i, fx, fy) * (1 - u) + corner(b, y0i, fx - 1, fy) * u
    bot = corner(a, y1i, fx, fy - 1) * (1 - u) + corner(b, y1i, fx - 1, fy - 1) * u
    return (top * (1 - v) + bot * v) * 1.5


def fbm2(x, y, seed=0, octaves=5, gain=0.5, lac=2.03):
    out, a, n = 0, 1.0, 0
    for k in range(octaves):
        out = out + a * noise2(x * lac ** k + 11.7 * k, y * lac ** k - 7.1 * k, seed + k)
        n += a
        a *= gain
    return out / n


# ---------------------------------------------------------------- filters

def blur(img, sigma, sy=None):
    """Gaussian blur (sigma in pixels; sy = vertical sigma) with mirrored edges."""
    sx, sy = float(sigma), float(sigma if sy is None else sy)
    if sx <= 0 and sy <= 0:
        return img
    a = img if img.ndim == 3 else img[..., None]
    H, W = a.shape[:2]
    py, px = min(H - 1, int(3 * sy) + 2), min(W - 1, int(3 * sx) + 2)
    b = np.pad(a, ((py, py), (px, px), (0, 0)), mode='symmetric')
    fy = np.fft.fftfreq(b.shape[0])[:, None]
    fx = np.fft.rfftfreq(b.shape[1])[None, :]
    k = np.exp(-2 * np.pi ** 2 * ((fy * sy) ** 2 + (fx * sx) ** 2)).astype(np.float32)
    out = np.empty_like(a, np.float32)
    for c in range(a.shape[2]):
        out[..., c] = np.fft.irfft2(np.fft.rfft2(b[..., c]) * k, s=b.shape[:2])[py:py + H, px:px + W]
    return out if img.ndim == 3 else out[..., 0]


def sample(img, x, y):
    """Bilinear lookup with clamped edges; x, y in pixels."""
    H, W = img.shape[:2]
    x, y = np.clip(x, 0, W - 1.001), np.clip(y, 0, H - 1.001)
    xi, yi = x.astype(np.int32), y.astype(np.int32)
    fx, fy = (x - xi).astype(np.float32), (y - yi).astype(np.float32)
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    return (img[yi, xi] * (1 - fx) + img[yi, xi + 1] * fx) * (1 - fy) + (img[yi + 1, xi] * (1 - fx) + img[yi + 1, xi + 1] * fx) * fy


def over(img, color, alpha):
    """Paint `color` (linear RGB or image) over img with an alpha map."""
    a = alpha[..., None] if alpha.ndim == 2 else alpha
    return img * (1 - a) + color * a


# ---------------------------------------------------------------- shapes

class Shapes:
    """Anti-aliased masks from polygons in points: drawn 4× larger with Pillow, then averaged."""
    AA = 4

    def __init__(self, W, H, scale):
        self.W, self.H, self.k = W, H, scale * self.AA
        self.im = Image.new('L', (W * self.AA, H * self.AA), 0)
        self.d = ImageDraw.Draw(self.im)

    def _p(self, pts):
        return [(x * self.k, y * self.k) for x, y in pts]

    def poly(self, pts, v=255):
        self.d.polygon(self._p(pts), fill=v)
        return self

    def ellipse(self, cx, cy, rx, ry=None, v=255):
        ry = rx if ry is None else ry
        self.d.ellipse([(cx - rx) * self.k, (cy - ry) * self.k, (cx + rx) * self.k, (cy + ry) * self.k], fill=v)
        return self

    def rect(self, x, y, w, h, v=255, r=0):
        box = [x * self.k, y * self.k, (x + w) * self.k - 1, (y + h) * self.k - 1]
        if r:
            self.d.rounded_rectangle(box, r * self.k, fill=v)
        else:
            self.d.rectangle(box, fill=v)
        return self

    def line(self, pts, width, v=255, caps=True):
        self.d.line(self._p(pts), fill=v, width=max(1, int(round(width * self.k))), joint='curve')
        if caps:
            for x, y in (pts[0], pts[-1]):
                self.ellipse(x, y, width / 2, v=v)
        return self

    def mask(self):
        a = np.asarray(self.im, np.float32).reshape(self.H, self.AA, self.W, self.AA).mean((1, 3)) / 255
        return a


def curve(pts, n=16):
    """Catmull–Rom through the points → dense polyline."""
    p = [pts[0], *pts, pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        (x0, y0), (x1, y1), (x2, y2), (x3, y3) = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            a, b, c, d = -t + 2 * t * t - t ** 3, 2 - 5 * t * t + 3 * t ** 3, t + 4 * t * t - 3 * t ** 3, -t * t + t ** 3
            out.append(((a * x0 + b * x1 + c * x2 + d * x3) / 2, (a * y0 + b * y1 + c * y2 + d * y3) / 2))
    out.append(pts[-1])
    return out


# ---------------------------------------------------------------- saving

def _tables_for(scale):
    """Quantisation tables that spend their bits on smooth gradients (no banding in dark skies)."""
    u, v = np.meshgrid(np.arange(8), np.arange(8))
    r2 = (u * u + v * v).astype(np.float64)
    lum = 3.0 + 1.35 * r2 ** 0.72
    chr_ = 4.0 + 3.1 * r2 ** 0.72
    # Pillow takes the 64 values in natural (row) order.
    return [np.clip(np.round(t * scale), 1, 255).astype(int).ravel().tolist() for t in (lum, chr_)]


def encode(img8, scale):
    b = io.BytesIO()
    Image.fromarray(img8).save(b, 'JPEG', qtables=_tables_for(scale), subsampling=2, optimize=True, progressive=True)
    return b.getvalue()


def finish(lin, seed=1, grain=0.55):
    """Linear float image → 8-bit sRGB with a touch of noise, so gradients never band."""
    s = to_srgb(lin) * 255
    r = np.random.default_rng(seed)
    n = r.normal(0, grain, s.shape[:2]).astype(np.float32)[..., None] + (r.random(s.shape, np.float32) - 0.5) * 0.9
    return np.clip(np.round(s + n), 0, 255).astype(np.uint8)


def save(lin, name, max_kb=128, out=None, seed=1, grain=0.55, size=None):
    """Saves art/<name> as the best JPEG that fits in max_kb. Returns (path, bytes, scale)."""
    img = finish(lin, seed, grain)
    if size and size != (img.shape[1], img.shape[0]):
        img = np.asarray(Image.fromarray(img).resize(size, Image.LANCZOS))
    lo, hi = 0.35, 12.0
    data = encode(img, lo)
    if len(data) > max_kb * 1000:
        for _ in range(9):
            mid = (lo * hi) ** 0.5
            d = encode(img, mid)
            if len(d) > max_kb * 1000:
                lo = mid
            else:
                hi, data = mid, d
        scale = hi
    else:
        scale = lo
    path = os.path.join(out or ART, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(data)
    return path, len(data), scale
