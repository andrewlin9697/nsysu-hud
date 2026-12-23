"""打王: one boss per course (config/courses.json) plus one for every other exam. 76×70 art pixels."""
from pixel import INK, Pix, curve, edge, grow, inset, mix, np, rgb, shift

W, H, FLOOR = 76, 70, 66

STEEL = ['#2C3158', '#5D6893', '#97A3C6', '#C9D2E8', '#F4F7FF']
GOLD = ['#6B2B12', '#B9590F', '#F29A16', '#FFD23E', '#FFF3A8']
PURPLE = ['#2D1452', '#5A2FA6', '#8D5CF2', '#BE97FF', '#EBDCFF']
GLASS = ['#03171A', '#06302C', '#0B4A3F', '#127060']
RED = ['#5E0A28', '#A8123A', '#F02B4C', '#FF6B6B', '#FFC2A8']
TEAL = ['#07303F', '#0C5F6B', '#17969A', '#4CCFC4', '#B8F7E4']
CREAM = ['#6A4B45', '#AE8E72', '#E0C9A0', '#F7E9C8', '#FFFBEC']
COAL = ['#0F1020', '#23263C', '#3C4160', '#5F6690', '#98A2CC']
GREEN = ['#06301F', '#0C5B34', '#17914A', '#4FCB66', '#B6F58A']
CYAN = ['#0A4A78', '#1691C9', '#46D8F5', '#B4FAFF', '#FFFFFF']
PAPER = ['#7C6A72', '#B9A79C', '#E4D8C2', '#F8F1DF', '#FFFFFF']
INKY = ['#0D0F22', '#232A4E', '#41508A', '#7F93CF', '#DCE7FF']
WOOD = ['#33170F', '#6B351A', '#A85F2A', '#DB954A', '#FFCF85']


def new(w=W, h=H):
    return Pix(w, h)


def finish(p, cx=None, rx=None, floor=FLOOR, ry=3.6):
    p.outline()
    p.shadow(p.w / 2 if cx is None else cx, floor, (p.w * 0.44) if rx is None else rx, ry)
    return p


def cpp():
    """計算機程式: a CRT monitor with horns."""
    p = new()
    p.tube([(60, 48, 1.7), (69, 52, 1.7), (73, 44, 1.6), (71, 34, 1.5), (73, 28, 1.5)], ['#2B2550', '#4F4884', '#8881BE'])
    m = p.box(69, 21, 76, 27, 1)
    p.paint(m, ['#4F4884', '#8881BE', '#C6C2EC'], p.bevel(m, 2))
    p.dots([(70, 19), (70, 20), (74, 19), (74, 20)], '#FFD23E')
    for x in (22, 45):
        m = p.poly([(x, 52), (x + 10, 52), (x + 11, 61), (x - 1, 61)])
        p.paint(m, STEEL[:4], p.bevel(m, 4, 0.42))
        p.paint(p.ellipse(x + 3.5, 63, 9.5, 6) & (p.y < 66), PURPLE, p.lit((p.x - x - 3.5) / 9.5, (p.y - 62) / 6))
        for q in (-4, 0, 4):
            p.stamp(['YO', 'OO'], x + q, 64, {'Y': '#FFF3A8', 'O': '#F29A16'})
    p.paint(p.poly([(59, 17), (67, 12), (67, 48), (59, 55)]), ['#434C78'])
    p.paint(p.poly([(15, 17), (24, 12), (67, 12), (59, 17)]), ['#F4F7FF'])
    for k in range(6):
        p.line(62, 23 + k * 4, 64, 21 + k * 4, '#232848')
    front = p.box(15, 16, 60, 55, 2)
    p.paint(front, STEEL, p.bevel(front, 3.2, 0.60))
    p.paint(p.box(19, 19, 56, 47, 3), ['#171A38'], sep='#5D6893')
    glass = p.box(20, 20, 55, 46, 3)
    p.paint(glass, GLASS, 0.36 + 0.34 * (1 - ((p.x - 35) / 23) ** 2 - ((p.y - 31) / 17) ** 2), steps=[0.10, 0.36, 0.56], sep=None)
    p.flat(glass & (np.floor(p.y).astype(int) % 2 == 0), '#021412', 0.22)
    p.flat(glass & (p.x + p.y > 45) & (p.x + p.y < 49) & (p.y < 29), '#D8FFF0', 0.30)
    p.flat(glass & (p.x + p.y > 51) & (p.x + p.y < 53) & (p.y < 32), '#D8FFF0', 0.22)
    eye = ['RR.........', 'KRRR.......', '.KRRRRR....', '.KYYYRRRR..', '..YWKKYRRR.', '..RYWKYYRRR', '...RRYYRRR.', '.....RRR...']
    pal = {'R': '#FF2F52', 'K': '#8C0A30', 'Y': '#FFE45C', 'W': '#FFFFFF'}
    p.stamp(eye, 22, 23, pal)
    p.stamp(eye, 42, 23, pal, flip=True)
    p.paint(p.poly([(23, 35), (52, 35), (50, 41), (46, 45), (29, 45), (25, 41)]), ['#5E0A28'], sep='#A8123A')
    up = {'W': '#FFFFFF', 'S': '#A9D6CC'}
    for k in range(7):
        p.stamp(['WWWS', '.WS.', '.W..'], 24 + k * 4, 35, up)
    for k in range(5):
        p.stamp(['..W.', '.WS.', 'WWWS'], 28 + k * 4, 42, up)
    p.stamp(['.BBB...B.....B..', 'B.....BBB...BBB.', 'B......B.....B..', '.BBB............'], 20, 49, {'B': '#3F477A'})
    p.stamp(['Gg', 'gg'], 53, 50, {'G': '#D2FFD8', 'g': '#2FE07A'})
    p.stamp(['Rr', 'rr'], 49, 50, {'R': '#FFC2A8', 'r': '#F02B4C'})
    p.stamp(['Dd', 'dd'], 45, 50, {'D': '#97A3C6', 'd': '#3F477A'})
    p.tube([(22, 18, 4.6), (15, 14, 4.0), (11, 7, 2.7), (14, 1, 0.8)], GOLD)
    p.tube([(54, 17, 4.6), (61, 13, 4.0), (65, 6, 2.7), (62, 0, 0.8)], GOLD)
    p.tube([(18.5, 20, 1.3), (22, 15.5, 1.3), (25, 14.5, 1.0)], GOLD[1:4], sep=None)
    p.tube([(16, 41, 2.8), (9, 45, 2.8), (6, 39, 2.7)], PURPLE)
    p.ball(6, 35, 5, 4.6, PURPLE)
    for x, y in ((1.2, 27), (6, 25), (10.8, 27)):
        p.tube([(6 + (x - 6) * 0.6, 32.5, 1.6), (x, y, 0.8)], GOLD[2:])
    return finish(p)


