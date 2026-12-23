import bpy, math, os, sys, random
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/art'
ONLY = sys.argv[2:]
os.makedirs(OUT, exist_ok=True)

def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def col(h, a=1.0):
    h = h.lstrip('#')
    return tuple(lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (a,)

def mat(name, hexc, metal=0.0, rough=0.3, emit=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = col(hexc)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    if emit:
        p.inputs['Emission Color'].default_value = col(hexc)
        p.inputs['Emission Strength'].default_value = emit
    return m

def put(o, m, smooth=True):
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o

def box(x, y, z, sx, sy, sz, m, bev=0.0, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev:
        md = o.modifiers.new('b', 'BEVEL')
        md.width = bev
        md.segments = seg
    put(o, m)
    return o

def ball(x, y, z, r, m, sx=1, sy=1, sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=40, ring_count=20)
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    return put(o, m)

def cyl(x, y, z, r, d, m, axis='z', bev=0.0, verts=48):
    rot = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=(x, y, z), rotation=rot, vertices=verts)
    o = bpy.context.object
    if bev:
        md = o.modifiers.new('b', 'BEVEL')
        md.width = bev
        md.segments = 3
    put(o, m, False)
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return o

def cone(x, y, z, r, h, m, ang=0.0, tip=0.0):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=tip, depth=h, location=(x, y, z), rotation=(-math.pi / 2, 0, ang), vertices=24)
    o = bpy.context.object
    o.rotation_euler = (-math.pi / 2, 0, ang)
    return put(o, m, False)

def poly(pts, z, d, m, bev=0.25):
    n = len(pts)
    vs = [(x, y, z) for x, y in pts] + [(x, y, z + d) for x, y in pts]
    fs = [tuple(range(n - 1, -1, -1)), tuple(range(n, n * 2))]
    fs += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    me = bpy.data.meshes.new('p')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('p', me)
    bpy.context.collection.objects.link(o)
    put(o, m, False)
    if bev:
        md = o.modifiers.new('b', 'BEVEL')
        md.width = bev
        md.segments = 2
    return o

def tube(pts, r, m):
    cu = bpy.data.curves.new('c', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (p[0], p[1], p[2], 1)
    o = bpy.data.objects.new('c', cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(m)
    return o

def setup(w, h, scale, samples=40, transparent=True, world=0.55, sun=2.6, fit=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.seed = 7
    sc.render.resolution_x = int(w * scale)
    sc.render.resolution_y = int(h * scale)
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = max(w, h) * fit
    co = bpy.data.objects.new('cam', cam)
    co.location = (0, 0, 300)
    sc.collection.objects.link(co)
    sc.camera = co
    wd = bpy.data.worlds.new('w')
    sc.world = wd
    wd.use_nodes = True
    bg = wd.node_tree.nodes['Background']
    nt = wd.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord')
    dot = nt.nodes.new('ShaderNodeVectorMath')
    dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = (-0.55, 0.8, 0.0)
    nt.links.new(tc.outputs['Generated'], dot.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1.0
    mr.inputs['From Max'].default_value = 1.0
    nt.links.new(dot.outputs['Value'], mr.inputs['Value'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    els = ramp.color_ramp.elements
    els[0].position = 0.0
    els[0].color = (0.05, 0.07, 0.14, 1)
    els[1].position = 1.0
    els[1].color = (0.7, 0.8, 1.0, 1)
    for pos, c in ((0.3, (0.45, 0.5, 0.65, 1)), (0.43, (0.12, 0.16, 0.28, 1)), (0.56, (0.55, 0.6, 0.72, 1)), (0.7, (1.8, 1.8, 1.85, 1)), (0.82, (0.35, 0.42, 0.6, 1))):
        e = els.new(pos)
        e.color = c
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = world
    for rx, ry, e, c in ((-0.95, -0.7, sun * 1.15, (1, 0.96, 0.9)), (0.9, 0.7, sun * 0.3, (0.6, 0.75, 1))):
        l = bpy.data.lights.new('s', 'SUN')
        l.energy = e
        l.color = c
        l.angle = 0.35
        o = bpy.data.objects.new('s', l)
        o.rotation_euler = (rx, ry, 0)
        sc.collection.objects.link(o)

def shot(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)

def want(name):
    return not ONLY or any(name.startswith(p) for p in ONLY)

PAL = ['#e0262c', '#f28a1c', '#efd21b', '#2b80ee', '#e22fd6', '#22d04a', '#b4bec9', '#d4a017', '#3a3a44', '#7a5cff', '#ff5ab4']

def rivets(w, m, z=9, dx=6, r=2.2):
    for sx in (-1, 1):
        ball(sx * (w / 2 - dx), 0, z, r, m, sz=0.7)

def cracks(level, z):
    k = mat('crack', '#101018', rough=0.9)
    tube([(-13, 12, z), (-9, 3, z), (-15, -3, z), (-10, -12, z)], 0.65, k)
    if level > 1:
        tube([(-9, 3, z), (6, 0, z), (13, 6, z), (17, 11, z)], 0.6, k)
        tube([(6, 0, z), (9, -6, z), (7, -12, z)], 0.55, k)

def brick(t, s):
    W, H = 72, 26
    setup(W, H, 4, samples=40)
    body = mat('b', PAL[t], metal=0.85 if t in (6, 7, 9) else 0.05, rough=0.32 if t in (6, 7, 9) else 0.22, coat=0.6)
    box(0, 0, 0, W - 1.6, H - 1.8, 12, body, bev=4.5)
    face = 6
    if t not in (8, 10):
        inner = mat('i', PAL[t], metal=0.85 if t in (6, 7, 9) else 0.05, rough=0.18, coat=1.0)
        box(0, 0, face, W - 13, H - 11, 3, inner, bev=1.4)
        face = 7.5
    if t in (6, 7, 9):
        rivets(W, mat('r', '#e8eef5', metal=1, rough=0.25), z=7, dx=4.2, r=2)
    if t == 6:
        for y in (-3.5, 0, 3.5):
            box(0, y, face, W - 24, 1.1, 0.8, mat('g', '#7d8894', metal=1, rough=0.35))
    if t == 9:
        for x in (-12, 0, 12):
            poly([(x - 5, -5), (x, -5), (x + 6, 5), (x + 1, 5)], face - 0.3, 0.9, mat('s', '#c9bcff', metal=1, rough=0.2))
    if t == 8:
        cyl(0, 0, 6.5, 8.2, 2, mat('d', '#15151c', rough=0.4), bev=0.6)
        ball(0, -0.5, 8, 5.6, mat('f', '#ff8a1e', emit=2.2), sz=0.5)
        ball(0, -0.5, 10, 2.4, mat('f2', '#fff2a0', emit=3.0), sz=0.5)
        for x in range(-30, 31, 10):
            if abs(x) > 9:
                poly([(x - 3, -10), (x + 1, -10), (x + 5, 10), (x + 1, 10)], 5.8, 0.6, mat('h', '#ffd21b', rough=0.4), bev=0)
    if t == 10:
        wm = mat('q', '#ffffff', rough=0.2, emit=0.25)
        tube([(-4.6, 3.4, 9), (-3.6, 6.6, 9), (0, 8, 9), (3.8, 6.6, 9), (4.8, 3.4, 9), (3, 0.8, 9), (0.2, -1.2, 9), (0, -3.6, 9)], 1.7, wm)
        ball(0, -7.8, 9, 2.1, wm)
        rivets(W, mat('r', '#ffe27a', metal=1, rough=0.2), z=7, dx=7, r=2.2)
    if s:
        cracks(s + (1 if t == 6 else 0), 9.6)
    shot('brick_%d_%d' % (t, s))

def paddle():
    W, H = 18, 14
    red = lambda: mat('r', '#e8261c', metal=0.25, rough=0.2, coat=1)
    chrome = lambda: mat('c', '#e4ebf2', metal=1, rough=0.22)
    for name, sgn in (('capl', -1), ('capr', 1)):
        setup(W, H, 8, world=0.8)
        m = red()
        cyl(-sgn * 3, 0, 0, 6.8, 12, m, axis='x')
        ball(sgn * 2.2, 0, 0, 6.8, m, sx=0.98)
        cyl(-sgn * 6.5, 0, 0, 7, 2.6, chrome(), axis='x', bev=0.5)
        shot(name)
    setup(16, H, 8, world=0.8)
    cyl(0, 0, 0, 6.4, 24, chrome(), axis='x')
    box(0, 0, 6.4, 24, 2.2, 1, mat('e', '#18c8ff', emit=1.6))
    shot('mid')

def balls():
    for name, c, e in (('ball', '#38c8f2', 0.18), ('fire', '#ff8a24', 0.5)):
        setup(18, 18, 8, samples=48, world=0.7, sun=3.0)
        ball(0, 0, 0, 7.4, mat('b', c, metal=0.45, rough=0.12, emit=e, coat=1))
        shot(name)

def arc(cx, cy, r, a0, a1, n=16):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * r, cy + math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n + 1)]

ITEM = ['#22d04a', '#e22fd6', '#e0262c', '#2b80ee', '#18c8d8', '#ff7a2a', '#00c88a', '#d8344e']

def icon(i, m, z=6.2):
    if i == 0:
        box(0, 0, z + 1, 10, 3, 2, m, bev=0.6)
        for s in (-1, 1):
            poly([(s * 5.5, -5.4), (s * 12.5, 0), (s * 5.5, 5.4)][::s], z, 2.2, m)
    elif i == 1:
        for x, y in ((-6.5, -2.5), (0, 3), (6.5, -2.5)):
            ball(x, y, z + 1, 3.2, m, sz=0.8)
    elif i == 2:
        pts = []
        for k in range(40):
            t = k / 40 * math.tau
            x = 16 * math.sin(t) ** 3
            y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
            pts.append((x * 0.45, y * 0.45 + 1))
        poly(pts[::-1], z, 2.2, m, bev=0.6)
    elif i == 3:
        tube([(x, y, z + 1) for x, y in arc(0, 0, 6.4, 0, math.tau, 32)], 1.15, m)
        tube([(0, 4.2, z + 1), (0, 0, z + 1), (3.4, -1.8, z + 1)], 1.0, m)
    elif i == 4:
        poly([(0, -8), (-5, -4.5), (-6.5, 4.5), (0, 7.2), (6.5, 4.5), (5, -4.5)][::-1], z, 2.2, m, bev=0.7)
    elif i == 5:
        poly([(0, 8.2), (-2.2, 3.5), (-5.8, -0.5), (-5, -5.5), (0, -8), (5, -5.5), (6, -1), (3.6, 2.8), (2.4, 0.8)], z, 2.2, m, bev=0.6)
    elif i == 6:
        box(0, -1.6, z + 1, 13.5, 10, 2.4, m, bev=1.4)
        tube([(0, 3, z + 1), (0, 7, z + 1)], 0.8, m)
        ball(0, 7.2, z + 1, 1.5, m)
        eye = mat('k', '#0a5a40', rough=0.5)
        for x in (-3, 3):
            ball(x, -1, z + 2.6, 1.8, eye, sz=0.5)
    else:
        tube([(x, y, z + 1.2) for x, y in [(-5.4, -7)] + arc(0, 0.6, 5.4, math.pi, 0) + [(5.4, -7)]], 2.3, m)
        tip = mat('t', '#2b80ee', rough=0.3)
        for x in (-5.4, 5.4):
            box(x, -6.4, z + 1.4, 4.9, 3.2, 4.6, tip, bev=0.6)

def items():
    for i in range(8):
        setup(38, 22, 5, world=0.6)
        body = mat('b', ITEM[i], metal=0.15, rough=0.18, coat=1)
        r = 9.8
        cyl(0, 0, 0, r, 17, body, axis='x')
        for s in (-1, 1):
            ball(s * 8.5, 0, 0, r, body)
            cyl(s * 12.4, 0, 0, r * 0.93, 1.8, mat('c', '#eef3f8', metal=1, rough=0.2), axis='x', bev=0.4)
        icon(i, mat('w', '#ffffff', rough=0.3, emit=0.45), z=9.2)
        shot('item_%d' % i)

BOSS = [['#8d7bc9', '#4a3a82'], ['#e8703a', '#a02214'], ['#6ad04a', '#2e8a2a'], ['#8edcff', '#3a8ad0'], ['#ffd24a', '#c8941a'], ['#44445a', '#23232e']]
EYE = [['#fff6a0', '#ff4a3a'], ['#ffffff', '#ffd000'], ['#f6ffb0', '#40e040'], ['#ffffff', '#30d8ff'], ['#ffffff', '#ffb030'], ['#ffffff', '#ff2a4a']]

def boss(k):
    W, H = 150, 62
    setup(W, H, 3, samples=48, world=0.6, sun=2.8, fit=1.07)
    metal = 0.9 if k in (0, 4) else 0.35 if k == 3 else 0.15
    rough = 0.12 if k in (2, 3) else 0.34
    body = mat('a', BOSS[k][0], metal=metal, rough=rough, coat=0.7)
    dark = mat('d', BOSS[k][1], metal=metal, rough=rough + 0.1)
    black = mat('k', '#12081e', rough=0.6)
    tooth = mat('t', '#f4f0ff', rough=0.25)
    rnd = random.Random(k + 3)
    if k == 2:
        ball(0, 2, 0, 29, body, sx=2.4, sy=0.96, sz=0.7)
        for x in (-58, -30, 24, 52):
            ball(x, -18 - rnd.random() * 5, 6, 8 + rnd.random() * 3, body, sz=0.8)
        for _ in range(9):
            ball(rnd.uniform(-55, 55), rnd.uniform(-8, 20), 17, rnd.uniform(1.6, 3.6), dark, sz=0.6)
    else:
        box(0, -1, 0, W - 20, H - 8, 30, body, bev=13 if k != 5 else 6, seg=6 if k != 5 else 2)
        for s in (-1, 1):
            box(s * (W / 2 - 9), -4, -2, 17, H - 22, 26, dark, bev=6)
            cyl(s * (W / 2 - 9), -4, 12, 4, 4, mat('r', '#cfd6e0', metal=1, rough=0.25), bev=0.8)
    if k == 0:
        box(0, 25, 12, 84, 9, 14, dark, bev=3)
        for x in (-44, -20, 20, 44):
            tube([(x, 24, 20), (x + 4, 14, 18), (x - 1, 6, 17)], 0.8, black)
    if k == 1:
        for s in (-1, 1):
            tube([(s * 44, 20, 12), (s * 58, 27, 14), (s * 66, 30, 12)], 4.4, dark)
            cone(s * 68, 29, 12, 4.4, 9, tooth, ang=-s * 1.3)
        for x, h in ((-22, 12), (-6, 16), (10, 12), (26, 9)):
            cone(x, 27, 10, 6, h, mat('f', '#ffb020', emit=1.4))
    if k == 3:
        ice = mat('ice', '#d8f6ff', metal=0.3, rough=0.08, emit=0.15)
        for x, h in ((-52, 11), (-34, 15), (-14, 18), (6, 14), (26, 19), (48, 12)):
            cone(x, 25, 8, 7, h, ice)
        for x in (-40, -12, 30):
            cone(x, -30, 8, 4, 8, ice, ang=math.pi)
    if k == 4:
        gold = mat('g', '#ffd84a', metal=1, rough=0.18)
        box(0, 21, 16, 56, 8, 8, gold, bev=2)
        for x in (-24, -8, 8, 24):
            cone(x, 27, 16, 6.5, 10, gold)
        for x, c in ((-16, '#ff2a4a'), (0, '#30d8ff'), (16, '#40e040')):
            ball(x, 21, 21, 3, mat('j' + c, c, rough=0.05, emit=0.7))
    if k == 5:
        for s in (-1, 1):
            cone(s * 46, 27, 6, 9, 14, dark, ang=-s * 0.35)
            tube([(s * 20, 24, 16), (s * 52, 16, 16)], 3, black)
    exs = [0.0] if k == 3 else ([-36, 0, 36] if k == 2 else [-29, 29])
    er = 14 if k == 3 else 10
    for ex in exs:
        ey = 8
        cyl(ex, ey, 17, er + 2.5, 4, black, bev=1)
        ball(ex, ey, 18, er, mat('e1', EYE[k][1], emit=1.6), sz=0.5)
        ball(ex, ey, 21, er * 0.5, mat('e2', EYE[k][0], emit=2.0), sz=0.5)
        if k in (3, 5):
            ball(ex, ey, 25, er * 0.22, black, sy=2.4, sz=0.4)
    if k in (0, 1, 5):
        box(0, -16, 15, 96, 16, 4, black, bev=1.5)
        for i in range(8):
            x = -42 + i * 12
            cone(x, -11.5, 19, 5.2, 9, tooth, ang=math.pi)
            if i < 7:
                cone(x + 6, -21.5, 19, 3.6, 6, tooth)
    elif k == 2:
        tube([(-45 + i * 11.25, -13 - (6 if i % 2 else 0), 23) for i in range(9)], 2.2, black)
    else:
        tube([(x, y, 18) for x, y in arc(0, -10 - (6 if k == 3 else 0), 20, 3.4 if k != 3 else 2.7, 6.02 if k != 3 else 0.45, 16)], 2.6, black)
    shot('boss_%d' % k)

def bullet():
    setup(26, 26, 6, world=0.6)
    dk = mat('d', '#4a0614', metal=0.6, rough=0.25)
    red = mat('r', '#ff2a4a', emit=1.3)
    for i in range(8):
        a = i * math.tau / 8
        cone(math.cos(a) * 8.6, math.sin(a) * 8.6, 0, 3, 7.4, red, ang=a - math.pi / 2)
    ball(0, 0, 0, 7.2, dk)
    ball(0, 0, 5.5, 3.6, mat('c', '#ff8a96', emit=2.0))
    shot('bullet')

def ai():
    setup(76, 18, 5, world=0.8)
    g = mat('g', '#00c88a', metal=0.4, rough=0.2, coat=1)
    cyl(0, 1, 0, 5, 64, g, axis='x')
    for s in (-1, 1):
        ball(s * 32, 1, 0, 5.4, mat('c', '#e4ebf2', metal=1, rough=0.2))
        box(s * 10, -5, 1, 5, 6, 5, mat('n', '#3a4652', metal=1, rough=0.3), bev=1)
        ball(s * 10, -7, 4, 1.6, mat('f', '#7af4ff', emit=2.0))
    box(0, 1, 5, 46, 2, 1, mat('l', '#c8fff0', emit=1.0))
    shot('ai')

def cubes():
    for i, t in enumerate((0, 2, 5, 3)):
        setup(76, 80, 3, samples=40, world=0.55)
        body = mat('b', PAL[t], metal=0.05, rough=0.2, coat=1)
        box(0, 0, 0, 68, 68, 40, body, bev=11, seg=6)
        box(0, 0, 20, 52, 52, 4, mat('i', PAL[t], rough=0.15, coat=1), bev=1.8)
        shot('cube_%d' % i)

def pipe():
    W, L = 22, 130
    steel = lambda: mat('s', '#aab6c4', metal=1, rough=0.24)
    iron = lambda: mat('i', '#47515e', metal=1, rough=0.36)
    bolt = lambda: mat('n', '#dfe6ee', metal=1, rough=0.2)
    for name, v in (('pipev', True), ('pipeh', False)):
        w, h = (W, L) if v else (L, W)
        setup(w, h, 4, world=0.7, sun=2.8, transparent=False)
        ax = 'y' if v else 'x'
        P = lambda a, c, z: (c, a, z) if v else (a, c, z)
        box(*P(0, 0, -12), *((W + 4, L * 3, 4) if v else (L * 3, W + 4, 4)), mat('bk', '#151c2a', rough=0.7))
        cyl(*P(0, 0, 0), 9, L * 3, steel(), axis=ax)
        for a in (-L, 0, L):
            cyl(*P(a, 0, 0), 11, 13, iron(), axis=ax, bev=1.6)
            for d in (-4.6, 4.6):
                cyl(*P(a + d, 0, 0), 11.4, 1.2, steel(), axis=ax)
            ball(*P(a, 0, 11), 2.2, bolt())
        shot(name)
    setup(W, W, 8, world=0.7, sun=2.8, transparent=False)
    box(0, 0, -4, W + 2, W + 2, 12, iron(), bev=2.5)
    cyl(0, 0, 3, 6.5, 4, steel(), bev=1.4)
    ball(0, 0, 5, 3, bolt())
    shot('joint')

def tile():
    T = 56
    setup(T, T, 4, samples=64, transparent=False, world=0.3, sun=1.7)
    a = mat('a', '#1a45bc', metal=0.1, rough=0.45)
    b = mat('b', '#143a9e', metal=0.1, rough=0.5)
    base = mat('z', '#07154e', rough=0.7)
    box(0, 0, -5, T * 4, T * 4, 2, base)
    s = 28
    side = s / math.sqrt(2) - 1.6
    for ix in range(-4, 5):
        for iy in range(-4, 5):
            x, y = ix * s, iy * s
            for dx, dy, m in ((0, 0, a), (s / 2, s / 2, b)):
                o = box(x + dx, y + dy, -3, side, side, 4, m, bev=1.6, seg=3)
                o.rotation_euler = (0, 0, math.pi / 4)
                ball(x + dx, y + dy, -1, 1.2, mat('p', '#3a70e8', metal=0.6, rough=0.3), sz=0.6)
    shot('tile')

for t in range(11):
    for s in range(2 if t == 6 else 3 if t == 9 else 1):
        if want('brick_%d' % t):
            brick(t, s)
if want('paddle'):
    paddle()
if want('ball'):
    balls()
if want('item'):
    items()
for k in range(6):
    if want('boss_%d' % k) or want('boss'):
        boss(k)
if want('bullet'):
    bullet()
if want('ai'):
    ai()
if want('cube'):
    cubes()
if want('pipe'):
    pipe()
if want('tile'):
    tile()
