# The costumes for people who play as themselves: a big-headed 3D body in a hooded onesie, with a hole where the face goes.
# Each view gives three pictures: the suit with the hole cut out, the light that falls on the face, and the mask of the dyed cloth.
# python3 tools/art/suit.py OUT face.json suit[,suit] [layer,layer|all] [--samples 24] [--ppu 190]
import json; from kinds2 import *
D = math.radians; FACE = np.array(json.load(open(sys.argv[2]))) if len(sys.argv) > 2 else None; TRI = None
PLUSH = lambda: mat('plush', (.50, .50, .50), .85, 0, sheen=.7, bump=.35, bscale=170, cloth=True)
CREAM = lambda: mat('cream', H('#fff1dc'), .85, 0, sheen=.7, bump=.35, bscale=170)
def tint(n, c): return mat(n, H(c), .8, 0, sheen=.6, bump=.3, bscale=170)
RX, RZ, CZ = .605, .665, -.02
def rim(n=64): t = np.linspace(0, 2 * math.pi, n, False); return np.c_[RX * np.cos(t), -.13 - .30 * np.sin(t) ** 2, CZ + RZ * np.sin(t)]
R_ = rim()
def ring(P, r): return np.min(np.stack([cap(P, R_[i], R_[(i + 1) % 64], r) for i in range(0, 64, 1)]), 0)
def shell(P):  # the hood, before anything is stuck to it
    d = ell(P, V(0, .24, .06), V(.97, .74, .95)); d = su(d, ell(P, V(0, .20, -.52), V(.62, .50, .36)), .18); return su(d, ring(P, .105), .16)
def hole(P): q = np.sqrt((P[:, 0] / RX) ** 2 + ((P[:, 2] - CZ) / RZ) ** 2); return np.maximum((q - .985) * RX, P[:, 1] - .22)
def bodyproxy(hz, r): o = sphere('proxy', (0, 0, hz - .02), r, mat('px', (.3, .2, .2))); o.visible_camera = False; return o
SUIT = {}; HOOD = {}; CUFF = {}; TRIM = {}; BODY = {}; MITT = {}; TAILS = {}  # what each costume changes about the plain onesie
def suit(f): SUIT[f.__name__] = f; return f
def pair(root, name, f, lo, hi, h, m):
    for s in (-1, 1): put(root, name, lambda P: f(P * V(s, 1, 1)), *(sorted((lo[0] * s, hi[0] * s))[0:1] and [(min(lo[0] * s, hi[0] * s), lo[1], lo[2]), (max(lo[0] * s, hi[0] * s), hi[1], hi[2])]), h, m)
@suit
def bear(root):
    f = lambda P: ss(ell(P, V(.62, .16, .78), V(.27, .15, .27)), ell(P, V(.62, .00, .78), V(.17, .10, .17)), .05); pair(root, 'ear', f, (.3, -.05, .45), (.95, .36, 1.1), .022, PLUSH()); pair(root, 'inner', lambda P: ell(P, V(.62, .065, .78), V(.175, .06, .175)), (.4, -.02, .55), (.85, .16, 1.), .018, tint('pink', '#ffb7a8'))
@suit
def dino(root):
    m = tint('spike', '#ffd23c')
    for i, a in enumerate(np.linspace(-.42, 1.5, 6)):
        c = V(0, .24 + .74 * math.sin(a), .06 + .93 * math.cos(a)); n = V(0, math.sin(a), math.cos(a)); k = [.19, .25, .27, .25, .21, .17][i]; t = V(0, math.cos(a), -math.sin(a)); f = lambda P: (lambda q: cap(np.c_[q[:, 0] * 1.25, q @ t, q @ n], V(0, 0, -.03), V(0, 0, k * .92), k * .62, .035) * .8)(P - c); put(root, 'sp', f, c - .5, c + .5, .02, m)
    for s in (-1, 1):  # sleepy dinosaur eyes on the hood
        c = V(s * .42, -.26, .80); sphere('de', c, (.13, .10, .13), mat('white', H('#fffdf5'), .2, coat=1), root); sphere('dp', c + V(-s * .02, -.075, -.01), (.062, .045, .075), DARK(), root)
    pair(root, 'nos', lambda P: ell(P, V(.13, -.395, .665), V(.035, .03, .028)), (.05, -.46, .6), (.2, -.33, .73), .008, DARK())
