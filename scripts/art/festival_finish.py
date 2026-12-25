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
    return P.shade(y, [(40, 14, 70, 20, 0.40), (296, 14, 84, 20, 0.45), (176, 246, 118, 34, 0.42), (176, 356, 270, 62, 0.45)])


def spring(paths):
    x = P.bloom(load(paths), 0.22, 0.9, (2.5, 8, 24, 70), (0.42, 0.30, 0.18, 0.10), (1.0, 0.78, 0.5))
    y = P.agx(x, 0.35, 1.0, 1.22, 1.38)
    return P.shade(y, [(176, 372, 330, 92, 0.62), (40, 8, 90, 24, 0.35), (300, 8, 100, 24, 0.35)])


GRADE = {'xmas': xmas, 'fire': fire, 'spring': spring}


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
