"""西子灣 backgrounds, part 2: the water.

The surface is a real wave field (random waves with a wind spectrum, by FFT). Every pixel looks at many
small facets of it, mirrors the line of sight in each and picks up the sky, hill, ships and lamps already
painted above the horizon, so colours, streaks and the path of light always match the scene.
"""
import numpy as np

import lib as L
from bay_sky import CX, F, HZ, WALL, direction

EYE = 7.0  # metres above the water


def wave_tile(n, size, seed, longest, wind, focus=2.0, finest=0.05):
    """Periodic patch of sea → (n, n, 3): slope to the right, slope away from us, height. Slopes have rms 1."""
    r = np.random.default_rng(seed)
    k1 = 2 * np.pi * np.fft.fftfreq(n, size / n)
    kx, kz = k1[None, :], k1[:, None]
    k = np.hypot(kx, kz)
    k[0, 0] = 1
    toward = np.abs(kx * np.sin(wind) + kz * np.cos(wind)) / k
    p = np.exp(-(2 * np.pi / longest / k) ** 2) / k ** 4 * (0.04 + toward ** (2 * focus)) * np.exp(-(k * finest) ** 2)
    p[0, 0] = 0
    a = np.sqrt(p) * (r.standard_normal((n, n)) + 1j * r.standard_normal((n, n)))
    h, sx, sz = (np.fft.ifft2(q).real for q in (a, 1j * kx * a, 1j * kz * a))
    s = np.sqrt(np.mean(sx ** 2 + sz ** 2))
    return np.stack([sx / s, sz / s, h / h.std()], -1).astype(np.float32)


def _wrap(t, x, y):
    n = t.shape[0]
    xf, yf = np.floor(x), np.floor(y)
    fx, fy = (x - xf)[..., None].astype(np.float32), (y - yf)[..., None].astype(np.float32)
    i, j = xf.astype(np.int64) & (n - 1), yf.astype(np.int64) & (n - 1)
    i1, j1 = (i + 1) & (n - 1), (j + 1) & (n - 1)
    return (t[j, i] * (1 - fx) + t[j, i1] * fx) * (1 - fy) + (t[j1, i] * (1 - fx) + t[j1, i1] * fx) * fy


