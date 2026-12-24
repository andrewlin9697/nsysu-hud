"""Grading of each festival picture, and saving it for the phone."""
import os

import numpy as np
from PIL import Image

import festival_post as P


def xmas(x):
    x = P.bloom(x, 0.30, 1.0, (2.5, 8, 24, 70), (0.42, 0.30, 0.18, 0.10), (1.0, 0.86, 0.66))
    y = P.agx(x, 0.20, 1.0, 1.20, 1.30)
    return P.shade(y, [(176, 366, 330, 82, 0.74), (50, 6, 130, 28, 0.55), (302, 6, 130, 28, 0.55)])


GRADE = {'xmas': xmas}


def load(paths):
    return np.mean([np.load(p).astype(np.float32) for p in paths], axis=0)


def look(scene, path, out):
    y = GRADE[scene](load([path]))
    Image.fromarray((np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out)


def finish(scene, passes, art, version):
    y = GRADE[scene](load(passes))
    data, q = P.to_jpeg(y)
    f = os.path.normpath(os.path.join(art, f'fest-{scene}-{version}.jpg'))
    open(f, 'wb').write(data)
    print(f'{f}: {len(data) // 1024} KB, quality {q}, {len(passes)} passes')
