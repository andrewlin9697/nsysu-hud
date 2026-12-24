"""Small helpers on top of Blender's Python module (bpy, Cycles on the CPU) for campus.py."""
import math
import os
import time
import warnings

warnings.filterwarnings('ignore', category=DeprecationWarning)
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    return s


def world(color, strength):
    bg = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (*lin(color), 1); bg.inputs[1].default_value = strength


def lin(h):
    """'#RRGGBB' (sRGB) -> linear rgb"""
    c = [int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mat(name, color='#808080', rough=0.5, metal=0.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    m['bsdf'] = b.name
    return m


def bsdf(m): return m.node_tree.nodes[m['bsdf']]


def emission(name, color, power, sampled=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*lin(color), 1); e.inputs[1].default_value = power
    t.links.new(e.outputs[0], o.inputs[0])
    if not sampled: m.cycles.emission_sampling = 'NONE'
    return m


def mesh(name, verts, faces, m=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if m is not None: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return link(bpy.data.objects.new(name, me))


BOX = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


class Batch:
    """Collects many faces into one mesh."""

    def __init__(self): self.v, self.f = [], []

    def quad(self, pts):
        n = len(self.v); self.v += list(pts); self.f.append(tuple(range(n, n + len(pts))))

    def box(self, cx, cy, z0, sx, sy, sz, rot=0.0):
        c, s, n = math.cos(rot), math.sin(rot), len(self.v)
        for z in (z0, z0 + sz):
            for x, y in ((-sx / 2, -sy / 2), (sx / 2, -sy / 2), (sx / 2, sy / 2), (-sx / 2, sy / 2)): self.v.append((cx + x * c - y * s, cy + x * s + y * c, z))
        self.f += [tuple(n + i for i in q) for q in BOX]

    def prism(self, ring, z0, z1, cap=True):
        """Walls (and a lid) over a counter-clockwise ring."""
        n, k = len(self.v), len(ring)
        self.v += [(x, y, z0) for x, y in ring] + [(x, y, z1) for x, y in ring]
        for i in range(k): j = (i + 1) % k; self.f.append((n + i, n + j, n + k + j, n + k + i))
        if cap: self.f.append(tuple(n + k + i for i in range(k)))

    def tube(self, x, y, z0, z1, r, r2=None, seg=10):
        r2 = r if r2 is None else r2; n = len(self.v)
        for i in range(seg): a = 2 * math.pi * i / seg; self.v += [(x + r * math.cos(a), y + r * math.sin(a), z0), (x + r2 * math.cos(a), y + r2 * math.sin(a), z1)]
        for i in range(seg): j = (i + 1) % seg; self.f.append((n + 2 * i, n + 2 * j, n + 2 * j + 1, n + 2 * i + 1))
        self.f.append(tuple(n + 2 * i + 1 for i in range(seg)))

    def ball(self, x, y, z, r, seg=8, rings=5):
        n = len(self.v); self.v.append((x, y, z + r))
        for i in range(1, rings):
            t = math.pi * i / rings
            for j in range(seg): a = 2 * math.pi * j / seg; self.v.append((x + r * math.sin(t) * math.cos(a), y + r * math.sin(t) * math.sin(a), z + r * math.cos(t)))
        self.v.append((x, y, z - r)); last = len(self.v) - 1
        for j in range(seg): self.f.append((n, n + 1 + j, n + 1 + (j + 1) % seg))
        for i in range(rings - 2):
            for j in range(seg): a, b = n + 1 + i * seg + j, n + 1 + i * seg + (j + 1) % seg; self.f.append((a, a + seg, b + seg, b))
        for j in range(seg): self.f.append((last, n + 1 + (rings - 2) * seg + (j + 1) % seg, n + 1 + (rings - 2) * seg + j))

    def build(self, name, m, smooth=False):
        return mesh(name, self.v, self.f, m, smooth) if self.f else None


def lamp(kind, loc, power, color, size=0.05, target=None, **kw):
    l = bpy.data.lights.new(kind.lower(), kind); l.energy = power; l.color = lin(color)
    if kind == 'SUN': l.angle = size
    elif kind == 'AREA': l.size = size
    else: l.shadow_soft_size = size
    for k, v in kw.items(): setattr(l, k, v)
    o = link(bpy.data.objects.new(kind.lower(), l)); o.location = loc
    if target is not None: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o


def camera(loc, target, lens, shift=(0, 0)):
    c = bpy.data.cameras.new('cam'); o = link(bpy.data.objects.new('cam', c)); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.lens = lens; c.sensor_width = 36; c.clip_end = 5000; c.shift_x, c.shift_y = shift
    bpy.context.scene.camera = o
    return o


def render(path, size, pct, samples, threads=2, limit=0, seed=0, clamp=6.0, transparent=False, region=None, denoise=True):
    """Linear light, half floats, denoised."""
    s = bpy.context.scene; r = s.render; c = s.cycles
    r.resolution_x, r.resolution_y = size; r.resolution_percentage = pct
    r.threads_mode = 'FIXED'; r.threads = threads; r.film_transparent = transparent
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.012
    c.use_denoising = denoise; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 2; c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = clamp; c.sample_clamp_direct = 0; c.time_limit = limit; c.use_light_tree = True; c.seed = seed
    s.view_settings.view_transform = 'Raw' if 'Raw' in [v.name for v in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    im = r.image_settings; im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA' if transparent else 'RGB'; im.color_depth = '16'; im.exr_codec = 'ZIP'
    r.use_border = r.use_crop_to_border = bool(region)
    if region: x0, y0, x1, y1 = region; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / size[0], x1 / size[0], 1 - y1 / size[1], 1 - y0 / size[1]
    r.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True)
    print(f'{os.path.basename(path)} {time.time() - t:.0f} s', flush=True)


def load(path):
    """EXR → float array, top row first."""
    im = bpy.data.images.load(path, check_existing=False); im.colorspace_settings.name = 'Non-Color'
    a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a)
    w, h = im.size; a = a.reshape(h, w, im.channels)[::-1].copy()
    bpy.data.images.remove(im)
    return a
