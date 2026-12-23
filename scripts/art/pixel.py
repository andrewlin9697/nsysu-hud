"""A tiny pixel-art toolkit: shapes with quantised light, part outlines, ASCII stamps.

Everything is drawn at art-pixel size (one cell = 2 pt = 6 screen pixels on the phone) and enlarged
with whole-number scaling at the very end, so nothing is ever blurred. The light always comes from
the upper left. Needs numpy and Pillow.
"""
import numpy as np
from PIL import Image

INK = '#140A26'  # outline: nearly black, slightly violet
LIGHT = np.array([-0.52, -0.66, 0.54])
LIGHT = LIGHT / np.linalg.norm(LIGHT)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47


def rgb(c):
    if isinstance(c, str):
        c = c.lstrip('#')
        return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
    return np.array(c, np.float32)


def mix(a, b, t):
    return rgb(a) * (1 - t) + rgb(b) * t


def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x + 0.5, y + 0.5


def shift(m, dx, dy, fill=False):
    out = np.full_like(m, fill)
    h, w = m.shape
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    out[yd, xd] = m[ys, xs]
    return out


def grow(m, diagonal=False):
    out = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
    if diagonal:
        out |= shift(m, 1, 1) | shift(m, -1, 1) | shift(m, 1, -1) | shift(m, -1, -1)
    return out


def edge(m):
    """Pixels of m that touch the outside."""
    return m & ~(shift(m, 1, 0) & shift(m, -1, 0) & shift(m, 0, 1) & shift(m, 0, -1))


def inset(m):
    return m & ~edge(m)


