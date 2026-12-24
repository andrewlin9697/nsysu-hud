# Second half of scripts/art/play.js: print grain on the covers, and the blurred colour fields.
# usage: python3 play_finish.py job.json   (written and run by play.js)
import json
import sys

import numpy as np
from PIL import Image, ImageFilter

job = json.load(open(sys.argv[1]))


def save(a, path, quality):
    img = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))
    img.save(path, quality=quality, subsampling=0, optimize=True, progressive=True)


def blur(a, radius):  # one channel, 0–255
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius)), np.float32)


def covers():
    for c in job['covers']:
        img = Image.open(c['png']).convert('RGB').resize((job['size'], job['size']), Image.LANCZOS)
        n = np.random.default_rng(c['seed']).normal(0, 1, (job['size'], job['size'])).astype(np.float32)
        paper = blur(n * 40 + 128, 0.8) - 128
        save(np.asarray(img, np.float32) + (paper * 0.17)[..., None], c['jpg'], 82)


# ---- colour fields: a few lights mixed in OKLab, so orange → violet stays clean instead of going grey
M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])


def to_linear(v):
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def to_srgb(v):
    v = np.clip(v, 0, 1)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055)


def oklab(hexa):
    rgb = to_linear(np.array([int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
    return M2 @ np.cbrt(M1 @ rgb)


def from_oklab(lab):
    lms = (lab @ np.linalg.inv(M2).T) ** 3
    return np.clip(lms @ np.linalg.inv(M1).T, 0, 1)


def fields():
    w, h = 352, 351
    y, x = np.mgrid[0:h, 0:w].astype(np.float64)
    u, v = (x + 0.5) / w, (y + 0.5) / h
    # where the lights are: behind the cover, right, bottom, bottom left; [x, y, reach]
    places = [(0.02, 0.0, 0.50), (0.99, 0.24, 0.50), (0.74, 1.02, 0.44), (0.0, 0.96, 0.46)]
    # The cover's soft shadow (cover at 20,16, 108 pt) so that it seems to float.
    mask = np.zeros((h, w), np.float32)
    mask[16 + 9:16 + 108 + 7, 20 + 3:20 + 108 - 3] = 255
    shadow = blur(mask, 11) / 255 * 0.55
    for f in job['fields']:
        total = np.full((h, w), 0.10)
        lab = oklab(f['glow'][4]) * total[..., None]
        for (px, py, reach), color in zip(places, f['glow']):
            weight = np.exp(-((u - px) ** 2 + (v - py) ** 2) / reach ** 2)
            lab = lab + oklab(color) * weight[..., None]
            total = total + weight
        rgb = from_oklab(lab / total[..., None] * [1, 1.14, 1.14])
        # Small white text sits everywhere except behind the cover: hold the light down there.
        lum = rgb @ np.array([0.2126, 0.7152, 0.0722])
        limit = 0.100 + 0.32 * np.exp(-(u ** 2 + v ** 2) / 0.24 ** 2)
        rgb = rgb * (1 / (1 + (lum / limit) ** 3) ** (1 / 3))[..., None]
        out = to_srgb(rgb) * 255 * (1 - shadow[..., None])
        # A touch of noise hides the steps between neighbouring shades.
        out = out + np.random.default_rng(3).normal(0, 0.9, (h, w))[..., None]
        save(out, f['jpg'], 88)


covers()
fields()
