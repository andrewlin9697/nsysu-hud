"""打王: the small monsters of ordinary classes (44×42) and the things that are not fights (64×58)."""
from pixel import INK, Pix, np, rgb, shift
from rpg_bosses import COAL, CREAM, CYAN, GOLD, GREEN, INKY, PAPER, PURPLE, RED, STEEL, TEAL, WOOD, chip

W, H, FLOOR = 44, 42, 39
EYE = {'K': '#1A0A20', 'W': '#FFFFFF', 'Y': '#FFE45C', 'R': '#FF2F52', 'o': '#C9D2E8'}


def small():
    return Pix(W, H)


def done(p, rx=15, cx=None, floor=FLOOR):
    p.outline()
    p.shadow(p.w / 2 if cx is None else cx, floor, rx, 2.4)
    return p


def cpp():
    """C++: a bug, of course."""
    p = small()
    for x, y, x2, y2, x3, y3 in ((15, 27, 7, 24, 3, 30), (14, 31, 7, 32, 4, 38), (17, 33, 12, 37, 10, 39), (30, 27, 37, 24, 41, 30), (31, 31, 37, 32, 40, 38), (28, 33, 33, 37, 35, 39)):
        p.tube([(x, y, 1.6), (x2, y2, 1.4), (x3, y3, 0.9)], COAL[1:])
    # shell
    p.ball(23, 24, 13.5, 12, RED)
    p.line(23, 12, 23, 36, '#5E0A28')
    pal = {'a': '#FFF6E0'}
    p.stamp(['..aa', '.a..', '.a..', 'a...', '.a..', '.a..', '..aa'], 15, 21, pal)
    p.stamp(['aa..', '..a.', '..a.', '...a', '..a.', '..a.', 'aa..'], 27, 21, pal)
    # head
    p.tube([(18, 9, 0.9), (14, 4, 0.9), (10, 4, 1.2)], COAL[1:])
    p.tube([(27, 9, 0.9), (31, 4, 0.9), (35, 4, 1.2)], COAL[1:])
    p.ball(22.5, 13.5, 10, 7.2, COAL)
    p.stamp(['YY....', 'YWYY..', '.YWKY.', '..YYY.'], 15, 11, EYE)
    p.stamp(['YY....', 'YWYY..', '.YWKY.', '..YYY.'], 24, 11, EYE, flip=True)
    p.stamp(['W....W', 'WW..WW'], 20, 18, EYE)
    return done(p)


def intro():
    """計概: a floppy disk with an attitude."""
    p = small()
    BLUE = ['#10205E', '#2348B8', '#3E7BF0', '#86B6FF', '#D9E9FF']
    for x in (13, 26):
        p.tube([(x + 2, 31, 1.8), (x + 2, 35, 1.8)], COAL)
        p.paint(p.ellipse(x + 1, 37, 4.5, 3) & (p.y < 39), RED, p.lit((p.x - x - 1) / 4.5, (p.y - 37) / 3))
    p.tube([(34, 22, 1.7), (40, 20, 1.7), (41, 14, 1.6)], BLUE)
    p.ball(41, 12, 2.6, 2.5, BLUE)
    body = p.poly([(7, 5), (32, 5), (36, 9), (36, 33), (7, 33)])
    p.paint(body, BLUE, p.bevel(body, 2.6, 0.56))
    shutter = p.box(13, 5, 29, 13)
    p.paint(shutter, STEEL, p.bevel(shutter, 2, 0.6))
    p.paint(p.box(22, 6, 26, 12), ['#2C3158'], sep=None)
    label = p.box(10, 19, 33, 33)
    p.paint(label, PAPER[2:], 0.8 - (p.y - 19) / 40)
    p.paint(p.box(10, 19, 33, 21), ['#F29A16'], sep=None)
    p.stamp(['KK....', 'WWKK..', 'WKKWK.', '.KKW..', '..W...'], 12, 14, EYE)
    p.stamp(['KK....', 'WWKK..', 'WKKWK.', '.KKW..', '..W...'], 25, 14, EYE, flip=True)
    p.paint(p.poly([(14, 24), (29, 24), (27, 29), (16, 29)]), ['#5E0A28'], sep='#1A0A20')
    for k in range(4):
        p.stamp(['WWo', '.W.'], 15 + k * 4 - (k == 3), 24, EYE)
    p.tube([(8, 24, 1.7), (3, 27, 1.7), (3, 21, 1.6)], BLUE)
    p.ball(3.2, 19, 2.6, 2.5, BLUE)
    return done(p, 14, 22)


