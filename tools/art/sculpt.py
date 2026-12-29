# Sculpts the cast from distance fields, grows their fur, and renders each pose with Cycles.
# python3 tools/art/sculpt.py OUT kind[,kind] [layer,layer] [--samples 40] [--ppu 200]
import bpy, sys, math, os, time, numpy as np
from mathutils import Matrix, Vector
from skimage.measure import marching_cubes
rng = np.random.default_rng(7)
V = lambda *a: np.array(a, float)
def hexc(h):  # sRGB hex to linear
    c = np.array([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def mixc(a, b, k): return a + (b - a) * k
# ---- distance fields -------------------------------------------------------
def rotm(rx=0, ry=0, rz=0): return np.array(Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rx, 3, 'X'))
def ell(P, c, r, R=None):
    q = P - c; q = q @ R if R is not None else q; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (np.array(r) ** 2), axis=1) + 1e-9; return k0 * (k0 - 1) / k1
def cap(P, a, b, r1, r2=None):
    r2 = r1 if r2 is None else r2; a, b = np.array(a, float), np.array(b, float); ab = b - a; h = np.clip((P - a) @ ab / (ab @ ab), 0, 1); return np.linalg.norm(P - a - h[:, None] * ab, axis=1) - (r1 + (r2 - r1) * h)
def chain(P, pts, rs):
    d = np.full(len(P), 9.); 
    for i in range(len(pts) - 1): d = np.minimum(d, cap(P, pts[i], pts[i + 1], rs[i], rs[i + 1]))
    return d
def torus(P, c, R, r, sy=1, tilt=0):
    q = (P - c) @ rotm(tilt); a = np.hypot(q[:, 0], q[:, 1] / sy) - R; return np.hypot(a, q[:, 2]) - r
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ss(a, b, k): return -su(-a, b, k)   # a minus b
def smoo(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bez(p, n=14): p = np.array(p, float); t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]
def isos(f, lo, hi, h):
    ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = f(G.reshape(-1, 3)).reshape(G.shape[:3])
    v, F, n, _ = marching_cubes(d, 0, spacing=(h, h, h)); return v + np.array(lo), F[:, ::-1]
def front(f, x, z, y0=-1.6, y1=.6):
    y = y0
    for _ in range(60):
        d = f(np.array([[x, y, z]]))[0]
        if d < .002 or y > y1: break
        y += d * .8
    return y
# ---- blender helpers -------------------------------------------------------
def mesh(name, v, F, mat, col=None, parent=None, smooth=True):
    m = bpy.data.meshes.new(name); m.from_pydata(v.tolist(), [], F.tolist()); m.update()
    if col is not None: a = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col, np.ones(len(col))].ravel().astype('f4'))
    if smooth: m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    m.materials.append(mat); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); o.parent = parent; return o
def vnorm(v, F):
    n = np.zeros_like(v); t = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], t)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def fur(name, v, F, col, dens, mat, N, length, comb, parent=None, lift=.55, rad=.0045, clump=.35, seed=1, curl=.25):
    g = np.random.default_rng(seed); n = vnorm(v, F); t = v[F]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1); w = area * dens[F].mean(1); 
    if w.sum() < 1e-9: return None
    f = g.choice(len(F), N, p=w / w.sum()); u = g.random((N, 2)); fl = u.sum(1) > 1; u[fl] = 1 - u[fl]; b = np.c_[1 - u.sum(1), u]
    P = (v[F[f]] * b[..., None]).sum(1); NN = (n[F[f]] * b[..., None]).sum(1); C = (col[F[f]] * b[..., None]).sum(1); L = length(P) * (.65 + .5 * g.random(N)); K = comb(P); K -= (K * NN).sum(1, keepdims=True) * NN; K /= np.linalg.norm(K, axis=1, keepdims=True) + 1e-6
    s = 9.; nz = np.stack([np.sin(P @ (g.normal(size=3) * s) + g.random() * 6) + np.sin(P @ (g.normal(size=3) * s * 2.2)) for _ in range(3)], 1) * .22 * clump / .35
    D = NN * lift + K * (1 - lift * .5) + nz + g.normal(size=(N, 3)) * .09; D /= np.linalg.norm(D, axis=1, keepdims=True); M = 4; pts = np.zeros((N, M, 3)); pts[:, 0] = P - NN * .006
    for i in range(1, M): q = i / (M - 1); d = D + K * curl * q - NN * .22 * q; d /= np.linalg.norm(d, axis=1, keepdims=True); pts[:, i] = pts[:, i - 1] + d * (L / (M - 1))[:, None]
    c = bpy.data.hair_curves.new(name); c.add_curves([M] * N); c.attributes['position'].data.foreach_set('vector', pts.ravel().astype('f4')); r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.tile(rad * np.array([1, .85, .55, .12]), N).astype('f4'))
    C = C * (.86 + .28 * g.random((N, 1))); a = c.attributes.new('Col', 'FLOAT_COLOR', 'CURVE'); a.data.foreach_set('color', np.c_[C, np.ones(N)].ravel().astype('f4')); c.materials.append(mat); o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.parent = parent; return o
