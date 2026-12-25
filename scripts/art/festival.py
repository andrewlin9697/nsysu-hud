#!/usr/bin/env python3
"""節日限定: the pictures of the four special days (art/fest-*.jpg), made with Blender and numpy.

  pip install bpy numpy pillow shapely fonttools          (Python 3.13: bpy 5.x)
  FEST_FONTS=<folder with the .ttf files named in festival_kit.py>
  python scripts/art/festival.py xmas --pct 30                     a quick look: <work>/xmas.png
  python scripts/art/festival.py xmas --spp 96 --seed 1 --render   one pass at full size (several seeds are averaged)
  python scripts/art/festival.py xmas --finish                     passes → art/fest-xmas-1.jpg
  python scripts/art/festival.py digits                            the year, written with sparklers: art/fest-digit-*.png

The phone keeps a picture for ever under its name: after a change raise VERSION here and in
src/widget/styles/festival.js."""
import argparse
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
VERSION = 1


def main():
    p = argparse.ArgumentParser()
    p.add_argument('scene', choices=['xmas', 'fire', 'spring', 'spring-any', 'school', 'digits'])
    p.add_argument('--work', default='/tmp/fest')
    p.add_argument('--pct', type=int, default=100)
    p.add_argument('--spp', type=int, default=48)
    p.add_argument('--seed', type=int, default=1)
    p.add_argument('--limit', type=int, default=0, help='seconds')
    p.add_argument('--threads', type=int, default=2)
    p.add_argument('--region', default='', help='x0,y0,x1,y1 in widget points')
    p.add_argument('--render', action='store_true', help='only render this pass')
    p.add_argument('--finish', action='store_true', help='only finish the passes that are there')
    p.add_argument('--name', default='')
    a = p.parse_args()
    os.makedirs(a.work, exist_ok=True)
    base, _, variant = a.scene.partition('-')  # spring-any: 春節 without the goat, for the other years
    mod = __import__(f'festival_{base}')
    if a.scene == 'digits':
        return mod.save(os.path.join(HERE, '..', '..', 'art'), VERSION)
    name = a.name or a.scene
    if a.finish:
        import festival_finish
        passes = sorted(f for f in glob.glob(os.path.join(a.work, f'{name}-pass*.npy')) if f[:-4].rsplit('-pass', 1)[1].isdigit())
        if not passes:
            raise SystemExit('no passes yet: --render first')
        festival_finish.finish(a.scene, passes, os.path.join(HERE, '..', '..', 'art'), VERSION)
        return
    out = os.path.join(a.work, f'{name}-pass{a.seed}' if a.render else f'{name}-test')
    import festival_kit
    for part in getattr(mod, 'PARTS', [variant]):  # some pictures are put together from several renders
        mod.build(a.work, part) if part else mod.build(a.work)
        festival_kit.render(out + (part if part != variant else ''), a.pct, a.spp, a.seed, a.limit, threads=a.threads, region=[float(v) for v in a.region.split(',')] if a.region else None, **getattr(mod, 'RENDER', {}))
    if not a.render:
        import festival_finish
        festival_finish.look(a.scene, out + '.npy', os.path.join(a.work, f'{name}.png'))


if __name__ == '__main__':
    main()