def sea(v, above, o, seed=4, quality=1.0):
    """Paints the water over the lower part of `above`.

    o: slope (rms, 0.05 calm … 0.2 rough), waves (longest, m), wind (degrees), deep, crest: (hex, gain) of the water itself,
       light: {x, y, hex, gain, width} the sun or moon as a point of the picture (it may lie outside),
       patch (how much gusts vary), foam (0–1) with foam colour (hex, gain), haze: (hex, amount),
       lamps: [(x, y, hex, gain, width in degrees)] small lights that get a streak of their own
    """
    S = v.S
    r0, r1 = int(np.floor(HZ * S)), min(v.H, int((WALL + 3) * S))
    k = 1.5  # the mirror needs no fine detail
    top = L.blur(above[:r0], 0.5 * S)
    H2, W2 = int(HZ * k), int(L.PT_W * k)
    gy, gx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    mirror = L.sample(top, (gx + 0.5) / k * S - 0.5, (gy + 0.5) / k * S - 0.5)
    w = np.radians(o.get('wind', 18))
    big = wave_tile(1024, 61.0, seed, o.get('waves', 9.0), w, 1.6)
    small = wave_tile(1024, 17.0, seed + 1, 1.6, w - 0.5, 0.8, 0.018)
    rng = np.random.default_rng(seed + 2)
    deep, crest = L.rgb(o['deep'][0]) * o['deep'][1], L.rgb(o['crest'][0]) * o['crest'][1]
    lt = o.get('light')
    points = [(lt['x'], lt['y'], lt['hex'], lt['gain'], lt.get('width', 2.2))] if lt else []
    points = [(direction(x, y), L.rgb(c) * g, 2 * (1 - np.cos(np.radians(d)))) for x, y, c, g, d in points + list(o.get('lamps', []))]
    fc = L.rgb(o['foamc'][0]) * o['foamc'][1] if o.get('foam') else None

    def rows(a, b, n):
        cols = np.arange(v.W, dtype=np.float32)[None, :]
        rr = np.arange(a, b, dtype=np.float32)[:, None]
        yc = np.maximum((rr + 0.5) / S - HZ, 0.12)
        zc = EYE * F / yc
        xc = ((cols + 0.5) / S - CX) / F * zc
        # Gusts: rougher and smoother stretches of water, stretched out by the perspective.
        gust = 1 + o.get('patch', 0.35) * 1.6 * L.fbm2(xc / 70 + 3, np.minimum(zc, 2600) / 42, seed + 8, 4)
        slope = o['slope'] * np.clip(gust, 0.35, 1.9)
        acc = np.zeros((b - a, v.W, 3), np.float32)
        tot = np.zeros((b - a, v.W), np.float32)
        for s in range(n):
            py = np.maximum((rr + (s + rng.random((b - a, v.W), np.float32)) / n) / S - HZ, 0.05)
            px = (cols + rng.random((b - a, v.W), np.float32)) / S
            z = EYE * F / py
            dx, dy = (px - CX) / F, -py / F
            x = dx * z
            g1 = _wrap(big, x * (1024 / 61.0), z * (1024 / 61.0))
            g2 = _wrap(small, (x * 0.94 + z * 0.34) * (1024 / 17.0), (z * 0.94 - x * 0.34) * (1024 / 17.0))
            sx, sz = slope * (0.74 * g1[..., 0] + 0.62 * g2[..., 0]), slope * (0.74 * g1[..., 1] + 0.62 * g2[..., 1])
            lv = np.sqrt(dx * dx + dy * dy + 1)
            ln = np.sqrt(sx * sx + sz * sz + 1)
            dot = (-sx * dx + dy - sz) / (lv * ln)          # line of sight · facet
            seen = np.maximum(-dot, 0) * ln                  # facets turned away can't be seen
            rx, ry, rz = dx / lv + 2 * dot * sx / ln, dy / lv - 2 * dot / ln, 1 / lv + 2 * dot * sz / ln
            ry = np.where(ry < 0.004, 0.004 + 0.4 * np.abs(ry), ry)
            fres = 0.02 + 0.98 * (1 - np.clip(-dot, 0, 1)) ** 5
            q = np.maximum(rz, 0.12)
            col = L.sample(mirror, (CX + F * rx / q) * k - 0.5, (HZ - F * ry / q) * k - 0.5)
            for to, lc, lw in points:
                cosg = rx * to[0] + ry * to[1] + rz * to[2]
                col = col + lc * np.exp(-2 * np.maximum(1 - cosg, 0) / lw)[..., None]
            ht = np.clip(0.42 + 0.30 * g1[..., 2] + 0.10 * g2[..., 2], 0, 1.4)[..., None]
            body = deep + crest * ht * ht
            c = col * fres[..., None] + body * (1 - fres[..., None])
            if fc is not None:
                cap = L.step(2.35 - o['foam'], 2.9 - o['foam'], g1[..., 2] * 0.8 + 0.55 * g2[..., 2] + 0.5 * (gust - 1) * 2)
                c = L.over(c, fc, cap * 0.85)
            acc += c * seen[..., None]
            tot += seen
        return acc / np.maximum(tot, 1e-5)[..., None]
    mid = r0 + int(16 * S)
    out = np.concatenate([rows(r0, mid, max(8, int(72 * quality))), rows(mid, r1, max(6, int(34 * quality)))])
    # Air between us and the far water, and an antialiased horizon.
    y = v.y[r0:r1]
    if 'haze' in o:
        out = L.over(out, L.rgb(o['haze'][0]), np.exp(-np.maximum(y - HZ, 0) / o.get('hazeh', 3.0)) * o['haze'][1])
    a = np.clip((y - HZ) * S + 0.5, 0, 1)
    img = above.copy()
    img[r0:r1] = L.over(above[r0:r1], out.astype(np.float32), a)
    return img
