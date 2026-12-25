"""Building blocks for the pictures of 雨夜霓虹 (Blender 4.2 or newer as a Python module, Cycles on the CPU).

1 unit = 1 m. The camera looks along +y from the origin; every sign faces it squarely, so a sign is an
upright rectangle in the picture too and the widget can write on it without any perspective.
"""
import json
import math
import os
import random
import sys
import time
import warnings

warnings.filterwarnings('ignore', category=DeprecationWarning)
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
BOARDS = json.load(open(os.path.join(HERE, '..', '..', 'src', 'widget', 'styles', 'neon-boards.json')))
FONT_DIRS = [os.environ.get('NEON_FONTS', ''), '/root/.fonts', os.path.expanduser('~/Library/Fonts')]
FONT = next((os.path.join(d, 'NotoSansTC_700Bold.ttf') for d in FONT_DIRS if d and os.path.exists(os.path.join(d, 'NotoSansTC_700Bold.ttf'))), None)

# Tube colours: (glow, hottest part of the glass). The widget's code has the same names.
HUES = {
    'red': '#FF1744', 'pink': '#FF2FB0', 'cyan': '#00D8F0', 'yellow': '#FFB300', 'amber': '#FF9A1F', 'green': '#14F08A', 'orange': '#FF5A1F',
    'blue': '#5C8DFF', 'violet': '#A24DFF', 'teal': '#00E5B8', 'white': '#CFE0FF',
}


def arg(name, default):
    for i, a in enumerate(sys.argv):
        if a == f'--{name}': return True if isinstance(default, bool) else type(default)(sys.argv[i + 1])
    return default


# ---------------------------------------------------------------- scene, colours, materials

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    return s


def world(color, strength=1.0):
    n = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    n.inputs[0].default_value = (*col(color), 1); n.inputs[1].default_value = strength


def col(c):
    """'#RRGGBB' (sRGB) or a linear tuple → linear RGB."""
    if not isinstance(c, str): return tuple(c)
    h = c.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v)