def intro():
    """計算機概論: a mainframe with tape reels for eyes and paper tape for a tongue."""
    p = new()
    # antenna
    p.line(48, 2, 48, 9, '#8881BE')
    p.ball(48.5, 3, 2.8, 2.8, RED)
    # treads
    for x0, x1 in ((11, 36), (40, 65)):
        m = p.box(x0, 55, x1, 67, 4)
        p.paint(m, COAL, p.bevel(m, 3, 0.42))
        for k in range(int((x1 - x0 - 5) // 6) + 1):
            p.ball(x0 + 4.6 + k * 5.2, 61.5, 2.4, 2.4, STEEL)
        for k in range(0, x1 - x0 - 6, 3):
            p.dots([(x0 + 3 + k, 55), (x0 + 3 + k, 66)], '#0F1020')
    # right arm
    p.tube([(64, 34, 2.4), (71, 38, 2.4), (72, 47, 2.4)], STEEL)
    p.paint(p.ellipse(72, 52, 4, 4.4) & ~p.box(70, 52, 74, 60), GOLD, p.lit((p.x - 72) / 4, (p.y - 52) / 4.4))
    # cabinet
    p.paint(p.poly([(57, 11), (65, 6), (65, 51), (57, 57)]), ['#0C5F6B'])
    p.paint(p.poly([(15, 11), (24, 6), (65, 6), (57, 11)]), ['#B8F7E4'])
    front = p.box(15, 10, 58, 57, 2)
    p.paint(front, TEAL, p.bevel(front, 3, 0.62))
    for k in range(7):
        p.line(60, 17 + k * 4, 63, 15 + k * 4, '#07303F')
    # face plate
    plate = p.box(18, 13, 55, 36, 2)
    p.paint(plate, ['#0B2F3E', '#10495A'], p.bevel(plate, 2, 0.6), sep='#0C5F6B')
    for cx, sp in ((28, 0.3), (45, 1.0)):
        p.ball(cx, 25, 8.4, 8.4, ['#1A1B33', '#33375B', '#565D8C'], steps=[0.35, 0.8])
        p.paint(p.ellipse(cx, 25, 6.6, 6.6), ['#6B2B12', '#A8481A', '#D9742B'], p.lit((p.x - cx) / 7, (p.y - 25) / 7), sep=None)
        for a in (0, 2.09, 4.19):
            p.flat(p.ellipse(cx + 4.4 * np.cos(a + sp), 25 + 4.4 * np.sin(a + sp), 1.3), '#1A1B33')
        p.ball(cx, 25, 3.0, 3.0, ['#D9A21E', '#FFE45C', '#FFFFFF'], sep='#1A1B33')
        p.stamp(['KK', 'KK'], cx - 1, 24, {'K': '#5E0A28'})
    # brows
    p.paint(p.poly([(17, 12), (22, 12), (37, 20), (36, 23), (17, 16)]), RED[1:4], p.bevel(p.poly([(17, 12), (22, 12), (37, 20), (36, 23), (17, 16)]), 2, 0.55))
    p.paint(p.poly([(56, 12), (51, 12), (36, 20), (37, 23), (56, 16)]), RED[1:4], p.bevel(p.poly([(56, 12), (51, 12), (36, 20), (37, 23), (56, 16)]), 2, 0.55))
    # mouth: a slot with keyboard teeth
    p.paint(p.box(20, 38, 53, 46, 2), ['#04121C'], sep='#0C5F6B')
    for k in range(7):
        m = p.box(22 + k * 4 + (k > 3), 39, 25 + k * 4 + (k > 3), 42)
        p.paint(m, ['#F7E9C8'], sep=None)
        p.dots([(24 + k * 4 + (k > 3), 41), (23 + k * 4 + (k > 3), 41), (22 + k * 4 + (k > 3), 41)], '#AE8E72')
    # paper tape
    for x0, y0, x1, y1 in ((30, 43, 38, 58), (24, 56, 38, 62)):
        pass
    tape = p.poly([(31, 43), (39, 43), (39, 58), (36, 62), (22, 64), (20, 60), (31, 57)])
    p.paint(tape, PAPER[1:], 0.75 - (p.y - 43) / 60)
    for y in range(45, 57, 3):
        p.dots([(33, y), (36, y)], '#4A3B4F')
    p.dots([(30, 60), (26, 61), (33, 59)], '#4A3B4F')
    # lights
    leds = ['#FF6B6B', '#FFD23E', '#7CF29A', '#46D8F5']
    for j in range(2):
        for i in range(4):
            p.stamp(['a.', '..'][:1], 43 + i * 3, 49 + j * 3, {'a': leds[(i * 3 + j * 2) % 4]})
    for i in range(3):
        p.stamp(['bb'], 19 + i * 3, 50, {'b': leds[(i + 1) % 4]})
    # left arm: a raised claw
    p.tube([(15, 36, 2.6), (8, 41, 2.6), (6, 32, 2.6)], STEEL)
    p.ball(6, 28, 3.6, 3.4, GOLD)
    p.tube([(4, 26, 1.8), (1, 20, 1.6), (4, 15, 1.0)], GOLD)
    p.tube([(8, 26, 1.8), (11.5, 20, 1.6), (8.5, 15, 1.0)], GOLD)
    return finish(p, 38, 33)

def chip(p, x0, y0, x1, y1, pins='lr', every=3, ramp=None, r=2.4, flat=0.5):
    """An IC package: dark body, gold legs."""
    ramp = ramp or COAL
    for side in pins:
        if side in 'lr':
            for y in range(int(y0) + 2, int(y1) - 2, every):
                x = x0 - 3 if side == 'l' else x1
                p.paint(p.box(x, y, x + 3, y + 2), ['#B9590F', '#FFD23E'], (0.9 if side == 'l' else 0.6) - (p.y - y) * 0.3)
        else:
            for x in range(int(x0) + 2, int(x1) - 1, every):
                y = y0 - 2 if side == 't' else y1
                p.paint(p.box(x, y, x + 1.5, y + 2), ['#FFD23E' if side == 't' else '#B9590F'])
    m = p.box(x0, y0, x1, y1, 1)
    p.paint(m, ramp, p.bevel(m, r, flat))
    return m


def trace(p, pts, color='#7CF6C8', core='#E9FFF6', ends=True):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        p.line(x0, y0, x1, y1, color)
    if ends:
        x, y = pts[-1]
        p.stamp(['.a.', 'aba', '.a.'], x - 1, y - 1, {'a': color, 'b': core})


def digital(gold='#FFD23E'):
    """數位系統設計: a golem built from chips; its traces lead to a glowing core."""
    p = new()
    # legs: DIP packages standing up
    for x in (22, 43):
        chip(p, x, 50, x + 11, 64, 'lr', 4, COAL, 2.6, 0.46)
        m = p.box(x - 3, 61, x + 14, 66, 2)
        p.paint(m, COAL, p.bevel(m, 2.5, 0.62))
    # far arm (right)
    p.tube([(57, 26, 4.2), (66, 31, 4.4), (67, 40, 4.6)], COAL)
    chip(p, 59, 38, 72, 52, 'lr', 4, COAL, 2.6, 0.5)
    trace(p, [(62, 41), (62, 45), (66, 45), (66, 48)], '#1FB982', '#B6F5DC')
    # torso
    chip(p, 19, 22, 57, 52, '', 3, COAL, 3.6, 0.5)
    board = p.box(23, 26, 53, 49, 2)
    p.paint(board, GREEN[:4], p.bevel(board, 2, 0.44))
    for pts in ([(24, 30), (29, 30), (32, 33)], [(24, 38), (30, 38)], [(24, 45), (29, 45), (32, 42)], [(51, 30), (46, 30), (43, 33)], [(51, 38), (45, 38)], [(51, 45), (46, 45), (43, 42)], [(38, 27), (38, 30)], [(38, 47), (38, 45)]):
        trace(p, pts, gold, '#FFF3A8', False)
        x, y = pts[0]
        p.stamp(['bb', 'bb'], x, y - 1 if y > 30 else y, {'b': '#FFF3A8'})
    core = p.box(31, 31, 45, 45, 3)
    p.paint(core, ['#0A2A3C'], sep=INK)
    inner = p.box(33, 33, 43, 43, 2)
    p.paint(inner, CYAN, 0.95 - np.hypot(p.x - 38, p.y - 38) / 8.5, sep='#1691C9')
    p.stamp(['....KKKK', '....K..K', 'KK..K..K', '.K..K..K', '.KKKK..K'], 34, 36, {'K': '#0A4A78'})
    # shoulders: capacitors
    for cx in (18, 58):
        p.ball(cx, 26, 8.2, 7.4, STEEL)
        p.line(cx - 3, 23, cx + 3, 29, '#5D6893')
        p.line(cx + 3, 23, cx - 3, 29, '#5D6893')
    # head
    chip(p, 25, 5, 51, 23, 'lr', 4, COAL, 3, 0.52)
    p.paint(p.ellipse(38, 5, 3, 2) & (p.y > 5), ['#0F1020'], sep=None)
    eye = ['CCC......', 'CWWCC....', '.CWWWCC..', '..CCWWWC.', '....CCCC.']
    pal = {'C': '#28C8F0', 'W': '#E6FFFF'}
    p.stamp(eye, 27, 10, pal)
    p.stamp(eye, 40, 10, pal, flip=True)
    for k in range(6):
        p.stamp(['g', 'g'], 31 + k * 2 + (k > 2), 18, {'g': gold})
    # near arm (left): a big fist
    p.tube([(17, 29, 4.4), (10, 36, 4.8), (9, 41, 5)], COAL)
    chip(p, 4, 39, 19, 56, 'lr', 4, COAL, 3, 0.55)
    trace(p, [(7, 42), (7, 46), (11, 46), (11, 50)], '#1FB982', '#B6F5DC')
    for k in range(3):
        p.line(14, 43 + k * 4, 17, 43 + k * 4, '#0F1020')
    return finish(p, 38, 34)


def calculus():
    """微積分: a serpent in the shape of an integral sign, limits and dx included."""
    p = new()
    SNAKE = ['#04352F', '#0A6B4C', '#1FAE5B', '#7BE36A', '#E2FFA3']
    BELLY = ['#8A5A1E', '#D9A441', '#FFE08A', '#FFF7CF']
    path = [(20, 47, 6.0), (25, 56, 6.4), (35, 59.5, 6.6), (43, 53, 6.8), (45.5, 41, 6.8), (47, 28, 6.2), (50, 15, 5.2), (57, 7.5, 4.2), (65, 8, 3.2), (69, 13, 2.6)]
    m, t, nx, ny = p.tube(path, SNAKE)
    # belly side and scales
    belly = m & (nx < -0.18) & (ny > -0.75) & (t > 0.02) & (t < 0.93) & ~((ny < -0.35) & (t < 0.3))
    p.paint(belly & (nx < -0.30), BELLY, p.lit(nx, ny) * 0.9 + 0.12, sep=None)
    band = np.floor(t * 46).astype(int)
    p.flat(belly & (nx < -0.30) & (band % 2 == 0), '#B4761F', 0.55)
    p.flat(m & (nx > -0.30) & (np.floor(t * 15).astype(int) % 2 == 0) & (np.abs(nx - 0.12) < 0.42) & (t > 0.1), '#04352F', 0.42)
    # rattle
    p.ball(70, 16, 3.6, 3.4, GOLD)
    p.ball(71, 20, 2.6, 2.4, GOLD)
    # crest along the back of the head
    for a, b, c in (((16, 32), (22, 23), (23, 33)), ((22, 31), (31, 25), (29, 35)), ((27, 35), (37, 33), (30, 42))):
        p.paint(p.poly([a, b, c]), RED[1:4], 0.95 - (p.y - 24) / 26)
    # lower jaw, mouth, upper jaw
    jaw = p.poly([(28, 46), (24, 55), (10, 57), (4, 54), (13, 51), (20, 46)])
    p.paint(jaw, SNAKE, p.bevel(jaw, 3, 0.42))
    mouth = p.poly([(5, 43), (22, 40), (23, 48), (8, 54)])
    p.paint(mouth, ['#5E0A28', '#A8123A'], 0.8 - (p.x - 4) / 24)
    p.tube([(18, 49, 1.4), (10, 49.5, 1.2), (4, 47.5, 1.0)], ['#A8123A', '#FF6B6B'], sep=None)
    p.dots([(2, 45), (1, 44), (2, 48), (1, 49), (3, 46), (3, 47)], '#FF6B6B')
    skull = p.poly([(2, 41), (5, 35), (13, 31), (24, 30), (31, 35), (31, 46), (26, 50), (20, 45), (8, 45), (3, 45)])
    p.paint(skull, SNAKE, p.bevel(skull, 5, 0.60))
    p.paint(p.poly([(12, 33), (24, 32), (27, 36), (16, 37)]), ['#0A6B4C'], sep=None)
    p.stamp(['KKK.....', 'YYYKKK..', 'YWKYYYK.', '.YYKYY..', '..YYY...'], 14, 34, {'K': '#1A0A20', 'Y': '#FFD23E', 'W': '#FFFFFF'})
    p.dots([(4, 38), (6, 37)], '#04352F')
    for x, h in ((5, 5), (17, 4)):
        p.stamp(['WWS', 'WWS', '.WS', '.W.', '.W.'][:h], x, 45, {'W': '#FFFFFF', 'S': '#C9D2E8'})
    p.stamp(['.W', 'WW', 'WS'], 8, 51, {'W': '#FFFFFF', 'S': '#C9D2E8'})
    # limits and dx
    gold = {'a': '#FFF3A8', 'b': '#FFD23E', 'c': '#F29A16'}
    p.stamp(['.aa...aa.', 'a..a.a..b', 'b...b...b', 'b..b.b..c', '.cc...cc.'], 53, 18, gold)
    p.stamp(['.aa.', 'a..b', 'a..b', 'b..b', 'b..c', '.cc.'], 52, 55, gold)
    p.stamp(['...a......', '...a......', '...a......', '.aaa.a...a', 'a..b..b.b.', 'a..b...b..', 'b..b..b.b.', '.bbb.c...c'], 55, 34, gold)
    return finish(p, 32, 26)


def physics():
    """普通物理: a nucleus with a temper, electrons circling it, Newton's apple on top."""
    p = new()
    cx, cy = 38, 37
    ORB = ['#1691C9', '#46D8F5', '#B4FAFF']
    def ring(a, rx, ry, front, hide=None):
        n = 420
        for i in range(n):
            q = i / n * 2 * np.pi
            if (np.sin(q) > 0) != front:
                continue
            x, y = rx * np.cos(q), ry * np.sin(q)
            X, Y = cx + x * np.cos(a) - y * np.sin(a), cy + x * np.sin(a) + y * np.cos(a)
            b = 0.5 + 0.5 * np.sin(q) if front else 0.0
            col = ORB[0] if not front else ORB[2] if b > 0.86 else ORB[1]
            if 0 <= int(X) < p.w and 0 <= int(Y) < p.h and not (hide is not None and hide[int(Y), int(X)]):
                p.dots([(X, Y)], col)
    rings = [(0.42, 35, 12.5), (-0.42, 35, 12.5), (1.5708, 31, 10)]
    for r in rings:
        ring(*r, False)
    PRO = ['#6B0F2A', '#C9203F', '#FF5D5D', '#FFB39A']
    NEU = ['#1B1B5E', '#3A46C4', '#6F8CFF', '#C3D3FF']
    for x, y, r, k in ((24, 30, 7.5, NEU), (51, 28, 7.5, PRO), (22, 43, 7, PRO), (54, 43, 7.5, NEU), (31, 52, 7.5, NEU), (45, 53, 7.5, PRO), (38, 23, 7.5, NEU), (30, 24, 6.5, PRO), (47, 22, 6.5, NEU)):
        p.ball(x, y, r, r, k)
    FACE = ['#3A0F52', '#7A2B9E', '#B55AE0', '#E39BFF', '#FFE0FF']
    skin = p.ball(cx, cy + 1, 15.5, 14.5, FACE)
    eye = ['KK.......', 'WWKKK....', 'WWWWWKK..', 'WWKKWWWK.', '.WKKWWW..', '..WWWW...']
    pal = {'K': '#1A0A20', 'W': '#FFFFFF'}
    p.stamp(eye, 27, 30, pal)
    p.stamp(eye, 41, 30, pal, flip=True)
    p.paint(p.poly([(28, 41), (49, 41), (45, 48), (32, 48)]), ['#4A0A28'], sep='#1A0A20')
    for k in range(4):
        p.stamp(['WWWW', '.WW.', '.W..'], 29 + k * 5, 41, {'W': '#FFFFFF'})
    for i, r in enumerate(rings):
        ring(*r, True, skin if i == 2 else None)
    for a, rx, ry, q in ((0.42, 35, 12.5, 2.75), (-0.42, 35, 12.5, 0.45), (1.5708, 31, 10, 0.35)):
        x, y = rx * np.cos(q), ry * np.sin(q)
        p.ball(cx + x * np.cos(a) - y * np.sin(a), cy + x * np.sin(a) + y * np.cos(a), 3.7, 3.7, GOLD)
    # apple
    p.ball(35.5, 13.5, 5.6, 5.8, RED)
    p.ball(41, 13.5, 5, 5.6, RED, sep=None)
    p.line(38, 8, 39, 5, '#6B351A')
    p.paint(p.poly([(39, 7), (43, 3), (47, 4), (44, 8)]), GREEN[2:], 0.7 - (p.y - 3) / 9)
    p.stamp(['W', 'W'], 33, 11, {'W': '#FFFFFF'})
    # bolts
    for x, y in ((8, 13), (64, 60)):
        p.stamp(['..aa', '.aa.', 'aaaa', '.bb.', 'bb..', 'b...'], x, y, {'a': '#FFF3A8', 'b': '#FFD23E'})
    return finish(p, 38, 22)

def parrot():
    """學術英語（化學）: a parrot mage; its staff is a bubbling flask."""
    p = new()
    SCAR = ['#5E0A28', '#B3152F', '#F0333F', '#FF7A5C', '#FFC49A']
    SKY = ['#0D2A6B', '#1B5FC4', '#39A0F2', '#9CDBFF']
    ROBE = ['#1E1048', '#3B2490', '#6446D6', '#9C85FF', '#D8CCFF']
    # tail feathers
    p.tube([(52, 52, 4), (60, 60, 3.6), (68, 65, 1.6)], SKY)
    p.tube([(50, 54, 3.6), (56, 62, 3.2), (62, 66, 1.4)], SCAR)
    # staff
    p.tube([(13, 22, 1.5), (14, 44, 1.6), (15, 66, 1.5)], WOOD)
    # robe
    robe = p.poly([(28, 34), (52, 32), (57, 46), (60, 66), (22, 66), (25, 50)])
    p.paint(robe, ROBE, p.bevel(robe, 7, 0.50))
    p.paint(robe & (p.y > 62), GOLD[2:4], 0.7 - (p.x - 22) / 60, sep=None)
    for x0, y0, x1, y1 in ((36, 48, 34, 61), (46, 46, 49, 61)):
        p.line(x0, y0, x1, y1, '#1E1048')
    for x, y in ((41, 52), (30, 57), (52, 55)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFD23E'})
    # wing (far) and wing holding the staff
    p.paint(p.poly([(50, 36), (62, 40), (66, 50), (58, 54), (52, 48)]), SCAR, p.bevel(p.poly([(50, 36), (62, 40), (66, 50), (58, 54), (52, 48)]), 5, 0.42))
    p.paint(p.poly([(58, 47), (66, 48), (63, 56), (57, 53)]), ['#C98A12', '#FFD23E'], 0.8 - (p.x - 55) / 14)
    # head
    p.ball(37, 27, 13, 12, SCAR)
    face = p.ellipse(29.5, 28, 7.5, 7) & (p.x < 38)
    p.paint(face, ['#C9B4B0', '#F7EDE4', '#FFFFFF'], p.lit((p.x - 30) / 9, (p.y - 27) / 8), sep=None)
    for y in (31, 33):
        p.line(29, y, 34, y - 1, '#E07A7A')
    # beak
    beak = p.poly([(27, 22), (20, 22), (14, 27), (13, 35), (16, 38), (19, 33), (27, 33)])
    p.paint(beak, ['#1B1830', '#3A3558', '#6E689A', '#B9B3E0'], p.bevel(beak, 4, 0.5))
    p.paint(p.poly([(20, 34), (27, 33), (26, 38), (21, 38)]), ['#1B1830', '#3A3558'], 0.8 - (p.y - 33) / 6)
    p.dots([(19, 25)], '#EDEBFF')
    # eye
    p.stamp(['KKKK..', '.YYYKK', '.YKWY.', '.YKKY.', '..YY..'], 28, 23, {'K': '#1A0A20', 'Y': '#FFE45C', 'W': '#FFFFFF'})
    # wizard hat
    p.paint(p.ellipse(39, 16, 18, 4.6, 0.10), ROBE, p.lit((p.x - 39) / 18, (p.y - 16) / 5))
    cone = p.poly([(28, 16), (33, 5), (41, 1), (52, 3), (58, 9), (50, 8), (47, 10), (51, 17), (44, 19), (33, 18)])
    p.paint(cone, ROBE, p.bevel(cone, 6, 0.55))
    p.paint(p.poly([(28, 13), (50, 14), (51, 18), (43, 19.5), (27, 17)]), GOLD[1:4], 0.95 - (p.x - 27) / 30, sep=None)
    p.stamp(['..a..', '.aaa.', 'aaaaa', '.a.a.'], 37, 6, {'a': '#FFF3A8'})
    # wing in front
    wing = p.poly([(27, 38), (38, 37), (40, 45), (30, 50), (17, 49), (13, 45), (20, 43)])
    p.paint(wing, SCAR, p.bevel(wing, 5, 0.58))
    for k, c in enumerate((GOLD[1:4], SKY[1:])):
        m = p.poly([(15 + k * 2, 46 + k * 3), (31 + k * 2, 47 + k * 2.4), (28 + k * 2, 50 + k * 3), (18 + k * 3, 50 + k * 3)])
        p.paint(m, c, 0.9 - (p.x - 14) / 22)
    # flask on the staff
    glassy = p.poly([(10, 3), (17, 3), (17, 9), (24, 20), (23, 23), (4, 23), (3, 20), (10, 9)])
    p.paint(glassy, ['#29506B', '#4F8AA3', '#8FD0DE'], p.bevel(glassy, 2.5, 0.55))
    juice = p.poly([(8, 13), (19, 13), (23, 20), (22, 22), (5, 22), (4, 20)])
    p.paint(juice, ['#1A8F3A', '#3FDD55', '#B8FF7A'], 0.9 - (p.y - 12) / 14 - (p.x - 4) / 40, sep=None)
    p.stamp(['WWWWWWWWW'], 9, 2, {'W': '#DDF8FF'})
    p.dots([(10, 17), (15, 15), (17, 19), (12, 20)], '#EBFFD0')
    p.dots([(9, 11), (8, 13), (7, 15)], '#FFFFFF')
    for x, y, r in ((14, -1, 0), (20, 6, 1.6), (24, 1, 2.2), (17, -2, 1)):
        if r:
            p.ball(x, y, r, r, ['#1A8F3A', '#3FDD55', '#B8FF7A'], sep=None)
    return finish(p, 40, 27)


def book():
    """商務英文: a haunted dictionary in a tie."""
    p = new()
    COVER = ['#3A0A1E', '#7A1230', '#BD2340', '#EE5560', '#FFAFA0']
    GHOST = ['#2A5C9E', '#4F9BDD', '#8CD4FA', '#D2F6FF', '#FFFFFF']
    # ghost body under the book
    body = p.poly([(20, 44), (56, 44), (61, 54), (66, 58), (72, 57), (68, 63), (60, 65), (54, 61), (47, 66), (40, 61), (33, 66), (27, 60), (20, 64), (14, 60)])
    p.paint(body, GHOST, p.bevel(body, 7, 0.50))
    # arms
    p.tube([(16, 38, 3.2), (8, 42, 3.4), (4, 35, 3.0)], GHOST)
    p.ball(4.5, 31, 4.2, 4.0, GHOST)
    for x, y in ((1, 25), (5, 24), (9, 26)):
        p.tube([(4.5 + (x - 4.5) * 0.5, 30, 1.6), (x, y, 1.1)], GHOST, sep=None)
    p.tube([(60, 38, 3.2), (69, 41, 3.4), (72, 48, 3.0)], GHOST)
    # pages (block seen between the covers)
    p.paint(p.poly([(12, 33), (64, 33), (66, 48), (10, 48)]), ['#5E0A28'], sep=INK)
    # lower cover + lower pages
    low = p.poly([(9, 42), (67, 42), (64, 53), (12, 53)])
    p.paint(low, COVER, p.bevel(low, 3, 0.42))
    pages = p.poly([(12, 39), (64, 39), (62, 47), (14, 47)])
    p.paint(pages, PAPER[1:], 0.80 - (p.y - 38) / 16)
    for y in (43, 45):
        p.line(14, y, 61, y, '#B9A79C')
    # inside of the mouth
    p.paint(p.poly([(13, 32), (63, 32), (60, 41), (16, 41)]), ['#2A0618', '#5E0A28'], 0.2 + (p.y - 31) / 14)
    # tongue: a bookmark ribbon
    p.paint(p.poly([(30, 37), (41, 37), (42, 55), (36, 51), (30, 55)]), RED[1:], 0.78 - (p.y - 37) / 34)
    p.line(36, 39, 36, 50, '#A8123A')
    # upper cover
    top = p.poly([(15, 5), (61, 5), (68, 10), (68, 31), (8, 31), (8, 10)])
    p.paint(top, COVER, p.bevel(top, 4.5, 0.56))
    p.paint(p.poly([(11, 28), (65, 28), (64, 34), (12, 34)]), PAPER[2:], 0.7 - (p.y - 28) / 12)
    p.line(13, 31, 63, 31, '#B9A79C')
    # paper teeth
    for k in range(9):
        x = 13 + k * 5.7
        p.paint(p.poly([(x, 33), (x + 5.2, 33), (x + 2.6, 39)]), PAPER[2:], 0.9 - (p.y - 33) / 10)
    for k in range(7):
        x = 18 + k * 5.9
        if 28 < x < 42:
            continue
        p.paint(p.poly([(x, 41), (x + 5, 41), (x + 2.5, 36.5)]), PAPER[2:], 0.9 - (p.y - 34) / 12)
    # gold corners and title band
    for x, y, f in ((9, 6, False), (59, 6, True)):
        p.stamp(['.....aaaaa'[::-1] if False else '..aaaaaa', '.abbbbbc', 'abbbbbc.', 'abbbbc..', 'abbbc...', 'abbc....', 'abc.....', 'ac......'], x, y, {'a': '#FFF3A8', 'b': '#FFD23E', 'c': '#B9590F'}, flip=f)
    # eyes
    eye = ['GG.........', 'GWGG.......', 'GWWWGG.....', '.GWWWWGG...', '.GWWKKWWGG.', '..GWKKWWWG.', '...GGWWGG..', '.....GG....']
    pal = {'G': '#36E0A0', 'W': '#F4FFE8', 'K': '#0B2B2A'}
    p.stamp(eye, 21, 14, pal)
    p.stamp(eye, 44, 14, pal, flip=True)
    p.stamp(['.aaa.', 'a...a', 'aaaaa', 'a...a', 'a...a'], 36, 7, {'a': '#FFD23E'})
    # necktie
    p.paint(p.poly([(33, 53), (43, 53), (41, 57), (35, 57)]), ['#1B5FC4', '#39A0F2', '#9CDBFF'], 0.7 - (p.x - 33) / 14)
    p.paint(p.poly([(35, 57), (41, 57), (44, 66), (38, 69), (32, 66)]), ['#0D2A6B', '#1B5FC4', '#39A0F2'], 0.75 - (p.x - 32) / 14)
    for y in (60, 64):
        p.line(35, y + 2, 41, y - 1, '#9CDBFF')
    # letters
    for ch, x, y in ((['.a.', 'a.a', 'aaa', 'a.a'], 1, 10), (['aa.', 'ab.', 'aa.', 'aa.'], 72, 20)):
        pass
    p.outline()
    p.shadow(38, 67, 30, 3)
    return p


def ink():
    """中文思辨與表達: an ink dragon leaving its scroll."""
    p = new()
    # scroll
    paper = p.box(24, 9, 71, 57)
    p.paint(paper, PAPER[1:4], 0.72 - (p.x - 24) / 150 - (p.y - 9) / 200, dither=0.10)
    for y in (4, 56):
        m = p.box(20, y, 75, y + 6, 1)
        p.paint(m, WOOD, p.bevel(m, 3, 0.55))
        for x in (17, 74):
            m = p.box(x, y - 1, x + 4, y + 7, 1)
            p.paint(m, GOLD[1:], p.bevel(m, 2, 0.55))
    # writing
    for x in (66, 61):
        for y0, y1 in ((13, 17), (19, 22), (24, 30)) if x == 66 else ((13, 20), (22, 25)):
            p.line(x, y0, x, y1, '#7F7480')
            p.line(x + 1, y0 + 1, x + 1, y1 - 1, '#B9A79C')
    # seal
    p.paint(p.box(60, 43, 69, 51), ['#C2202E'], sep=None)
    p.stamp(['..a..', 'aaaaa', 'a.a.a', 'aaaaa', '..a..', '..a..'], 62, 44, {'a': '#FFE3D0'})
    # body
    body = [(58, 34, 1.2), (52, 26, 3.4), (43, 25, 5.4), (38, 34, 6.4), (45, 44, 6.4), (42, 55, 6.4), (30, 57, 6.2), (22, 48, 5.8), (22, 38, 5.4), (20, 30, 5.2)]
    m, t, nx, ny = p.tube(body, INKY)
    p.flat(m & (np.floor(t * 40).astype(int) % 3 == 0) & (np.abs(nx) < 0.6) & (t > 0.12), '#0D0F22', 0.34)
    # dry brush tail
    for k, (x, y) in enumerate(((60, 37), (62, 40), (59, 41), (64, 38), (57, 38))):
        p.dots([(x, y), (x + 1, y + (k % 2))], '#232A4E')
    # mane
    for a, b, c in (((22, 24), (36, 17), (27, 32)), ((22, 30), (37, 28), (25, 38)), ((22, 20), (32, 10), (26, 24))):
        p.paint(p.poly([a, b, c]), ['#171A33', '#41508A', '#7F93CF'], 0.8 - (p.x - 20) / 18)
    # claws
    for x, y in ((31, 62), (15, 55)):
        for d in (-3, 0, 3):
            p.tube([(x, y - 2, 1.6), (x + d, y + 2, 0.7)], GOLD[2:])
    # antlers
    p.tube([(19, 20, 1.6), (22, 12, 1.5), (20, 5, 0.8)], GOLD[1:])
    p.tube([(22, 13, 1.3), (27, 8, 0.7)], GOLD[1:], sep=None)
    p.tube([(13, 19, 1.4), (13, 12, 1.3), (9, 7, 0.7)], GOLD[1:])
    # head
    jaw = p.poly([(22, 32), (17, 38), (7, 38), (3, 35), (12, 32)])
    p.paint(jaw, INKY, p.bevel(jaw, 3, 0.44))
    p.paint(p.poly([(3, 28), (19, 28), (17, 35), (6, 35)]), ['#5E0A28', '#C2202E'], 0.7 - (p.x - 3) / 22)
    head = p.poly([(1, 25), (3, 20), (9, 19), (13, 16), (21, 16), (27, 22), (26, 32), (19, 32), (14, 30), (3, 30)])
    p.paint(head, INKY, p.bevel(head, 4.5, 0.62))
    p.stamp(['KKKK...', '.YYYKK.', '.YWKYY.', '..YYY..'], 13, 20, {'K': '#0D0F22', 'Y': '#FFD23E', 'W': '#FFFFFF'})
    p.dots([(3, 23), (5, 22)], '#0D0F22')
    for x in (4, 9, 14):
        p.stamp(['WW', 'WS', '.W'], x, 30, {'W': '#FFFFFF', 'S': '#C9D2E8'})
    # whiskers
    p.tube([(4, 27, 0.9), (0, 33, 0.8), (3, 42, 0.7), (1, 49, 0.5)], ['#7F93CF', '#DCE7FF'], sep=None)
    p.tube([(8, 37, 1.6), (7, 42, 1.2), (10, 46, 0.6)], ['#41508A', '#7F93CF', '#DCE7FF'])
    # drops
    for x, y, r in ((10, 53, 1.8), (5, 58, 2.4), (47, 14, 1.4), (52, 17, 0.9)):
        p.ball(x, y, r, r, ['#171A33', '#41508A', '#7F93CF'], sep=None)
    return finish(p, 40, 33)


def exam():
    """Every other exam: a living answer sheet with a red-pen lance."""
    p = new()
    INKS = ['#171A33', '#2F3A6B', '#5C6DB5', '#A9B8F2']
    # far arm, legs
    p.tube([(57, 42, 2.4), (66, 46, 2.4), (70, 40, 2.4)], INKS)
    p.ball(70, 37, 3.6, 3.4, INKS)
    for x in (28, 46):
        p.tube([(x, 55, 2.4), (x, 62, 2.4)], INKS)
        p.paint(p.ellipse(x - 1.5, 64, 6, 4) & (p.y < 66), INKS, p.lit((p.x - x + 1.5) / 6, (p.y - 64) / 4))
    # back sheets
    p.paint(p.poly([(21, 10), (62, 6), (66, 54), (25, 58)]), ['#8A7688'])
    p.paint(p.poly([(19, 11), (60, 8), (63, 55), (23, 59)]), ['#CBB9B2'])
    # sheet
    sheet_ = p.poly([(16, 9), (50, 9), (58, 17), (59, 58), (52, 56), (45, 59), (38, 56), (31, 59), (24, 56), (17, 59)])
    p.paint(sheet_, PAPER[1:], p.bevel(sheet_, 3, 0.74))
    p.paint(p.poly([(50, 9), (58, 17), (50, 18)]), ['#B9A79C', '#E4D8C2'], 0.8 - (p.x - 50) / 10)
    # printed lines, answers
    for y in (13, 15):
        p.line(20, y, 32, y, '#B9A79C')
    p.stamp(['rrrrrrr', 'r.....r', 'r.....r', 'rrrrrrr'], 38, 12, {'r': '#F02B4C'})
    for j in range(2):
        for i in range(5):
            x, y = 21 + i * 7, 48 + j * 4
            on = (i, j) in ((1, 0), (3, 1))
            p.stamp(['.aa.', 'a%sa' % ('aa' if on else '..'), '.aa.'], x, y, {'a': '#2F3A6B' if on else '#B0A0A6'})
    # face: red ink
    eye = ['RR.........', 'RRRR.......', '.RRRRR.....', '.RYYRRRR...', '..RYKKYRRR.', '..RYKKYYRR.', '...RYYYRR..', '....RRR....']
    pal = {'R': '#E3203F', 'Y': '#FFE45C', 'K': '#2A0618'}
    p.stamp(eye, 21, 20, pal)
    p.stamp(eye, 42, 20, pal, flip=True)
    p.paint(p.poly([(22, 34), (54, 34), (50, 43), (44, 45), (31, 45), (25, 42)]), ['#4A0A20', '#7A0C2C'], 0.2 + (p.y - 34) / 14, sep='#E3203F')
    for k in range(7):
        p.paint(p.poly([(23 + k * 4.4, 34), (27.4 + k * 4.4, 34), (25 + k * 4.4, 39)]), ['#E4D8C2', '#FFFFFF'], 0.9 - (p.y - 34) / 8, sep=None)
    for k in range(4):
        p.paint(p.poly([(30 + k * 4.4, 45), (34.4 + k * 4.4, 45), (32 + k * 4.4, 41)]), ['#E4D8C2', '#FFFFFF'], 0.2 + (45 - p.y) / 6, sep=None)
    # horns: folded paper dipped in red
    p.tube([(21, 10, 3.6), (14, 7, 2.8), (12, 0, 0.8)], RED)
    p.tube([(53, 12, 3.6), (61, 7, 2.8), (62, 0, 0.8)], RED)
    # lance: a red pen
    def pen(x0, y0, x1, y1, r):
        d = np.hypot(x1 - x0, y1 - y0)
        ux, uy = (x1 - x0) / d, (y1 - y0) / d
        t = (p.x - x0) * ux + (p.y - y0) * uy
        s = ((p.x - x0) * -uy + (p.y - y0) * ux) / r
        lite = 0.55 + s * 0.42
        a = (np.abs(s) <= 1)
        whole = a & (t >= 0) & (t <= d - 6) | (t > d - 6) & (t <= d) & (np.abs(s) <= (d - t) / 6 + 0.2)
        p.paint(whole, ['#C9D2E8'])
        p.paint(a & (t >= 0) & (t <= d - 6), RED, lite, sep=None)
        p.paint(a & (t >= 6) & (t <= 8), ['#8E96B8', '#F4F7FF'], lite, sep=None)
        p.paint((t > d - 6) & whole, STEEL[1:], lite, sep=None)
        p.paint((t > d - 2) & whole, ['#F02B4C'], sep=None)
    pen(19, 64, 3, 14, 2.7)
    p.tube([(18, 42, 2.4), (12, 47, 2.4)], INKS)
    p.ball(12, 45, 3.8, 3.6, INKS)
    return finish(p, 40, 32)


BOSSES = {'cpp': cpp, 'intro': intro, 'digital': digital, 'calculus': calculus, 'physics': physics, 'parrot': parrot, 'book': book, 'ink': ink, 'exam': exam}
