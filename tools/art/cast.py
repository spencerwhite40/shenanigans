import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sculpt import *
D = math.radians
GOLD = lambda: mat('gold', hexc('#ffc14a'), .22, 1, bump=.12, bscale=22)
LEATHER = lambda: mat('leather', hexc('#6b3f26'), .5, 0, coat=.15, bump=.35, bscale=60)
STEEL = lambda: mat('steel', hexc('#c9d2e2'), .25, 1, bump=.1, bscale=14)
CLOTH = lambda: mat('cloth', (.50, .50, .50), .8, 0, sheen=.5, bump=.25, bscale=150, cloth=True)
DARK = lambda: mat('dark', (.012, .008, .016), .3, coat=.6)
MOUTH = lambda: mat('mouthin', hexc('#5c1226'), .5, sss=.2)
gem = lambda col, es=.7: mat('gem' + col, hexc(col), .08, coat=1, emit=hexc(col), es=es)
# up/lo: lid edges in degrees. roll: how the lids slant. brow: height, slant.
EX = dict(
 idle=dict(g=(0, .06), up=47, lo=-46, brow=(.05, -.05), m=('smile', .75)), left=dict(g=(-.34, .04), yaw=-.30, up=47, lo=-46, brow=(.05, -.05), m=('smile', .75)), right=dict(g=(.34, .04), yaw=.30, up=47, lo=-46, brow=(.05, -.05), m=('smile', .75)),
 blink=dict(g=(0, 0), up=-12, lo=-14, brow=(-.02, 0), m=('smile', .7), shut='up'), happy=dict(g=(0, 0), up=26, lo=24, brow=(.05, -.12), m=('open', 1.25, .235, .10), shut='lo', pitch=-.10),
 talk=dict(g=(0, .06), up=60, lo=-48, brow=(.03, 0), m=('open', .9, .15, .03)), wow=dict(g=(0, .08), up=84, lo=-78, es=1.1, pr=.7, brow=(.10, -.10), m=('o', .60, .15)),
 mad=dict(g=(0, .10), up=30, lo=-34, roll=-.40, brow=(-.07, .42), m=('frown', .8)), sad=dict(g=(0, -.12), up=36, lo=-52, roll=.34, brow=(.03, -.42), m=('frown', .7), pitch=.12),
 smug=dict(g=(.26, .06), up=16, lo=-30, yaw=.12, rollz=.09, brow=(0, 0), smug=1, m=('smirk', .95)))
