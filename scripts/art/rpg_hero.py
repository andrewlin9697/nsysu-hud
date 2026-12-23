"""打王: the student. Poses: ready (pencil drawn), rest (by a fire), walk (pencil on the back), sleep."""
from pixel import INK, Pix, grow, np, rgb
from rpg_bosses import GOLD, RED, STEEL

SKIN = ['#B5603F', '#E9A077', '#FFCFA6', '#FFE9CF']
HAIR = ['#22131F', '#44263A', '#74443F', '#A66A48']
BLUE = ['#12255C', '#1F4BB0', '#3B82F6', '#8FC1FF']
NAVY = ['#14152E', '#262C58', '#434D8C']
BAG = ['#4A2412', '#8C4A1E', '#D07A2E', '#F5AE5A']
PENCIL = ['#A85E0A', '#F2A818', '#FFD84A', '#FFF1A6']


def pencil(p, x0, y0, x1, y1, r=1.9):
    """A pencil from the eraser (x0, y0) to the tip (x1, y1)."""
    d = np.hypot(x1 - x0, y1 - y0)
    ux, uy = (x1 - x0) / d, (y1 - y0) / d
    t = (p.x - x0) * ux + (p.y - y0) * uy
    s = ((p.x - x0) * -uy + (p.y - y0) * ux) / r
    side = s if uy < 0 else -s
    body = (t >= 0) & (t <= d - 5) & (np.abs(s) <= 1)
    tip = (t > d - 5) & (t <= d) & (np.abs(s) <= (d - t) / 5 + 0.15)
    m = body | tip
    ring = grow(m) & ~m & (p.a > 0)
    p.c[ring] = rgb(INK)
    p.paint(body, PENCIL, 0.55 - side * 0.42, sep=None)
    p.paint(tip, ['#C98A5B', '#F7D2A2'], 0.5 - side * 0.5, sep=None)
    p.paint(tip & (t > d - 2), ['#33334F'], sep=None)
    p.paint(body & (t < 2.4), ['#C2506B', '#FF9DB0'], 0.5 - side * 0.5, sep=None)
    p.paint(body & (t >= 2.4) & (t < 3.8), ['#8B93B5', '#DDE4F5'], 0.5 - side * 0.5, sep=None)


def head(p, x, y, eyes='open'):
    """Head with its top-left corner near (x, y); 17 wide, 17 high, looking right."""
    p.ball(x + 9.5, y + 10, 7.4, 6.6, SKIN, steps=[-0.25, 0.10, 0.80])
    hair = [
        '......aab.......',
        '....baabbaa.....',
        '..bbabbccabbb...',
        '.bbbccccbbabbbb.',
        '.bbccccbbbbabbba',
        'bbbccbbbbbbbabba',
        'bbccbbbbabbbbabb',
        'bbbbbbbaabbabbab',
        'bbbbbbb.ab.ab.ab',
        'abbbbb..........',
        'aabbb...........',
        '.abbb...........',
        '.aabb...........',
        '..aab...........',
    ]
    pal = {'a': HAIR[0], 'b': HAIR[1], 'c': HAIR[2], 'd': HAIR[3]}
    # dark line between hair and face
    p.stamp(hair, x, y, pal)
    p.stamp(['dd', '.d'], x + 6, y + 3, pal)
    if eyes == 'open':
        for ex in (8, 13):
            p.stamp(['K', 'K'], x + ex, y + 11, {'K': '#2A1430'})
    elif eyes == 'happy':
        for ex in (7, 12):
            p.stamp(['.K.', 'K.K'], x + ex, y + 11, {'K': '#2A1430'})
    else:
        for ex in (7, 12):
            p.stamp(['KKK'], x + ex, y + 12, {'K': '#2A1430'})
    p.dots([(x + 7, y + 13), (x + 14, y + 13)], '#FF9C8A')
    p.dots([(x + 10, y + 14), (x + 11, y + 14)], '#A8513F')


