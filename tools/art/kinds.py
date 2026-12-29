from sculpt import *
KINDS = {}
H = hexc
def two(P): return np.c_[np.abs(P[:, 0]), P[:, 1:]]
def spot(P, c, r, soft=.35, R=None): q = P - c; q = q @ R if R is not None else q; return 1 - smoo(np.linalg.norm(q / r, axis=1), 1 - soft, 1 + soft * .4)
def lay(col, c, k): return mixc(col, np.tile(H(c) if isinstance(c, str) else c, (len(col), 1)), k[:, None])
def comb(nose, down=.35):
    n = np.array(nose, float); return lambda P: (lambda q: q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-6) + V(0, 0, -down))(P - n)
# ---- raccoon
def rac(P):
    q = two(P); d = ell(P, V(0, .02, .08), V(.64, .56, .54)); d = su(d, ell(q, V(.40, -.08, -.17), V(.34, .36, .29)), .16); d = su(d, ell(P, V(0, -.46, -.17), V(.235, .30, .185)), .14); d = su(d, ell(P, V(0, -.42, .18), V(.13, .20, .22)), .14)
    R = rotm(.15, .42, -.25); e = ell(q, V(.52, .06, .56), V(.205, .10, .26), R); e = ss(e, ell(q, V(.52, -.04, .57), V(.145, .10, .195), R), .03); return su(d, e, .07)
def racp(P):
    q = two(P); c = np.tile(H('#8f8794'), (len(P), 1)); c = lay(c, '#6d6474', smoo(P[:, 2], .25, .6) * .6); fr = 1 - smoo(P[:, 1], -.25, .05)
    c = lay(c, '#f6f0ee', spot(q, V(.34, -.5, .33), V(.34, .5, .13), .4, rotm(0, .25)) * fr); c = lay(c, '#f6f0ee', spot(P, V(0, -.60, -.28), V(.36, .36, .19), .3)); c = lay(c, '#f6f0ee', spot(q, V(.60, -.25, -.22), V(.20, .4, .20), .4) * .9)
    c = lay(c, '#2a2130', spot(q, V(.36, -.42, .0), V(.33, .42, .225), .22, rotm(0, .42)) * fr); c = lay(c, '#4a3f4e', spot(P, V(0, -.5, .16), V(.09, .4, .32), .4) * fr)
    ear = smoo(P[:, 2] - .15 * 0, .50, .60) * smoo(np.abs(P[:, 0]), .30, .36); R = rotm(.15, .42, -.25); inn = spot(q, V(.52, -.05, .56), V(.15, .10, .20), .3, R); c = lay(c, '#3a303f', ear * .55 * (1 - inn)); c = lay(c, '#e8a9a6', inn); return c
KINDS['raccoon'] = dict(sdf=rac, paint=racp, box=((-.92, -.86, -.62), (.92, .72, .95)), eye=(.262, .055, .215), sink=.50, nose=(-.76, -.115, .088), nosec='#1d1620', phil=1, mz=-.275, mw=.20, iris='#e08a1e', lid='#33283a', rim='#120c14', brow=('#f6f0ee', .036, .15), hand='#3a303f', tip='#2a2130', gem='#39e6ff',
    fur=lambda P: np.ones(len(P)) * (1 - .9 * spot(two(P), V(.52, -.05, .56), V(.15, .12, .20), .3, rotm(.15, .42, -.25))), len=lambda P: .055 + .085 * smoo(np.abs(P[:, 0]), .48, .72) * (1 - smoo(P[:, 2], .1, .35)) - .025 * spot(P, V(0, -.7, -.15), V(.3, .3, .25)), comb=comb((0, -.8, .0)))
def ractail():
    p = bez([(.18, .30, .20), (.85, .45, .02), (1.18, .35, .45), (.92, .30, 1.02)], 26); rs = [.10 + .13 * math.sin(math.pi * min(1, i / 25 * .9 + .1)) for i in range(26)]; f = lambda P: chain(P, p, rs); v, F = isos(f, (0, 0, -.15), (1.4, .8, 1.3), .03); d = np.linalg.norm(v[:, None] - p[None], axis=2).argmin(1) / 25; col = np.where((np.floor(d * 8 + .3) % 2 == 0)[:, None], H('#8f8794'), H('#2a2130')); col = lay(col, '#2a2130', smoo(d, .88, .93)); mesh('tail', v, F, mat('ts', attr=True, rough=.7), col); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); fur('tf', v, F, col, np.ones(len(v)), mat('raccoonhair', rough=.42, attr=True, sheen=.15, spec=.35), 45000, lambda P: np.full(len(P), .13), lambda P: T[np.linalg.norm(P[:, None] - p[None], axis=2).argmin(1)], None, lift=.5, rad=.005)
KINDS['raccoon']['tail'] = ractail
# ---- shared bits
def put(root, name, f, lo, hi, h, m, col=None): v, F = isos(f, lo, hi, h); return mesh(name, v, F, m, col(v) if callable(col) else col, root)
def eart(q, a, b, r1, r2, flat): S = V(1, 1 / flat, 1); return cap(q * S, V(*a) * S, V(*b) * S, r1, r2) * flat ** .5
def cone_ear(q, a, b, w, flat, k=.05): S = V(1, 1 / flat, 1); return cap(q * S, V(*a) * S, V(*b) * S, w, w * .16) * .8
def feather(root, pts, w, c1, c2, seed=1):
    p = bez(pts, 40); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(T, V(0, -1, 0)); S /= np.linalg.norm(S, axis=1, keepdims=True); rng = np.random.default_rng(seed); v = []; F = []; col = []; m = 9
    for i in range(40):
        u = i / 39; ww = w * (math.sin(math.pi * min(1, u * .93 + .07)) ** .6) * (1 - .25 * u) * (0.90 + .10 * math.sin(i * 1.9)) * (.02 if u < .06 else 1)
        for j in range(m): a = j / (m - 1) * 2 - 1; v.append(p[i] + S[i] * ww * a + T[i] * abs(a) * w * .35 + V(0, .28 * abs(a) * ww, 0)); k = u * .75 + .25 * abs(a); col.append(H(c1) * (1 - k) + H(c2) * k)
    for i in range(39):
        for j in range(m - 1): q = i * m + j; F.append((q, q + 1, q + m + 1, q + m))
    mesh('feather', np.array(v), np.array(F), mat('feather', rough=.45, attr=True, sheen=.4), np.array(col), root); tube('quill', p, w * .07, mat('quill', H('#fff1d0'), .4), root)