def head(K, ex, hz):
    e = EX[ex]; root = bpy.data.objects.new('head', None); bpy.context.collection.objects.link(root); root.location = (0, 0, hz); root.rotation_euler = (e.get('pitch', 0) * K.get('nod', 1), e.get('rollz', 0), -e.get('yaw', 0) * -1 if False else e.get('yaw', 0)); skin = mat(K['id'] + 'skin', rough=K.get('rough', .6), attr=True, sss=K.get('sss', .12), sheen=K.get('sheen', .25), coat=K.get('coat', 0), bump=K.get('bump', 0), bscale=K.get('bscale', 14), metal=K.get('metal', 0), gel=K.get('gel')); lidm = mat(K['id'] + 'lidm', rough=K.get('rough', .6), attr=True, sss=K.get('sss', .12), coat=K.get('coat', 0), metal=K.get('metal', 0)) if K.get('gel') else skin; root.scale = (K.get('hs', 1),) * 3; hairm = mat(K['id'] + 'hair', rough=.42, attr=True, sheen=.15, spec=.35)
    f0 = K['sdf']; gap, ez, r = K['eye']; r2 = r * e.get('es', 1); ey = K.get('eyey') or front(f0, gap, ez) + r * K.get('sink', .52); C = [V(s * gap, ey, ez) for s in (-1, 1)]; mz = K.get('mz', -.36); mw = K.get('mw', .24); kind, wk, *rest = e['m']; w = mw * wk
    beak = K.get('beak'); lipr = K.get('lip', .014); up_ = K.get('mcurve', 1.0)
    # --- mouth: a carved line, or a carved opening
    line = None
    if not beak and kind in ('open', 'o'):
        base = f0; hh = rest[0] * K.get('mh', 1); zb = mz + .02 - hh if kind == 'open' else mz - .03 - hh; yj = base(np.zeros((1, 3))) * 0 + front(base, 0, mz); yj = float(yj[0]); jw = w * (.92 if kind == 'open' else 1.15)
        f0 = (lambda P: su(su(base(P), ell(P, V(0, yj + .44, zb + .02), V(jw, .44, .12)), .09), ell(P, V(0, yj + .56, (mz + zb) / 2 - .02), V(jw * .98, .40, (mz - zb) / 2 + .13)), .05)) if K.get('fill') else (lambda P: su(base(P), ell(P, V(0, yj + .44, zb + .02), V(jw, .44, .12)), .09))
    if not beak:
        if kind in ('smile', 'frown', 'smirk'):
            xs = np.linspace(-1, 1, 17); cz = {'smile': .16, 'frown': -.24, 'smirk': .0}[kind] * w * up_; zs = mz + cz * xs ** 2 * 1.6 + (0 if kind != 'smirk' else w * .32 * (xs * .5 + .5) ** 2 * 1.2); line = [V(x * w, front(f0, x * w, z), z) for x, z in zip(xs, zs)]
            if K.get('phil') and kind != 'frown': line2 = [V(0, front(f0, 0, z), z) for z in np.linspace(K['nose'][1] - .05, mz, 6)]
            else: line2 = None
        def m2(P):
            x, z = P[:, 0], P[:, 2]
            if kind == 'open': h, c = rest[0] * K.get('mh', 1), rest[1]; q = np.clip(np.abs(x) / w, 0, 1.6); zt = mz + .04 + c * q ** 2 - .02 * np.cos(x / w * 6.28); zb = zt - h * np.sqrt(np.clip(1 - q ** 2.4, 0, 1)) ; return np.maximum(np.maximum(z - zt, zb - z), (np.abs(x) - w))
            h = rest[0] * K.get('mh', 1); return (np.sqrt((x / w) ** 2 + ((z - mz + .03) / h) ** 2) - 1) * min(w, h)
    def f(P):
        d = f0(P)
        for c in C: d = ss(d, np.linalg.norm(P - c, axis=1) - r * 1.03, .03)
        if line is not None:
            d = ss(d, chain(P, line, [lipr * (.45 + .55 * math.sin(math.pi * (i + .5) / 17)) for i in range(17)]), .016)
            if line2 is not None: d = ss(d, chain(P, line2, [lipr * .6] * 6), .012)
        elif not beak: dd = f0(P); d = ss(d, np.maximum(m2(P), P[:, 1] - yj - .24 if K.get('fill') else np.maximum(-dd - .19, P[:, 1] - .15)), .03)
        return d
    lo, hi = K['box']; v, F = isos(f, lo, hi, K.get('res', .026)); col = K['paint'](v); dens = K['fur'](v).copy() if K.get('fur') else np.zeros(len(v)); eyeD = np.min([np.linalg.norm(v - c, axis=1) for c in C], 0); dens *= smoo(eyeD, r * 1.10, r * 1.22)
    if line is not None: near = chain(v, line, [.0] * 17); col = mixc(col, col * .22, (1 - smoo(near, .008, .03))[:, None]); dens *= smoo(near, .012, .035)
    elif not beak: inn = 1 - smoo(m2(v), -.022, .004); depth = f0(v) < -.022; a = np.maximum(inn * (P_front(v)), depth * (m2(v) < .05)); col = mixc(col, np.tile(hexc('#4a0f22'), (len(v), 1)), a[:, None]); dens *= (1 - np.clip(a * 1.5, 0, 1)) * smoo(m2(v), .0, .03)
    if 'nose' in K: nx = K['nose']; dens *= smoo(np.linalg.norm((v - V(0, nx[0], nx[1])) / V(nx[2], nx[2], nx[2] * .75), axis=1), .95, 1.25)
    mesh('headm', v, F, skin, col, root, not K.get('flat'))
    if K.get('fur'): fur('fur', v, F, col, dens, hairm, K.get('N', 90000), K['len'], K['comb'], root, lift=K.get('lift', .42), rad=K.get('rad', .0042), clump=K.get('clump', .35), curl=K.get('curl', .3))
    if not beak and kind in ('open', 'o'):
        sphere('tongue', (0, yj + .17, zb + .04), (w * .62, .16, .055 + .02 * (kind == 'open')), mat('tongue', hexc('#f0607c'), .35, sss=.3, coat=.4), root)
        if K.get('teeth', 1) and kind == 'open':
            t = lambda P: np.maximum(np.maximum(m2(P) + .004, mz + .04 - .055 - P[:, 2] + rest[1] * np.clip(np.abs(P[:, 0]) / w, 0, 1) ** 2), np.abs(P[:, 1] - np.array(tf(P[:, 0]))) - .022); gx = np.linspace(-w * 1.2, w * 1.2, 9); gy = [front(f0, q, mz + .02) + .05 for q in gx]; tf = lambda x: np.interp(x, gx, gy)
            tv, tF = isos(t, (-w * 1.2, min(gy) - .06, mz - .1), (w * 1.2, max(gy) + .06, mz + .25), .016)
            mesh('teeth', tv, tF, mat('teeth', hexc('#fffaf0'), .25, sss=.2, coat=.5), None, root)
    if 'nose' in K: ny, nzz, nr = K['nose']; n = lambda P: su(ell(P, V(0, ny, nzz), V(nr, nr * .75, nr * .68)), ell(P, V(0, ny + .01, nzz - nr * .45), V(nr * .5, nr * .5, nr * .4)), .04); nv, nF = isos(n, (-nr * 1.4, ny - nr * 1.3, nzz - nr * 1.3), (nr * 1.4, ny + nr * 1.3, nzz + nr * 1.2), nr / 11); mesh('nose', nv, nF, mat('nose' + K['nosec'], hexc(K['nosec']), .28, coat=.8, sss=.1, bump=.2, bscale=90), None, root)
    # --- eyes, lids, brows
    em = eyemat(hexc(K['iris']), K.get('slit', 0), K.get('pup', .46) * e.get('pr', 1), hexc(K.get('white', '#fff8f2')), K.get('glow', .9)); lidc = hexc(K['lid'])
    for i, s in enumerate((-1, 1)):
        gx, gz = e['g']; ang = K.get('splay', .10) * s; o = sphere('eye', C[i], r2, em, root, 64, (-gz, 0, gx * .9 + ang)); roll = e.get('roll', 0) * s; sm = e.get('smug', 0); up = e['up'] + (6 if sm and s < 0 else 0); wide = K.get('wide', 0); rimm = mat(K['id'] + 'rim', hexc(K.get('rim', '#1c1018')), .5); up = up if up < 0 or 'shut' in e else up + wide
        lid('lidu', C[i], r2, D(up), D(170), roll, lidm, lidc, root, ('lo', K.get('rimw', .017), rimm) if e.get('shut') != 'lo' else None); lid('lidl', C[i], r2, D(-120), D(e['lo']), roll * .35, lidm, mixc(lidc, lidc * 1.25, 1), root, ('hi', .017, rimm) if e.get('shut') == 'lo' else ('hi', .007, rimm))
        if K.get('brow'):
            bz, bt = e.get('brow', (0, 0)); bc, bw, bl = K['brow']; 
            if sm: bz = .07 if s > 0 else -.03
            q = []; h0 = ez + r * (1.32 if not K.get('eyey') else 1.03) + bz * (.55 if K.get('eyey') else 1); fb = ey - r * .62 if K.get('eyey') else 9
            for u in np.linspace(-1, 1, 8): x = s * (gap + u * bl * 1.0); z = h0 + bt * u * bl * 1.1 - .10 * u * u * (1 if bt <= 0 else .4) * bl * 2; q.append(V(x, min(front(f0, x, z), ey - r2 * .55 if abs(z - ez) < r * 1.35 else 9, fb + .35 * r * (u * u)) - .012, z))
            g = lambda P: chain(P, q, [bw * (.55 + .45 * math.sin(math.pi * (j + .6) / 8.4)) for j in range(8)]); qa = np.array(q); bv, bF = isos(g, qa.min(0) - bw * 1.6, qa.max(0) + bw * 1.6, .014); cc = np.tile(hexc(bc), (len(bv), 1)); mesh('brow', bv, bF, lidm, cc, root)
            if K.get('fur'): fur('browf', bv, bF, cc, np.ones(len(bv)), hairm, 3500, lambda P: np.full(len(P), .05), lambda P, s=s: np.tile(V(s * .9, -.1, .35), (len(P), 1)), root, lift=.35, rad=.0045)
    if K.get('extra'): K['extra'](root, ex, e, f0)
    return root