@suit
def shark(root):
    fin = lambda P: (lambda q: np.maximum(np.maximum(np.abs(q[:, 1] - .12 - q[:, 2] * .42) - .38 * np.clip(1 - q[:, 2] / .40, 0, 1) ** .7, np.abs(q[:, 0]) - .12 * np.clip(1.1 - q[:, 2] / .48, .1, 2)), np.maximum(-q[:, 2] - .12, q[:, 2] - .36)) - .04)(P - V(0, .16, .93)); put(root, 'fin', fin, (-.2, -.4, .75), (.2, 1.0, 1.68), .022, PLUSH())
    m = mat('tooth', H('#fffdf5'), .3, coat=.4, sss=.1)
    for i in range(24):
        t = 2 * math.pi * (i + .5) / 24; p = V(RX * 1.0 * math.cos(t), -.17 - .31 * math.sin(t) ** 2, CZ + RZ * 1.0 * math.sin(t)); d = V(-math.cos(t), 0, -math.sin(t) * RZ / RX); d /= np.linalg.norm(d); big = .075; put(root, 'tooth', lambda P: cap(P, p + d * .005, p + d * (big + .03), .050, .010), p - .2, p + .2, .012, m)
    for s in (-1, 1): sphere('se', (s * .66, -.10, .56), .078, DARK(), root); sphere('sg', (s * .64, -.172, .595), .02, mat('white', H('#fffdf5'), .2, coat=1), root)
@suit
def frog(root):
    pair(root, 'bump', lambda P: ell(P, V(.44, .02, .86), V(.27, .25, .27)), (.1, -.3, .5), (.8, .4, 1.25), .022, PLUSH())
    for s in (-1, 1): c = V(s * .44, -.10, .90); sphere('fe', c, .19, mat('white', H('#fffdf5'), .2, coat=1), root); sphere('fp', c + V(-s * .03, -.135, .0), (.10, .07, .085), DARK(), root); sphere('fg', c + V(-s * .05, -.21, .035), .02, mat('glint', (1, 1, 1), .2, emit=(1, 1, 1), es=1), root)
    pair(root, 'cheek', lambda P: ell(P, V(.71, -.10, -.22), V(.10, .05, .075)), (.55, -.2, -.35), (.85, .05, -.1), .014, tint('pink', '#ff9fa8'))
@suit
def chicken(root):
    m = tint('comb', '#f0373f')
    for y, z, r in ((-.18, 1.02, .15), (.06, 1.13, .19), (.32, 1.09, .16)): put(root, 'comb', lambda P: su(ell(P, V(0, y, z), V(.085, r, r * 1.15)), ell(P, V(0, .08, .95), V(.08, .36, .12)), .06), (-.16, -.5, .7), (.16, .65, 1.45), .022, m)
    put(root, 'beak', lambda P: np.maximum(ell(P, V(0, -.40, .60), V(.20, .30, .13)), .60 - P[:, 2] - .035), (-.3, -.8, .5), (.3, -.05, .8), .014, mat('beak', H('#ffab2e'), .4, coat=.4))
    for s in (-1, 1): sphere('ce', (s * .37, -.31, .74), .068, DARK(), root); sphere('cg', (s * .36, -.37, .765), .018, mat('white', H('#fffdf5'), .2, coat=1), root)
    pair(root, 'wat', lambda P: ell(P, V(.10, -.42, -.80), V(.085, .06, .14)), (-.02, -.52, -1.), (.22, -.32, -.6), .014, m)
