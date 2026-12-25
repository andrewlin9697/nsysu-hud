"""New Year's Eve around the city: sky, fireworks, lit smoke and the water with its reflections, in linear light.
numpy only. All positions in widget points (352 × 351)."""
import numpy as np

import festival_post as P

Y0 = 186.0                 # the far shore
FOCAL = 352 * 50 / 36      # of the camera, in points
FAR, EYE = 154.0, 1.2      # the shore's distance and the eye's height, in units of ten metres
FERRY, YACHT = (52, 62.0), (286, 74.0)  # x on the picture, distance
S = 6                      # points of light are added up at twice the final size


def noise(h, w, cell, seed, octaves=6, fall=0.55):
    """Soft clouds, 0 to 1. cell: size of the largest, as a share of the width."""
    from PIL import Image
    r = np.random.default_rng(seed)
    out, amp, total = np.zeros((h, w), np.float32), 1.0, 0.0
    n = 1 / cell
    for _ in range(octaves):
        a = r.random((int(np.ceil(n * h / w)) + 3, int(np.ceil(n)) + 3)).astype(np.float32)
        out += amp * np.asarray(Image.fromarray(a).resize((w, h), Image.BICUBIC, box=(1, 1, 1 + n, 1 + n * h / w)))
        total += amp
        amp *= fall
        n *= 2.03
    return out / total


class Light:
    """Adds up points of light."""

    def __init__(self, w=352, h=Y0 + 4):
        self.a = np.zeros((int(h * S), int(w * S), 3), np.float64)

    def add(self, x, y, c):
        H, W = self.a.shape[:2]
        x, y, c = x.ravel() * S - 0.5, y.ravel() * S - 0.5, c.reshape(-1, 3)
        j, i = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
        fx, fy = x - j, y - i
        for di, dj, w in ((0, 0, (1 - fy) * (1 - fx)), (0, 1, (1 - fy) * fx), (1, 0, fy * (1 - fx)), (1, 1, fy * fx)):
            ok = (i + di >= 0) & (i + di < H) & (j + dj >= 0) & (j + dj < W)
            k = (i[ok] + di) * W + j[ok] + dj
            for q in range(3):
                self.a[..., q] += np.bincount(k, w[ok] * c[ok, q], H * W).reshape(H, W)

    def picture(self, soft):
        """→ the final size (3 pixels per point), a little softened."""
        a = P.blur(self.a.astype(np.float32), soft) if soft else self.a.astype(np.float32)
        h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2
        return a[:h, :w].reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3))


def shell(L, cx, cy, r, ramp, n, seed, power=2.0, start=0.10, sag=0.16, drag=2.5, glitter=0.0, head=0.0, spread=(0.95, 1.03), life=(0.9, 1.0), lean=0.0):
    """One burst: stars thrown out evenly in all directions, slowed by the air and pulled down, each drawing its path.
    ramp: [(time 0–1, (r, g, b)), …]; glitter: how unevenly the paths shine; head: light at their ends."""
    R = np.random.default_rng(seed)
    i = np.arange(n) + 0.5
    z = 1 - 2 * i / n
    q = np.sqrt(1 - z * z)
    d = np.stack([q * np.cos(i * 2.399963), q * np.sin(i * 2.399963), z])
    a, b = R.uniform(0, 6.283, 2)
    rot = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    d = rot @ d + R.normal(0, 0.028, (3, n))
    v = r * R.uniform(*spread, n)
    m = max(24, int(r * S * 1.15))
    t = np.linspace(start, 1, m)[None] * R.uniform(*life, n)[:, None]
    e = (1 - np.exp(-drag * t)) / (1 - np.exp(-drag))
    x = cx + d[0][:, None] * v[:, None] * e + lean * r * t * t
    y = cy + d[1][:, None] * v[:, None] * e + sag * r * t ** 2.1
    c = np.stack([np.interp(t, [p for p, _ in ramp], [k[j] for _, k in ramp]) for j in range(3)], -1)
    w = power * R.uniform(0.45, 1.25, n)[:, None] * (1 + 0.30 * d[2])[:, None] * P_smooth((t - start) / 0.30)
    if glitter:
        k = R.gamma(1 / glitter, glitter, (n, m))
        w = w * k
        x = x + R.normal(0, 0.10 + 0.35 * glitter, (n, m)) * t
        y = y + np.abs(R.normal(0, 0.10 + 0.55 * glitter, (n, m))) * t
    L.add(x, y, c * w[..., None])
    if head:
        L.add(np.repeat(x[:, -1:], 9, 1) + R.normal(0, 0.10, (n, 9)), np.repeat(y[:, -1:], 9, 1) + R.normal(0, 0.10, (n, 9)), np.repeat(c[:, -1:], 9, 1) * head * R.uniform(0.3, 1.3, (n, 1, 1)))