def P_front(v): return np.ones(len(v))
def bodyproxy(hz, r): o = sphere('proxy', (0, 0, hz - .02), r, mat('px', (.3, .2, .2))); o.visible_camera = False; return o
def body(K, pose):
    if K.get('body'): return K['body'](K, pose)
    old = set(bpy.data.objects); robed(K, pose); k = K.get('bs')
    if k:
        bpy.context.view_layer.update()
        for o in set(bpy.data.objects) - old: o.matrix_world = Matrix.Diagonal((k[0], 1, k[1], 1)) @ o.matrix_world
    if K.get('bafter'): K['bafter'](pose)
def robed(K, pose):
    cl = CLOTH(); gold = GOLD(); lea = LEATHER(); skin = mat(K['id'] + 'bskin', rough=.6, attr=True, sss=.12, sheen=.3, coat=K.get('coat', 0), bump=K.get('bump', 0), bscale=K.get('bscale', 14)); fat = K.get('fat', 1.0); hc = hexc(K['hand']); th = lambda P: np.arctan2(P[:, 0], -P[:, 1])
    A = {'rest': [((.62, -.12, .52), (.49, -.37, .35))] * 2, 'up': [K.get('uparm') or ((.72, -.06, .98), (.80, -.12, 1.42))] * 2, 'hold': [((.62, -.12, .52), (.49, -.37, .35)), ((.68, -.10, .56), (.72, -.30, .74))]}[pose]
    arms = [[V(s * .30 * fat, 0, .86), V(s * a[0][0], a[0][1], a[0][2]), V(s * a[1][0], a[1][1], a[1][2])] for s, a in zip((-1, 1), A)]
    def robe(P):
        t = th(P); lowk = 1 - smoo(P[:, 2], .15, .75); d = ell(P, V(0, .02, .40), V(.55 * fat, .44, .56)); d = su(d, ell(P, V(0, .02, .82), V(.40 * fat, .33, .28)), .15); d = d - lowk * .034 * np.sin(t * 9 + np.sin(P[:, 2] * 7) * .5); d = np.maximum(d, .10 + .012 * np.sin(t * 9) - P[:, 2])
        for a in arms: d = su(d, chain(P, [a[0], a[1], a[1] + (a[2] - a[1]) * .72], [.155, .145, .165]) - .011 * np.sin(P[:, 2] * 38 + P[:, 0] * 14), .06)
        for a in arms: ax = (a[2] - a[1]) / np.linalg.norm(a[2] - a[1]); d = ss(d, cap(P, a[1] + (a[2] - a[1]) * .60, a[1] + (a[2] - a[1]) * 1.2, .125, .15), .02)
        slit = np.maximum(np.maximum(np.abs(P[:, 0]) - .010, P[:, 1]), np.abs(P[:, 2] - .66) - .5); return ss(d, np.maximum(slit, -(d + .035)), .012)
    v, F = isos(robe, (-1.05 - .35 * bool(K.get('uparm')), -.62, .03), (1.05 + .35 * bool(K.get('uparm')), .6, 1.6), .027); mesh('robe', v, F, cl)
    cowl = lambda P: su(torus(P, V(0, .02, .98), .37 * fat, .115, .86, -.16) - .024 * np.sin(th(P) * 7 + P[:, 2] * 16), torus(P, V(0, -.01, .87), .42 * fat, .085, .82, -.22) - .010 * np.sin(th(P) * 5 + 1), .05); v, F = isos(cowl, (-.68, -.6, .62), (.68, .62, 1.25), .024); mesh('cowl', v, F, cl)
    hem = lambda P: np.maximum(np.abs(robe(P)) - .011, np.abs(P[:, 2] - .175 - .012 * np.sin(th(P) * 9)) - .022); v, F = isos(hem, (-.75, -.62, .1), (.75, .6, .25), .014); mesh('hem', v, F, gold)
    # trim, belt, clasp, pouch
    for s in (-1, 1): p = [V(s * .032, front(robe, s * .032, z) - .008, z) for z in np.linspace(.17, .82, 18)]; tube('trim', p, .0105, gold)
    belt = [V(math.sin(a) * .0, 0, 0) for a in ()]; bt = []
    for a in np.linspace(-math.pi, math.pi, 49): dr = V(math.sin(a), -math.cos(a), 0); R = .2; 
    ring = []; r0 = lambda P: su(ell(P, V(0, .02, .40), V(.55 * fat, .44, .56)), ell(P, V(0, .02, .82), V(.40 * fat, .33, .28)), .15)
    for a in np.linspace(0, 2 * math.pi, 41):
        dr = V(math.sin(a), -math.cos(a), 0); Rs = np.linspace(.2, .8, 241); R = Rs[np.argmax(r0(dr * Rs[:, None] + V(0, .02, .47)) > 0)]
        ring.append(dr * (R + .012) + V(0, .02, .47))
    ring = np.array(ring); bf = lambda P: np.maximum(np.abs(np.min(np.linalg.norm(P[:, None, :2] - ring[None, :, :2], axis=2), 1)) - .036, np.abs(P[:, 2] - .47) - .042) - .008; v, F = isos(bf, (-.72, -.62, .38), (.72, .62, .56), .02); mesh('belt', v, F, lea)
    yb = ring[0][1]; bk = lambda P: np.maximum(np.abs(np.maximum(np.abs(P[:, 0]) - .075, np.abs(P[:, 2] - .47) - .062)) - .016, np.abs(P[:, 1] - yb + .036) - .018); v, F = isos(bk, (-.12, yb - .08, .38), (.12, yb + .02, .56), .008); mesh('buckle', v, F, gold)
    if K.get('pouch', 1): p = V(-.30 * fat, -.36, .38); pf = lambda P: su(ell(P, p, V(.10, .075, .10)), ell(P, p + V(0, -.01, .07), V(.085, .07, .035)), .02); v, F = isos(pf, p - .16, p + .16, .014); mesh('pouch', v, F, mat('leather2', hexc('#8a5a30'), .5, bump=.35, bscale=60)); sphere('stud', p + V(0, -.075, .03), .018, gold, seg=16)
    yc = min(front(cowl, 0, .78), front(robe, .06, .78)); o = sphere('clasp', (0, yc - .005, .745), (.085, .035, .085), gold, seg=32); sphere('gem', (0, yc - .04, .745), (.052, .030, .052), gem(K.get('gem', '#39e6ff')), seg=24)
    # hands and feet
    if K.get('hands'): K['hands'](pose, arms)
    for i, (s, a) in enumerate(zip((-1, 1), arms)):
        if K.get('hands'): continue
        c = a[2]; ax = (a[2] - a[1]) / np.linalg.norm(a[2] - a[1]); sd = V(s, 0, 0) - ax * (ax[0] * s); sd /= np.linalg.norm(sd); fw = np.cross(ax, sd); grip = pose == 'hold' and i == 1
        def hand(P):
            d = ell(P, c, V(.095, .085, .095))
            for j, u in enumerate((-.06, 0.0, .06)): tip = c + ax * (.055 if grip else .13) + sd * u * 1.35 + V(0, -.05, 0) * (1.2 if grip else .5); d = su(d, cap(P, c + sd * u * .7, tip, .040, .036), .022)
            return su(d, cap(P, c, c - sd * .11 + ax * .035 + V(0, -.03, 0), .042, .034), .025)
        v, F = isos(hand, c - .24, c + .24, .017); hcol = np.tile(hc, (len(v), 1)); tipk = smoo((v - c) @ ax, .03, .12); mesh('hand', v, F, skin, mixc(hcol, np.tile(hexc(K.get('tip', K['hand'])), (len(v), 1)), tipk[:, None] * .8))
        if K.get('fur') and not K.get('feather'): fur('hf%d' % i, v, F, hcol, 1 - tipk * .7, mat(K['id'] + 'hair', rough=.42, attr=True, sheen=.15, spec=.35), 5000, lambda P: np.full(len(P), .035), lambda P: np.tile(ax, (len(P), 1)), None, lift=.3)
    for s in (-1, 1):
        if K.get('feet') == 'none': continue
        if K.get('feet') == 'bird':
            om = mat('bfoot', hexc('#ff8a1f'), .4, sss=.2, coat=.3, bump=.3, bscale=40); g = lambda P: su(su(cap(P, V(s * .21, -.02, .25), V(s * .21, -.05, .04), .045), cap(P, V(s * .21, -.06, .035), V(s * .30, -.30, .03), .04, .032), .03), su(cap(P, V(s * .21, -.06, .035), V(s * .19, -.33, .03), .04, .032), cap(P, V(s * .21, -.06, .035), V(s * .09, -.28, .03), .04, .032), .05), .04); v, F = isos(g, (s * .21 - .2, -.42, -.03), (s * .21 + .2, .1, .3), .016); mesh('foot', v, F, om)
        else:
            g = lambda P: np.maximum(su(ell(P, V(s * .23, -.14, .07), V(.175, .25, .125)), cap(P, V(s * .23, 0, .06), V(s * .23, 0, .25), .115), .06), -P[:, 2]); v, F = isos(g, (s * .23 - .22, -.42, -.03), (s * .23 + .22, .2, .34), .02); mesh('boot', v, F, lea); sl = lambda P: np.maximum(np.maximum(ell(P, V(s * .23, -.13, .05), V(.19, .265, .14)), P[:, 2] - .03), -P[:, 2] - .005); v, F = isos(sl, (s * .23 - .24, -.44, -.03), (s * .23 + .24, .2, .08), .02); mesh('sole', v, F, DARK())
    if K.get('bextra'): K['bextra'](pose, arms)