def digital():
    """數位設計: a chip that walks on its pins."""
    p = small()
    for k in range(4):
        x = 7 + k * 8
        p.tube([(x + 4, 27, 1.5), (x + 1 + k * 0.9, 31, 1.4), (x + 1 + k * 0.9, 38, 1.1)], GOLD[1:])
    for k in range(4):
        x = 9 + k * 8
        p.tube([(x, 12, 1.4), (x, 7, 1.2)], GOLD[1:])
    body = p.box(4, 11, 40, 30, 2)
    p.paint(body, COAL, p.bevel(body, 3, 0.52))
    p.paint(p.ellipse(4, 20, 2.6, 3) & body, ['#0F1020'], sep=None)
    pal = {'C': '#1FD08C', 'W': '#E6FFF2'}
    p.stamp(['CC.....', 'CWCC...', 'CWWWC..', '.CWWWCC', '..CCCC.'], 11, 14, pal)
    p.stamp(['CC.....', 'CWCC...', 'CWWWC..', '.CWWWCC', '..CCCC.'], 26, 14, pal, flip=True)
    p.stamp(['.CCC..C..CCC..C.', '.C.C.CC..C.C.CC.', '.C.C..C..C.C..C.', '.CCC..C..CCC..C.'], 14, 23, {'C': '#8FF2C6'})
    # a spark between two pins
    p.stamp(['..a.', '.aa.', 'aaaa', '..a.', '.a..'], 31, 1, {'a': '#FFF3A8'})
    return done(p, 16, 22)


def calculus():
    """微積分: pi has legs anyway."""
    p = small()
    JADE = ['#053B44', '#0B7A78', '#21B8A2', '#83EBC8', '#E4FFF0']
    p.tube([(16, 17, 3.6), (15, 26, 3.8), (11, 36, 3.6)], JADE)
    p.tube([(29, 17, 3.6), (29, 28, 3.8), (33, 36, 3.8), (37, 33, 1.8)], JADE)
    p.tube([(4, 19, 2.0), (9, 13, 4.6), (20, 13.5, 5.2), (32, 12.5, 4.8), (40, 9, 2.4)], JADE)
    p.stamp(['KK.....', 'YYKK...', 'YWKYKK.', '.YKKY..', '..YY...'], 12, 10, EYE)
    p.stamp(['KK.....', 'YYKK...', 'YWKYKK.', '.YKKY..', '..YY...'], 24, 10, EYE, flip=True)
    p.stamp(['W..W'], 20, 18, EYE)
    for x, y in ((36, 18), (5, 27), (39, 24)):
        p.dots([(x, y)], '#FFD23E')
    p.stamp(['.a.', 'aaa', '.a.'], 38, 1, {'a': '#FFD23E'})
    return done(p, 16, 22)