def whisk(root, y, z, x=.16, L=.42, col='#ffffff'):
    m = mat('whisk', H(col), .4)
    for s in (-1, 1):
        for a in (-.12, .03, .18): tube('whisk', bez([(s * x, y, z), (s * (x + L * .4), y - .06, z + a * .5 + .03), (s * (x + L * .8), y + .02, z + a), (s * (x + L), y + .10, z + a - .05)], 10), .0045, m, root)
EAR0 = lambda P: smoo(P[:, 2], .3, .5)
gold = lambda: mat('gold', H('#ffc14a'), .22, 1, bump=.12, bscale=22)
steel = lambda: mat('steel', H('#c9d2e2'), .25, 1, bump=.1, bscale=14)
lea2 = lambda: mat('leather', H('#6b3f26'), .5, 0, coat=.15, bump=.35, bscale=60)
glowm = lambda c, es=.8: mat('gl' + c, H(c), .08, coat=1, emit=H(c), es=es)
def racx(root, ex, e, f):
    feather(root, [(.50, -.06, .40), (.72, -.12, .62), (.80, -.06, .92), (.62, .0, 1.16)], .075, '#15b89a', '#c9ff6a'); feather(root, [(.52, -.02, .38), (.80, -.06, .48), (.98, -.02, .66), (.98, .0, .88)], .055, '#ff7a3c', '#ffd75a', 2); sphere('bead', (.50, -.12, .40), .045, gold(), root, 24)
    put(root, 'ring', lambda P: torus(P[:, [0, 2, 1]] , V(-.60, .52, -.02), .06, .012), (-.70, -.12, .42), (-.50, .08, .62), .008, gold())
KINDS['raccoon']['extra'] = racx
# ---- cat
def cat(P):
    q = two(P); d = ell(P, V(0, .02, .08), V(.62, .54, .53)); d = su(d, ell(q, V(.36, -.10, -.18), V(.32, .34, .27)), .16); d = su(d, ell(q, V(.10, -.46, -.19), V(.145, .16, .125)), .07); d = su(d, ell(P, V(0, -.42, -.33), V(.12, .14, .09)), .07)
    e = cone_ear(q, (.38, .04, .40), (.60, .0, .90), .235, .5); e = ss(e, cone_ear(q, (.385, -.10, .40), (.585, -.06, .82), .155, .5), .03); return su(d, e, .06)
def catp(P):
    q = two(P); c = np.tile(H('#f0832a'), (len(P), 1)); st = '#b8480f'; fr = 1 - smoo(P[:, 1], -.1, .15)
    for a, r, R in (((.0, -.4, .47), (.045, .5, .16), 0), ((.14, -.4, .45), (.04, .5, .12), .25), ((.62, -.2, .02), (.18, .4, .035), .3), ((.60, -.2, -.12), (.18, .4, .035), .1)): c = lay(c, st, spot(q, V(*a), V(*r), .4, rotm(0, R)))
    c = lay(c, '#fff3e2', spot(q, V(.10, -.5, -.24), V(.26, .36, .20), .35)); c = lay(c, '#fff3e2', spot(q, V(.27, -.5, .10), V(.24, .3, .24), .4) * fr * .75); c = lay(c, '#f39a94', spot(q, V(.49, -.08, .62), V(.12, .10, .22), .3, rotm(0, .42))); return c
KINDS['cat'] = dict(sdf=cat, paint=catp, box=((-.92, -.78, -.62), (.92, .72, 1.1)), eye=(.265, .07, .22), nose=(-.625, -.095, .062), nosec='#f07a86', phil=1, mz=-.245, mw=.19, iris='#3fd06a', slit=1.5, lid='#d96a1c', brow=('#b8480f', .030, .14), hand='#f0832a', tip='#fff3e2', gem='#46ff8a', fur=lambda P: 1 - .9 * spot(two(P), V(.49, -.08, .62), V(.13, .12, .24), .3, rotm(0, .42)), len=lambda P: .05 + .075 * smoo(np.abs(P[:, 0]), .45, .7) * (1 - smoo(P[:, 2], .1, .35)) - .02 * spot(P, V(0, -.6, -.2), V(.3, .3, .2)), comb=comb((0, -.75, -.05)))
def catx(root, ex, e, f):
    whisk(root, -.56, -.19)
    put(root, 'ring', lambda P: torus(P[:, [0, 2, 1]], V(.66, .60, -.04), .07, .014), (.54, -.16, .48), (.78, .08, .72), .008, gold())
KINDS['cat']['extra'] = catx
def pauld(both=True, m=None, studs=True):
    def go(pose, arms):
        for s, a in zip((-1, 1), arms):
            if not both and s > 0: continue
            d = a[1] - a[0]; d /= np.linalg.norm(d); c = a[0] + d * .16 + V(0, -.02, .05); mm = m() if m else steel()
            for k in range(3):
                cc = c + d * .085 * k; r = .225 - .012 * k; f = lambda P: np.maximum(np.maximum(np.abs(np.linalg.norm(P - cc, axis=1) - r) - .014, -((P - cc) @ (V(s * .35, -.1, 1) / 1.07)) - .02), (P - cc) @ d - .13)
                put(None, 'pl', f, cc - .27, cc + .27, .014, mm)
            put(None, 'plr', lambda P: np.maximum(np.abs(np.linalg.norm(P - c, axis=1) - .24) - .012, np.abs((P - c) @ d + .02) - .022) - .004, c - .28, c + .28, .013, gold()) if True else 0
            if studs:
                for t in (-.8, 0, .8): n = V(s * .55, -math.cos(t) * .8, .55 + .1 * math.sin(t)); n /= np.linalg.norm(n); sphere('st', c + n * .235 + d * .03 + V(0, 0, t * .04), .024, gold(), seg=16)
    return go
