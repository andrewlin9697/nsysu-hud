#!/usr/bin/env python3
"""Planets for the 星球軌道 style: art/orbit-*.png (160 × 160, 256 colours with transparency).

    python3 scripts/art/orbit_planets.py                    # all of them into art/
    python3 scripts/art/orbit_planets.py lava --out /tmp    # only some, somewhere else
    python3 scripts/art/orbit_planets.py --sheet /tmp/x.png # and a contact sheet to look at

Every planet is a ray-traced ball: 3D noise on its surface, relief that catches the light, a soft
day–night line, light scattered in its air, a glow just outside the edge. The light always comes from the
lower left, where the star is. R in KINDS is the ball's radius in the 160 px picture; orbit.js repeats it.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L  # noqa: E402
from orbit import fbm3, noise3, worley3  # noqa: E402

SIZE, AA = 160, 3
AZ, EL = np.radians(222), np.radians(27)  # from the lower left, a little towards us
SUN = np.array([np.cos(EL) * np.cos(AZ), np.cos(EL) * np.sin(AZ), np.sin(EL)], np.float32)
rgb = L.rgb


def turn(p, spin, tilt, roll):
    """Rotates points: spin about the axis, tilt towards us, roll in the picture (degrees)."""
    x, y, z = p
    a, b, c = np.radians([roll, tilt, spin])
    x, y = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a)
    y, z = y * np.cos(b) + z * np.sin(b), -y * np.sin(b) + z * np.cos(b)
    return x * np.cos(c) + z * np.sin(c), y, -x * np.sin(c) + z * np.cos(c)


class Ball:
    def __init__(self, r, spin=0, tilt=0, roll=0):
        n = SIZE * AA
        y, x = np.mgrid[0:n, 0:n].astype(np.float32)
        self.n, self.R = n, r * AA
        self.X, self.Y = (x + 0.5 - n / 2) / self.R, -(y + 0.5 - n / 2) / self.R
        self.rr = np.hypot(self.X, self.Y)
        k = np.where(self.rr > 1, 1 / np.maximum(self.rr, 1e-6), 1)
        nx, ny = self.X * k, self.Y * k
        self.N = np.stack([nx, ny, np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1))], -1).astype(np.float32)
        self.P = turn((self.N[..., 0], self.N[..., 1], self.N[..., 2]), spin, tilt, roll)

    def fbm(self, freq, seed, octaves=5, gain=0.5, warp=0, ridged=False, squash=1.0):
        x, y, z = (c * freq for c in self.P)
        y = y * squash
        if warp:
            w = [fbm3(x * 0.8 + 5 * j, y * 0.8 - 3 * j, z * 0.8, seed + 50 + j, 3) for j in range(3)]
            x, y, z = x + warp * w[0], y + warp * w[1], z + warp * w[2]
        return fbm3(x, y, z, seed, octaves, gain, ridged=ridged)


def craters(b, seed, n, lo, hi, power=1.9):
    """Height of a cratered crust: bowls with raised rims and a little debris around them, and fresh rays."""
    r = np.random.default_rng(seed)
    h = np.zeros(b.rr.shape, np.float32)
    fresh = np.zeros(b.rr.shape, np.float32)
    P = np.stack(b.P, -1)
    size = lo * (1 - r.random(n) * (1 - (lo / hi) ** power)) ** (-1 / power)
    for s in np.sort(size)[::-1]:
        c = r.normal(size=3)
        c = c / np.linalg.norm(c)
        d = np.sqrt(np.maximum(((P - c.astype(np.float32)) ** 2).sum(-1), 0)) / s
        m = d < 2.6
        if not m.any():
            continue
        q = d[m]
        bowl = np.where(q < 1, (q * q - 1) * 0.9, 0) + 0.55 * np.exp(-((q - 1) / 0.20) ** 2) + 0.10 * np.exp(-((q - 1.4) / 0.5) ** 2)
        peak = 0.45 * np.exp(-(q / 0.16) ** 2) if s > 0.16 else 0
        keep = np.where(q < 1, 0.35, 1)  # a new crater wipes out what was there
        h[m] = h[m] * keep + (bowl + peak) * s * 0.55
        if r.random() < 0.10:
            fresh[m] += np.exp(-q * 1.1) * 0.8
    return h, fresh


def finish(b, o):
    """Lights the ball. o: albedo (H, W, 3), height, relief, glow (emitted), gloss, air {hex, rim, halo, wrap, dusk}, ring"""
    N, Z = b.N, b.N[..., 2]
    ndl0 = N @ SUN
    nrm = N
    if 'height' in o:
        gy, gx = np.gradient(o['height'], 1 / b.R)
        k = o.get('relief', 1.0) * np.sqrt(np.clip(Z, 0, 1))
        nrm = np.stack([N[..., 0] - k * gx, N[..., 1] + k * gy, N[..., 2] + 0.02], -1)
        nrm = nrm / np.linalg.norm(nrm, axis=-1, keepdims=True)
    air = o.get('air', {})
    w = air.get('wrap', 0.06)
    lam = np.clip((nrm @ SUN + w) / (1 + w), 0, 1)
    day = L.step(-w - 0.10, 0.22 + w, ndl0)
    lit = lam ** 0.88 * day * o.get('shadow', 1.0)
    key = o.get('key', 2.35)
    alb = o['albedo']
    limb = 0.45 + 0.55 * np.clip(Z, 0, 1) ** o.get('limb', 0.45)
    col = alb * (key * lit * limb)[..., None] * np.array([1.05, 1.0, 0.93], np.float32)
    # Dim starlight and the nebula keep the night side just visible, with a cool edge against the sky.
    back = np.clip(-(N[..., 0] * SUN[0] + N[..., 1] * SUN[1]), 0, 1)
    col = col + alb * np.array([0.030, 0.034, 0.055], np.float32) + rgb(o.get('edge', '#6F86C8')) * (0.075 * back * (1 - Z) ** 3.2)[..., None]
    if 'gloss' in o:
        hv = SUN + np.array([0, 0, 1], np.float32)
        hv = hv / np.linalg.norm(hv)
        s = np.clip(nrm @ hv, 0, 1)
        col = col + ((o['gloss'] * (0.85 * s ** 70 + 0.22 * s ** 14)) * day)[..., None] * np.array([1, 0.93, 0.80], np.float32)
    if 'over' in o:  # clouds: (colour, coverage)
        c, a = o['over']
        sh = np.clip((ndl0 + w) / (1 + w), 0, 1) ** 0.85 * day
        col = L.over(col, c * (key * sh * limb + 0.03)[..., None], a)
    if 'glow' in o:
        col = col + o['glow'] * (1 - 0.55 * lit)[..., None]
    if air:
        c = rgb(air['hex'])
        sun_side = np.clip(ndl0 + 0.28, 0, 1.2)
        rim = np.clip((1 - Z) ** air.get('fall', 2.6) * sun_side * air.get('rim', 1.0), 0, 0.92)
        col = L.over(col, c * 1.25, rim)
        col = col + c * (air.get('haze', 0.05) * sun_side)[..., None]
        if 'dusk' in air:
            col = col + rgb(air['dusk']) * (0.075 * np.exp(-((ndl0 - 0.04) / 0.13) ** 2) * (0.4 + 0.6 * (1 - Z)))[..., None]
    a = np.clip((1 - b.rr) * b.R + 0.5, 0, 1)
    if air.get('halo'):
        e = np.maximum(b.rr - 1, 0)
        h = np.exp(-e / 0.045) * 0.62 * air['halo'] + np.exp(-e / 0.11) * 0.22 * air['halo']
        h = h * np.clip(ndl0 + 0.42, 0, 1) * L.step(0, 0.03, (b.n / 2 / b.R) - b.rr)
        out = np.broadcast_to(rgb(air['hex']) * 1.15, col.shape)
        col = col * a[..., None] + out * ((1 - a) * h)[..., None]
        a = a + (1 - a) * h
    else:
        col = col * a[..., None]
    return col, a  # colour is premultiplied


def curve(x):
    lum = L.luminance(x)[..., None]
    x = x + np.maximum(lum - 0.7, 0) * 0.25
    return x * (1 + x / 6.0) / (1 + x * 0.80)


# ---------------------------------------------------------------- the planets

KINDS = {}


def planet(name, r=66):
    def deco(fn):
        KINDS[name] = (fn, r)
        return fn
    return deco


def ramp(t, *stops):
    return L.gradient(stops, np.clip(t, 0, 1))


@planet('lava')
def lava(r):
    b = Ball(r, 20, 8, -12)
    f1, f2 = worley3(*[np.asarray(c * 3.0 + 0.55 * fbm3(b.P[0] * 3 + 4 * j, b.P[1] * 3, b.P[2] * 3, 7 + j, 4), np.float32) for j, c in enumerate(b.P)], 3)
    g1, g2 = worley3(*[np.asarray(c * 7.5 + 0.5 * fbm3(b.P[0] * 7 + 4 * j, b.P[1] * 7, b.P[2] * 7, 27 + j, 3), np.float32) for j, c in enumerate(b.P)], 5)
    sea = L.step(0.10, 0.46, b.fbm(1.7, 11, 5, 0.55, 0.7))
    crack = np.exp(-(f2 - f1) / 0.055) + 0.50 * np.exp(-(g2 - g1) / 0.05) * L.step(-0.15, 0.35, b.fbm(2.2, 17, 3) + 0.6 * sea)
    fine = b.fbm(9, 13, 5, 0.6)
    heat = np.clip(crack * (0.62 + 0.8 * b.fbm(2.6, 19, 3)) + sea * (0.42 + 0.55 * b.fbm(6, 21, 4, 0.55, 0.8, ridged=True)), 0, 1.25)
    alb = ramp(0.42 + 0.7 * fine, (0, '#1A0C0A'), (0.5, '#4A2119'), (1, '#8A4A34'))
    glow = ramp(heat / 1.1, (0, '#000000'), (0.22, '#5A0A02'), (0.45, '#D8330A'), (0.70, '#FF8A1E'), (1, '#FFE9A0')) * (0.25 + 1.55 * heat)[..., None]
    h = 0.05 * fine + 0.10 * L.step(0, 0.35, f2 - f1) * (1 - sea)
    return finish(b, dict(albedo=alb, height=h, relief=1.5, glow=glow, key=2.7, edge='#C8553A', air=dict(hex='#FF5A2C', rim=0.85, halo=1.0, haze=0.05, wrap=0.10, fall=2.4)))


@planet('rust')
def rust(r):
    b = Ball(r, -40, 18, 16)
    big, fine = b.fbm(1.5, 31, 6, 0.55, 0.6), b.fbm(6, 35, 6, 0.6)
    h, fresh = craters(b, 37, 150, 0.035, 0.20)
    x, y, z = b.P
    canyon = np.exp(-((y - 0.05 - 0.10 * fbm3(x * 2.4, y * 1.2, z * 2.4, 41, 4)) / (0.024 + 0.026 * np.clip(fbm3(x * 4, y * 4, z * 4, 45, 3) + 0.4, 0, 1))) ** 2) * L.step(-0.1, 0.35, z)
    alb = ramp(0.50 + 0.85 * big + 0.34 * fine, (0, '#3E1C14'), (0.32, '#8A3F22'), (0.58, '#C96A38'), (0.82, '#E59A5E'), (1, '#F6CFA0'))
    alb = alb * (1 - 0.6 * canyon)[..., None]
    pole = L.step(0.84, 0.92, y + 0.10 * fine)
    alb = L.over(alb, rgb('#F2EDEA'), pole)
    storm = L.step(0.12, 0.55, b.fbm(2.2, 47, 5, 0.55, 1.2)) * 0.32
    alb = L.over(alb, rgb('#F0B888'), storm * (1 - pole))
    return finish(b, dict(albedo=alb, height=0.05 * fine + 0.05 * big + h * 0.55 - 0.06 * canyon, relief=1.25, key=2.6, edge='#7A86B8', air=dict(hex='#FFB08A', rim=0.62, halo=0.55, haze=0.03, wrap=0.08, dusk='#7A98D8', fall=3.0)))


@planet('ocean')
def ocean(r):
    b = Ball(r, 118, 16, -18)
    base = b.fbm(1.35, 103, 7, 0.56, 0.45)
    fine = b.fbm(7, 65, 5, 0.6)
    y = b.P[1]
    land = L.step(0.045, 0.085, base)
    shelf = np.exp(-np.maximum(0.06 - base, 0) / 0.055)
    wet = np.clip(0.55 + 1.1 * b.fbm(2.0, 71, 4) - 0.5 * np.exp(-((np.abs(y) - 0.38) / 0.16) ** 2), 0, 1)
    soil = L.over(ramp(0.5 + 0.7 * fine, (0, '#8A6A3C'), (0.5, '#C8A468'), (1, '#E8D2A0')), ramp(0.5 + 0.7 * fine, (0, '#123A1C'), (0.5, '#2F6A2C'), (1, '#6A9440')), wet)
    ice = L.step(0.80, 0.88, np.abs(y) + 0.10 * fine + 0.06 * base)
    sea = ramp(0.75 * shelf + 0.2 * fine, (0, '#04163E'), (0.45, '#0A3E86'), (1, '#2FA6C8'))
    alb = L.over(sea, soil, land)
    alb = L.over(alb, rgb('#EEF4F8'), ice)
    c = b.fbm(2.1, 81, 7, 0.60, 1.25, squash=1.7) + 0.22 * b.fbm(5.5, 85, 4, 0.6, 0.8, ridged=True)
    cloud = L.step(0.14, 0.52, c)
    towns = land * (1 - ice) * L.step(0.33, 0.62, b.fbm(16, 91, 3, 0.7)) * L.step(-0.05, 0.25, b.fbm(3, 93, 3) + 0.1)
    night = L.step(0.02, -0.16, b.N @ SUN)
    glow = rgb('#FFB860') * (towns * night * (1 - 0.8 * cloud) * 1.3)[..., None]
    return finish(b, dict(albedo=alb, height=land * (0.05 + 0.06 * fine + 0.12 * np.maximum(base, 0)), relief=0.9, gloss=(1 - land) * (1 - cloud) * (1 - ice), over=(rgb('#FFFFFF'), cloud * 0.94), glow=glow, key=2.5,
                          air=dict(hex='#5AAEFF', rim=1.0, halo=1.15, haze=0.055, wrap=0.12, dusk='#FF8A4A', fall=2.3)))


def crust(b, seed, tones, n=360):
    """Grey rock with craters and dark plains."""
    big, fine = b.fbm(1.25, seed, 5, 0.5, 0.5), b.fbm(8, seed + 5, 6, 0.62)
    h, fresh = craters(b, seed + 9, n, 0.030, 0.30, 1.75)
    mare = L.step(0.06, 0.24, big)
    alb = ramp(0.56 + 0.40 * fine - 0.34 * mare, *tones)
    alb = alb * (1 + 0.65 * np.clip(fresh, 0, 1))[..., None]
    return dict(albedo=alb, height=h * (1 - 0.55 * mare) + 0.035 * fine, relief=1.5)


@planet('moon')
def moon(r):
    b = Ball(r, 60, 12, 20)
    o = crust(b, 121, [(0, '#2E2C2C'), (0.4, '#6E6A68'), (0.7, '#A8A29C'), (1, '#E2DCD2')])
    return finish(b, dict(o, key=2.7, edge='#8C9CD0', air=dict(hex='#D8DCE8', rim=0.18, halo=0.0, haze=0, wrap=0.02, fall=4)))


@planet('ice')
def ice(r):
    b = Ball(r, 30, 24, -26)
    fine = b.fbm(6, 141, 6, 0.6)
    big = b.fbm(1.8, 145, 4, 0.5, 0.6)
    x, y, z = b.P
    lines = 0
    rng = np.random.default_rng(147)
    for i in range(26):  # long cracks run along great circles, slightly bent
        a = rng.normal(size=3)
        a = a / np.linalg.norm(a)
        off = rng.random() * 0.7 - 0.35
        d = np.abs(x * a[0] + y * a[1] + z * a[2] - off + 0.05 * noise3(x * 3 + i, y * 3, z * 3, 151 + i))
        w = 0.006 + 0.014 * rng.random() ** 2
        lines = np.maximum(lines, np.exp(-(d / w) ** 2) * (0.35 + 0.65 * rng.random()) * L.step(-0.35, 0.15, noise3(x * 1.7 - i, y * 1.7, z * 1.7, 181 + i)))
    f1, f2 = worley3(*[np.asarray(c * 4.2 + 0.4 * fine, np.float32) for c in b.P], 155)
    plate = np.exp(-(f2 - f1) / 0.045)
    alb = ramp(0.58 + 0.5 * big + 0.25 * fine, (0, '#5E9CC8'), (0.4, '#A6D8F0'), (0.75, '#E2F4FC'), (1, '#FFFFFF'))
    alb = L.over(alb, rgb('#3A7CB4'), np.clip(0.80 * lines + 0.38 * plate, 0, 0.9))
    return finish(b, dict(albedo=alb, height=0.022 * fine - 0.028 * lines - 0.012 * plate, relief=1.2, gloss=0.30 * np.ones_like(fine), key=1.95, air=dict(hex='#A8E4FF', rim=0.72, halo=0.75, haze=0.03, wrap=0.10, fall=2.8)))


@planet('jade')
def jade(r):
    b = Ball(r, 200, 10, 14)
    base, fine = b.fbm(1.7, 201, 7, 0.57, 0.6), b.fbm(7, 205, 5, 0.6)
    land = L.step(-0.02, 0.05, base)
    alb = L.over(ramp(0.6 + 1.6 * base, (0, '#02302E'), (1, '#178A78')), ramp(0.42 + 0.9 * base + 0.5 * fine, (0, '#1E5A28'), (0.45, '#4C9A3C'), (0.8, '#A8CC5A'), (1, '#E8E8A0')), land)
    c = b.fbm(2.0, 211, 7, 0.60, 1.5, squash=2.0) + 0.2 * b.fbm(6, 215, 4, 0.6, 0.8, ridged=True)
    cloud = L.step(0.18, 0.55, c) * 0.88
    return finish(b, dict(albedo=alb, height=land * (0.05 + 0.07 * fine + 0.14 * np.maximum(base, 0)), relief=1.1, gloss=(1 - land) * (1 - cloud) * 0.8, over=(rgb('#F2FFF4'), cloud), key=2.5,
                          air=dict(hex='#7CF0B4', rim=0.92, halo=1.0, haze=0.045, wrap=0.12, dusk='#F0C04A', fall=2.4)))


def storm(b, lon, lat, size, twist):
    """Turns the surface around a point → (rotated coordinates, how close 0…1)."""
    x, y, z = b.P
    c = np.array([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)], np.float32)
    e1 = np.array([np.cos(lon), 0, -np.sin(lon)], np.float32)
    e2 = np.cross(c, e1)
    u = (x * e1[0] + y * e1[1] + z * e1[2]) / size
    v = (x * e2[0] + y * e2[1] + z * e2[2]) / (size * 0.58)
    d = np.hypot(u, v) + 4 * (x * c[0] + y * c[1] + z * c[2] < 0)
    a = twist * np.exp(-(d / 0.95) ** 2)
    k = np.exp(-(d / 1.05) ** 4)
    du = (u * np.cos(a) - v * np.sin(a) - u) * size
    dv = (u * np.sin(a) + v * np.cos(a) - v) * size * 0.58
    return tuple(p + du * e1[i] + dv * e2[i] for i, p in enumerate((x, y, z))), k, d


def gas(b, seed, tones, bands=5.2, swirl=1.0, spot=None, streak=None):
    """Banded giant: colour follows the latitude, shaken by turbulence that is stretched along the wind."""
    P, k, d = b.P, 0, None
    if spot:
        P, k, d = storm(b, *spot[:4])
    x, y, z = P
    wave = fbm3(x * 1.6, y * 5.0, z * 1.6, seed, 5, 0.55)
    curl = fbm3(x * 4.2 + 2.0 * wave, y * 13, z * 4.2, seed + 7, 5, 0.58)
    lat = y + swirl * (0.050 * wave + 0.026 * curl)
    v = 0.5 + 0.55 * L.noise1(lat * bands + 7.3, seed + 11) + 0.24 * L.noise1(lat * bands * 2.7 + 1.9, seed + 13) + 0.10 * L.noise1(lat * bands * 7 + 3, seed + 14)
    v = v + 0.17 * curl + 0.08 * wave
    alb = ramp(v, *tones)
    if spot:
        c = np.exp(-(d / 0.72) ** 4)
        alb = L.over(alb, ramp(0.5 + 0.55 * curl + 0.5 * (d - 0.4), *spot[4]), np.clip(c, 0, 1) * 0.92)
        alb = alb * (1 + 0.35 * np.exp(-((d - 0.98) / 0.16) ** 2))[..., None]
    if streak:
        s = L.step(0.32, 0.62, fbm3(x * 2.4, y * 15, z * 2.4, seed + 21, 5, 0.55)) * L.step(-0.05, 0.30, fbm3(x * 1.4, y * 3.2, z * 1.4, seed + 25, 3))
        alb = L.over(alb, rgb(streak), s * 0.85)
    return alb


@planet('striped')
def striped(r):
    b = Ball(r, 0, 8, 14)
    alb = gas(b, 231, [(0, '#5E2A18'), (0.25, '#A85A32'), (0.48, '#D9A06A'), (0.68, '#F4DDB8'), (0.86, '#FFF6E4'), (1, '#E8B884')], 5.0, 1.0,
              (np.radians(-14), np.radians(-24), 0.36, 3.2, [(0, '#7A2412'), (0.5, '#C84A28'), (1, '#F0A070')]))
    return finish(b, dict(albedo=alb, key=2.25, limb=0.62, air=dict(hex='#FFD9A8', rim=0.55, halo=0.55, haze=0.02, wrap=0.16, dusk='#D8602C', fall=3.0)))


@planet('crimson')
def crimson(r):
    b = Ball(r, 0, 12, -20)
    alb = gas(b, 291, [(0, '#2E0610'), (0.26, '#7E1220'), (0.48, '#C42A26'), (0.68, '#F2603A'), (0.86, '#FFA86A'), (1, '#FFE0B0')], 4.7, 1.3,
              (np.radians(-16), np.radians(-20), 0.36, 3.8, [(0, '#FFE9B8'), (0.45, '#FF9A4A'), (1, '#C02A22')]))
    return finish(b, dict(albedo=alb, key=2.35, limb=0.62, edge='#C8553A', air=dict(hex='#FF7A4E', rim=0.80, halo=1.0, haze=0.03, wrap=0.16, dusk='#FF3A5A', fall=2.6)))


@planet('teal')
def teal(r):
    b = Ball(r, 0, -14, -28)
    alb = gas(b, 251, [(0, '#06424E'), (0.3, '#0E7C80'), (0.55, '#2FB8A8'), (0.8, '#7CE8CC'), (1, '#D2FFF0')], 3.4, 0.8,
              (np.radians(-20), np.radians(-16), 0.30, 2.6, [(0, '#033038'), (0.6, '#0A5A64'), (1, '#1E9A94')]), '#F0FFFA')
    return finish(b, dict(albedo=alb, key=2.2, limb=0.62, air=dict(hex='#86FFE2', rim=0.85, halo=0.95, haze=0.03, wrap=0.18, fall=2.6)))


@planet('violet')
def violet(r):
    b = Ball(r, 0, 14, 24)
    alb = gas(b, 271, [(0, '#2C1066'), (0.28, '#6A2CB8'), (0.52, '#A85AE0'), (0.74, '#E88AD8'), (0.9, '#FFD0E8'), (1, '#FFF0F6')], 4.4, 1.6,
              (np.radians(-16), np.radians(-20), 0.33, 4.2, [(0, '#FFE8F0'), (0.5, '#FF9AC8'), (1, '#B04AD0')]))
    return finish(b, dict(albedo=alb, key=2.3, limb=0.62, air=dict(hex='#C89AFF', rim=0.85, halo=0.95, haze=0.03, wrap=0.18, dusk='#FF5AA0', fall=2.6)))


@planet('desert')
def desert(r):
    b = Ball(r, 80, -10, -14)
    x, y, z = b.P
    big, fine = b.fbm(1.6, 301, 6, 0.55, 0.9), b.fbm(6.5, 305, 6, 0.6)
    dune = np.sin((y * 34 + x * 7) + 7.5 * fbm3(x * 2.0, y * 2.0, z * 2.0, 311, 4) + 2.2 * fine)
    flats = L.step(-0.10, 0.20, big)
    alb = ramp(0.46 + 0.62 * big + 0.22 * fine + 0.05 * dune * flats, (0, '#5A3210'), (0.3, '#A8661C'), (0.55, '#E2A63C'), (0.8, '#FFD982'), (1, '#FFF4CC'))
    h, _ = craters(b, 315, 46, 0.05, 0.16)
    veil = L.step(0.10, 0.60, b.fbm(1.9, 321, 6, 0.58, 1.8, squash=2.2)) * 0.45
    return finish(b, dict(albedo=alb, height=0.010 * dune * flats + 0.05 * fine + 0.06 * big + 0.35 * h, relief=1.2, over=(rgb('#FFEBC0'), veil), key=2.35, air=dict(hex='#FFD27A', rim=0.75, halo=0.85, haze=0.035, wrap=0.12, dusk='#FF6A3A', fall=2.6)))


@planet('ringed', 34)
def ringed(r):
    b = Ball(r, 0, 20, 0)
    roll, ratio = np.radians(-20), 0.30
    b.P = turn((b.N[..., 0], b.N[..., 1], b.N[..., 2]), 0, np.degrees(np.arcsin(ratio)), -20)
    alb = gas(b, 331, [(0, '#8A5426'), (0.3, '#C88C4A'), (0.55, '#ECC582'), (0.8, '#FFE8BC'), (1, '#FFF8E6')], 5.6, 0.45)
    e1 = np.array([np.cos(roll), np.sin(roll), 0], np.float32)
    e2 = np.array([-np.sin(roll) * ratio, np.cos(roll) * ratio, -np.sqrt(1 - ratio ** 2)], np.float32)
    m = np.cross(e1, e2)

    def rings(q):
        """How solid the ring is at radius q, and its colour."""
        g = 0.5 + 0.5 * L.noise1(q * 34, 341) * 0.8 + 0.35 * L.noise1(q * 90, 343)
        t = 0.30 * L.step(1.22, 1.30, q) * L.step(1.54, 1.50, q) + 0.96 * L.step(1.50, 1.56, q) * L.step(1.93, 1.90, q) + 0.80 * L.step(1.99, 2.03, q) * L.step(2.24, 2.20, q)
        return t * np.clip(0.62 + 0.45 * g, 0.2, 1), g
    # Shadow of the ring on the ball: follow the light from the surface to the ring's plane.
    s = -(b.N @ m) / (SUN @ m)
    q = np.linalg.norm(b.N + s[..., None] * SUN, axis=-1)
    dark = np.where(s > 0, rings(q)[0], 0)
    col, a = finish(b, dict(albedo=alb, key=2.35, limb=0.62, shadow=1 - 0.85 * dark, air=dict(hex='#FFDCA0', rim=0.36, halo=0.30, haze=0.0, wrap=0.04, fall=3.4)))
    # The ring itself, in the plane through the centre.
    u = b.X * np.cos(roll) + b.Y * np.sin(roll)
    v = (-b.X * np.sin(roll) + b.Y * np.cos(roll)) / ratio
    q = np.hypot(u, v)
    t, g = rings(q)
    p = u[..., None] * e1 + v[..., None] * e2
    along = p @ SUN
    off = np.linalg.norm(p - along[..., None] * SUN, axis=-1)
    shade = 1 - 0.93 * L.step(1.06, 0.94, off) * (along < 0)
    light = ramp(0.25 + 0.6 * g + 0.22 * (q - 1.6), (0, '#A87A4A'), (0.5, '#E8C48C'), (1, '#FFF2D8')) * (1.05 * shade)[..., None]
    t = t * (1 - 0.25 * (1 - shade))
    front = v < 0
    for part in (False, True):
        k = np.where(front == part, t, 0)
        if part:  # in front of the ball
            col, a = col * (1 - k)[..., None] + light * k[..., None], a + (1 - a) * k
        else:  # behind it
            col, a = col + light * (k * (1 - a))[..., None], a + (1 - a) * k
    return col, a


# ---------------------------------------------------------------- files

def shrink(col, a):
    """Averages the big picture down → 8-bit RGBA (straight alpha, sRGB)."""
    a3 = a[..., None]
    c = np.where(a3 > 1e-4, col / np.maximum(a3, 1e-4), 0)
    c = L.to_srgb(curve(np.maximum(c, 0))) * a3  # blend the way the phone does, in display values
    f = lambda m: m.reshape(SIZE, AA, SIZE, AA, -1).mean((1, 3))
    c, a = f(c), f(a3)
    c = np.where(a > 1e-3, c / np.maximum(a, 1e-3), 0)
    return np.concatenate([np.clip(c, 0, 1), np.clip(a, 0, 1)], -1).astype(np.float32)


def quantise(px, n=256, seed=1):
    """256 colours that fit this one planet (k-means on premultiplied colour), mixed by error diffusion."""
    r = np.random.default_rng(seed)
    flat = px.reshape(-1, 4)
    pre = np.concatenate([flat[:, :3] * flat[:, 3:], flat[:, 3:] * 0.9], 1)
    vis = flat[:, 3] > 0.004
    data = pre[vis]
    cen = data[r.choice(len(data), n - 1, replace=False)]
    for _ in range(24):
        d = ((data[:, None, :] - cen[None]) ** 2).sum(-1) if len(data) * n < 4e6 else np.stack([((data - c) ** 2).sum(-1) for c in cen], 1)
        who = d.argmin(1)
        cnt = np.bincount(who, minlength=n - 1)
        for ch in range(4):
            s = np.bincount(who, data[:, ch], n - 1)
            cen[:, ch] = np.where(cnt > 0, s / np.maximum(cnt, 1), cen[:, ch])
        empty = np.where(cnt == 0)[0]
        if len(empty):
            worst = np.argsort(d.min(1))[::-1][:len(empty)]
            cen[empty] = data[worst]
    cen = np.concatenate([np.zeros((1, 4), np.float32), cen]).astype(np.float32)
    img = pre.reshape(SIZE, SIZE, 4).copy()
    idx = np.zeros((SIZE, SIZE), np.uint8)
    seen = flat[:, 3].reshape(SIZE, SIZE) > 0.004
    for y in range(SIZE):
        for x in range(SIZE):
            if not seen[y, x]:
                continue
            v = img[y, x]
            i = int(((cen - v) ** 2).sum(-1).argmin())
            idx[y, x] = i
            e = (v - cen[i]) * 0.78
            for dx, dy, w in ((1, 0, 7 / 16), (-1, 1, 3 / 16), (0, 1, 5 / 16), (1, 1, 1 / 16)):
                if 0 <= x + dx < SIZE and y + dy < SIZE and seen[y + dy, x + dx]:
                    img[y + dy, x + dx] += e * w
    al = np.clip(cen[:, 3] / 0.9, 0, 1)
    pal = np.clip(cen[:, :3] / np.maximum(al, 1e-3)[:, None], 0, 1)
    pal = np.clip(np.round(pal * 255), 0, 255).astype(np.uint8)
    al = np.clip(np.round(al * 255), 0, 255).astype(np.uint8)
    # See-through colours first: the transparency table may then stop early.
    order = np.argsort(al, kind='stable')
    back = np.empty(n, np.uint8)
    back[order] = np.arange(n)
    im = Image.fromarray(back[idx], 'P')
    im.putpalette(pal[order].tobytes(), 'RGB')
    return im, bytes(al[order]).rstrip(b'\xff')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--out', default=L.ART)
    ap.add_argument('--sheet')
    a = ap.parse_args()
    done = []
    for name in a.names or KINDS:
        fn, r = KINDS[name]
        im, alpha = quantise(shrink(*fn(r)))
        path = os.path.join(a.out, f'orbit-{name}.png')
        im.save(path, optimize=True, transparency=alpha)
        done.append(Image.open(path).convert('RGBA'))
        print(f'{path}  {os.path.getsize(path) / 1000:.1f} KB', flush=True)
    if a.sheet:
        cols = min(6, len(done))
        rows = -(-len(done) // cols)
        sheet = Image.new('RGBA', (cols * 240, rows * 330), (7, 7, 15, 255))
        for i, im in enumerate(done):
            x, y = i % cols * 240, i // cols * 330
            big = im.resize((240, 240), Image.LANCZOS)
            sheet.alpha_composite(big, (x, y))
            for k, s in enumerate((74, 52)):
                sheet.alpha_composite(im.resize((s, s), Image.LANCZOS), (x + 40 + k * 90, y + 248))
        sheet.convert('RGB').save(a.sheet)


if __name__ == '__main__':
    main()