def physics():
    """普物: a magnet with its poles up and sparks between them."""
    p = small()
    r = np.hypot(p.x - 22, p.y - 22)
    shape = (r <= 15.5) & (r >= 5.6) & (p.y >= 22) | p.box(6.5, 7, 16.4, 22) | p.box(27.6, 7, 37.5, 22)
    for x in (13, 26):
        p.paint(p.ellipse(x + 2.5, 38, 5, 3.4) & (p.y < 39), COAL, p.lit((p.x - x - 2) / 5, (p.y - 37) / 3))
    light = p.bevel(shape, 3.8, 0.56)
    p.paint(shape, ['#5E0A28', '#B3152F', '#F0333F', '#FF8A70', '#FFD2B8'], light)
    p.paint(shape & (p.x > 22), ['#10205E', '#2348B8', '#3E7BF0', '#86B6FF', '#D9E9FF'], light, sep=None)
    p.paint(shape & (p.y < 13), STEEL, light, sep=None)
    p.line(7, 13, 15, 13, INK); p.line(28, 13, 36, 13, INK)
    p.stamp(['KK......', 'WWKK....', 'WWWWKK..', 'WWKKWWK.', '.WKKWW..', '..WWW...'], 11, 23, EYE)
    p.stamp(['KK......', 'WWKK....', 'WWWWKK..', 'WWKKWWK.', '.WKKWW..', '..WWW...'], 25, 23, EYE, flip=True)
    p.stamp(['KKKKKKKK', 'KWKWWKWK', '.KKKKKK.'], 18, 32, EYE)
    p.stamp(['a......a......a.', '.aa...a.a...aa..', '...aaa...aaa....'], 14, 3, {'a': '#FFE45C'})
    p.stamp(['a......a......a.', '.aa...a.a...aa..', '...aaa...aaa....'], 14, 2, {'a': '#FFFBD6'})
    for x, y in ((2, 9), (40, 11)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFE45C'})
    return done(p, 14, 22)


def flask():
    """英語化學: something green lives in the flask."""
    p = small()
    glass = p.poly([(16, 3), (28, 3), (28, 14), (40, 33), (38, 38), (6, 38), (4, 33), (16, 14)])
    p.paint(glass, ['#1F4257', '#35708A', '#7FC4D6', '#DDF8FF'], p.bevel(glass, 2.6, 0.42))
    juice = p.poly([(12, 21), (32, 21), (39, 33), (37, 37), (7, 37), (5, 33)])
    wob = p.y > 21 + np.round(np.sin(p.x / 3.1) * 1.2)
    p.paint(juice & wob, ['#0E6B32', '#1FA544', '#57E05A', '#C6FF86'], 0.92 - (p.y - 20) / 26 - (p.x - 6) / 70, sep=None)
    p.paint(p.box(14, 1, 30, 5, 1), ['#7FC4D6', '#DDF8FF'], 0.9 - (p.x - 14) / 20)
    p.stamp(['KK.....', 'WWKK...', 'WWWKKK.', 'WWKKWW.', '.WKKW..', '..WW...'], 11, 24, EYE)
    p.stamp(['KK.....', 'WWKK...', 'WWWKKK.', 'WWKKWW.', '.WKKW..', '..WW...'], 25, 24, EYE, flip=True)
    p.stamp(['K......K', '.KKKKKK.', '..W..W..'], 18, 32, EYE)
    for x, y in ((18, 17), (24, 14), (20, 10), (25, 19)):
        p.stamp(['aa', 'ab'], x, y, {'a': '#C6FF86', 'b': '#57E05A'})
    p.line(18, 6, 18, 13, '#FFFFFF')
    p.line(9, 30, 12, 25, '#E8FFD0')
    p.stamp(['.aa', 'aba', 'aa.'], 31, 0, {'a': '#57E05A', 'b': '#EBFFD0'})
    return done(p, 18, 22)


def case():
    """商務英文: a briefcase that bites."""
    p = small()
    LEA = ['#33170F', '#6B351A', '#A85F2A', '#DB954A', '#FFCF85']
    for x in (12, 27):
        p.paint(p.ellipse(x + 2, 37, 4.6, 3) & (p.y < 39), LEA[:4], p.lit((p.x - x - 2) / 5, (p.y - 37) / 3))
    p.tube([(15, 9, 1.4), (16, 4, 1.5), (28, 4, 1.5), (29, 9, 1.4)], GOLD[1:])
    low = p.box(5, 24, 39, 36, 1)
    p.paint(low, LEA, p.bevel(low, 3, 0.46))
    p.paint(p.poly([(6, 18), (38, 18), (36, 28), (8, 28)]), ['#3A0614', '#7A0C2C'], 0.1 + (p.y - 17) / 14)
    p.paint(p.poly([(15, 25), (27, 24), (28, 34), (22, 36), (15, 33)]), RED[1:], 0.95 - (p.y - 23) / 20)
    p.line(21, 27, 22, 33, '#A8123A')
    top = p.poly([(5, 8), (39, 8), (40, 19), (4, 19)])
    p.paint(top, LEA, p.bevel(top, 3, 0.58))
    for x in (4, 34):
        p.paint(p.box(x + 1, 8, x + 6, 12), GOLD[1:], 0.9 - (p.x - x) / 9, sep=None)
    for k in range(8):
        p.paint(p.poly([(5 + k * 4.3, 19), (9.3 + k * 4.3, 19), (7 + k * 4.3, 24)]), ['#C9D2E8', '#FFFFFF'], 0.95 - (p.y - 19) / 8)
    p.stamp(['KK.....', 'YYKK...', 'YYWKKK.', '.YKKYY.', '..YYY..'], 11, 11, EYE)
    p.stamp(['KK.....', 'YYKK...', 'YYWKKK.', '.YKKYY.', '..YYY..'], 26, 11, EYE, flip=True)
    return done(p, 17, 22)


def drop():
    """中文思辨: a spirit of ink wearing its brush."""
    p = small()
    body = p.ellipse(22, 28, 14.5, 10.8) | p.poly([(11, 24), (17, 14), (24, 11), (30, 16), (34, 24)])
    p.paint(body, INKY, p.bevel(body, 8, 0.52))
    p.tube([(12, 33, 3), (6, 36, 2.6), (2, 38, 1.4)], INKY)
    p.tube([(33, 32, 3), (39, 34, 2.4), (42, 38, 1.2)], INKY)
    # brush
    p.tube([(22, 14, 3.4), (24, 9, 3.2), (25.5, 6, 2.2)], PAPER[1:])
    p.tube([(25, 7, 2.2), (30, -2, 1.8)], WOOD)
    p.tube([(24.6, 8, 2.6), (25.6, 5.6, 2.5)], GOLD[1:], sep=None)
    p.ball(16.5, 25, 4.4, 5, ['#DCE7FF', '#FFFFFF'])
    p.ball(28, 25, 4.4, 5, ['#DCE7FF', '#FFFFFF'])
    p.stamp(['KK', 'KK', 'KK'], 15, 25, EYE)
    p.stamp(['KK', 'KK', 'KK'], 26, 25, EYE)
    p.line(11, 18, 18, 21, '#0D0F22'); p.line(33, 18, 26, 21, '#0D0F22')
    p.line(11, 19, 17, 22, '#0D0F22'); p.line(33, 19, 27, 22, '#0D0F22')
    p.paint(p.poly([(17, 32), (28, 32), (25, 36), (20, 36)]), ['#C2202E'], sep='#0D0F22')
    p.stamp(['W....W'], 19, 32, EYE)
    p.dots([(12, 28), (12, 29), (32, 28)], '#7F93CF')
    return done(p, 18, 22)


# ---------------------------------------------------------------- not a fight

def big():
    return Pix(64, 58)


def chest():
    """A deadline: a chest that shuts on time, a sealed letter, sand running out."""
    p = big()
    # back lid
    lid = p.poly([(5, 14), (9, 8), (45, 8), (49, 14), (49, 27), (5, 27)])
    p.paint(lid, WOOD, p.bevel(lid, 4, 0.42))
    inner = p.poly([(9, 16), (12, 12), (42, 12), (45, 16), (45, 27), (9, 27)])
    p.paint(inner, ['#33170F', '#5A2A16'], 0.2 + (p.y - 12) / 26, sep='#33170F')
    p.paint(p.box(4, 26, 50, 31), ['#FFF3A8', '#FFFFFF'], 0.9 - np.abs(p.x - 27) / 30)
    # letter
    env = p.poly([(13, 10), (39, 5), (42, 21), (16, 26)])
    p.paint(env, PAPER[2:], 0.9 - (p.y - 6) / 40)
    p.line(13, 10, 28, 17, '#B9A79C'); p.line(39, 5, 28, 17, '#B9A79C')
    p.ball(28, 17, 3.4, 3.3, RED)
    # body
    front = p.box(4, 30, 50, 52, 1)
    p.paint(front, WOOD, p.bevel(front, 4, 0.55))
    for y in (37, 44):
        p.line(6, y, 48, y, '#33170F')
    for x in (4, 41):
        m = p.box(x, 30, x + 9, 52, 1)
        p.paint(m, GOLD, p.bevel(m, 3, 0.55))
        p.dots([(x + 4, 33), (x + 4, 48)], '#FFF3A8')
    p.paint(p.box(4, 30, 50, 34), GOLD, 0.92 - (p.x - 4) / 60)
    m = p.box(21, 31, 33, 44, 2)
    p.paint(m, GOLD, p.bevel(m, 3, 0.62))
    p.paint(p.ellipse(27, 36.5, 2, 2) | p.box(26, 37, 28, 41), ['#33170F'], sep=None)
    # hourglass
    for y in (28, 49):
        m = p.box(49, y, 63, y + 4, 1)
        p.paint(m, WOOD, p.bevel(m, 2, 0.6))
    top = p.poly([(51, 32), (61, 32), (61, 35), (57, 40), (57, 41), (61, 46), (61, 49), (51, 49), (51, 46), (55, 41), (55, 40), (51, 35)])
    p.paint(top, ['#35708A', '#7FC4D6', '#DDF8FF'], 0.75 - (p.x - 51) / 16)
    p.paint(p.poly([(52, 35), (60, 35), (56.5, 39.5), (55.5, 39.5)]), ['#FFD23E'], sep=None)
    p.paint(p.poly([(52, 49), (60, 49), (59, 46), (56, 44), (53, 46)]), ['#F29A16', '#FFD23E'], 0.8 - (p.x - 52) / 12, sep=None)
    p.line(56, 39, 56, 46, '#FFF3A8')
    for x, y in ((8, 4), (46, 2), (3, 18)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFF3A8'})
    p.outline()
    p.shadow(33, 53, 31, 3.4)
    return p


def prize():
    """Marked papers: open the chest and see."""
    p = big()
    lid = p.poly([(9, 12), (13, 6), (51, 6), (55, 12), (55, 27), (9, 27)])
    p.paint(lid, WOOD, p.bevel(lid, 4, 0.42))
    p.paint(p.poly([(13, 14), (16, 10), (48, 10), (51, 14), (51, 27), (13, 27)]), ['#33170F', '#5A2A16'], 0.2 + (p.y - 10) / 26, sep='#33170F')
    p.paint(p.box(8, 26, 56, 31), ['#FFF3A8', '#FFFFFF'], 0.9 - np.abs(p.x - 32) / 30)
    sheet = p.poly([(20, 2), (42, 0), (46, 27), (23, 29)])
    p.paint(sheet, PAPER[2:], 0.95 - (p.x - 18) / 60)
    for y in (7, 10, 13):
        p.line(24, y, 34, y - 1, '#B9A79C')
    p.stamp(['....r....', '....r....', '...rrr...', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '..rrrrr..', '.rrr.rrr.', '.r.....r.'], 30, 15, {'r': '#F02B4C'})
    front = p.box(8, 30, 56, 52, 1)
    p.paint(front, WOOD, p.bevel(front, 4, 0.55))
    for y in (37, 44):
        p.line(10, y, 54, y, '#33170F')
    for x in (8, 47):
        m = p.box(x, 30, x + 9, 52, 1)
        p.paint(m, GOLD, p.bevel(m, 3, 0.55))
        p.dots([(x + 4, 33), (x + 4, 48)], '#FFF3A8')
    p.paint(p.box(8, 30, 56, 34), GOLD, 0.92 - (p.x - 8) / 62)
    m = p.box(26, 31, 38, 44, 2)
    p.paint(m, GOLD, p.bevel(m, 3, 0.62))
    p.paint(p.ellipse(32, 36.5, 2, 2) | p.box(31, 37, 33, 41), ['#33170F'], sep=None)
    for x, y in ((5, 5), (57, 3), (59, 20), (3, 22)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFF3A8'})
    p.outline()
    p.shadow(32, 53, 30, 3.4)
    return p


def letter():
    """Something to do: a letter that found you."""
    p = big()
    for s, c in ((-1, 0), (1, 1)):
        for k in range(3):
            pts = [(32 + s * 13, 24 + k * 4, 3.2), (32 + s * (22 - k * 2), 18 + k * 5, 3.0), (32 + s * (30 - k * 3), 8 + k * 8, 1.4)]
            p.tube(pts, ['#5C6DB5', '#A9B8F2', '#DCE7FF', '#FFFFFF'])
    env = p.box(12, 16, 52, 45, 1)
    p.paint(env, PAPER[1:], p.bevel(env, 3, 0.70))
    p.paint(p.poly([(13, 17), (51, 17), (33, 33), (31, 33)]), PAPER[2:], 0.95 - (p.y - 16) / 26, sep='#B9A79C')
    p.line(13, 44, 25, 32, '#B9A79C'); p.line(50, 44, 39, 32, '#B9A79C')
    p.ball(32, 32, 6, 5.8, RED)
    p.stamp(['a.a', 'aaa', '.a.'], 31, 31, {'a': '#FFC2A8'})
    for x, y in ((6, 38), (56, 36), (32, 5)):
        p.stamp(['.a.', 'aaa', '.a.'], x, y, {'a': '#FFF3A8'})
    p.outline()
    p.shadow(32, 53, 20, 3)
    return p


def gate():
    """Bookings: a gate that stays shut until opening time. Its sign shows a ticket."""
    p = big()
    STONE = ['#2B2447', '#4B4270', '#75699F', '#A79BCB', '#DED6F2']
    wall = p.box(5, 14, 59, 53)
    p.paint(wall, STONE, p.bevel(wall, 4, 0.52))
    for j, y in enumerate(range(18, 53, 6)):
        p.line(6, y, 58, y, '#3A3160')
        for x in range(9 + (j % 2) * 5, 58, 10):
            p.line(x, y, x, y + 5, '#3A3160')
    for x in range(4, 58, 11):
        m = p.box(x, 8, x + 7, 15)
        p.paint(m, STONE, p.bevel(m, 2.5, 0.6))
    # arch
    arch = (np.hypot(p.x - 32, p.y - 38) < 17) & (p.y < 38) | p.box(15, 38, 49, 53)
    p.paint(arch, STONE[1:], p.bevel(arch, 3, 0.62))
    hole = (np.hypot(p.x - 32, p.y - 39) < 13) & (p.y < 39) | p.box(19, 39, 45, 53)
    p.paint(hole, ['#0B0618', '#1A1036'], 0.1 + (p.y - 26) / 40)
    for x in range(22, 45, 5):
        p.flat(hole & (np.floor(p.x) == x), '#8E96B8')
        p.flat(hole & (np.floor(p.x) == x + 1), '#3F477A')
    for y in (33, 40, 47):
        p.flat(hole & (np.floor(p.y) == y), '#A9B0D0')
    # padlock with a clock face
    p.tube([(27, 41, 1.4), (27, 35, 1.5), (37, 35, 1.5), (37, 41, 1.4)], STEEL)
    m = p.box(24, 39, 40, 52, 2)
    p.paint(m, GOLD, p.bevel(m, 3, 0.62))
    p.paint(p.ellipse(32, 45.5, 5, 5), ['#FFFFFF'], sep='#6B2B12')
    p.line(32, 42, 32, 45, '#140A26'); p.line(32, 45, 34, 46, '#140A26')
    # torches
    for x in (9, 55):
        p.paint(p.box(x - 1, 33, x + 2, 42), WOOD, 0.7 - (p.x - x + 1) / 5)
        p.tube([(x + 0.5, 32, 3.0), (x + 0.5, 28, 2.2), (x + 1.2, 24, 0.7)], ['#D9441E', '#FF8A2B', '#FFD23E', '#FFF6C0'], sep=None)
    # ticket sign
    tk = p.box(17, 1, 47, 13, 1)
    p.paint(tk, ['#B9590F', '#F2A818', '#FFD84A', '#FFF1A6'], p.bevel(tk, 2, 0.62))
    for y in (3, 6, 9):
        p.dots([(39, y), (39, y + 1)], '#6B2B12')
    p.stamp(['...a...', '..aaa..', 'aaaaaaa', '.aaaaa.', '.aa.aa.'], 24, 4, {'a': '#B9590F'})
    p.dots([(16, 6), (16, 7), (17, 6), (17, 7), (46, 6), (46, 7), (47, 6), (47, 7)], '#140A26')
    p.outline()
    p.shadow(32, 54, 30, 3)
    return p


def slime():
    """Calendar entries: a slime that kept the page."""
    p = big()
    GEL = ['#0B4A7A', '#1382B8', '#37C1E8', '#93ECF8', '#EAFFFF']
    body = p.ellipse(32, 36, 25, 17) & (p.y < 52) | p.poly([(12, 30), (21, 15), (30, 8), (34, 3), (37, 9), (45, 17), (52, 30)])
    p.paint(body, GEL, p.bevel(body, 9, 0.50))
    p.flat(p.ellipse(20, 24, 2.6, 5, 0.5), '#FFFFFF')
    p.flat(p.ellipse(26, 15, 1.4, 2.4, 0.6), '#FFFFFF')
    # face
    for x in (21, 41):
        p.stamp(['.KK.', 'KWKK', 'KKKK', 'KKKK', '.KK.'], x - 2, 22, EYE)
    p.stamp(['K......K', '.KRRRRK.', '..KKKK..'], 28, 25, {'K': '#1A0A20', 'R': '#FF6B6B'})
    p.dots([(17, 28), (18, 28), (44, 28), (45, 28)], '#FF9DB0')
    # calendar page
    page = p.poly([(20, 32), (44, 32), (45, 51), (19, 51)])
    p.paint(page, PAPER[2:], 0.95 - (p.y - 32) / 40)
    p.paint(p.poly([(20, 32), (44, 32), (44, 37), (20, 37)]), RED[1:4], 0.8 - (p.x - 20) / 40, sep=None)
    for x in (25, 38):
        p.paint(p.box(x, 29, x + 2, 34), STEEL[2:], 0.7)
    for j in range(3):
        for i in range(6):
            on = (i, j) == (3, 1)
            p.stamp(['aa', 'aa'], 23 + i * 3, 39 + j * 4, {'a': '#F02B4C' if on else '#B9A79C'})
    # hands
    p.ball(18, 42, 4, 3.6, GEL)
    p.ball(46.5, 42, 4, 3.6, GEL)
    p.outline()
    p.shadow(32, 53, 27, 3.2)
    return p


SMALL = {'cpp': cpp, 'intro': intro, 'digital': digital, 'calculus': calculus, 'physics': physics, 'flask': flask, 'case': case, 'drop': drop}
THINGS = {'chest': chest, 'prize': prize, 'letter': letter, 'gate': gate, 'slime': slime}