def bsdf(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def mat(name, color='#808080', rough=0.5, metal=0.0, spec=0.5, emit=None, power=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = bsdf(m); i = b.inputs
    i['Base Color'].default_value = (*col(color), 1); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal
    i['Specular IOR Level'].default_value = spec; i['Alpha'].default_value = alpha; i['Coat Weight'].default_value = coat
    if emit is not None: i['Emission Color'].default_value = (*col(emit), 1); i['Emission Strength'].default_value = power
    return m


_glow = {}


def glow(color, power):
    """Plain light, the same from every side."""
    k = (color, round(power, 3))
    if k not in _glow:
        m = bpy.data.materials.new(f'glow{len(_glow)}'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
        o, e = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeEmission')
        e.inputs[0].default_value = (*col(color), 1); e.inputs[1].default_value = power; t.links.new(e.outputs[0], o.inputs[0]); _glow[k] = m
    return _glow[k]


_tube = {}


def tube_glass(hue, power):
    """A lit neon tube: near white where one looks straight through it, coloured at its edges."""
    k = (hue, round(power, 3))
    if k not in _tube:
        m = bpy.data.materials.new(f'tube{len(_tube)}'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes.new, t.links.new
        o, e, e2, mx, lp, lw, r = [N(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeEmission', 'ShaderNodeEmission', 'ShaderNodeMixShader', 'ShaderNodeLightPath', 'ShaderNodeLayerWeight', 'ShaderNodeValToRGB')]
        c = col(HUES.get(hue, hue)); hot = tuple(0.55 + 0.45 * v for v in c); lw.inputs[0].default_value = 0.35
        e0, e1 = r.color_ramp.elements; e0.position, e0.color = 0.03, (*[v * 0.75 for v in hot], 1); e1.position, e1.color = 0.55, (*[v * 0.06 for v in c], 1); q = r.color_ramp.elements.new(0.17); q.color = (*[v * 0.17 for v in c], 1)
        L(lw.outputs['Facing'], r.inputs[0]); L(r.outputs[0], e.inputs[0]); e.inputs[1].default_value = power; e2.inputs[0].default_value = (*c, 1); e2.inputs[1].default_value = power * 0.7  # what it lights up is fully coloured
        L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(e2.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); _tube[k] = m
    return _tube[k]


# ---------------------------------------------------------------- shapes

def link(o): bpy.context.scene.collection.objects.link(o); return o


def mesh(name, verts, faces, m=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if m is not None: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me))


BOXF = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def corners(c, s, rot=0.0):
    co, si = math.cos(rot), math.sin(rot); out = []
    for z in (-0.5, 0.5):
        for x, y in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)):
            x_, y_ = x * s[0], y * s[1]; out.append((c[0] + x_ * co - y_ * si, c[1] + x_ * si + y_ * co, c[2] + z * s[2]))
    return out


class Pile:
    """Collects thousands of plain boxes and turns them into one mesh per material."""
    def __init__(self): self.v, self.f, self.m = {}, {}, {}

    def box(self, m, center, size, rot=0.0):
        self.m[m.name] = m; v = self.v.setdefault(m.name, []); n = len(v); v += corners(center, size, rot); self.f.setdefault(m.name, []).extend(tuple(n + i for i in q) for q in BOXF)
        return self

    def quad(self, m, pts):
        self.m[m.name] = m; v = self.v.setdefault(m.name, []); n = len(v); v += list(pts); self.f.setdefault(m.name, []).append(tuple(range(n, n + len(pts)))); return self

    def build(self):
        return [mesh(f'pile-{k}', self.v[k], self.f[k], self.m[k]) for k in self.v]


def bevel(o, w, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = 0.6
    for p in o.data.polygons: p.use_smooth = True
    return o


def box(name, loc, size, m, r=0.0, seg=3, rot=(0, 0, 0)):
    o = mesh(name, corners((0, 0, 0), size), BOXF, m); o.location = loc; o.rotation_euler = rot
    return bevel(o, r, seg) if r else o


def cyl(name, loc, r, h, m, seg=32, r2=None, rot=(0, 0, 0)):
    r2 = r if r2 is None else r2; v = []; f = []
    for i in range(seg): a = 2 * math.pi * i / seg; v += [(r * math.cos(a), r * math.sin(a), -h / 2), (r2 * math.cos(a), r2 * math.sin(a), h / 2)]
    for i in range(seg): j = (i + 1) % seg; f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    f += [tuple(2 * i for i in reversed(range(seg))), tuple(2 * i + 1 for i in range(seg))]
    o = mesh(name, v, f, m); o.location = loc; o.rotation_euler = rot
    for i, p in enumerate(o.data.polygons): p.use_smooth = i < seg
    return o


def sphere(name, loc, r, m, seg=24, rings=14, scale=(1, 1, 1), rot=(0, 0, 0)):
    v = [(0, 0, r)]; f = []
    for i in range(1, rings):
        t = math.pi * i / rings
        for j in range(seg): a = 2 * math.pi * j / seg; v.append((r * math.sin(t) * math.cos(a), r * math.sin(t) * math.sin(a), r * math.cos(t)))
    v.append((0, 0, -r)); last = len(v) - 1
    for j in range(seg): f += [(0, 1 + j, 1 + (j + 1) % seg), (last, 1 + (rings - 2) * seg + (j + 1) % seg, 1 + (rings - 2) * seg + j)]
    for i in range(rings - 2):
        for j in range(seg): a = 1 + i * seg + j; b = 1 + i * seg + (j + 1) % seg; f.append((a, a + seg, b + seg, b))
    o = mesh(name, v, f, m, smooth=True); o.location = loc; o.scale = scale; o.rotation_euler = rot
    return o


def pipe(name, pts, r, m, closed=False, res=6, smooth=False):
    """A round tube along points."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = max(1, res // 2); c.use_fill_caps = True
    if smooth:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.resolution_u = 12
        for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = closed
    if m is not None: c.materials.append(m)
    return link(bpy.data.objects.new(name, c))


_fonts = {}


def text(name, s, size, m, loc, rot=(math.pi / 2, 0, 0), extrude=0.004, spacing=1.0):
    if FONT not in _fonts or _fonts[FONT].name not in bpy.data.fonts: _fonts[FONT] = bpy.data.fonts.load(FONT)
    c = bpy.data.curves.new(name, 'FONT'); c.body = s; c.font = _fonts[FONT]; c.size = size; c.extrude = extrude; c.align_x = c.align_y = 'CENTER'; c.space_character = spacing
    if m is not None: c.materials.append(m)
    o = link(bpy.data.objects.new(name, c)); o.location = loc; o.rotation_euler = rot
    return o


# ---------------------------------------------------------------- camera and light

def look(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler(); return o


class View:
    """Pinhole camera with an upright picture plane: maps widget points to metres at a given distance."""
    def __init__(self, lens=26, hx=176, hy=226, height=1.3): self.f = 352 * lens / 36; self.lens, self.hx, self.hy, self.z = lens, hx, hy, height

    def at(self, px, py, d): return ((px - self.hx) * d / self.f, d, self.z + (self.hy - py) * d / self.f)

    def unit(self, d): return d / self.f  # metres per point

    def px(self, x, d, z): return self.hx + self.f * x / d, self.hy - self.f * (z - self.z) / d

    def camera(self, focus=None, fstop=2.0):
        c = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', c)); o.location = (0, 0, self.z); look(o, (0, 10, self.z))
        c.lens = self.lens; c.sensor_width = 36; c.clip_end = 6000; c.shift_x = (176 - self.hx) / 352; c.shift_y = (self.hy - 175.5) / 352
        if focus: c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
        bpy.context.scene.camera = o; return o


def area(loc, target, size, power, color='#FFFFFF', size_y=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = col(color); l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = link(bpy.data.objects.new('a', l)); o.location = loc; look(o, target); o.visible_camera = False
    return o


def only_reflected(o):
    """Never seen directly and lights nothing: it only shows up in wet ground and water."""
    o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False
    return o


def haze(y, color, amount, top=0.62, low=0.06, width=60, height=41, base=-1.0):
    """An upright sheet of thin glowing fog, densest near the ground."""
    m = bpy.data.materials.new('haze'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes.new, t.links.new
    o, mx, tr, e, tc, sp, rp = [N(n) for n in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeEmission', 'ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeValToRGB')]
    e.inputs[0].default_value = (*col(color), 1); a, b = rp.color_ramp.elements; a.position, a.color = low, (amount,) * 3 + (1,); b.position, b.color = top, (0, 0, 0, 1); rp.color_ramp.interpolation = 'EASE'
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], rp.inputs[0]); L(rp.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
    q = mesh('haze', [(-width, y, base), (width, y, base), (width, y, base + height), (-width, y, base + height)], [(0, 1, 2, 3)], m); q.visible_shadow = q.visible_diffuse = q.visible_glossy = False
    return q


def image_map(path_, color=False):
    i = bpy.data.images.load(path_); i.colorspace_settings.name = 'sRGB' if color else 'Non-Color'; return i


# ---------------------------------------------------------------- output

def render(path_, pct=100, samples=64, limit=0, bounces=6, clamp=6.0, seed=0, threads=2, region=None, denoise=True):
    """Linear light into an EXR; neon_finish.py turns it into the picture."""
    s = bpy.context.scene; r = s.render; c = s.cycles
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1056, 1053, pct
    r.threads_mode = 'FIXED'; r.threads = threads
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.012; c.use_denoising = denoise
    if denoise: c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = bounces; c.diffuse_bounces = min(3, bounces); c.glossy_bounces = min(4, bounces); c.transmission_bounces = 4; c.transparent_max_bounces = 24
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = clamp; c.sample_clamp_direct = 0; c.time_limit = limit; c.use_light_tree = True; c.seed = seed
    im = r.image_settings; im.file_format = 'OPEN_EXR'; im.color_mode = 'RGB'; im.color_depth = '16'
    if region:
        x0, y0, x1, y1 = region; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / 352, x1 / 352, 1 - y1 / 351, 1 - y0 / 351
    r.filepath = path_; t = time.time(); bpy.ops.render.render(write_still=True); print(f'RENDER {os.path.basename(path_)} {time.time() - t:.1f}s', flush=True)
