"""Draws every picture of the 打王 style into art/: python3 scripts/art/rpg.py [--out DIR]

One art pixel is 2 pt on the widget, i.e. 6 screen pixels on a 3x iPhone. Scenes are saved at the
exact size of the large widget (1056×1053), so on the user's phone they are shown 1:1.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import rpg_bosses  # noqa: E402
import rpg_hero  # noqa: E402
import rpg_scenes  # noqa: E402
import rpg_small  # noqa: E402

K = 6


def save(im, path):
    """Smallest lossless PNG: a palette when there are few colours."""
    flat = im
    if im.mode == 'RGBA':
        cols = im.getcolors(256)
        if cols:
            flat = im.quantize(colors=len(cols), method=2, dither=0) if im.getextrema()[3] == (255, 255) else im
    else:
        cols = im.getcolors(256)
        if cols:
            flat = im.quantize(colors=len(cols), dither=0)
    flat.save(path, optimize=True)
    return os.path.getsize(path)


def mini(pix):
    """A sprite as { w, h, colors, runs: [[x, y, length, …] per colour] }, for the first run without pictures."""
    im = pix.image(1).load()
    runs = {}
    for y in range(pix.h):
        x = 0
        while x < pix.w:
            q = im[x, y]
            n = 1
            while x + n < pix.w and im[x + n, y] == q:
                n += 1
            if q[3] == 255:
                runs.setdefault('#%02X%02X%02X' % q[:3], []).extend([x, y, n])
            x += n
    order = sorted(runs, key=lambda k: -len(runs[k]))
    return {'w': pix.w, 'h': pix.h, 'colors': order, 'runs': [runs[k] for k in order]}


def main():
    out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')
    os.makedirs(out, exist_ok=True)
    total = 0
    jobs = [(f'rpg-bg-{n}.png', lambda f=f: f().image(K).convert('RGB').crop((0, 0, 1056, 1053))) for n, f in rpg_scenes.SCENES.items()]
    jobs += [(f'rpg-boss-{n}.png', lambda f=f: f().image(K)) for n, f in rpg_bosses.BOSSES.items()]
    jobs += [(f'rpg-mob-{n}.png', lambda f=f: f().image(K)) for n, f in rpg_small.SMALL.items()]
    jobs += [(f'rpg-{n}.png', lambda f=f: f().image(K)) for n, f in rpg_small.THINGS.items()]
    for name, make in jobs:
        im = make()
        size = save(im, os.path.join(out, name))
        total += size
        print(f'{name:24} {im.width}×{im.height}  {size / 1024:6.1f} KB')
    print(f'{len(jobs)} files, {total / 1024:.0f} KB')
    if '--out' not in sys.argv:
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'widget', 'styles', 'rpg-mini.json')
        with open(path, 'w') as fh:
            fh.write(json.dumps({'hero': mini(rpg_hero.POSES['ready']()), 'slime': mini(rpg_small.THINGS['slime']())}, separators=(',', ':')) + '\n')
        print(f'rpg-mini.json {os.path.getsize(path) / 1024:.1f} KB')


if __name__ == '__main__':
    main()
