"""The treasures of 打王 as pictures for the app: python3 scripts/art/rpg_loot.py [--out DIR]

src/widget/styles/rpg-loot.json holds every treasure as a 16×16 pixel map. The widget paints the maps
itself (rpg-loot.js); this writes the same ones to art/rpg-loot-<id>-1.png, 96×96 with hard edges. The
phone keeps a picture under its name forever, so a changed map needs a new number.
"""
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
K = 6  # screen pixels per art pixel
VERSION = 1


def picture(rows, colors):
    im = Image.new('RGBA', (len(rows[0]), len(rows)))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), tuple(int(colors[ch][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im.resize((im.width * K, im.height * K), Image.NEAREST)


def main():
    out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(ROOT, 'art')
    with open(os.path.join(ROOT, 'src', 'widget', 'styles', 'rpg-loot.json')) as fh:
        data = json.load(fh)
    total = 0
    for name, rows in data['maps'].items():
        if name == 'flame':
            continue  # drawn next to the days in a row, never a picture
        path = os.path.join(out, f'rpg-loot-{name}-{VERSION}.png')
        picture(rows, data['colors']).save(path, optimize=True)
        total += os.path.getsize(path)
        print(f'{os.path.basename(path):28} {os.path.getsize(path):5} bytes')
    print(f'{total / 1024:.1f} KB')


if __name__ == '__main__':
    main()