KINDS['cat']['bextra'] = pauld()
def furtail(id, pts, r0, r1, colf, L=.10, N=30000):
    def go():
        p = bez(pts, 26); rs = [r0 + (r1 - r0) * i / 25 for i in range(26)]; lo, hi = p.min(0) - .3, p.max(0) + .3; v, F = isos(lambda P: chain(P, p, rs), lo, hi, .028); near = np.linalg.norm(v[:, None] - p[None], axis=2).argmin(1); col = colf(near / 25, v); mesh('tail', v, F, mat('ts', attr=True, rough=.6, sss=.15), col); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        if L: fur('tf', v, F, col, np.ones(len(v)), mat(id + 'hair', rough=.42, attr=True, sheen=.15, spec=.35), N, lambda P: np.full(len(P), L), lambda P: T[np.linalg.norm(P[:, None] - p[None], axis=2).argmin(1)], None, lift=.4, rad=.0045)
    return go
flat = lambda c: (lambda u, v: np.tile(H(c), (len(v), 1)))
KINDS['cat']['tail'] = furtail('cat', [(.2, .3, .2), (.9, .45, .0), (1.15, .3, .6), (.80, .3, 1.05)], .075, .085, lambda u, v: lay(lay(np.tile(H('#f0832a'), (len(v), 1)), '#b8480f', (np.sin(u * 30) > .35) * 1.), '#fff3e2', smoo(u, .86, .9)), .06)
# ---- possum
def pos(P):
    q = two(P); d = ell(P, V(0, .04, .08), V(.58, .54, .52)); d = su(d, ell(q, V(.32, -.10, -.16), V(.30, .34, .26)), .16); d = su(d, cap(P, V(0, -.30, -.10), V(0, -.74, -.17), .26, .105), .14); d = su(d, ell(P, V(0, -.44, -.31), V(.15, .22, .09)), .08)
    e = ell(q, V(.56, .08, .44), V(.215, .075, .235), rotm(0, .5, -.3)); e = ss(e, ell(q, V(.555, -.02, .435), V(.16, .07, .175), rotm(0, .5, -.3)), .03); return su(d, e, .05)
def posp(P):
    q = two(P); c = np.tile(H('#f4eef2'), (len(P), 1)); c = lay(c, '#9d94a8', smoo(P[:, 1], .0, .3)); c = lay(c, '#6b6078', spot(q, V(.29, -.5, .10), V(.25, .5, .25), .4) * (1 - smoo(P[:, 1], -.2, 0)) * .85); c = lay(c, '#b7acbd', spot(P, V(0, -.4, .42), V(.10, .5, .24), .5)); c = lay(c, '#f7b9bd', spot(P, V(0, -.84, -.17), V(.16, .16, .13), .4)); c = lay(c, '#352c3c', spot(q, V(.56, .1, .44), V(.27, .2, .28), .15)); return lay(c, '#f29aa8', spot(q, V(.66, .08, .62), V(.14, .25, .11), .4))
KINDS['possum'] = dict(sdf=pos, paint=posp, box=((-.95, -.98, -.62), (.95, .74, .86)), eye=(.255, .085, .195), nose=(-.835, -.135, .072), nosec='#f2788c', mz=-.285, mw=.21, iris='#8a5cf0', lid='#7d7189', brow=('#6b6078', .028, .13), hand='#f2a3ad', tip='#f7b9bd', gem='#c79bff', fur=lambda P: 1 - spot(two(P), V(.56, .05, .46), V(.26, .25, .27), .15), len=lambda P: .07 + .07 * smoo(np.abs(P[:, 0]), .4, .62) - .045 * spot(P, V(0, -.75, -.15), V(.3, .4, .25), .6), comb=comb((0, -.9, -.12)))
def posx(root, ex, e, f):
    whisk(root, -.70, -.20, .10, .36)
    tilt = rotm(-.12, .10); T = lambda P: (P - V(0, .04, .40)) @ tilt; b = mat('acorn', rough=.6, attr=True, bump=.25, bscale=40)
    def g(P):
        p = T(P); th = np.arctan2(p[:, 0], -p[:, 1]); r = np.linalg.norm(p[:, :2], axis=1); d = np.maximum(ell(p, V(0, 0, 0), V(.50, .47, .36)), -p[:, 2] - .02); d = su(d, torus(p, V(0, 0, .0), .455, .055, .95), .04); d = d - .022 * np.abs(np.sin(p[:, 2] * 24 + 0) * np.sin(th * 13 + np.floor(p[:, 2] * 24 / math.pi) * 1.57)) * (r > .06); return su(d, cap(p, V(0, 0, .33), V(.07, 0, .52), .045, .035), .05)
    put(root, 'acorn', g, (-.62, -.60, .28), (.66, .62, 1.05), .017, b, lambda v: lay(lay(np.tile(H('#7a4a22'), (len(v), 1)), '#c98a44', smoo(np.sin(v[:, 2] * 24), 0, 1) * .5), '#54301a', smoo(v[:, 2], .74, .8)))
    lm = mat('leaf', rough=.4, attr=True, sss=.2, coat=.2); 
    for s, a in ((1, .5), (1, -.25)): put(root, 'leaf', lambda P: ell(P, V(.17, -.03, .82), V(.21, .09, .035), rotm(0, -a, a)) + .008 * np.sin(P[:, 0] * 70), (-.12, -.25, .55), (.5, .25, 1.12), .013, lm, lambda v: np.tile(H('#6fc93c'), (len(v), 1)))
