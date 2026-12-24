"""Outlines of Chinese characters for src/widget/styles/poster-digits.js (大字海報).

    npm pack @expo-google-fonts/noto-sans-tc && tar xzf *.tgz
    python3 scripts/art/poster_glyphs.py package/900Black/NotoSansTC_900Black.ttf 現在

Prints one line per character to paste into the file. Font: Noto Sans TC, SIL OFL 1.1.
"""
import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
for ch in sys.argv[2]:
    glyph = glyphs[cmap[ord(ch)]]
    pen = SVGPathPen(glyphs, ntos=lambda v: str(int(round(v))))
    glyph.draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
    print("  %s: [%d, %s]," % ("'" + ch + "'", glyph.width, "'" + pen.getCommands() + "'"))