MATS = {}
def mat(name, base=(.8, .8, .8), rough=.5, metal=0, sss=0, sheen=0, coat=0, emit=None, es=0, attr=False, bump=0, bscale=30, cloth=False, spec=.5, ssc=(1, .35, .2), gel=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*base, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = ssc; I['Subsurface Scale'].default_value = .06; I['Sheen Weight'].default_value = sheen; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .04; I['Specular IOR Level'].default_value = spec
    if emit is not None: I['Emission Color'].default_value = (*emit, 1); I['Emission Strength'].default_value = es
    if attr: a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; nt.links.new(a.outputs['Color'], I['Base Color'])
    if bump: n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 3; k = nt.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = .02; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0], k.inputs['Height']); nt.links.new(k.outputs[0], I['Normal'])
    if gel:  # see-through in the middle, denser at the rim
        lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .45; mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = gel[0]; mr.inputs['To Max'].default_value = gel[1]; nt.links.new(lw.outputs['Facing'], mr.inputs['Value']); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(mr.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(b.outputs[0], mx.inputs[2]); out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); nt.links.new(mx.outputs[0], out.inputs[0])
    m['cloth'] = cloth; MATS[name] = m; return m
def eyemat(iris, slit, pup, white, glow):
    key = ('eye', tuple(iris), slit, pup); 
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('eye'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; N, Lk = nt.nodes.new, nt.links.new
    def ma(op, x, y=None, z=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i, q in enumerate((x, y, z)):
            if q is None: continue
            if isinstance(q, (int, float)): n.inputs[i].default_value = q
            else: Lk(q, n.inputs[i])
        return n.outputs[0]
    tc = N('ShaderNodeTexCoord'); nv = N('ShaderNodeVectorMath'); nv.operation = 'NORMALIZE'; Lk(tc.outputs['Object'], nv.inputs[0]); sp = N('ShaderNodeSeparateXYZ'); Lk(nv.outputs[0], sp.inputs[0]); x, y, z = sp.outputs
    ang = ma('ARCCOSINE', ma('MULTIPLY', y, -1.0)); pa = ang if not slit else ma('SQRT', ma('ADD', ma('POWER', ma('MULTIPLY', x, slit), 2), ma('POWER', ma('MULTIPLY', z, .82), 2)))
    noise = N('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 9; noise.inputs['Detail'].default_value = 4; cv = N('ShaderNodeCombineXYZ'); th = ma('ARCTAN2', z, x); Lk(ma('MULTIPLY', ma('SINE', th), 2.2), cv.inputs[0]); Lk(ma('MULTIPLY', ma('COSINE', th), 2.2), cv.inputs[1]); Lk(ma('MULTIPLY', ang, .35), cv.inputs[2]); Lk(cv.outputs[0], noise.inputs['Vector'])
    R = .70
    ramp = N('ShaderNodeValToRGB'); Lk(ma('DIVIDE', ma('ADD', ang, ma('MULTIPLY', ma('SUBTRACT', noise.outputs[0], .5), .16)), 1.2), ramp.inputs[0]); e = ramp.color_ramp.elements; ir = np.array(iris)
    e[0].position = pup / 1.2; e[0].color = (*(ir * .35), 1); e[1].position = (R + .06) / 1.2; e[1].color = (*(ir * .12), 1)
    for p, c in ((pup + .08, ir * .8), (.52, np.minimum(ir * 1.5 + .05, 1)), (R - .05, ir * .55)): q = e.new(p / 1.2); q.color = (*c, 1)
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; Lk(ma('SMOOTH_MIN', 1.0, ma('MAXIMUM', 0.0, ma('DIVIDE', ma('SUBTRACT', ang, R), .05)), .01), mx.inputs[0]); Lk(ramp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*white, 1)
    m2 = N('ShaderNodeMix'); m2.data_type = 'RGBA'; Lk(ma('MINIMUM', 1.0, ma('MAXIMUM', 0.0, ma('DIVIDE', ma('SUBTRACT', pa, pup - .03), .05))), m2.inputs[0]); m2.inputs[6].default_value = (.004, .003, .008, 1); Lk(mx.outputs[2], m2.inputs[7]); Lk(m2.outputs[2], b.inputs['Base Color'])
    low = ma('MULTIPLY', ma('MAXIMUM', 0.0, ma('SUBTRACT', .15, z)), glow); inn = ma('LESS_THAN', ang, R); Lk(m2.outputs[2], b.inputs['Emission Color']); Lk(ma('ADD', ma('MULTIPLY', low, inn), .05), b.inputs['Emission Strength'])
    I = b.inputs; I['Roughness'].default_value = .25; I['Coat Weight'].default_value = 1; I['Coat Roughness'].default_value = .01; I['Specular IOR Level'].default_value = .5; m['cloth'] = False; MATS[key] = m; return m
def sphere(name, c, r, mat_, parent=None, seg=48, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1); o = bpy.context.object; o.name = name; o.scale = r if hasattr(r, '__len__') else (r, r, r); o.location = c; o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); o.data.materials.append(mat_); o.parent = parent
    if rot: o.rotation_euler = rot
    return o
def tube(name, pts, r, mat_, parent=None):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); rs = r if hasattr(r, '__len__') else [r] * len(pts)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = rs[i]
    c.materials.append(mat_); o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.parent = parent; return o
def lid(name, c, r, lo, hi, roll, mat_, col, parent, rim=None):
    th = np.linspace(.02, math.pi - .02, 40); ph = np.linspace(lo, hi, 22); v = []; 
    for p in ph:
        for t in th: edge = min(abs(p - lo), abs(p - hi)); k = 1.10 - .05 * math.exp(-(edge / .07) ** 2); v.append((math.cos(t) * k, -math.sin(t) * math.cos(p) * k, math.sin(t) * math.sin(p) * k))
    v = np.array(v) * r @ rotm(0, roll, 0).T; F = [(i * 40 + j, i * 40 + j + 1, (i + 1) * 40 + j + 1, (i + 1) * 40 + j) for i in range(21) for j in range(39)]; m = bpy.data.meshes.new(name); m.from_pydata(v.tolist(), [], F); a = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile([*col, 1], len(v)).astype('f4')); m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool)); m.materials.append(mat_); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); o.location = c; o.parent = parent
    if rim: e = lo if rim[0] == 'lo' else hi; q = np.array([(math.cos(t) * 1.09, -math.sin(t) * math.cos(e) * 1.09, math.sin(t) * math.sin(e) * 1.09) for t in np.linspace(.12, math.pi - .12, 36)]) * r @ rotm(0, roll, 0).T + np.array(c); tube(name + 'rim', q, [rim[1] * (.35 + .65 * math.sin(math.pi * i / 35)) for i in range(36)], rim[2], parent)