KINDS['possum']['extra'] = posx; KINDS['possum']['hz'] = 1.33
KINDS['possum']['tail'] = furtail('possum', [(.2, .3, .15), (.95, .5, -.10), (1.35, .3, .75), (.80, .3, .80)], .075, .035, lambda u, v: lay(np.tile(H('#f2a3ad'), (len(v), 1)), '#4a3f52', 1 - smoo(u, .15, .3)), 0)
# ---- birds
def beakx(K, cu, cl, geo):
    (y, z, w, L, h, hook) = geo
    def go(root, ex, e, f):
        k = e['m'][0]; op = {'open': .42 if ex == 'happy' else .26, 'o': .46}.get(k, 0); sm = {'smile': .05, 'open': .05, 'frown': -.05, 'smirk': .04, 'o': 0}[k]; m = mat('beak', rough=.3, attr=True, coat=.5, sss=.15, bump=.06, bscale=30)
        up = lambda P: np.maximum(ell(P - np.c_[0 * P[:, 0], 0 * P[:, 0], sm * (P[:, 0] / w) ** 2 - hook * smoo(-P[:, 1], -y + L * .4, -y + L * 1.1)], V(0, y, z), V(w, L, h)), (z - .012 + sm * (P[:, 0] / w) ** 2) - P[:, 2] - hook * smoo(-P[:, 1], -y + L * .4, -y + L * 1.1))
        def nos(P): return ss(up(P), ell(two(P), V(w * .30, y - L * .55, z + h * .72), V(w * .10, L * .16, h * .16)), .015)
        put(root, 'beaku', nos, (-w * 1.2, y - L * 1.15, z - .12 - hook), (w * 1.2, y + .1, z + h * 1.2 + .06), .017, m, lambda v: lay(np.tile(H(cu), (len(v), 1)), cl, smoo(-v[:, 1], -y + L * .8, -y + L * 1.0) * .8))
        R = rotm(op); c = V(0, y + .02, z - .01); lo = lambda P: (lambda p: np.maximum(np.maximum(ell(p, V(0, 0, 0), V(w * .84, L * .88, h * .62)), p[:, 2] - sm * (p[:, 0] / w) ** 2 + .004), -ell(p, V(0, .05, .03), V(w * .66, L * .74, h * .42))))((P - c) @ R)
        put(root, 'beakl', lo, (-w * 1.1, y - L * 1.1, z - h - L * op * 1.1 - .05), (w * 1.1, y + .1, z + .12), .016, m, lambda v: np.tile(H(cl), (len(v), 1)))
        if op: o = sphere('mouthb', (0, y - .02, z - .06 - op * .10), (w * .70, L * .35, .05 + op * .24), mat('mouthin', H('#5c1226'), .5), root); sphere('tongue', c + R @ V(0, -L * .42, -.015), (w * .36, L * .36, .045), mat('tongue', H('#f0607c'), .35, sss=.3, coat=.4), root, 32, (op, 0, 0))
        K['hatx'](root, ex, e, f)
    return go
def pig(P): q = two(P); d = ell(P, V(0, .02, .06), V(.53, .50, .51)); d = su(d, ell(q, V(.24, -.16, -.10), V(.28, .30, .26)), .14); return su(d, cap(P, V(0, .04, -.2), V(0, .05, -.24), .38, .34), .16)
def pigp(P):
    c = np.tile(H('#7f9acb'), (len(P), 1)); c = lay(c, '#5f78ae', smoo(P[:, 2], .2, .55) * .7); k = 1 - smoo(P[:, 2] + .05 * np.sin(P[:, 0] * 9), -.40, -.28); c = lay(c, '#25b58c', k); c = lay(c, '#a45fd0', 1 - smoo(P[:, 2] + .04 * np.sin(P[:, 0] * 11 + 1), -.52, -.42)); return lay(c, '#e8f0ff', spot(two(P), V(.33, -.4, -.14), V(.13, .3, .09), .5) * .8)
bc = lambda P: np.tile(V(0, .55, -.9), (len(P), 1)) + np.c_[P[:, 0] * .7, 0 * P[:, 0], 0 * P[:, 0]]
KINDS['pigeon'] = dict(sdf=pig, paint=pigp, box=((-.66, -.68, -.70), (.66, .72, .70)), eye=(.235, .12, .215), beak=1, mz=-.1, iris='#ff8a2a', lid='#a9bce0', brow=('#3f5588', .026, .13), hand='#7f9acb', tip='#4b629a', gem='#ffd45a', feet='bird', feather=1, fur=lambda P: np.ones(len(P)), N=52000, len=lambda P: .05 + .02 * (P[:, 2] < -.3), rad=.0085, comb=bc, lift=.22, clump=.6, hz=1.36)
def wiz(root, ex, e, f):
    put(root, 'cere', lambda P: su(ell(two(P), V(.055, -.545, .055), V(.075, .07, .055)), ell(P, V(0, -.53, .03), V(.09, .06, .05)), .03), (-.2, -.66, -.06), (.2, -.42, .16), .012, mat('cere', H('#fff4ea'), .5, sss=.3))
    t = rotm(-.16, .14); c = V(.02, .03, .48); T = lambda P: (P - c) @ t; ax = bez([(0, 0, 0), (0, 0, .32), (.02, .04, .52), (.24, .02, .66)], 16); rs = [.36 * (1 - i / 15) ** .85 + .028 for i in range(16)]; hm = mat('wiz', rough=.75, attr=True, sheen=.5, bump=.2, bscale=120)
    def g(P): p = T(P); r = np.linalg.norm(p[:, :2], axis=1); th = np.arctan2(p[:, 0], p[:, 1]); d = np.maximum(chain(p, ax, rs) - .012 * np.sin(p[:, 2] * 34 + p[:, 0] * 6), -p[:, 2]); br = np.maximum(np.abs(p[:, 2] - .02 - .05 * np.sin(th * 2 + .6) * smoo(r, .3, .6)) - .018, r - .62) - .008; return su(d, br, .04)
    def cc(v): p = T(v); col = np.tile(H('#4a35b0'), (len(v), 1)); st = sum(spot(p, V(x, y, z), V(.045, .2, .045), .2) for x, y, z in ((-.12, -.3, .20), (.13, -.25, .33), (-.02, -.2, .47), (.17, -.3, .16))); return lay(col, '#ffd75a', np.clip(st, 0, 1))
    put(root, 'wiz', g, (-.72, -.72, .22), (.80, .72, 1.25), .021, hm, cc); put(root, 'band', lambda P: (lambda p: np.maximum(np.abs(np.linalg.norm(p[:, :2], axis=1) - .355) - .022, np.abs(p[:, 2] - .085) - .04) - .006)(T(P)), (-.5, -.5, .3), (.5, .5, .75), .015, gold()); b = c + t @ V(0, -.385, .085); sphere('hgem', b, (.055, .03, .055), glowm('#5ad8ff'), root, 24)
KINDS['pigeon'].update(hatx=wiz); KINDS['pigeon']['extra'] = beakx(KINDS['pigeon'], '#ffb347', '#e8862a', (-.44, -.065, .125, .27, .085, .05))
def birdtail(c1, c2):
    def go():
        for i, a in enumerate((-.45, -.15, .15, .45)): feather(None, [(.35, .30, .28), (.65, .38, .30 + a * .2), (.92, .4, .36 + a * .6), (1.08, .4, .46 + a * .95)], .10, c1, c2, i)
    return go
