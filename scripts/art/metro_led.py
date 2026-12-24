"""The dark mask between the lamps of the LED sign in the 捷運路線圖 style: art/metro-led-1.png.

310×82 points at 3×, one round hole every 2 points, rounded corners. The sign is drawn first, this goes
on top. The phone keeps a picture for ever under its name, so a new look needs a new number, also in
src/widget/styles/metro.js.   python scripts/art/metro_led.py
"""
import math
import os

from PIL import Image

W, H, PITCH, HOLE, CORNER = 930, 246, 6, 2.8, 27
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'metro-led-1.png')

n = 8  # samples per pixel and direction
cell = [[round(232 * sum(math.hypot(x + (a + .5) / n - PITCH / 2, y + (b + .5) / n - PITCH / 2) >= HOLE for a in range(n) for b in range(n)) / n ** 2) for x in range(PITCH)] for y in range(PITCH)]
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
px = im.load()
for y in range(H):
    for x in range(W):
        cx, cy = min(max(x + .5, CORNER), W - CORNER), min(max(y + .5, CORNER), H - CORNER)
        inside = max(0, min(1, CORNER - math.hypot(x + .5 - cx, y + .5 - cy) + .5))
        px[x, y] = (10, 7, 5, round(cell[y % PITCH][x % PITCH] * inside))
im.save(OUT, optimize=True)