VIEW = dict(idle=(0, 0, 0), left=(0, 0, -.30), right=(0, 0, .30), happy=(-.09, 0, 0), sad=(.12, 0, 0), smug=(0, .09, .14))
def facemesh(root):
    s = np.load(os.path.splitext(sys.argv[2])[0] + '.npz'); P = s['P']; o = mesh('face', np.c_[P[:, 0], -P[:, 2] + .03, P[:, 1]], s['F'], mat('skin', (.72, .72, .72), .52, sss=.0, sheen=.1, coat=.0), None, root); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2; return o
def headp(kind, view):
    root = bpy.data.objects.new('head', None); bpy.context.collection.objects.link(root); root.location = (0, 0, HZ); root.rotation_euler = VIEW[view]; pl = PLUSH()
    f, lo, hi, hm = HOOD.get(kind, (shell, (-1.05, -.72, -.98), (1.05, 1.08, 1.06), PLUSH)); put(root, 'hood', lambda P: ss(f(P), hole(P), .02), lo, hi, .024, hm()); fr = facemesh(root)
    put(root, 'cuff', lambda P: ring(P, .058) - .008 * np.sin(np.arctan2(P[:, 2] - CZ, P[:, 0]) * 60), (-.76, -.6, -.80), (.76, .0, .76), .014, CUFF[kind]() if kind in CUFF else CREAM() if kind != 'chicken' else tint('trim', '#ffd23c')) if kind != 'shark' and CUFF.get(kind, 1) else None
    SUIT[kind](root); return root, fr
HZ = 1.36
def suitbody(kind, pose):
    pl = PLUSH(); arms = pose_arms(pose, w=.33, h=.80, L=.92, up=((.46, -.16, .02), (.36, -.12, .40))); bd = lambda P: su(ell(P, V(0, .03, .50), V(.50, .42, .44)), ell(P, V(0, .02, .78), V(.38, .32, .26)), .16)
    def f(P):
        d = bd(P)
        for s in (-1, 1): d = su(d, cap(P, V(s * .22, 0, .34), V(s * .24, -.03, .12), .185, .165), .10); d = su(d, ell(P, V(s * .25, -.13, .09), V(.185, .27, .13)), .07)
        for a in arms: d = su(d, chain(P, [a[0], a[1], a[1] + (a[2] - a[1]) * .8], [.165, .15, .135]), .09)
        return np.maximum(d, -P[:, 2])
    put(None, 'body', f, (-1.45, -.70, -.02), (1.45, .62, 1.5 if pose == 'up' else 1.12), .024, pl)
    belly = lambda P: np.maximum(np.abs(f(P)) - .016, np.maximum(ell(P, V(0, -.42, .46), V(.33, .40, .33)), P[:, 1])); 
    if TRIM.get(kind, 1): put(None, 'belly', belly, (-.5, -.6, .05), (.5, .1, .95), .016, TRIM[kind]() if kind in TRIM else CREAM() if kind != 'chicken' else tint('trim', '#ffd23c'))
    if kind in BODY: BODY[kind](f, pose, arms)
    for i, a in enumerate(arms):  # mittens
        c = a[2]; ax = ax_(a); s = (-1, 1)[i]
        if kind in MITT and MITT[kind](c, ax, s) is not False: continue
        sd = V(s, 0, 0) - ax * (ax[0] * s); sd /= np.linalg.norm(sd); g = lambda P: su(su(ell(P, c + ax * .02, V(.135, .12, .135)), cap(P, c, c + ax * .10 + V(0, -.02, 0), .105, .085), .05), cap(P, c, c - sd * .14 + ax * .05 + V(0, -.05, 0), .055, .045), .03); put(None, 'mitt', g, c - .3, c + .3, .017, (TRIM[kind]() if TRIM.get(kind) else CREAM()) if kind != 'chicken' else tint('trim', '#ffab2e')); q = c - ax * .10; put(None, 'cuffy', lambda P: np.maximum(np.linalg.norm((P - q) - ((P - q) @ ax)[:, None] * ax, axis=1) - .152, np.abs((P - q) @ ax) - .025) - .014, q - .3, q + .3, .014, pl)
    for s in (-1, 1):
        for u in ((-.09, 0, .09) if kind in ('dino', 'bear', 'frog') else ()): sphere('claw', (s * .25 + u, -.385 + abs(u) * .4, .055), (.036, .05, .036), mat('claw', H('#fff6e0'), .35, coat=.5), seg=20)
    zp = []; [zp.append(V(0, front(f, 0, z) - .02, z)) for z in np.linspace(.80, .98, 6)]; tube('zip', zp, .014, gold())