KINDS['pigeon']['tail'] = birdtail('#7f9acb', '#3f5588')
def goo(P): q = two(P); d = ell(P, V(0, .02, .08), V(.46, .47, .43)); d = su(d, ell(q, V(.20, -.16, -.04), V(.25, .27, .22)), .12); return su(d, chain(P, bez([(0, .06, 0), (0, .08, -.16), (0, .05, -.28), (0, .02, -.42)], 10), [.33, .31, .29, .28, .28, .285, .285, .28, .27, .25]), .10)
KINDS['goose'] = dict(sdf=goo, paint=lambda P: lay(np.tile(H('#fbf8f0'), (len(P), 1)), '#ffd9c2', spot(two(P), V(.30, -.36, -.08), V(.12, .3, .09), .5) * .8), box=((-.60, -.66, -.92), (.60, .62, .62)), eye=(.205, .13, .175), beak=1, mz=-.1, iris='#3aa4f0', lid='#f3dccb', brow=('#cbbba6', .026, .12), hand='#fbf8f0', tip='#e6dfd0', gem='#ff5a7a', feet='bird', feather=1, fur=lambda P: np.ones(len(P)), N=52000, len=lambda P: np.full(len(P), .05), rad=.0085, comb=bc, lift=.2, clump=.6, hz=1.57, proxy=(.4, .4, .5))
def helm(root, ex, e, f):
    t = rotm(-.10, -.06); c = V(0, .03, .335); T = lambda P: (P - c) @ t
    put(root, 'helm', lambda P: (lambda p: np.minimum(np.maximum(np.abs(ell(p, V(0, 0, 0), V(.475, .47, .36))) - .014, -p[:, 2] - .0), np.maximum(np.abs(p[:, 2] + .035 * smoo(np.linalg.norm(p[:, :2], axis=1), .46, .66) - .0) - .012, np.maximum(np.linalg.norm(p[:, :2], axis=1) - .64, .45 - np.linalg.norm(p[:, :2], axis=1)))) - .006)(T(P)), (-.72, -.72, .12), (.72, .72, .78), .019, steel())
    put(root, 'ridge', lambda P: (lambda p: np.minimum(np.maximum(np.maximum(np.abs(p[:, 0]) - .035, np.abs(ell(p, V(0, 0, 0), V(.50, .495, .385))) - .014), -p[:, 2]), np.maximum(np.abs(np.linalg.norm(p[:, :2], axis=1) - .478) - .02, np.abs(p[:, 2] - .045) - .035)) - .005)(T(P)), (-.6, -.6, .2), (.6, .6, .8), .015, gold())
    for a in np.linspace(-1.2, 1.2, 7): sphere('rv', c + t @ V(math.sin(a) * .50, -math.cos(a) * .50, .045), .020, steel(), root, 16)
    feather(root, [(.0, .05, .66), (.0, .10, .95), (.22, .1, 1.08), (.42, .1, .92)], .09, '#ff4f6e', '#ffb03a')
KINDS['goose'].update(hatx=helm); KINDS['goose']['extra'] = beakx(KINDS['goose'], '#ff9a24', '#f07412', (-.38, -.05, .20, .40, .15, .0)); KINDS['goose']['tail'] = birdtail('#fbf8f0', '#e2d8c4')
def gorget(pose, arms): put(None, 'gorget', lambda P: np.maximum(np.maximum(np.abs(ell(P, V(0, .0, .86), V(.47, .40, .26))) - .012, P[:, 1] + .08), P[:, 2] - .98) - .005, (-.55, -.5, .55), (.55, .1, 1.1), .015, steel()); put(None, 'grim', lambda P: np.maximum(np.maximum(np.abs(ell(P, V(0, .0, .86), V(.48, .41, .27))) - .014, P[:, 1] + .08), np.abs(P[:, 2] - .97) - .016) - .005, (-.55, -.5, .85), (.55, .1, 1.1), .012, gold())
KINDS['goose']['bextra'] = pauld(both=False)
# ---- rat
def rat(P):
    q = two(P); d = ell(P, V(0, .04, .06), V(.55, .52, .50)); d = su(d, ell(q, V(.30, -.12, -.16), V(.30, .34, .26)), .16); d = su(d, cap(P, V(0, -.32, -.10), V(0, -.70, -.14), .25, .125), .13); d = su(d, ell(q, V(.075, -.66, -.21), V(.10, .12, .085)), .05)
    e = ell(q, V(.62, .10, .44), V(.30, .07, .31), rotm(0, .35, -.25)); e = ss(e, ell(q, V(.62, -.01, .44), V(.235, .07, .245), rotm(0, .35, -.25)), .03); return su(d, e, .05)