def ready():
    """Feet on row 30."""
    p = Pix(38, 34)
    gy = 31
    p.tube([(12, 17, 1.8), (6, 15, 2.1), (2, 18, 1.6), (0.5, 16, 0.8)], RED)
    m = p.box(3, 17, 11, 27, 1)
    p.paint(m, BAG, p.bevel(m, 3, 0.55))
    p.line(4, 22, 9, 22, '#4A2412')
    for x in (9, 15):
        m = p.box(x, 25, x + 5, 30)
        p.paint(m, NAVY, p.bevel(m, 2.5, 0.5))
        m = p.box(x - 1, 28, x + 6, gy, 1)
        p.paint(m, ['#8E1F38', '#E2465C', '#FFFFFF'], 0.3 + (gy - p.y) * 0.22)
    m = p.poly([(9, 17), (18, 17), (20, 27), (8, 27)])
    p.paint(m, BLUE, p.bevel(m, 3.2, 0.54))
    p.line(14, 20, 14, 22, '#DCEBFF')
    p.line(17, 20, 17, 21, '#DCEBFF')
    p.line(11, 24, 17, 24, '#1F4BB0')
    head(p, 7, 0)
    p.tube([(9, 17.3, 1.8), (14, 18.4, 2.0), (20, 17.2, 1.7)], RED)
    pencil(p, 21, 29, 35, 4)
    p.tube([(18, 20, 2.1), (22, 23, 2.0)], BLUE)
    p.ball(24.3, 24, 2.3, 2.3, SKIN, steps=[-0.2, 0.2, 0.7])
    p.outline()
    p.shadow(16, gy, 14, 2.2)
    return p


def rest():
    """Sitting on a log, holding a mug, scarf on. Feet on row 26."""
    p = Pix(34, 30)
    gy = 27
    # log
    m = p.box(1, 21, 21, 27, 2)
    p.paint(m, ['#33170F', '#6B351A', '#A85F2A', '#DB954A'], p.bevel(m, 3, 0.5))
    p.ball(20.5, 24, 2.4, 3, ['#A85F2A', '#DB954A', '#FFCF85'])
    # body
    m = p.poly([(6, 16), (15, 16), (17, 24), (5, 24)])
    p.paint(m, BLUE, p.bevel(m, 3.2, 0.54))
    # legs
    p.tube([(12, 23, 2.4), (20, 22, 2.4), (23, 26, 2.0)], NAVY)
    m = p.box(21, 24, 28, gy, 1)
    p.paint(m, ['#8E1F38', '#E2465C', '#FFFFFF'], 0.3 + (gy - p.y) * 0.25)
    head(p, 4, 0, 'happy')
    p.tube([(6, 16.6, 1.8), (11, 17.8, 2.0), (17, 16.4, 1.7)], RED)
    p.tube([(6, 17, 1.8), (3, 20, 1.6), (3, 23, 1.0)], RED)
    # mug
    p.tube([(14, 19.5, 2.0), (18, 20.5, 1.9)], BLUE)
    m = p.box(20, 16, 26, 22)
    p.paint(m, ['#8E96B8', '#DDE4F5', '#FFFFFF'], 0.85 - (p.x - 20) / 8)
    p.paint(p.box(20, 16, 26, 17.4), ['#7A4A2A'], sep=None)
    p.ball(19.8, 20, 2.0, 2.0, SKIN, steps=[-0.2, 0.2, 0.7])
    p.dots([(22, 14), (21, 13), (22, 12), (25, 13), (24, 12), (25, 11)], '#DDE4F5', 0.7)
    p.outline()
    return p


def walk():
    """Strolling, pencil on the back. Feet on row 30."""
    p = Pix(32, 34)
    gy = 31
    pencil(p, 21, 27, 3, 5, 1.8)
    m = p.box(4, 17, 11, 26, 1)
    p.paint(m, BAG, p.bevel(m, 3, 0.55))
    p.tube([(12, 26, 2.3), (9, 29, 2.0)], NAVY)
    m = p.box(5, 28, 11, gy, 1)
    p.paint(m, ['#8E1F38', '#E2465C', '#FFFFFF'], 0.3 + (gy - p.y) * 0.22)
    p.tube([(16, 26, 2.3), (19, 29, 2.0)], NAVY)
    m = p.box(17, 28, 24, gy, 1)
    p.paint(m, ['#8E1F38', '#E2465C', '#FFFFFF'], 0.3 + (gy - p.y) * 0.22)
    m = p.poly([(9, 17), (18, 17), (20, 27), (8, 27)])
    p.paint(m, BLUE, p.bevel(m, 3.2, 0.54))
    p.line(14, 20, 14, 22, '#DCEBFF')
    p.line(17, 20, 17, 21, '#DCEBFF')
    head(p, 7, 0, 'happy')
    p.tube([(9, 17.3, 1.8), (14, 18.4, 2.0), (20, 17.2, 1.7)], RED)
    p.tube([(15, 20, 2.1), (18, 24, 1.9)], BLUE)
    p.ball(19, 26, 1.9, 1.9, SKIN, steps=[-0.2, 0.2, 0.7])
    p.outline()
    p.shadow(14, gy, 12, 2.0)
    return p


POSES = {'ready': ready, 'rest': rest, 'walk': walk}