def P_smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def tail(L, x0, x1, y1, c, seed, power=1.0, y0=Y0):
    """The way up from the barge to the burst."""
    R = np.random.default_rng(seed)
    t = np.sqrt(np.linspace(0, 1, 900))
    x = x0 + (x1 - x0) * t + 1.2 * np.sin(t * 5) * (1 - t)
    y = y0 + (y1 - y0) * t
    for k in range(3):
        w = power * (0.15 + 0.85 * t ** 2) * R.gamma(1.2, 1 / 1.2, t.size)
        L.add(x + R.normal(0, 0.16, t.size), y + np.abs(R.normal(0, 0.6, t.size)), np.array(c)[None] * w[:, None])


GOLD, ROSE, CYAN, VIOLET, JADE, AMBER, SILVER = (1.0, 0.46, 0.09), (1.0, 0.025, 0.15), (0.035, 0.36, 1.0), (0.36, 0.05, 1.0), (0.02, 0.80, 0.33), (1.0, 0.21, 0.02), (0.80, 0.90, 1.0)
PALE = (1.0, 0.74, 0.38)
WHITE = (1.0, 0.95, 0.85)
# what lights the smoke: x, y, reach, colour, strength
BURSTS = [(104, 66, 70, GOLD, 1.0), (226, 76, 58, ROSE, 1.0), (176, 96, 40, CYAN, 0.8), (28, 112, 38, VIOLET, 0.8), (316, 100, 44, AMBER, 1.1), (176, 26, 30, SILVER, 0.35)]


def fireworks():
    """→ (behind the city, in front of it)."""
    far, mid, near = Light(), Light(), Light()
    for x, y, r, c, s in ((140, 150, 12, GOLD, 1), (214, 146, 11, ROSE, 2), (258, 154, 9, JADE, 3), (74, 152, 10, CYAN, 4), (345, 146, 12, VIOLET, 5), (10, 158, 9, GOLD, 6)):
        shell(far, x, y, r, [(0, PALE), (0.5, c), (1, c)], 90, 100 + s, 0.75, 0.2, head=0.6)
    shell(mid, 176, 96, 38, [(0, WHITE), (0.35, CYAN), (0.85, CYAN), (1, SILVER)], 300, 1, 1.25, 0.22, 0.14, head=1.5)
    shell(mid, 176, 96, 17, [(0, WHITE), (1, PALE)], 90, 2, 1.0, 0.25, 0.10, head=0.8)
    shell(mid, 28, 112, 36, [(0, WHITE), (0.3, VIOLET), (0.9, VIOLET), (1, (1, 0.6, 1))], 280, 3, 1.35, 0.20, 0.16, head=1.3)
    shell(mid, 316, 100, 42, [(0, WHITE), (0.35, PALE), (0.7, AMBER), (1, AMBER)], 340, 4, 1.55, 0.14, 0.16, head=1.1)
    shell(mid, 316, 100, 20, [(0, WHITE), (1, JADE)], 90, 5, 1.1, 0.3, 0.12, head=1.0)
    shell(near, 104, 64, 68, [(0, WHITE), (0.25, PALE), (0.7, GOLD), (1, (1.0, 0.40, 0.08))], 250, 6, 1.15, 0.10, 0.52, 2.0, glitter=1.4, spread=(0.80, 1.05), life=(0.80, 1.0))
    shell(near, 226, 74, 55, [(0, WHITE), (0.18, PALE), (0.36, ROSE), (0.93, ROSE), (1, (1, 0.45, 0.5))], 420, 7, 1.9, 0.12, 0.17, head=2.0)
    shell(near, 226, 74, 24, [(0, WHITE), (0.6, GOLD), (1, PALE)], 120, 8, 1.2, 0.2, 0.12, glitter=0.6, head=1.0)
    R = np.random.default_rng(9)  # crackling silver on top
    for x, y, r, n, c in ((166, 32, 24, 230, SILVER),):
        d = R.normal(0, 1, (n, 2))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        k = r * R.uniform(0.2, 1, n) ** 0.6
        p = R.exponential(2.4, n)
        for a in np.linspace(0, 1, 7):
            near.add(x + d[:, 0] * k, y + d[:, 1] * k + a * 0.7, np.array(c)[None] * p[:, None] * (1 - a) * 0.8)
    for x0, x1, y1, s in ((112, 104, 66, 11), (232, 226, 78, 12), (178, 176, 98, 13)):
        tail(mid, x0, x1, y1, GOLD, s, 0.30)
    return far.picture(1.5), mid.picture(1.0), near.picture(0.9)