def ratp(P): q = two(P); c = np.tile(H('#a9836f'), (len(P), 1)); c = lay(c, '#7d5a4c', smoo(P[:, 2], .15, .5) * .6); c = lay(c, '#efd9c6', spot(P, V(0, -.62, -.30), V(.33, .5, .17), .4)); c = lay(c, '#d9b79f', spot(q, V(.28, -.5, .1), V(.24, .4, .24), .4) * .7); return lay(c, '#f0a29c', spot(q, V(.62, -.02, .44), V(.25, .10, .26), .2, rotm(0, .35)))
KINDS['rat'] = dict(sdf=rat, paint=ratp, box=((-1.02, -.94, -.62), (1.02, .74, .92)), eye=(.24, .07, .195), nose=(-.835, -.095, .075), nosec='#f07f88', phil=1, mz=-.255, mw=.19, iris='#d8482e', lid='#7d5a4c', brow=('#5a3c30', .028, .13), hand='#f0a29c', tip='#f5b9b0', gem='#ffb03a', fur=lambda P: 1 - spot(two(P), V(.62, .04, .44), V(.34, .2, .34), .12), len=lambda P: .055 + .06 * smoo(np.abs(P[:, 0]), .4, .6) - .03 * spot(P, V(0, -.75, -.15), V(.3, .3, .25), .5), comb=comb((0, -.85, -.1)))
def ratx(root, ex, e, f):
    whisk(root, -.72, -.18, .12, .40)
    if e['m'][0] in ('smile', 'smirk'): put(root, 'buck', lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - .028) - .022, np.maximum(np.abs(P[:, 1] - front(f, 0, -.27) + .004) - .012, np.abs(P[:, 2] + .295) - .042)) - .006, (-.08, -.95, -.36), (.08, -.4, -.22), .007, mat('teeth', H('#fff6dc'), .25, coat=.5))
    zc = .43
    for s in (-1, 1):
        x = s * .20; y = front(f, x, zc); n = V(s * .20, -.80, .56); n /= np.linalg.norm(n); c = V(x, y, zc) + n * .05; a = np.cross(n, V(1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(n, a); B = np.array([a, b, n]).T
        put(root, 'gog', lambda P: (lambda p: np.maximum(np.abs(np.linalg.norm(p[:, :2], axis=1) - .145) - .028, np.abs(p[:, 2]) - .055) - .008)((P - c) @ B), c - .24, c + .24, .012, gold()); o = sphere('lens', c + n * .02, .125, mat('lens', H('#1fd0c0'), .05, coat=1, emit=H('#0b8f9a'), es=.45), root, 32); o.scale = (.128, .07, .10); o.rotation_euler = (-.35, 0, 0)
    st = lambda P: np.maximum(np.abs(ell(P, V(0, .04, .06), V(.585, .555, .535))) - .012, np.abs(P[:, 2] - .36 - P[:, 1] * -.12) - .045) - .006; put(root, 'strap', st, (-.62, -.62, .2), (.62, .7, .55), .016, lea2()); sphere('brid', (0, front(f, 0, zc) - .04, zc), (.07, .03, .025), gold(), root, 24)
KINDS['rat']['extra'] = ratx; KINDS['rat']['tail'] = furtail('rat', [(.2, .3, .12), (1.1, .5, -.15), (1.0, .3, .60), (1.32, .3, .95)], .07, .022, flat('#f0a29c'), 0)
# ---- toad
def toa(P):
    q = two(P); d = ell(P, V(0, .02, -.04), V(.70, .56, .42)); d = su(d, ell(q, V(.40, -.12, -.16), V(.32, .36, .24)), .14); d = su(d, ell(q, V(.31, -.20, .26), V(.255, .25, .255)), .08); wart = sum(np.maximum(0, 1 - np.linalg.norm(q - V(*c), axis=1) / r) * r * .35 for c, r in (((.62, -.24, .02), .10), ((.56, -.38, -.10), .08), ((.66, -.1, -.12), .09), ((.08, -.52, .20), .06), ((.50, .0, .30), .08))); return d - wart
def toap(P): c = np.tile(H('#6cb23c'), (len(P), 1)); c = lay(c, '#3f8a34', smoo(P[:, 2], .05, .4) * .55); c = lay(c, '#eee9a4', 1 - smoo(P[:, 2] + .06 * np.abs(P[:, 0]), -.30, -.16)); q = two(P); return lay(c, '#a5d94f', np.clip(sum(spot(q, V(*a), V(r, r, r), .4) for a, r in (((.62, -.24, .02), .10), ((.56, -.38, -.10), .08), ((.66, -.1, -.12), .09), ((.08, -.52, .20), .07))), 0, 1))
KINDS['toad'] = dict(sdf=toa, paint=toap, box=((-.84, -.70, -.60), (.84, .72, .66)), eye=(.305, .27, .225), eyey=-.25, mz=-.13, mw=.40, mcurve=.55, mh=.85, teeth=0, iris='#ffb21e', slit=0, wide=0, lid='#58a032', rough=.32, coat=.35, sss=.2, bump=.12, bscale=16, sheen=0, brow=('#2f6e2c', .028, .15), hand='#6cb23c', tip='#8fd050', gem='#4dfff0', hz=1.27, fat=1.12, proxy=(.7, .5, .42))
def shroom(root, ex, e, f):
    t = rotm(.10, -.10); c = V(0, .20, .55); T = lambda P: (P - c) @ t; sp = [(-.20, -.42, .24, .085), (.17, -.47, .16, .065), (.02, -.25, .37, .09), (.42, -.30, .16, .08), (-.46, -.22, .14, .075), (.30, -.1, .34, .06)]
    m = mat('shroom', rough=.35, attr=True, coat=.4, sss=.3)
    def g(P): p = T(P); r = np.linalg.norm(p[:, :2], axis=1); d = np.maximum(ell(p, V(0, 0, 0), V(.66, .60, .42)), -p[:, 2] - .05 + .05 * smoo(r, .3, .6)); return d
    put(root, 'cap', lambda P: g(P) - .02, (-.82, -.6, .36), (.82, .96, 1.16), .022, m, lambda v: lay(lay(np.tile(H('#138f9e'), (len(v), 1)), '#7a3fd0', smoo(T(v)[:, 2], .12, .42) * .75), '#fff0d8', 1 - smoo(T(v)[:, 2], -.03, .0)))
    gm = glowm('#5ff0e0', .7)
    for x, y, z, r in sp: n = V(x / .66 ** 2, y / .60 ** 2, z / .42 ** 2); k = 1 / math.sqrt((x / .66) ** 2 + (y / .60) ** 2 + (z / .42) ** 2); q = V(x, y, z) * k; n /= np.linalg.norm(n); o = sphere('sp', c + t @ (q + n * .012), r, gm, root, 24)
KINDS['toad']['extra'] = shroom
# ---- bat
def bat(P):
    q = two(P); d = ell(P, V(0, .02, .04), V(.57, .52, .51)); d = su(d, ell(q, V(.30, -.10, -.14), V(.31, .34, .27)), .16); d = su(d, ell(P, V(0, -.46, -.12), V(.19, .17, .145)), .10); e = cone_ear(q, (.40, .06, .30), (.80, .02, 1.02), .27, .42); e = ss(e, cone_ear(q, (.42, -.10, .32), (.77, -.05, .93), .19, .42), .03); return su(d, e, .06)
def batp(P): q = two(P); c = np.tile(H('#6d4fb4'), (len(P), 1)); c = lay(c, '#4a3288', smoo(P[:, 2], .1, .5) * .7); c = lay(c, '#c9b2f0', spot(q, V(.20, -.5, .0), V(.36, .34, .36), .45) * (1 - smoo(P[:, 1], -.3, -.05))); return lay(c, '#ef8fbd', spot(q, V(.60, -.06, .62), V(.14, .12, .33), .3, rotm(0, .50)))
KINDS['bat'] = dict(sdf=bat, paint=batp, box=((-1.06, -.78, -.62), (1.06, .72, 1.22)), eye=(.25, .085, .225), nose=(-.635, -.075, .065), nosec='#3b2358', mz=-.235, mw=.20, iris='#ff4f9a', lid='#5a3fa0', brow=('#35205f', .030, .14), hand='#4a3288', tip='#35205f', gem='#b06bff', fur=lambda P: 1 - smoo(spot(two(P), V(.62, .0, .68), V(.26, .3, .48), .1, rotm(0, .50)), .0, .4), len=lambda P: .065 + .09 * smoo(np.abs(P[:, 0]), .38, .6) - .03 * spot(P, V(0, -.6, -.1), V(.3, .3, .25)), comb=comb((0, -.75, -.02)))
def batx(root, ex, e, f):
    k = e['m'][0]
    for s in (-1, 1): x = s * (.085 if k != 'o' else .06); z = -.255 + (.02 if k == 'open' else 0) + (.03 if k == 'frown' else 0); y = front(f, x, z); put(root, 'fang', lambda P: cap(P, V(x, y + (.03 if k == 'open' else -.002), z), V(x, y + (.02 if k == 'open' else -.012), z - .075), .020, .004), V(x - .04, y - .06, z - .1), V(x + .04, y + .08, z + .04), .006, mat('teeth', H('#fffaf0'), .25, coat=.5))
    p = [V(x, front(f, x, z) - .085, z) for x, z in ((x, .36 + .05 * (1 - (x / .45) ** 2)) for x in np.linspace(-.44, .44, 21))]; tube('circ', p, .020, gold(), root); y = p[10][1]; mo = lambda P: np.maximum(np.maximum(np.linalg.norm((P - V(0, y, .53))[:, [0, 2]], axis=1) - .125, .105 - np.linalg.norm((P - V(0, y, .575))[:, [0, 2]], axis=1)), np.abs(P[:, 1] - y + .02) - .022) - .006; put(root, 'moon', mo, (-.16, y - .08, .36), (.16, y + .05, .72), .009, gold()); sphere('mg', (0, y - .02, .54), (.045, .03, .045), glowm('#a45cff', 1), root, 24)
KINDS['bat']['extra'] = batx
def wings():
    m = mat('wing', rough=.45, attr=True, sss=.25, sheen=.3); bm = mat('bone', H('#4a3288'), .5)
    for s in (-1, 1):
        A = V(s * .30, .34, .95); W = V(s * .86, .42, 1.42); tips = [V(s * 1.42, .36, .98), V(s * 1.28, .34, .55), V(s * .92, .34, .32), V(s * .45, .34, .30)]; v = []; F = []; n = 18; edges = [A] ; rows = []
        for i in range(len(tips) - 1):
            for u in np.linspace(0, 1, 12, endpoint=i == len(tips) - 2): t = tips[i] * (1 - u) + tips[i + 1] * u; t = t + (W * .75 + A * .25 - t) * .30 * math.sin(math.pi * u); rows.append((t, math.sin(math.pi * u)))
        for t, b in rows:
            O = W if True else A
            for j in range(n): u = j / (n - 1); v.append(O * (1 - u) + t * u + V(0, .10 * b * math.sin(math.pi * u), 0))
        for i in range(len(rows) - 1):
            for j in range(n - 1): q = i * n + j; F.append((q, q + 1, q + n + 1, q + n))
        b0 = len(v); 
        for j in range(n): v.append(W * (1 - j / (n - 1)) + A * (j / (n - 1)))
        k = (len(rows) - 1) * n
        for j in range(n - 1): F.append((k + j, k + j + 1, b0 + j + 1, b0 + j))
        v = np.array(v); col = lay(np.tile(H('#5b3da6'), (len(v), 1)), '#d06fc4', 1 - smoo(np.linalg.norm(v - W, axis=1), .1, .8)); mesh('wing', v, np.array(F), m, col); tube('b0', [A, (A + W) / 2 + V(0, -.02, .05), W], .040, bm)
        for t in tips: tube('b', bez([W, W * .66 + t * .34 + V(0, -.03, .03), W * .33 + t * .67 + V(0, -.03, .02), t], 10), .020, bm)
        put(None, 'claw', lambda P: cap(P, W, W + V(s * .03, -.03, .13), .03, .006), W - .1, W + .2, .012, mat('claw', H('#ffe9c4'), .3, coat=.4))
KINDS['bat']['tail'] = wings
# ---- gator
def gat(P):
    q = two(P); d = ell(P, V(0, .06, .02), V(.54, .50, .42)); d = su(d, ell(q, V(.30, -.10, -.14), V(.30, .36, .24)), .12); d = su(d, ell(P, V(0, -.46, -.10), V(.44, .44, .205)), .12); d = su(d, ell(P, V(0, -.42, -.28), V(.40, .40, .13)), .06); d = su(d, ell(q, V(.265, -.14, .30), V(.235, .24, .24)), .07); d = su(d, ell(q, V(.13, -.80, .05), V(.085, .09, .07)), .06); d = ss(d, ell(q, V(.13, -.875, .075), V(.035, .04, .028)), .02)
    return d - .012 * np.maximum(0, np.sin(P[:, 0] * 26) * np.sin(P[:, 2] * 26 + 1)) * smoo(P[:, 1], -.3, .1)
def gatp(P): c = np.tile(H('#3fa668'), (len(P), 1)); c = lay(c, '#24764f', smoo(P[:, 2], .0, .35) * .6); c = lay(c, '#e9e3a6', 1 - smoo(P[:, 2], -.27, -.20)); q = two(P); return lay(c, '#7fd48a', np.clip(sum(spot(q, V(*a), V(r, r, r), .4) for a, r in (((.46, -.25, .02), .07), ((.38, -.45, .02), .05), ((.52, -.1, -.08), .06), ((.2, -.6, .09), .045))), 0, 1))
KINDS['gator'] = dict(sdf=gat, paint=gatp, box=((-.74, -1.02, -.60), (.74, .70, .66)), eye=(.262, .31, .205), eyey=-.21, mz=-.215, mw=.35, mcurve=.6, mh=.8, mdeep=.3, iris='#ffd02e', slit=1.5, lid='#2f8a58', rough=.38, coat=.3, sss=.15, bump=.3, bscale=22, sheen=0, brow=('#1c5a3c', .030, .15), hand='#3fa668', tip='#24764f', gem='#ff7a3a', hz=1.28, fat=1.08)
def gatx(root, ex, e, f):
    t = mat('teeth', H('#fffaf0'), .25, coat=.5, sss=.2); k = e['m'][0]; bone = mat('horn', rough=.4, attr=True, coat=.2, bump=.3, bscale=30)
    if k in ('smile', 'smirk', 'frown'):
        for x in (-.29, -.17, .17, .29):
            z = -.205 + (.05 * (abs(x) / .3) ** 2 if k != 'frown' else -.05 * (abs(x) / .3) ** 2); y = front(f, x, z); put(root, 'tooth', lambda P: cap(P, V(x, y + .012, z), V(x * 1.02, y - .012, z - .075), .028, .006), V(x - .06, y - .08, z - .12), V(x + .06, y + .08, z + .06), .008, t)
    for s in (-1, 1):
        p = bez([(s * .40, .10, .34), (s * .60, .10, .46), (s * .70, .05, .66), (s * .58, .0, .82)], 12); rs = [.095 * (1 - i / 11) + .012 for i in range(12)]; put(root, 'horn', lambda P: chain(P, p, rs) - .006 * np.sin(P[:, 2] * 70), p.min(0) - .13, p.max(0) + .13, .013, bone, lambda v: lay(np.tile(H('#b08a5c'), (len(v), 1)), '#fff2d6', smoo(v[:, 2], .42, .75)))
    for i, y in enumerate((-.10, .12, .32)): z = .43 - i * .02; put(root, 'sc', lambda P: cap(P, V(0, y, z - .06), V(0, y + .04, z + .09), .07, .01), (-.1, y - .12, z - .16), (.1, y + .16, z + .13), .012, mat('scute', H('#24764f'), .4, coat=.3))
KINDS['gator']['extra'] = gatx; KINDS['gator']['bextra'] = pauld(m=lea2)
def gatail():
    p = bez([(.2, .35, .18), (.95, .5, .05), (1.25, .35, .22), (1.38, .3, .72)], 24); rs = [.21 * (1 - i / 23) ** .8 + .03 for i in range(24)]; v, F = isos(lambda P: chain(P, p, rs), p.min(0) - .3, p.max(0) + .3, .026); mesh('tail', v, F, mat('gt', rough=.38, attr=True, coat=.3, bump=.4, bscale=22), lay(np.tile(H('#3fa668'), (len(v), 1)), '#24764f', smoo(np.sin(v[:, 0] * 22), .3, .7) * .6))
    for i in range(3, 22, 3): n = V(0, -.05, 1.) if i < 14 else V(-.8, -.05, .5); a = p[i] + n * rs[i] * .8; b = p[i] + n * (rs[i] + .11); put(None, 'sc', lambda P: cap(P, a, b, .055, .008), np.minimum(a, b) - .08, np.maximum(a, b) + .08, .012, mat('scute', H('#24764f'), .4, coat=.3))
KINDS['gator']['tail'] = gatail
# ---- roach
def roa(P): q = two(P); d = ell(P, V(0, .02, .04), V(.55, .50, .54)); d = su(d, ell(q, V(.26, -.14, -.16), V(.29, .32, .26)), .14); return su(d, ell(P, V(0, -.40, -.24), V(.24, .16, .15)), .10)
def roap(P): c = np.tile(H('#b0602e'), (len(P), 1)); c = lay(c, '#6e2f16', smoo(P[:, 2], .15, .5)); c = lay(c, '#eec08a', spot(two(P), V(.15, -.5, -.20), V(.36, .4, .28), .4)); return c
KINDS['roach'] = dict(sdf=roa, paint=roap, box=((-.66, -.70, -.60), (.66, .66, .70)), eye=(.24, .10, .235), mz=-.25, mw=.21, iris='#2ec4d8', lid='#8a431f', rough=.28, coat=.5, sss=.2, sheen=0, brow=('#4a1d0e', .028, .14), hand='#b0602e', tip='#6e2f16', gem='#ff6ad0')
def roax(root, ex, e, f):
    m = mat('ant', H('#6e2f16'), .35, coat=.4); d = {'sad': -.35, 'mad': -.1, 'wow': .18, 'happy': .10, 'blink': -.12}.get(ex, 0)
    for s in (-1, 1): p = bez([(s * .20, -.22, .46), (s * .36, -.26, .86 + d * .3), (s * .66, -.22, 1.04 + d), (s * .90, -.18, .82 + d * 1.2)], 18); tube('ant', p, .017, m, root); sphere('antt', p[-1], .040, mat('antt', H('#ffcf5a'), .3, emit=H('#ffb52e'), es=1.2), root, 24)
    t = rotm(-.10, -.22); c = V(-.03, .05, .40); T = lambda P: (P - c) @ t; hm = mat('bard', rough=.75, attr=True, sheen=.6, bump=.2, bscale=120)
    put(root, 'bard', lambda P: (lambda p: su(np.maximum(ell(p, V(-.07, .0, .06), V(.56, .52, .20)) - .012 * np.sin(np.arctan2(p[:, 0], p[:, 1]) * 11) * smoo(np.linalg.norm(p[:, :2], axis=1), .1, .4), -p[:, 2]), np.maximum(np.abs(np.linalg.norm(p[:, :2], axis=1) - .455) - .03, np.abs(p[:, 2] - .0) - .05), .03))(T(P)), (-.78, -.66, .10), (.66, .74, .90), .02, hm, lambda v: lay(np.tile(H('#1d8f6a'), (len(v), 1)), '#ffc94a', 1 - smoo(T(v)[:, 2], .045, .06)))
    feather(root, [(.36, -.34, .42), (.62, -.30, .62), (.74, -.1, .98), (.40, .1, 1.22)], .085, '#ff5fb8', '#ffe07a'); sphere('bb', (.36, -.40, .42), .042, gold(), root, 24)
KINDS['roach']['extra'] = roax
def shell():
    m = mat('shell', rough=.18, attr=True, coat=1, sheen=.2)
    for s in (-1, 1): put(None, 'shell', lambda P: np.maximum(ell(P, V(s * .36, .40, .66), V(.50, .22, .70), rotm(0, s * -.16)) + .012 * np.maximum(0, np.sin((P[:, 0] * s) * 40)) , -.0 * P[:, 0]), (min(0, s * 1.02) - .05, .1, -.1), (max(0, s * 1.02) + .05, .7, 1.45), .025, m, lambda v: lay(lay(np.tile(H('#8a3a18'), (len(v), 1)), '#e8902e', smoo(v[:, 2], .3, 1.0) * .8), '#2fb58a', smoo(np.abs(v[:, 0]), .45, .72) * .75))
KINDS['roach']['tail'] = shell