def curve(points, n=240):
    """Smooth path through the points (Catmull-Rom); every point may carry extra values (radius…)."""
    p = np.array(points, np.float32)
    if len(p) == 2:
        t = np.linspace(0, 1, n)[:, None]
        return p[0] * (1 - t) + p[1] * t
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    seg = len(p) - 3
    out = []
    for i in range(seg):
        t = np.linspace(0, 1, max(8, n // seg), endpoint=i == seg - 1)[:, None]
        a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out)


class Pix:
    """An RGBA picture at art-pixel size."""

    def __init__(self, w, h, bg=None):
        self.w, self.h = w, h
        self.c = np.zeros((h, w, 3), np.float32)
        self.a = np.zeros((h, w), np.float32)
        if bg is not None:
            self.c[:] = rgb(bg)
            self.a[:] = 1
        self.x, self.y = grid(w, h)

    # ------------------------------------------------------------ masks

    def ellipse(self, cx, cy, rx, ry=None, rot=0.0):
        ry = rx if ry is None else ry
        dx, dy = self.x - cx, self.y - cy
        if rot:
            c, s = np.cos(rot), np.sin(rot)
            dx, dy = dx * c + dy * s, -dx * s + dy * c
        return (dx / rx) ** 2 + (dy / ry) ** 2 <= 1

    def box(self, x0, y0, x1, y1, cut=0):
        m = (self.x > x0) & (self.x < x1) & (self.y > y0) & (self.y < y1)
        if cut:
            for ex, ey in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
                m &= ~((np.abs(self.x - ex) + np.abs(self.y - ey)) < cut + 0.01)
        return m

    def poly(self, pts):
        m = np.zeros((self.h, self.w), bool)
        n = len(pts)
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if y1 == y2:
                continue
            hit = ((self.y > min(y1, y2)) & (self.y <= max(y1, y2)))
            m ^= hit & (self.x > x1 + (self.y - y1) * (x2 - x1) / (y2 - y1))
        return m

    # ------------------------------------------------------------ light

    def lit(self, nx, ny, nz=None):
        r2 = np.clip(nx ** 2 + ny ** 2, 0, 1)
        nz = np.sqrt(1 - r2) if nz is None else nz
        return nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]

    def bevel(self, m, r=3.0, flat=0.62):
        """Light on a flat shape with rounded edges r pixels wide."""
        d = np.full((self.h, self.w), 0.0, np.float32)
        gx, gy = np.zeros_like(d), np.zeros_like(d)
        inner = m.copy()
        oy, ox = np.nonzero(grow(m, True) & ~m)
        if not len(oy):
            return np.where(m, flat, 0)
        ys, xs = np.nonzero(m)
        for y0, x0 in zip(ys, xs):
            dx, dy = ox - x0, oy - y0
            q = dx * dx + dy * dy
            k = q.argmin()
            dist = np.sqrt(q[k])
            d[y0, x0] = dist
            gx[y0, x0], gy[y0, x0] = dx[k] / dist, dy[k] / dist
        t = np.clip(1 - (d - 0.5) / r, 0, 1)
        side = (gx * LIGHT[0] + gy * LIGHT[1]) * t
        if r > 3.4:  # wide bevels: soften the creases where the nearest edge changes
            n = sum(shift(m, i, j).astype(np.float32) for i in (-1, 0, 1) for j in (-1, 0, 1))
            v = np.where(m, side, 0).astype(np.float32)
            side = sum(shift(v, i, j, 0.0) for i in (-1, 0, 1) for j in (-1, 0, 1)) / np.maximum(n, 1)
        return np.where(inner, flat + side * 0.62, 0)

    # ------------------------------------------------------------ paint

    def paint(self, m, ramp, light=None, steps=None, sep=INK, dither=0.0, alpha=1.0, rim=None):
        """Fills mask m. ramp runs dark → bright; light (0–1) picks the shade. sep: 1px line around
        the part where it lies on top of something else."""
        m = m.astype(bool)
        if sep is not None:
            ring = grow(m) & ~m & (self.a > 0)
            self.c[ring] = rgb(sep)
        cols = [rgb(x) for x in (ramp if isinstance(ramp, (list, tuple)) else [ramp])]
        n = len(cols)
        if light is None:
            idx = np.zeros((self.h, self.w), int)
        else:
            v = light + (np.tile(BAYER, (self.h // 4 + 1, self.w // 4 + 1))[:self.h, :self.w] * dither if dither else 0)
            if steps is None:
                steps = np.linspace(0.18, 0.9, n + 1)[1:-1]
            idx = np.zeros((self.h, self.w), int)
            for s in steps:
                idx += v > s
            idx = np.clip(idx, 0, n - 1)
        table = np.array(cols)
        col = table[idx]
        if rim is not None:
            e = m & ~shift(m, 0, 1) | m & ~shift(m, 1, 0)
            col = np.where((e & m)[..., None], rgb(rim), col)
        if alpha >= 1:
            self.c[m] = col[m]
            self.a[m] = 1
        else:
            base = self.a[m]
            self.c[m] = np.where(base[:, None] > 0, self.c[m] * (1 - alpha) + col[m] * alpha, col[m])
            self.a[m] = base + (1 - base) * alpha
        return m

    def ball(self, cx, cy, rx, ry=None, ramp=None, rot=0.0, clip=None, **k):
        ry = rx if ry is None else ry
        m = self.ellipse(cx, cy, rx, ry, rot)
        nx, ny = (self.x - cx) / rx, (self.y - cy) / ry
        if clip is not None:
            m = m & clip
        return self.paint(m, ramp, self.lit(nx, ny), **k)

    def tube(self, pts, ramp, k=1.0, squash=1.0, **kw):
        """A round tube along (x, y, radius) points. Returns (mask, t) with t = position along it."""
        p = curve(pts)
        best = np.full((self.h, self.w), 1e9, np.float32)
        nx, ny, tt = np.zeros_like(best), np.zeros_like(best), np.zeros_like(best)
        for i, (px, py, r) in enumerate(p):
            r = max(r, 0.35)
            dx, dy = (self.x - px) / r, (self.y - py) / r
            q = dx * dx + dy * dy
            hit = q < best
            best = np.where(hit, q, best)
            nx, ny, tt = np.where(hit, dx, nx), np.where(hit, dy, ny), np.where(hit, i / (len(p) - 1), tt)
        m = best <= 1
        self.paint(m, ramp, self.lit(np.clip(nx, -1, 1), np.clip(ny, -1, 1) * squash) * k, **kw)
        return m, tt, nx, ny

    def flat(self, m, color, alpha=1.0):
        return self.paint(m, [color], sep=None, alpha=alpha)

    def dots(self, pts, color, alpha=1.0):
        m = np.zeros((self.h, self.w), bool)
        for x, y in pts:
            if 0 <= int(x) < self.w and 0 <= int(y) < self.h:
                m[int(y), int(x)] = True
        return self.flat(m, color, alpha)

    def line(self, x0, y0, x1, y1, color, alpha=1.0):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        return self.dots([(round(x0 + (x1 - x0) * i / max(1, n - 1)), round(y0 + (y1 - y0) * i / max(1, n - 1))) for i in range(n)], color, alpha)

    def stamp(self, rows, x, y, pal, flip=False):
        """ASCII art: one character per pixel, '.' and ' ' are see-through."""
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, ch in enumerate(row):
                if ch in '. ' or ch not in pal:
                    continue
                xx, yy = x + i, y + j
                if 0 <= xx < self.w and 0 <= yy < self.h:
                    self.c[yy, xx] = rgb(pal[ch])
                    self.a[yy, xx] = 1

    def outline(self, color=INK, diagonal=False):
        solid = self.a > 0.95
        ring = grow(solid, diagonal) & ~solid
        self.c[ring] = rgb(color)
        self.a[ring] = 1

    def shadow(self, cx, cy, rx, ry, alpha=0.45, color='#07030F'):
        m = self.ellipse(cx, cy, rx, ry) & (self.a == 0)
        self.c[m] = rgb(color)
        self.a[m] = alpha

    def put(self, other, x, y, flip=False):
        c, a = other.c, other.a
        if flip:
            c, a = c[:, ::-1], a[:, ::-1]
        for j in range(other.h):
            for i in range(other.w):
                xx, yy = x + i, y + j
                if a[j, i] > 0 and 0 <= xx < self.w and 0 <= yy < self.h:
                    k = a[j, i]
                    self.c[yy, xx] = self.c[yy, xx] * (1 - k) + c[j, i] * k if self.a[yy, xx] > 0 else c[j, i]
                    self.a[yy, xx] = max(self.a[yy, xx], k)

    # ------------------------------------------------------------ output

    def image(self, k=1, crop=None):
        arr = np.dstack([np.clip(np.rint(self.c), 0, 255), np.clip(np.rint(self.a * 255), 0, 255)]).astype(np.uint8)
        im = Image.fromarray(arr, 'RGBA')
        if k != 1:
            im = im.resize((self.w * k, self.h * k), Image.NEAREST)
        return im.crop(crop) if crop else im


def sheet(items, k=4, cols=4, bg='#1B1230', pad=6):
    """Contact sheet for looking at sprites while drawing them."""
    ims = [(n, p.image(k)) for n, p in items]
    cw = max(i.width for _, i in ims) + pad * 2
    ch = max(i.height for _, i in ims) + pad * 2
    rows = (len(ims) + cols - 1) // cols
    out = Image.new('RGB', (cw * cols, ch * rows), tuple(int(v) for v in rgb(bg)))
    for n, (_, im) in enumerate(ims):
        x, y = (n % cols) * cw + (cw - im.width) // 2, (n // cols) * ch + (ch - im.height)- pad
        out.paste(im, (x, y), im)
    return out
