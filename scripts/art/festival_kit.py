"""Building blocks for the festival pictures: Blender (the `bpy` module, Cycles on the CPU) without its UI.

Everything is made from code: meshes, materials, light. Sizes are in units of about 50 widget points at the
distance of the main subject. Colours are sRGB hex strings."""
import math
import os
import random
import time
import warnings

warnings.filterwarnings('ignore', category=DeprecationWarning)
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

FONT_DIR = os.environ.get('FEST_FONTS', '/tmp/fest-fonts')
# SIL Open Font License, from npm: @expo-google-fonts/chiron-goround-tc, noto-serif-tc, ma-shan-zheng
FONT = {'round': 'ChironGoRoundTC_900Black.ttf', 'roundb': 'ChironGoRoundTC_700Bold.ttf', 'serif': 'NotoSerifTC_900Black.ttf', 'brush': 'MaShanZheng_400Regular.ttf'}
PI = math.pi


def reset(world='#000000', strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (*lin(world), 1)
    bg.inputs[1].default_value = strength
    return s


def lin(h):
    """'#RRGGBB' → linear RGB; tuples pass through."""
    if not isinstance(h, str):
        return tuple(h)
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


# ---------------------------------------------------------------- materials

def mat(name, color='#808080', rough=0.5, metal=0.0, emit=None, power=0.0, spec=0.5, coat=0.0, coat_rough=0.05, sheen=0.0, sss=0.0, sss_radius=(0.1, 0.1, 0.1), sss_scale=0.1, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = bsdf(m)
    i = b.inputs
    i['Base Color'].default_value = (*lin(color), 1)
    i['Roughness'].default_value = rough
    i['Metallic'].default_value = metal
    i['Specular IOR Level'].default_value = spec
    i['Coat Weight'].default_value = coat
    i['Coat Roughness'].default_value = coat_rough
    i['Sheen Weight'].default_value = sheen
    i['Subsurface Weight'].default_value = sss
    i['Subsurface Radius'].default_value = sss_radius
    i['Subsurface Scale'].default_value = sss_scale
    i['Alpha'].default_value = alpha
    if emit is not None:
        i['Emission Color'].default_value = (*lin(emit), 1)
        i['Emission Strength'].default_value = power
    return m


def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


class Nodes:
    """Short way to wire shader nodes: n = Nodes(m); n('TexNoise', Scale=4)['Fac'] …"""

    def __init__(self, m, clear=False):
        m.use_nodes = True
        self.t = m.node_tree
        if clear:
            self.t.nodes.clear()

    def __call__(self, kind, attrs=None, **inputs):
        n = self.t.nodes.new(kind if kind.startswith('ShaderNode') else f'ShaderNode{kind}')
        for k, v in (attrs or {}).items():
            setattr(n, k, v)
        for k, v in inputs.items():
            self.set(n, k.replace('_', ' '), v)
        return n

    def set(self, n, key, v):
        s = n.inputs[int(key[1:])] if key[0] == 'i' and key[1:].isdigit() else n.inputs[key]
        if hasattr(v, 'is_output') or isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, s)
        elif isinstance(v, str):
            s.default_value = (*lin(v), 1)
        else:
            s.default_value = v

    def ramp(self, fac, stops, mode='LINEAR'):
        r = self('ValToRGB')
        e = r.color_ramp.elements
        r.color_ramp.interpolation = mode
        while len(e) < len(stops):
            e.new(0.5)
        for q, (p, c) in zip(e, stops):
            q.position = p
            q.color = (*lin(c), 1) if isinstance(c, str) else (c, c, c, 1) if isinstance(c, (int, float)) else (*c, 1)
        self.t.links.new(fac, r.inputs[0])
        return r.outputs[0]

    def math(self, op, a, b=0.0, clamp=False):
        n = self('Math', {'operation': op, 'use_clamp': clamp})
        for i, v in enumerate((a, b)):
            self.set(n, f'i{i}', v)
        return n.outputs[0]

    def mix(self, fac, a, b, blend='MIX'):
        n = self('Mix', {'data_type': 'RGBA', 'blend_type': blend})
        s = [q for q in n.inputs if q.enabled]
        for q, v in zip(s, (fac, a, b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, q)
            else:
                q.default_value = (*lin(v), 1) if isinstance(v, str) else v
        return next(q for q in n.outputs if q.enabled)

    def bump(self, height, strength=0.3, distance=0.02):
        return self('Bump', Strength=strength, Distance=distance, Height=height).outputs[0]

    def out(self, shader, volume=None):
        o = self('OutputMaterial')
        if shader is not None:
            self.t.links.new(shader, o.inputs[0])
        if volume is not None:
            self.t.links.new(volume, o.inputs[1])


def emission(name, color, power):
    m = bpy.data.materials.new(name)
    n = Nodes(m, True)
    n.out(n('Emission', Color=(*lin(color), 1), Strength=power).outputs[0])
    return m


def glow(name, color, power):
    """Light that adds to whatever is behind it: for beams. The mesh carries a `fade` colour attribute."""
    m = bpy.data.materials.new(name)
    n = Nodes(m, True)
    a = n('Attribute', {'attribute_name': 'fade'}).outputs['Fac']
    lay = n.math('POWER', n.math('SUBTRACT', 1.0, n('LayerWeight', Blend=0.5).outputs['Facing']), 1.6)
    e = n('Emission', Color=(*lin(color), 1), Strength=n.math('MULTIPLY', n.math('MULTIPLY', a, lay), power))
    n.out(n('AddShader', i0=e.outputs[0], i1=n('BsdfTransparent').outputs[0]).outputs[0])
    return m


def picture(name, path, power=1.0):
    m = bpy.data.materials.new(name)
    n = Nodes(m, True)
    t = n('TexImage', {'image': bpy.data.images.load(path), 'extension': 'EXTEND'})
    n.out(n('Emission', Color=t.outputs[0], Strength=power).outputs[0])
    return m


def ball_glass(name, tint='#FFFFFF', gain=1.0):
    """Thin clear glass: see-through, with mirror images that grow towards the rim. No refraction, no noise."""
    m = bpy.data.materials.new(name)
    n = Nodes(m, True)
    f = n('Fresnel', IOR=1.5).outputs[0]
    f = n.math('MULTIPLY', f, n.math('SUBTRACT', 1.0, n('LightPath').outputs['Is Shadow Ray']))
    f = n.math('MULTIPLY', f, gain, True)
    g = n('BsdfGlossy', Roughness=0.0).outputs[0]
    n.out(n('MixShader', i0=f, i1=n('BsdfTransparent', Color=(*lin(tint), 1)).outputs[0], i2=g).outputs[0])
    return m


# ---------------------------------------------------------------- objects

def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mesh(name, verts, faces, m=None, smooth=False, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    for q in (m if isinstance(m, (list, tuple)) else [m]):
        if q is not None:
            me.materials.append(q)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me)
    o.location = loc
    return link(o)


def inst(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    """Another copy of an object, sharing its mesh (cheap: Cycles instances it)."""
    c = bpy.data.objects.new(o.name, o.data)
    c.location = loc
    c.rotation_euler = rot
    c.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    for q in o.modifiers:
        n = c.modifiers.new(q.name, q.type)
        for k in ('width', 'segments', 'limit_method', 'angle_limit', 'levels', 'render_levels'):
            if hasattr(q, k):
                setattr(n, k, getattr(q, k))
    return link(c)


def hide(o):
    o.hide_render = True
    return o


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = link(bpy.data.objects.new('g', None))
    for o in objs:
        if o.parent is None:
            o.parent = e
    e.location = loc
    e.rotation_euler = rot
    e.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    return e


class Made:
    """with Made() as m: … → m.objs holds everything that was added."""

    def __enter__(self):
        self.before = set(bpy.data.objects)
        return self

    def __exit__(self, *_):
        self.objs = [o for o in bpy.data.objects if o not in self.before]


def bevel(o, w, seg=3, angle=0.6):
    b = o.modifiers.new('b', 'BEVEL')
    b.width = w
    b.segments = seg
    b.limit_method = 'ANGLE'
    b.angle_limit = angle
    return o


def subsurf(o, n=2):
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = n
    return o


BOXF = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def box(name, loc, size, m, r=0.0, seg=3, rot=(0, 0, 0)):
    x, y, z = [s / 2 for s in size]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    o = mesh(name, v, BOXF, m, smooth=bool(r), loc=loc)
    o.rotation_euler = rot
    return bevel(o, r, seg) if r else o


def lathe(name, profile, m, seg=64, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, wobble=None):
    """Spins (radius, z) pairs around z. A radius of 0 closes the end."""
    v, f, rings = [], [], []
    for r, z in profile:
        if r <= 1e-6:
            rings.append([len(v)])
            v.append((0, 0, z))
        else:
            rings.append(list(range(len(v), len(v) + seg)))
            for j in range(seg):
                a = 2 * PI * j / seg
                q = r * (wobble(a, z) if wobble else 1)
                v.append((q * math.cos(a), q * math.sin(a), z))
    for a, b in zip(rings, rings[1:]):
        for j in range(seg):
            k = (j + 1) % seg
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                f.append((a[0], b[k], b[j]))
            elif len(b) == 1:
                f.append((a[j], a[k], b[0]))
            else:
                f.append((a[j], a[k], b[k], b[j]))
    o = mesh(name, v, f, m, smooth, loc)
    o.rotation_euler = rot
    return o


def cyl(name, loc, r, h, m, seg=48, r2=None, rot=(0, 0, 0), b=0.0, smooth=True):
    r2 = r if r2 is None else r2
    p = [(0, -h / 2), (r, -h / 2), (r2, h / 2), (0, h / 2)]
    if b:
        p = [(0, -h / 2)] + [(r - b + b * math.sin(t), -h / 2 + b - b * math.cos(t)) for t in np.linspace(0, PI / 2, 5)] + [(r2 - b + b * math.cos(t), h / 2 - b + b * math.sin(t)) for t in np.linspace(0, PI / 2, 5)] + [(0, h / 2)]
    o = lathe(name, p, m, seg, loc, rot, smooth)
    if smooth and not b:
        o.data.polygons.foreach_set('use_smooth', [len(q.vertices) == 4 for q in o.data.polygons])
    return o


def sphere(name, loc, r, m, seg=32, rings=16, scale=(1, 1, 1), rot=(0, 0, 0)):
    o = lathe(name, [(r * math.sin(PI * i / rings) if 0 < i < rings else 0, -r * math.cos(PI * i / rings)) for i in range(rings + 1)], m, seg, loc, rot)
    o.scale = scale
    return o


def tube(name, pts, r, m, closed=False, res=6, smooth=False, taper=None):
    """Round wire along points. smooth: curves through them. taper: radius factor per point."""
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = max(0, res // 2)
    c.use_fill_caps = True
    if smooth:
        s = c.splines.new('BEZIER')
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts):
            p.co = q
            p.handle_left_type = p.handle_right_type = 'AUTO'
        s.resolution_u = 14
        ps = s.bezier_points
    else:
        s = c.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
        s.use_smooth = True
        ps = s.points
    for p, t in zip(ps, taper or []):
        p.radius = t
    s.use_cyclic_u = closed
    if m is not None:
        c.materials.append(m)
    return link(bpy.data.objects.new(name, c))


EM = {}


def font_file(font):
    """→ (font, factor): Blender scales a font by its tallest glyph, so a square character is measured first."""
    path = os.path.join(FONT_DIR, FONT.get(font, font))
    f = next((x for x in bpy.data.fonts if x.filepath == path), None) or bpy.data.fonts.load(path)
    if font not in EM:
        c = bpy.data.curves.new('em', 'FONT')
        c.body, c.font, c.size = '中', f, 1
        o = link(bpy.data.objects.new('em', c))
        bpy.context.view_layer.update()
        EM[font] = 0.90 / max(o.dimensions.y, 1e-6)
        bpy.data.objects.remove(o)
    return f, EM[font]


def text(name, s, size, m, loc=(0, 0, 0), rot=(0, 0, 0), extrude=0.05, b=0.02, font='round', bres=3, offset=0.0, spacing=1.0, solid=False):
    f, k = font_file(font)
    size = size * k
    c = bpy.data.curves.new(name, 'FONT')
    c.body, c.font, c.size, c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = s, f, size, extrude, b, bres, offset
    c.align_x, c.align_y, c.space_character = 'CENTER', 'CENTER', spacing
    c.resolution_u = 8
    if m is not None:
        c.materials.append(m)
    o = link(bpy.data.objects.new(name, c))
    o.location = loc
    o.rotation_euler = rot
    return to_mesh(o) if solid else o


def to_mesh(o):
    """Text or curve → a real mesh, for looking at its faces."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    n = bpy.data.objects.new(o.name, me)
    n.matrix_world = o.matrix_world.copy()
    n.location, n.rotation_euler, n.scale = o.location, o.rotation_euler, o.scale
    bpy.data.objects.remove(o)
    return link(n)


# ---------------------------------------------------------------- light and camera

def aim(o, target):
    o.rotation_euler = (Vector(target) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, target, lens=50, shift=(0, 0), dof=None, fstop=2.8):
    c = bpy.data.cameras.new('cam')
    o = link(bpy.data.objects.new('cam', c))
    o.location = loc
    aim(o, target)
    c.lens, c.sensor_width, c.clip_end = lens, 36, 4000
    c.shift_x, c.shift_y = shift
    if dof:
        c.dof.use_dof = True
        c.dof.focus_distance = dof
        c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o


def light(kind, loc, power, color='#FFFFFF', target=(0, 0, 0), size=1.0, size_y=None, angle=40, blend=0.5, seen=False, spread=None):
    l = bpy.data.lights.new('l', kind)
    l.energy, l.color = power, lin(color)
    if kind == 'AREA':
        l.size = size
        if size_y:
            l.shape, l.size_y = 'RECTANGLE', size_y
        if spread:
            l.spread = math.radians(spread)
    elif kind == 'SUN':
        l.angle = math.radians(size)
    else:
        l.shadow_soft_size = size
    if kind == 'SPOT':
        l.spot_size, l.spot_blend = math.radians(angle), blend
    o = link(bpy.data.objects.new('l', l))
    o.location = loc
    if kind != 'POINT':
        aim(o, target)
    o.visible_camera = seen
    return o


def on_screen(p):
    """World point → widget points (352 × 351)."""
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = 1056, 1053
    v = world_to_camera_view(s, s.camera, Vector(p))
    return round(v.x * 352, 1), round((1 - v.y) * 351, 1)


# ---------------------------------------------------------------- rendering

def render(path, pct=100, samples=64, seed=0, limit=0, bounces=6, threads=2, clamp=6.0, denoise=True, region=None, transparent=False, noise=0.012):
    """Renders to `path`.npy: linear light, float16, (H, W, 3 or 4)."""
    s = bpy.context.scene
    r, c = s.render, s.cycles
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1056, 1053, pct
    r.threads_mode, r.threads, r.film_transparent = 'FIXED', threads, transparent
    c.device, c.samples, c.seed, c.time_limit = 'CPU', samples, seed, limit
    c.use_adaptive_sampling, c.adaptive_threshold = True, noise
    c.use_denoising = denoise
    if denoise:
        c.denoiser, c.denoising_input_passes = 'OPENIMAGEDENOISE', 'RGB_ALBEDO_NORMAL'
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = bounces, min(4, bounces), min(5, bounces), bounces, 32
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect, c.sample_clamp_direct, c.use_light_tree = clamp, 0, True
    if region:  # x0, y0, x1, y1 in widget points
        x0, y0, x1, y1 = region
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / 352, x1 / 352, 1 - y1 / 351, 1 - y0 / 351
    f = r.image_settings
    f.file_format, f.color_mode, f.color_depth = 'OPEN_EXR', 'RGBA', '32'
    r.filepath = path + '.exr'
    t = time.time()
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path + '.exr')
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(im.size[1], im.size[0], 4)[::-1]
    np.save(path + '.npy', (a if transparent else a[..., :3]).astype(np.float16))
    os.remove(path + '.exr')
    print(f'RENDER {os.path.basename(path)} {a.shape[1]}x{a.shape[0]} {time.time() - t:.0f}s', flush=True)


# ---------------------------------------------------------------- pictures inside the scene

def float_image(name, a, tmp='/tmp'):
    """A painted picture for a material. a: (H, W, 3) linear light, first row on top."""
    h, w = a.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=False, float_buffer=True)
    im.colorspace_settings.name = 'Linear Rec.709'
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = a[::-1]
    im.pixels.foreach_set(px.ravel())
    f = os.path.join(tmp, f'{name}-{os.getpid()}.exr')
    im.filepath_raw, im.file_format = f, 'OPEN_EXR'
    im.save()
    bpy.data.images.remove(im)
    im = bpy.data.images.load(f)
    im.colorspace_settings.name = 'Linear Rec.709'
    im.pack()
    os.remove(f)
    return im


def float_picture(name, a, power=1.0, tmp='/tmp'):
    """A material that shines with a painted picture."""
    m = bpy.data.materials.new(name)
    n = Nodes(m, True)
    t = n('TexImage', {'image': float_image(name, a, tmp), 'extension': 'EXTEND'})
    n.out(n('Emission', Color=t.outputs[0], Strength=power).outputs[0])
    return m


def screen(name, m, x0, x1, z0, z1, y):
    """An upright rectangle facing the camera (towards −y), with the picture the right way round."""
    o = mesh(name, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [(0, 1, 2, 3)], m)
    uv = o.data.uv_layers.new(name='uv')
    for l, c in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l.uv = c
    return o


# ---------------------------------------------------------------- greenery

def needles(name, length, count, m, R, long=0.16, thin=0.006, droop=0.0, spread=1.05, stem=None, stem_r=0.012, flat=0.0, bend=0.0):
    """A conifer twig along +x: a stem and `count` needles. flat: 0 round like a bottle brush, 1 like a feather."""
    v, f, mats = [], [], []
    def spine(t):
        return Vector((length * t, 0, bend * length * t * t))
    for i in range(count):
        t = 0.03 + 0.97 * (i + R.random() * 0.8) / count
        a = R.uniform(0, 2 * PI)
        side = Vector((0, math.cos(a), math.sin(a) * (1 - flat)))
        side = side.normalized() if side.length > 1e-3 else Vector((0, 1, 0))
        ang = spread * R.uniform(0.75, 1.1) * (1 - 0.55 * max(0, t - 0.75) / 0.25)
        d = (Vector((math.cos(ang), 0, 0)) + side * math.sin(ang)).normalized()
        L = long * R.uniform(0.75, 1.1) * (0.65 + 0.35 * math.sin(PI * min(1, t * 1.05)))
        p = spine(t)
        q = p + d * L + Vector((0, 0, -droop * L))
        u = d.cross(Vector((0.3, 0.2, 1))).normalized() * thin
        w = d.cross(u).normalized() * thin
        n = len(v)
        mid = p.lerp(q, 0.55)
        v += [p + u * 0.6, p - u * 0.3 + w * 0.5, p - u * 0.3 - w * 0.5, mid + u, mid - u * 0.5 + w * 0.86, mid - u * 0.5 - w * 0.86, q]
        for a0, a1 in ((0, 1), (1, 2), (2, 0)):
            f += [(n + a0, n + a1, n + a1 + 3, n + a0 + 3), (n + a0 + 3, n + a1 + 3, n + 6)]
            mats += [0, 0]
    k = 5
    base = len(v)
    pts = [spine(t) for t in np.linspace(0, 1, 7)]
    for j, p in enumerate(pts):
        for i in range(k):
            a = 2 * PI * i / k
            r = stem_r * (1 - 0.6 * j / 6)
            v.append(p + Vector((0, r * math.cos(a), r * math.sin(a))))
    for j in range(6):
        for i in range(k):
            f.append((base + j * k + i, base + j * k + (i + 1) % k, base + (j + 1) * k + (i + 1) % k, base + (j + 1) * k + i))
            mats.append(1)
    o = mesh(name, v, f, [m, stem or m])
    o.data.polygons.foreach_set('material_index', mats)
    return o


def pine_cone(name, m, R, size=0.3):
    """Scales on a golden-angle spiral, tip up along +z."""
    v, f = [], []
    N = 90
    for i in range(N):
        t = i / (N - 1)
        a = i * 2.39996
        r = size * 0.42 * math.sin(PI * (0.10 + 0.86 * t)) ** 0.75
        z = size * (1.15 * t - 0.5)
        w = size * 0.20 * (1 - 0.45 * t)
        out = Vector((math.cos(a), math.sin(a), 0))
        tan = Vector((-math.sin(a), math.cos(a), 0))
        up = Vector((0, 0, 1))
        c = out * r * 0.45 + up * z
        tip = out * r * 1.12 + up * (z + size * (0.05 + 0.12 * t))
        n = len(v)
        th = up * size * 0.022
        v += [c - tan * w * 0.35, c + tan * w * 0.35, c.lerp(tip, 0.7) + tan * w * 0.62, tip + tan * w * 0.2, tip - tan * w * 0.2, c.lerp(tip, 0.7) - tan * w * 0.62]
        v += [q + th for q in v[n:n + 6]]
        f += [tuple(range(n + 6, n + 12)), tuple(reversed(range(n, n + 6)))] + [(n + j, n + (j + 1) % 6, n + 6 + (j + 1) % 6, n + 6 + j) for j in range(6)]
    return mesh(name, v, f, m)
