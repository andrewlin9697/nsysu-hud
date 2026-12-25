#!/usr/bin/env python3
"""Develops the light of neon.py (EXR) into the picture: glow around the tubes, rain, colours, JPEG.

    python3 scripts/art/neon_finish.py alley art/neon-alley-1.jpg pass1.exr [pass2.exr …] [--gain 1] [--kb 148]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw, ImageFilter  # noqa: E402

from neon_kit import BOARDS, HUES, arg, col  # noqa: E402

W, H = 1056, 1053
# exposure; shadows, multiplied into the darkest parts; how much rain; darker towards the buttons
LOOKS = {'alley': dict(gain=1.0, shadow=(0.92, 0.88, 1.16), rain=1.35, slant=0.16, floor=0.5, bloom=1.0), 'harbour': dict(gain=1.0, shadow=(0.82, 1.0, 1.10), rain=0.8, slant=-0.12, floor=0.5, bloom=1.0), 'roof': dict(gain=1.0, shadow=(1.10, 0.86, 1.12), rain=0.8, slant=0.12, floor=0.5, bloom=1.0)}


def load(p):
    im = bpy.data.images.load(os.path.abspath(p)); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = np.maximum(a.reshape(h, w, 4)[::-1, :, :3], 0)
    if (w, h) == (W, H): return a.copy()
    return np.stack([np.asarray(Image.fromarray(a[..., c]).resize((W, H), Image.BICUBIC)) for c in range(3)], -1).clip(0)


def blur(a, r):
    """Three box blurs, close to a Gaussian of radius r pixels."""
    s = max(1, int(round(r))); n = 2 * s + 1; x = a
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(x, [(s + 1, s) if k == ax else (0, 0) for k in range(x.ndim)], mode='edge'), axis=ax, dtype=np.float64); x = ((np.take(c, range(n, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - n), ax)) / n).astype(np.float32)
    return x


def develop(x):
    """A soft shoulder that keeps the colour of light; only the hottest glass turns white."""
    m = x.max(-1, keepdims=True); c = x / np.maximum(m, 1e-6); w = np.clip((m - 1.4) / 9, 0, 1) ** 0.75 * 0.92
    return 0.7 * (c + (1 - c) * w) * (1 - np.exp(-m * 1.25)) + 0.3 * (1 - np.exp(-x * 1.25))


def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def finish(which, out, files):
    o = LOOKS[which]; signs = BOARDS[which]['signs']; x = np.mean([load(f) for f in files], axis=0) * o['gain'] * arg('gain', 1.0); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); py, px = yy / 3, xx / 3
    lum = x.max(-1, keepdims=True); hot = x * np.clip((lum - 0.55) / 1.2, 0, 1); hot = hot * np.minimum(1, 9 / np.maximum(hot.max(-1, keepdims=True), 1e-6))
    x = x + o['bloom'] * (0.050 * blur(hot, 3) + 0.050 * blur(hot, 9) + 0.055 * blur(hot, 26) + 0.045 * blur(hot, 70))
    calm = np.zeros((H, W), np.float32)
    for s in signs.values():  # the glow the words will throw on their panel, and quieter rain in front of it
        u, v = (px - s['x'] - s['w'] / 2) / (s['w'] / 2), (py - s['y'] - s['h'] / 2) / (s['h'] / 2); inside = smooth(1.0, 0.86, np.abs(u)) * smooth(1.0, 0.86, np.abs(v)); calm = np.maximum(calm, inside)
        x = x * (1 - 0.45 * inside * smooth(1.0, 0.7, np.maximum(np.abs(u), np.abs(v))))[..., None]
        x = x + (inside * (1 - 0.75 * np.abs(u) ** 2.4) * (1 - 0.75 * np.abs(v) ** 2.4) * (0.035 if s['hue'] == 'amber' else 0.085))[..., None] * np.array(col(HUES[s['hue']]), np.float32)
    if which == 'harbour':  # the beam of the lighthouse, through the rain
        b = Image.new('L', (W, H), 0); d = ImageDraw.Draw(b); cx, cy = 579, 564; d.polygon([(cx, cy - 2), (cx - 400, cy - 250), (cx - 400, cy - 130), (cx, cy + 2)], fill=255); d.polygon([(cx, cy - 2), (cx + 420, cy + 24), (cx + 420, cy + 78), (cx, cy + 2)], fill=110)
        b = np.asarray(b.filter(ImageFilter.GaussianBlur(4)), np.float32) / 255 * np.exp(-np.abs(xx - cx) / 170); x = x + (b * (1 - calm) * 0.22)[..., None] * np.array([1.0, 0.95, 0.75], np.float32)
    g = np.random.default_rng(7); lit = blur(np.minimum(x, 3), 24); far, near = Image.new('L', (W, H), 0), Image.new('L', (W, H), 0); d1, d2 = ImageDraw.Draw(far), ImageDraw.Draw(near)
    for d, n, l0, l1, a0, a1, wd in ((d1, int(560 * o['rain']), 14, 44, 40, 150, 1), (d2, int(70 * o['rain']), 60, 150, 60, 150, 2)):
        for _ in range(n): cx, cy, l = g.uniform(-20, W + 20), g.uniform(-60, H * 0.95), g.uniform(l0, l1); d.line([(cx, cy), (cx - l * o['slant'], cy + l)], fill=int(g.uniform(a0, a1)), width=wd)
    rain = np.asarray(far.filter(ImageFilter.GaussianBlur(0.7)), np.float32) / 255 + 0.8 * np.asarray(near.filter(ImageFilter.GaussianBlur(1.3)), np.float32) / 255
    x = x + (rain * (1 - 0.72 * calm))[..., None] * (lit * 0.85 + 0.012)
    y = srgb(develop(x)); l = (y * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True); y = l + (y - l) * 1.10; w = np.clip(1 - l * 2.2, 0, 1); y = y * (1 - w + w * np.array(o['shadow']))
    y = np.clip(y, 0, 1); y = y + 0.18 * (y * y * (3 - 2 * y) - y)
    r = np.hypot((px / 352 - 0.5) * 2, (py / 351 - 0.5) * 2) / 1.414; y = y * (1 - 0.30 * np.clip(r, 0, 1)[..., None] ** 2.4) * (1 - o['floor'] * smooth(292, 326, py))[..., None]
    im = Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)); q = 90
    if out.endswith('.png'): im.save(out); return
    while True:
        im.save(out, quality=q, optimize=True, progressive=True, subsampling=2)
        if os.path.getsize(out) <= arg('kb', 148.0) * 1024 or q < 50: break
        q -= 2
    print(out, im.size, f'{os.path.getsize(out) / 1024:.0f} KB, quality {q}')


if __name__ == '__main__':
    names = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i - 1].startswith('--')]
    finish(names[0], names[1], names[2:])