# ---- scene -----------------------------------------------------------------
def scene(ppu, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = bpy.context.scene; s.render.engine = 'CYCLES'; cy = s.cycles; cy.device = 'CPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transparent_max_bounces = 8; cy.sample_clamp_indirect = 3
    s.render.film_transparent = True; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 3)); s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.cycles_curves.shape = 'RIBBONS'
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 3.2; o = bpy.data.objects.new('cam', cam); bpy.context.collection.objects.link(o); o.location = (0, -10, 1.3); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o; s.render.resolution_x = s.render.resolution_y = int(3.2 * ppu)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .38, .62, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
    def area(loc, at, size, power, col):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-2.4, -4.2, 4.6), (0, 0, 1.2), 1.7, 360, (1, .93, .83)); area((3.6, -3.4, 1.6), (0, 0, 1.1), 3, 95, (.72, .8, 1)); area((3.0, 2.4, 3.2), (0, 0, 1.2), 1.4, 330, (.55, .85, 1)); area((-3.0, 2.6, 2.4), (0, 0, 1.2), 1.4, 300, (1, .55, .75)); area((0, -4, -.8), (0, 0, 1), 2.5, 28, (1, .8, .7))
    return s
def clear():
    for o in list(bpy.data.objects):
        if o.type not in ('CAMERA', 'LIGHT'): bpy.data.objects.remove(o)
    for c in (bpy.data.meshes, bpy.data.hair_curves, bpy.data.curves): 
        for x in list(c):
            if not x.users: c.remove(x)
def shoot(path, mask=False):
    s = bpy.context.scene; s.render.filepath = path; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', os.path.basename(path), round(time.time() - t, 1), 's', flush=True)
    if not mask: return
    keep = []
    for m in bpy.data.materials:
        if not m.use_nodes or not m.users: continue
        nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); src = out.inputs[0].links[0].from_socket; e = nt.nodes.new('ShaderNodeEmission'); k = 1. if m.get('cloth') else 0.; e.inputs[0].default_value = (k, k, k, 1); nt.links.new(e.outputs[0], out.inputs[0]); keep.append((nt, out, src, e))
    c = s.cycles; old = (c.samples, c.use_denoising, s.view_settings.view_transform); c.samples = 16; c.use_denoising = False; s.view_settings.view_transform = 'Raw'; s.render.filepath = path.replace('.png', '-mask.png'); bpy.ops.render.render(write_still=True); c.samples, c.use_denoising, s.view_settings.view_transform = old
    for nt, out, src, e in keep: nt.links.new(src, out.inputs[0]); nt.nodes.remove(e)