def smoke(h, w):
    """How much light the smoke of the last shells throws back, coloured by the burst next to it."""
    X, Y = P.grid(h, w)
    X, Y = X, (np.arange(h)[:, None] + 0.5).astype(np.float32) / 3
    d = np.clip(noise(h, w, 0.42, 4) * 2.3 - 0.72, 0, 1) ** 1.25
    d = d * (0.35 + 0.65 * noise(h, w, 0.12, 5))
    out = np.zeros((h, w, 3), np.float32)
    for x, y, r, c, s in BURSTS:
        q = ((X - x - 4) ** 2 + ((Y - y - r * 0.10) * 1.05) ** 2) / (r * 0.95) ** 2
        out += (s * 0.30 * d * np.exp(-q * 0.9) + s * 0.022 * np.exp(-q * 1.1))[..., None] * np.array(c, np.float32)
    return out


def sky(h, w):
    y = ((np.arange(h) + 0.5) / 3 / Y0)[:, None, None]
    x = ((np.arange(w) + 0.5) / 3)[None, :, None]
    top, low = np.array([0.0018, 0.0026, 0.0110]), np.array([0.0150, 0.0075, 0.0330])
    glow = np.exp(-(1 - y) * 7.5) * (0.6 + 0.4 * np.exp(-((x - 240) / 130) ** 2)) * np.array([0.095, 0.034, 0.045])
    return (top * (1 - y ** 1.6) + low * y ** 1.6 + glow).astype(np.float32)


