"""Grading of each festival picture, and saving it for the phone."""
import os

import numpy as np
from PIL import Image

import festival_post as P


def xmas(paths):
    x = load(paths)
    x = P.bloom(x, 0.30, 1.0, (2.5, 8, 24, 70), (0.42, 0.30, 0.18, 0.10), (1.0, 0.86, 0.66))
    y = P.agx(x, 0.20, 1.0, 1.20, 1.30)
    return P.shade(y, [(176, 366, 330, 82, 0.74), (50, 6, 130, 28, 0.55), (290, 16, 92, 20, 0.66)])


def fire(paths):
    import festival_night as N
    x = N.paint(load(paths), load([p[:-4] + '-boats.npy' for p in paths]))
    x = P.bloom(x, 0.42, 0.55, (2, 7, 22, 64), (0.40, 0.28, 0.20, 0.12))
    l = (x * P.LUMA).sum(-1, keepdims=True)
    x = x + 0.10 * np.maximum(l - 1.5, 0)  # the brightest light turns white
    y = P.to_srgb(1 - np.exp(-1.15 * x))
    return P.shade(y, [(40, 14, 70, 20, 0.40), (296, 14, 84, 20, 0.45), (176, 206, 46, 11, 0.40), (176, 246, 118, 34, 0.42), (176, 356, 270, 62, 0.45)])


def spring(paths):
    x = P.bloom(load(paths), 0.22, 0.9, (2.5, 8, 24, 70), (0.42, 0.30, 0.18, 0.10), (1.0, 0.78, 0.5))
    y = P.agx(x, 0.35, 1.0, 1.22, 1.38)
    return P.shade(y, [(176, 372, 330, 92, 0.62), (40, 8, 90, 24, 0.35), (300, 8, 100, 24, 0.35), (176, 252, 90, 12, 0.35)])


def school(paths):
    """The desk in front of the 西子灣 style's morning, moved up, brighter and a little out of focus."""
    x = load(paths)
    h, w = x.shape[:2]
    here = os.path.dirname(os.path.abspath(__file__))
    im = Image.open(os.path.join(here, '..', '..', 'art', 'bay-morning-1.jpg')).convert('RGB')
    k, sea = 1.05, 197.6  # its scale, and its horizon in widget points
    s = 3 / k             # source pixels per point
    im = im.transform((1056, 1053), Image.AFFINE, (1 / k, 0, 0, 0, 1 / k, (sea - 100 / k) * 3), Image.BICUBIC).resize((w, h), Image.LANCZOS)
    b = P.to_lin(np.asarray(im).astype(np.float32) / 255)
    b = P.blur(b, 0.9 * w / 1056)
    X, Y = P.grid(h, w)
    q = w / 352  # the lamp at the right edge gives way to the sea next to it
    m = (P.smooth((X - 330) / 4) * P.smooth((Y - 113.5) / 3))[..., None]
    b = b * (1 - m) + np.roll(b, int(42 * q), 1) * m
    l = (b * P.LUMA).sum(-1, keepdims=True)
    b = np.maximum(l + (b - l) * 1.18, 0)
    b = 1 - np.exp(-b * np.array([2.3, 2.75, 2.75], np.float32))
    haze = 0.30 * np.exp(-((Y - 98) / 40) ** 2) + 0.05 + 0.66 * np.exp(-(Y / 50) ** 2)
    b = b * (1 - haze[..., None]) + np.array([0.52, 0.83, 1.0], np.float32) * haze[..., None]
    b = b + (0.55 * np.exp(-((X - 30) / 150) ** 2 - ((Y + 24) / 92) ** 2))[..., None] * np.array([1.0, 0.95, 0.80], np.float32)
    a = x[..., 3:]
    c = x[..., :3] / np.maximum(a, 1e-4)
    c = P.bloom(c * a, 0.10, 1.2, (3, 9, 26, 70)) / np.maximum(a, 1e-4)
    front = P.to_srgb(1 - np.exp(-1.30 * c))
    y = front * a + P.to_srgb(b) * (1 - a)
    l = (y * P.LUMA).sum(-1, keepdims=True)
    return np.clip(l + (y - l) * 1.10, 0, 1)


GRADE = {'xmas': xmas, 'fire': fire, 'spring': spring, 'school': school}


def load(paths):
    return np.mean([np.load(p).astype(np.float32) for p in paths], axis=0)


def look(scene, path, out):
    y = GRADE[scene.partition('-')[0]]([path])
    Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)


def finish(scene, passes, art, version):
    y = GRADE[scene.partition('-')[0]](passes)
    data, q = P.to_jpeg(y)
    f = os.path.normpath(os.path.join(art, f'fest-{scene}-{version}.jpg'))
    open(f, 'wb').write(data)
    print(f'{f}: {len(data) // 1024} KB, quality {q}, {len(passes)} passes')