def suittail(kind):
    pl = PLUSH()
    if kind in TAILS: TAILS[kind](); return True
    if kind == 'dino':
        p = bez([V(.05, .30, .30), V(.35, .62, .10), V(.75, .55, .10), V(.98, .40, .36)], 16); r = [.26 - .20 * i / 15 for i in range(16)]; put(None, 'tail', lambda P: chain(P, p, r), (-.3, 0, -.05), (1.15, .95, .65), .022, pl)
        for i in (4, 7, 10, 13): q = p[i] + V(0, 0, r[i] * .8); put(None, 'ts', lambda P: cap(P, q, q + V(.02, 0, .13), .07, .012), q - .25, q + .25, .015, tint('spike', '#ffd23c'))
    elif kind == 'bear': sphere('tail', (.34, .42, .30), .16, pl)
    elif kind == 'shark':
        p = bez([V(.05, .30, .30), V(.35, .62, .16), V(.62, .55, .20), V(.80, .45, .32)], 12); r = [.24 - .17 * i / 11 for i in range(12)]; put(None, 'tail', lambda P: chain(P, p, r), (-.3, 0, -.05), (1.0, .95, .65), .022, pl); e = p[-1]
        put(None, 'fluke', lambda P: su(cap(P * V(1, 2.2, 1), e * V(1, 2.2, 1), (e + V(.22, 0, .36)) * V(1, 2.2, 1), .10, .02), cap(P * V(1, 2.2, 1), e * V(1, 2.2, 1), (e + V(.24, 0, -.16)) * V(1, 2.2, 1), .10, .02), .06), e - .45, e + .5, .018, pl)
    elif kind == 'chicken':
        for a in (-.1, .35, .8): b = V(.30, .42, .42); e = b + V(math.cos(a) * .42, .08, math.sin(a) * .42 + .06); put(None, 'tf', lambda P: cap(P, b, e, .10, .07), np.minimum(b, e) - .15, np.maximum(b, e) + .15, .02, pl if a != .35 else CREAM())
    else: return False
    return True
def flat(m, col):  # hide or whiten things for one pass
    pass
LAY = ['rest', 'up', 'hold', 'tail'] + list(VIEW)
def run():
    out = sys.argv[1]; kinds = list(SUIT) if sys.argv[3] == 'all' else sys.argv[3].split(','); lays = LAY if len(sys.argv) < 5 or sys.argv[4] == 'all' else sys.argv[4].split(','); opt = lambda n, d: int(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d; os.makedirs(out, exist_ok=True); scene(opt('--ppu', 190), opt('--samples', 24))
    for k in kinds:
        for l in lays:
            if '--skip' in sys.argv and os.path.exists(f'{out}/{k}-{l}.png'): continue
            t = time.time(); clear(); MATS.clear()
            for m in list(bpy.data.materials): bpy.data.materials.remove(m)
            if l in ('rest', 'up', 'hold'): suitbody(k, l); bodyproxy(HZ, (.80, .62, .74)); shoot(f'{out}/{k}-{l}.png', mask=True)
            elif l == 'tail':
                if suittail(k): shoot(f'{out}/{k}-tail.png', mask=True)
            else:
                root, fr = headp(k, l); fr.is_holdout = True; shoot(f'{out}/{k}-{l}.png', mask=True); fr.is_holdout = False  # the hole
                if '--light' in sys.argv:
                    for o in bpy.data.objects:
                        if o.type == 'MESH' and o is not fr: o.visible_camera = False
                    shoot(f'{out}/{k}-{l}-light.png')
            print(k, l, round(time.time() - t, 1), flush=True)
if __name__ == '__main__': run()