def water(up, spp=96, seed=5):
    """The harbour below the shore: real waves in perspective, each mirroring its bit of `up` (3 pixels per point,
    ending at the shore). → (picture, x and y of the mirrored spots relative to a flat mirror)"""
    R = np.random.default_rng(seed)
    h, w = int(round((351 - Y0) * 3)), up.shape[1]
    n = 44
    lam = np.exp(np.linspace(np.log(0.035), np.log(3.2), n))
    way = np.pi / 2 + R.normal(0, 0.75, n)
    k = 2 * np.pi / lam
    kx, ky, ph = k * np.cos(way), k * np.sin(way), R.uniform(0, 6.283, n)
    amp = 0.047 * np.sqrt(2 / n) * (lam / 0.5) ** 0.08
    out = np.zeros((h, w, 3), np.float32)
    move = np.zeros((h, w, 2), np.float32)
    rows = 24
    H = up.shape[0]
    for r0 in range(0, h, rows):
        r1 = min(h, r0 + rows)
        for _ in range(spp):
            y = (np.arange(r0, r1)[:, None] + R.random((r1 - r0, w))) / 3
            x = (np.arange(w)[None] + R.random((r1 - r0, w))) / 3
            a = np.maximum(y, 0.02) / FOCAL
            d = EYE / a
            vx = (x - 176) / FOCAL
            X, Y = vx * d, d
            f = (X[..., None] * kx + Y[..., None] * ky + ph).astype(np.float32)
            c = np.cos(f) * amp.astype(np.float32)
            sx, sy = c @ np.cos(way).astype(np.float32), c @ np.sin(way).astype(np.float32)
            N = 1 / np.sqrt(1 + sx * sx + sy * sy)
            dot = -np.abs(vx * sx + sy + a) * N
            rx, ry, rz = vx - 2 * dot * -sx * N, 1 - 2 * dot * -sy * N, np.abs(-a - 2 * dot * N)
            px, py = 176 + FOCAL * rx / np.maximum(ry, 0.2), Y0 - FOCAL * rz / np.maximum(ry, 0.2)
            cos = -dot / np.sqrt(1 + vx * vx + a * a)
            F = 0.02 + 0.98 * (1 - np.clip(cos, 0, 1)) ** 5
            i = np.clip((py * 3).astype(int), 0, H - 1)
            j = np.clip((px * 3).astype(int), 0, w - 1)
            out[r0:r1] += up[i, j] * F[..., None]
            move[r0:r1, :, 0] += px - x
            move[r0:r1, :, 1] += py - (Y0 - y)
    y = ((np.arange(h) + 0.5) / h)[:, None, None]
    deep = np.array([0.0030, 0.0050, 0.0130]) * (1 - 0.5 * y) + np.array([0.006, 0.003, 0.010]) * np.exp(-y * 6)
    return out / spp * (0.86 - 0.36 * y).astype(np.float32) + deep.astype(np.float32), move / spp


def paint(city, boats):
    """city, boats: (1053, 1056, 4) from Blender, premultiplied → linear light."""
    H, W = city.shape[:2]
    h = int(round(Y0 * 3))
    far, mid, near = (a[:h + 6] for a in fireworks())
    n = near.shape[0]
    far, mid, near = (np.pad(a, ((0, max(0, h + 6 - n)), (0, 0), (0, 0))) for a in (far, mid, near))
    s = smoke(h + 6, W)
    back = sky(h + 6, W) + far + s * 0.7 + mid
    c = city[:h + 6]
    up = c[..., :3] + back * (1 - c[..., 3:]) + near + s * 0.30
    shore = int(round((Y0 + EYE / FAR * FOCAL) * 3))  # the quay stands a little below the horizon
    low, move = water(up[:h])
    k = np.clip(1 - np.arange(low.shape[0]) / 300, 0, 1)[:, None, None].astype(np.float32)
    low = low * (1 - k) + P.blur(low, 0.75) * k  # far away the ripples are finer than a pixel
    x = np.zeros((H, W, 3), np.float32)
    x[:h + 6] = up
    keep = city[h:shore + 1, :, 3:]
    x[h:] = low
    x[h:shore + 1] = city[h:shore + 1, :, :3] + low[:shore + 1 - h] * (1 - keep)
    # boats: their own mirror line
    yy, xx = np.mgrid[h:H, 0:W].astype(np.float32)
    dist = np.where(xx < W / 2, FERRY[1], YACHT[1])
    line = (Y0 + EYE / dist * FOCAL) * 3
    k = np.clip((yy - line) / 75, 0, 1)
    by = np.clip(2 * line - yy + move[..., 1] * 3 * 0.30 * k, 0, H - 1).astype(int)
    bx = np.clip(xx + move[..., 0] * 3 * 0.8 * k, 0, W - 1).astype(int)
    m = boats[by, bx] * ((yy > line) * (0.62 - 0.45 * k))[..., None]
    x[h:] = x[h:] * (1 - m[..., 3:]) + m[..., :3]
    return x * (1 - boats[..., 3:]) + boats[..., :3]