def tailmesh(K):
    if K.get('tail'): K['tail']()
from kinds2 import KINDS
def crown():
    a = lambda P: np.arctan2(P[:, 0], -P[:, 1]); c = lambda P: np.maximum(np.maximum(np.abs(np.linalg.norm(P[:, :2], axis=1) - .27 - P[:, 2] * .25) - .014, P[:, 2] - .07 - .17 * np.abs(np.cos(a(P) * 2.5)) ** 1.6), -P[:, 2]) - .008; v, F = isos(c, (-.42, -.42, -.03), (.42, .42, .30), .009); mesh('crown', v, F, GOLD())
    for i in range(5): t = i * 2 * math.pi / 5; sphere('ct', (math.sin(t) * .335, -math.cos(t) * .335, .265), .032, gem('#ff3ea5'), seg=24); t += .63; sphere('cg', (math.sin(t) * .30, -math.cos(t) * .30, .05), (.03, .03, .03), gem('#39e6ff' if i % 2 else '#ffffff'), seg=24)
    bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.type not in ('CAMERA', 'LIGHT'): o.matrix_world = Matrix.Translation((0, 0, 1.3)) @ Matrix.Rotation(-.22, 4, 'X').inverted() @ o.matrix_world
LAYERS = ['rest', 'up', 'hold', 'tail'] + list(EX)
if __name__ == '__main__':
    out = sys.argv[1]; kinds = list(KINDS) if sys.argv[2] == 'all' else sys.argv[2].split(','); lays = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != 'all' else LAYERS; opt = lambda n, d: int(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
    os.makedirs(out, exist_ok=True); scene(opt('--ppu', 200), opt('--samples', 40))
    for k in kinds:
        K = KINDS[k]; K['id'] = k; hz = K.get('hz', 1.36)
        for l in lays:
            if '--skip' in sys.argv and os.path.exists(f'{out}/{k}-{l}.png'): continue
            t = time.time(); clear(); MATS.clear()
            for m in list(bpy.data.materials): bpy.data.materials.remove(m)
            if l == 'all1': body(K, 'rest'); tailmesh(K); head(K, 'idle', hz)
            elif l.startswith('full-'): body(K, 'up' if l[5:] in ('happy', 'wow') else 'rest'); tailmesh(K); head(K, l[5:], hz)
            elif l in ('rest', 'up', 'hold'): body(K, l); bodyproxy(hz, K.get('proxy', (.62, .5, .5)))
            elif l == 'crown': bpy.context.view_layer.update(); crown()
            elif l == 'tail':
                if not K.get('tail'): continue
                tailmesh(K)
            else: head(K, l, hz)
            bpy.context.scene.cycles.samples = K.get('smp', opt('--samples', 40)); print(k, l, 'built', round(time.time() - t, 1), flush=True); shoot(f'{out}/{k}-{l}.png', mask=l in ('rest', 'up', 'hold'))
