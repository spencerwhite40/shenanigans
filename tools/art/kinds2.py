# The second batch: fourteen more characters, each with its own body. Same layers and moods as the first ten.
from kinds import *
D = math.radians
CLOTH = lambda: mat('cloth', (.50, .50, .50), .8, 0, sheen=.5, bump=.25, bscale=150, cloth=True)
ENAMEL = lambda: mat('enamel', (.50, .50, .50), .28, 0, coat=.8, bump=.05, bscale=20, cloth=True)
DARK = lambda: mat('dark', (.012, .008, .016), .3, coat=.6)
TEETH = lambda: mat('teeth', H('#fffaf0'), .25, coat=.5, sss=.2)
steel2 = lambda: mat('steel', H('#c9d2e2'), .25, 1, bump=.1, bscale=14)
plain = lambda c: (lambda P: np.tile(H(c), (len(P), 1)))
SH = V(0, .05, 0)
def bsk(K): return mat(K['id'] + 'bskin', rough=K.get('rough', .6), attr=True, sss=K.get('sss', .12), sheen=K.get('sheen', .25), coat=K.get('coat', 0), bump=K.get('bump', 0), bscale=K.get('bscale', 14), metal=K.get('metal', 0), gel=K.get('gel'))
def hair(K): return mat(K['id'] + 'hair', rough=.42, attr=True, sheen=.15, spec=.35)
def rot(P, c, R): return (P - c) @ R
def pose_arms(pose, w=.36, h=.88, L=1., rest=((.30, -.10, -.34), (-.12, -.28, -.16)), up=((.40, -.06, .10), (.08, -.06, .44))):
    S = [V(s * w, 0, h) for s in (-1, 1)]; out = []
    for i, s in enumerate((-1, 1)):
        a, b = {'rest': rest, 'up': up, 'hold': rest if i == 0 else ((.36, -.10, -.30), (.06, -.22, .20))}[pose]
        m = V(s, 1, 1); e = S[i] + V(*a) * m * L; out.append([S[i], e, e + V(*b) * m * L])
    return out
def ax_(a): d = a[2] - a[1]; return d / np.linalg.norm(d)
def hands(K, arms, pose, q=1., col=None, tip=None, m=None, claw=None, furry=0, n=3):
    m = m or bsk(K); col = col or K['hand']; tip = tip or K.get('tip', col)
    for i, (s, a) in enumerate(zip((-1, 1), arms)):
        c = a[2]; ax = ax_(a); sd = V(s, 0, 0) - ax * (ax[0] * s); sd /= np.linalg.norm(sd); grip = pose == 'hold' and i == 1; us = [(-.06, 0, .06), (-.05, .05)][n == 2]; tips = [c + (ax * (.055 if grip else .13) + sd * u * 1.35 + V(0, -.05, 0) * (1.2 if grip else .5)) * q for u in us]
        def f(P):
            d = ell(P, c, V(.095, .085, .095) * q)
            for u, t in zip(us, tips): d = su(d, cap(P, c + sd * u * .7 * q, t, .040 * q, .036 * q), .022 * q)
            return su(d, cap(P, c, c + (-sd * .11 + ax * .035 + V(0, -.03, 0)) * q, .042 * q, .034 * q), .025 * q)
        v, F = isos(f, c - .25 * q, c + .25 * q, .016 * max(1, q ** .7)); hc = np.tile(H(col), (len(v), 1)); tk = smoo((v - c) @ ax, .03 * q, .12 * q); mesh('hand', v, F, m, mixc(hc, np.tile(H(tip), (len(v), 1)), tk[:, None] * .8))
        if claw:
            for t in tips: d = (ax + V(0, -.5, 0)) if not grip else V(0, -.6, -.6) ; put(None, 'cl', lambda P: cap(P, t, t + d * .07 * q, .024 * q, .004), t - .13 * q, t + .13 * q, .009 * q, mat('claw' + claw, H(claw), .3, coat=.5))
        if furry: fur('hf%d' % i, v, F, hc, 1 - tk * .7, hair(K), 7000, lambda P: np.full(len(P), furry), lambda P: np.tile(ax, (len(P), 1)), None, lift=.35)
def armskin(K, arms, r0, r1, col, m=None, L=0, N=9000, wob_=0):
    for i, a in enumerate(arms):
        p = bez([a[0], a[1] * .9 + a[0] * .1, a[1] * .75 + a[2] * .25, a[2]], 14); rs = [r0 + (r1 - r0) * k / 13 for k in range(14)]; v, F = isos(lambda P: chain(P, p, rs) + (wob_ * np.sin((P @ V(3, 5, 11)) * 4) if wob_ else 0), p.min(0) - r0 - .06, p.max(0) + r0 + .06, .022); c = col(v) if callable(col) else np.tile(H(col), (len(v), 1)); mesh('arm', v, F, m or bsk(K), c)
        if L: T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); fur('af%d' % i, v, F, c, smoo(np.linalg.norm(v - a[0], axis=1), .34, .42), hair(K), N, lambda P: np.full(len(P), L), lambda P: T[np.linalg.norm(P[:, None] - p[None], axis=2).argmin(1)] + V(0, 0, -.3), None, lift=.35, rad=.0055)
def sleeves(arms, r0, r1, k=.72, m=None):
    for a in arms:
        e = a[1] + (a[2] - a[1]) * k; ax = ax_(a); f = lambda P: ss(chain(P, [a[0], a[1], e], [r0, r0 * .95, r1]) - .010 * np.sin(P[:, 2] * 38 + P[:, 0] * 14), cap(P, a[1] + (a[2] - a[1]) * (k - .1), a[1] + (a[2] - a[1]) * (k + .6), r1 * .78, r1), .02); A = np.array([a[0], a[1], e]); put(None, 'sl', f, A.min(0) - r0 - .08, A.max(0) + r0 + .08, .024, m or CLOTH())
def scarf(R, ry, r, z, tilt=-.16, tails=((.16, -.16, .52),), m=None, y=0, fr=None):
    th = lambda P: np.arctan2(P[:, 0], -P[:, 1]); m = m or CLOTH(); f = lambda P: su(torus(P, V(0, y, z), R, r, ry, tilt) - .020 * np.sin(th(P) * 6 + P[:, 2] * 18), torus(P, V(0, y - .02, z - r * .9), R * 1.06, r * .8, ry, tilt - .06) - .012 * np.sin(th(P) * 5 + 1), .04); W = R * 1.1 + r * 2 + .05; put(None, 'scarf', f, (-W, y - W, z - r * 3.2 - .15), (W, y + W, z + r * 2 + .22), .025, m)
    y0 = y - R * ry - r * .7
    for x0, x1, L in tails:
        a = V(x0, y0 - .02, z - .10); b = V(x0 + (x1 - x0) * .6, y0 - .10, z - .10 - L * .55); c = V(x1, y0 - .06, z - .10 - L); p = bez([a, a + (b - a) * .7, b, c], 12); w = r * 1.05
        g = lambda P: (lambda j: np.maximum(np.maximum(np.abs(P[:, 0] - np.interp(-P[:, 2], -p[:, 2], p[:, 0])) - w * (.75 + .45 * smoo(-P[:, 2], -a[2], -c[2])), np.abs(P[:, 1] - np.interp(-P[:, 2], -p[:, 2], p[:, 1]) - .015 * np.sin(P[:, 0] * 30)) - .028), np.maximum(P[:, 2] - a[2], c[2] + .035 * np.abs(np.sin((P[:, 0] - x1) * 40)) - P[:, 2])) - .012)(0)
        put(None, 'tail', g, (min(x0, x1) - w * 1.6, y0 - .3, c[2] - .08), (max(x0, x1) + w * 1.6, y0 + .16, a[2] + .05), .017, m)
        put(None, 'band', lambda P: np.maximum(g(P) - .006, np.abs(P[:, 2] - c[2] - .10) - .022), (min(x0, x1) - w * 1.7, y0 - .32, c[2]), (max(x0, x1) + w * 1.7, y0 + .18, c[2] + .2), .013, gold())
def cape(z0, z1, w0, w1, y0=.10, y1=.40, ang=2.0, folds=11, rag=0, trim=True, m=None, amp=.045):
    n, k = 90, 26; v = []; F = []
    for j in range(k):
        u = j / (k - 1)
        for i in range(n):
            t = (i / (n - 1) * 2 - 1) * ang; W = w0 + (w1 - w0) * u ** .75; rip = amp * u * math.sin(t * folds) + .015 * math.sin(t * 23) * u; z = z0 + (z1 - z0) * u + (.03 * math.sin(t * folds + 1) + rag * abs(math.sin(t * 6.5)) * (.6 + .4 * math.sin(t * 17))) * u ** 3
            v.append((math.sin(t) * (W + rip), .02 + math.cos(t) * (y0 + (y1 - y0) * u) * (1 + rip * 2), z))
    for j in range(k - 1):
        for i in range(n - 1): q = j * n + i; F.append((q, q + 1, q + n + 1, q + n))
    v = np.array(v); mesh('cape', v, np.array(F), m or CLOTH())
    if trim: tube('ct', v[(k - 1) * n:], .017, gold()); tube('ct', v[::n], .013, gold()); tube('ct', v[n - 1::n], .013, gold())
def vest(bd, z0, z1, gap, lo, hi, off=.035, folds=9, arms=(), slope=.0):
    th = lambda P: np.arctan2(P[:, 0], -P[:, 1]); sh = lambda P: np.abs(bd(P) - off - .012 * np.sin(th(P) * folds + P[:, 2] * 5)) - .032
    def f(P):
        op = np.where(P[:, 1] < 0, gap + slope * (z1 - P[:, 2]) - np.abs(P[:, 0]), -1); d = np.maximum(np.maximum(sh(P), op), np.maximum(z0 + .02 * np.sin(th(P) * folds) - P[:, 2], P[:, 2] - z1))
        for a in arms: d = ss(d, cap(P, a[0], a[0] + (a[1] - a[0]) * 1.5, .13), .02)
        return d
    put(None, 'vest', f, lo, hi, .021, CLOTH()); put(None, 'vh', lambda P: np.maximum(np.maximum(sh(P) - .010, np.where(P[:, 1] < 0, gap + slope * (z1 - P[:, 2]) - np.abs(P[:, 0]), -1) - .004), np.abs(P[:, 2] - z0 - .035 - .02 * np.sin(th(P) * folds)) - .020), lo, hi, .015, gold())
def clasp(y, z, col, r=.085): sphere('clasp', (0, y, z), (r, .035, r), gold(), seg=32); sphere('gem', (0, y - .035, z), (r * .6, .03, r * .6), glowm(col), seg=24)
def paws(K, x, q=1., col=None, claw=None, furry=0, m=None, y=0, h=.25):
    col = col or K['hand']
    for i, s in enumerate((-1, 1)):
        c = V(s * x, -.13 * q + y, .08 * q); toes = [c + V(u * .105 * q, -.17 * q, -.01) for u in (-1, 0, 1)]; f = lambda P: np.maximum(su(su(ell(P, c, V(.17, .22, .13) * q), cap(P, V(s * x, y, .06), V(s * x * .95, y, h), .125 * q), .06), np.min([ell(P, t, V(.065, .085, .062) * q) for t in toes], 0), .03), -P[:, 2]); v, F = isos(f, (s * x - .26 * q, y - .45 * q, -.03), (s * x + .26 * q, y + .25 * q, h + .12), .02 * q ** .5); cc = np.tile(H(col), (len(v), 1)); mesh('paw', v, F, m or bsk(K), cc)
        if claw:
            for t in toes: put(None, 'cl', lambda P: cap(P, t + V(0, -.05 * q, .0), t + V(0, -.13 * q, -.02), .030 * q, .004), t - .2 * q, t + .12 * q, .011, mat('claw' + claw, H(claw), .3, coat=.5))
        if furry: fur('pf%d' % i, v, F, cc, smoo(v[:, 2], .10 * q, .2 * q), hair(K), 7000, lambda P: np.full(len(P), furry), lambda P: np.tile(V(0, -.3, -1), (len(P), 1)), None, lift=.3, rad=.0055)
def blob(K, f, lo, hi, col, h=.028, m=None, L=0, N=40000, cmb=None, rad=.0055, dens=None, sm=True, **kw):
    v, F = isos(f, lo, hi, h); c = col(v) if callable(col) else np.tile(H(col), (len(v), 1)); mesh('body', v, F, m or bsk(K), c, None, sm)
    if L: fur('bf', v, F, c, dens(v) if dens else np.ones(len(v)), hair(K), N, L if callable(L) else (lambda P: np.full(len(P), L)), cmb or (lambda P: np.tile(V(0, -.05, -1), (len(P), 1)) + np.c_[P[:, 0] * .5, 0 * P[:, 0], 0 * P[:, 0]]), None, rad=rad, **kw)
    return f
def horn(root, pts, r, c1, c2, z0, z1, ridge=.006, freq=70, name='horn'):
    p = bez(pts, 14); rs = [r * (1 - i / 13) + .012 for i in range(14)]; put(root, 'horn', lambda P: chain(P, p, rs) - ridge * np.sin(P[:, 2] * freq), p.min(0) - r - .05, p.max(0) + r + .05, .013, mat(name, rough=.4, attr=True, coat=.25, bump=.2, bscale=30), lambda v: lay(np.tile(H(c1), (len(v), 1)), c2, smoo(v[:, 2], z0, z1)))
def new(id, **k): k['fill'] = 1; KINDS[id] = k; return k
# ---- dragon: small, round, wings too short to matter
def dra(P):
    q = two(P); d = ell(P, V(0, .05, .08), V(.52, .50, .45)); d = su(d, ell(q, V(.34, -.12, -.13), V(.27, .32, .24)), .14); d = su(d, ell(P, V(0, -.50, -.13), V(.31, .30, .195)), .13); d = su(d, ell(q, V(.13, -.72, -.02), V(.085, .08, .075)), .06); d = su(d, ell(q, V(.25, -.36, .30), V(.17, .14, .09), rotm(0, -.25)), .08)
    d = ss(d, ell(q, V(.135, -.80, .005), V(.034, .05, .030)), .02); return d - .010 * np.maximum(0, np.sin(P[:, 0] * 30) * np.sin(P[:, 2] * 30)) * smoo(P[:, 1], -.25, .05)
def drap(P): q = two(P); c = np.tile(H('#e03c4e'), (len(P), 1)); c = lay(c, '#a31f45', smoo(P[:, 2], .15, .5) * .8); c = lay(c, '#ffd9a0', spot(P, V(0, -.55, -.30), V(.42, .5, .16), .35)); c = lay(c, '#ff8a5c', spot(q, V(.42, -.35, -.12), V(.17, .3, .13), .6) * .8); return lay(c, '#ff7d55', spot(q, V(.13, -.75, .02), V(.12, .12, .09), .5) * .7)
def drax(root, ex, e, f):
    for s in (-1, 1):
        horn(root, [(s * .30, .12, .40), (s * .42, .16, .60), (s * .56, .14, .74), (s * .50, .10, .92)], .085, '#c98a4a', '#fff0cf', .50, .80)
        def ear(P, s=s): p = rot(P, V(s * .56, .12, .16), rotm(0, s * -.95 * -1 * -1, 0)); return p
        A = V(s * .46, .12, .12); tips = [V(s * .98, .10, .40), V(s * 1.02, .08, .14), V(s * .84, .10, -.10)]; v = [A]; edge = []
        for a, b in ((tips[0], tips[1]), (tips[1], tips[2])):
            for u in np.linspace(0, 1, 9)[:-1]: t = a * (1 - u) + b * u; edge.append(t + (A - t) * .28 * math.sin(math.pi * u))
        edge.append(tips[2]); v = np.array([A] + edge); mesh('fin', v, np.array([(0, i, i + 1) for i in range(1, len(v) - 1)]), mat('fin', rough=.4, attr=True, sss=.3), lay(np.tile(H('#ff9a5a'), (len(v), 1)), '#ffd27a', np.r_[0, np.ones(len(v) - 1)]), root)
        for t in tips: tube('fb', [A, (A + t) / 2 + V(0, -.02, .02), t], [.045, .032, .016], mat('finb', H('#c92f4c'), .45, coat=.2), root)
    for i, y in enumerate((-.20, .02, .24)): z = .52 - i * i * .02; put(root, 'sp', lambda P: cap(P * V(1.8, 1, 1), V(0, y, z - .06), V(0, y + .06, z + .15 - i * .02), .075, .008) / 1.3, (-.09, y - .12, z - .16), (.09, y + .18, z + .2), .012, mat('dsp', H('#ff9a3c'), .4, coat=.4, sss=.2))
    for s in (-1, 1):
        x = s * .15; k = e['m'][0]
        if k in ('smile', 'smirk', 'frown'): z = -.215; y = front(f, x, z); put(root, 'fang', lambda P: cap(P, V(x, y + .012, z), V(x, y - .010, z - .06), .024, .005), (x - .05, y - .06, z - .1), (x + .05, y + .06, z + .05), .007, TEETH())
def drab(K, pose):
    A = pose_arms(pose, .34, .78, .82, up=((.52, -.08, .0), (.32, -.10, .24))); body_ = lambda P: su(ell(P, V(0, .04, .44), V(.50, .44, .44)), ell(P, V(0, .04, .80), V(.34, .30, .26)), .14); fr = lambda P: spot(P, V(0, -.42, .48), V(.36, .34, .46), .2)
    blob(K, lambda P: body_(P) - fr(P) * .016 * np.abs(np.sin(P[:, 2] * 19)) , (-.62, -.62, -.05), (.62, .6, 1.12), lambda v: lay(lay(np.tile(H('#e03c4e'), (len(v), 1)), '#ffd9a0', fr(v)), '#e8a35c', fr(v) * (np.abs(np.sin(v[:, 2] * 19)) < .25)), .022)
    cape(.98, .14, .36, .90, .22, .46, 2.05); vest(body_, .16, 1.0, .20, (-.66, -.66, .05), (.66, .64, 1.1), slope=.10); armskin(K, A, .115, .10, '#e03c4e'); hands(K, A, pose, .95, claw='#fff0cf'); paws(K, .27, 1.05, '#e03c4e', claw='#fff0cf'); scarf(.35, .88, .135, .92, tails=()); clasp(-.50, .84, '#ffd24a', .10)
def drat():
    p = bez([(.2, .35, .2), (.85, .5, -.02), (1.25, .35, .15), (1.20, .3, .62)], 24); rs = [.19 * (1 - i / 23) ** .8 + .03 for i in range(24)]; v, F = isos(lambda P: chain(P, p, rs), p.min(0) - .3, p.max(0) + .3, .026); mesh('tail', v, F, mat('drt', rough=.4, attr=True, coat=.3, bump=.3, bscale=22), np.tile(H('#e03c4e'), (len(v), 1)))
    put(None, 'spade', lambda P: np.maximum(np.abs(P[:, 1] - .3) - .035, su(cap(P * V(1, 0, 1), V(1.20, 0, .66), V(1.18, 0, .93), .15, .01), cap(P * V(1, 0, 1), V(1.08, 0, .64), V(1.32, 0, .64), .05), .06)) - .012, (.9, .2, .48), (1.5, .4, 1.06), .016, mat('dsp', H('#ff9a3c'), .4, coat=.4, sss=.2))
    for i in range(3, 20, 3): n = V(-.2, -.05, 1.) if i < 14 else V(-.8, -.05, .3); a = p[i] + n * rs[i] * .8; b = p[i] + n * (rs[i] + .10); put(None, 'sc', lambda P: cap(P, a, b, .05, .008), np.minimum(a, b) - .08, np.maximum(a, b) + .08, .012, mat('dsp', H('#ff9a3c'), .4, coat=.4, sss=.2))
    m = mat('dwing', rough=.45, attr=True, sss=.3)
    for s in (-1, 1):
        A = V(s * .32, .36, .82); W = V(s * .88, .42, 1.22); tips = [V(s * 1.18, .38, .98), V(s * 1.08, .36, .74), V(s * .82, .36, .60)]; v = [W, A]; 
        for a, b in zip(tips[:-1] , tips[1:]):
            for u in np.linspace(0, 1, 9)[:-1]: t = a * (1 - u) + b * u; v.append(t + (W - t) * .25 * math.sin(math.pi * u))
        v.append(tips[-1])
        for u in np.linspace(0, 1, 8)[1:]: t = tips[-1] * (1 - u) + A * u; v.append(t + (W - t) * .2 * math.sin(math.pi * u))
        v = np.array(v); mesh('wing', v, np.array([(0, i, i + 1) for i in range(2, len(v) - 1)]), m, lay(np.tile(H('#ff9a5a'), (len(v), 1)), '#ffd27a', np.linalg.norm(v - W, axis=1) > .1)); bm = mat('finb', H('#c92f4c'), .45, coat=.2); tube('b0', [A, (A + W) / 2 + V(0, -.02, .05), W], .045, bm)
        for t in tips: tube('b', [W, (W + t) / 2 + V(0, -.03, .02), t], [.036, .026, .012], bm)
new('dragon', sdf=dra, paint=drap, box=((-.70, -.92, -.60), (.70, .70, .66)), eye=(.265, .10, .215), mz=-.245, mw=.27, mcurve=.8, iris='#ffc21e', slit=1.5, lid='#c92f4c', rough=.38, coat=.3, sss=.18, bump=.2, bscale=22, sheen=0, brow=('#7d1535', .032, .14), hand='#e03c4e', tip='#a31f45', extra=drax, body=drab, tail=drat, hz=1.24, hs=1.0, size=.90, top=(0, -46, .72), proxy=(.5, .45, .45))
KINDS['dragon']['grip'] = lambda: pose_arms('hold', .34, .78, .82)
# ---- mushroom wizard: the hat is not a hat
def shr(P): d = ell(P, V(0, .02, -.02), V(.45, .42, .46)); d = su(d, ell(two(P), V(.22, -.18, -.16), V(.24, .26, .20)), .12); return su(d, ell(P, V(0, -.50, -.06), V(.115, .13, .10)), .07)
def shrp(P): c = np.tile(H('#f3e2c4'), (len(P), 1)); c = lay(c, '#f0a58a', spot(two(P), V(.27, -.36, -.13), V(.15, .3, .11), .5) * .8); return lay(c, '#ee9a80', spot(P, V(0, -.6, -.06), V(.13, .2, .11), .5) * .8)
def shrx(root, ex, e, f):
    t = rotm(-.10, .07); c = V(0, .04, .22); T = lambda P: (P - c) @ t; ax = bez([(0, 0, .0), (0, 0, .42), (-.04, .02, .72), (-.40, .0, .80)], 18); rs = [.60 * (1 - i / 17) ** 1.15 + .055 for i in range(18)]
    def g(P): p = T(P); r = np.linalg.norm(p[:, :2], axis=1); th = np.arctan2(p[:, 0], -p[:, 1]); d = ell(p, V(0, 0, .02), V(.98, .80, .27)); d = su(d, chain(p, ax, rs), .16); d = np.maximum(d, -(p[:, 2] + .10 * smoo(r, .55, .95) + .025 * np.sin(th * 7))) ; return d - .02
    def cc(v): p = T(v); r = np.linalg.norm(p[:, :2], axis=1); col = lay(np.tile(H('#e0552a'), (len(v), 1)), '#8f2348', smoo(p[:, 2], .15, .75)); return lay(col, '#ffc27a', 1 - smoo(p[:, 2] + .10 * smoo(r, .55, .95), -.01, .05))
    put(root, 'cap', g, (-1.12, -.95, .0), (1.12, 1.0, 1.28), .026, mat('shcap', rough=.32, attr=True, coat=.45, sss=.25, bump=.15, bscale=9), cc)
    gl = mat('gills', H('#ffe3b0'), .6, sss=.3); 
    for a in np.linspace(-1.5, 1.5, 34): tube('gill', [c + t @ V(math.sin(a) * r * .95, -math.cos(a) * r * .78, z) for r, z in ((.45, -.02), (.7, -.045), (.93, -.075))], .012, gl, root)
    w = mat('wart', H('#fff2d6'), .5, sss=.3, bump=.3, bscale=30)
    for x, z, r in ((-.52, .16, .105), (.05, .25, .12), (.56, .13, .10), (-.22, .42, .085), (.24, .47, .075), (-.80, .07, .06), (.33, .22, .05), (-.02, .66, .055), (.84, .06, .05), (-.33, .20, .045)):
        y = -1.
        while g((c + t @ V(x, y, z))[None])[0] > .004 and y < .3: y += .012
        sphere('w', c + t @ V(x, y + .01, z), (r, .045, r * .9), w, root, 24)
    b = lambda P: su(cap(P, V(0, -.28, -.38), V(0, -.40, -.80), .32, .08), ell(two(P), V(.20, -.30, -.30), V(.17, .13, .10)), .06); v, F = isos(b, (-.52, -.74, -1.0), (.52, .1, -.10), .024); col = lay(np.tile(H('#e8e4f0'), (len(v), 1)), '#b8c9e6', 1 - smoo(v[:, 2], -.75, -.4)); mesh('beard', v, F, mat('bdm', rough=.8, attr=True), col, root); fur('beardf', v, F, col, np.ones(len(v)), mat('shroomhair', rough=.42, attr=True, sheen=.15, spec=.35), 60000, lambda P: np.full(len(P), .19), lambda P: np.tile(V(0, -.12, -1), (len(P), 1)) + np.c_[P[:, 0] * .5, 0 * P[:, 0], 0 * P[:, 0]], root, lift=.14, rad=.0065, clump=.55)
new('shroom', sdf=shr, paint=shrp, box=((-.56, -.72, -.58), (.56, .54, .54)), eye=(.185, .04, .150), mz=-.235, mw=.20, iris='#58b84a', lid='#e2c39a', rough=.55, sss=.3, sheen=0, wide=-14, brow=('#e8e4f0', .050, .15), fur=lambda P: np.zeros(len(P)), len=lambda P: np.full(len(P), .02), comb=comb((0, -1, 0)), N=10, hand='#f3e2c4', tip='#e6c79c', gem='#ffb03a', extra=shrx, hz=1.02, fat=1.02, bs=(1.10, .76), size=.98, top=(-4, -72, .85), proxy=(.45, .4, .45))
KINDS['shroom']['grip'] = lambda: [[0, 0, V(-.7, 0, .5)], [0, 0, V(.72 * 1.10, 0, .74 * .76)]]
# ---- fox knight
def fox(P):
    q = two(P); d = ell(P, V(0, .04, .08), V(.52, .50, .48)); d = su(d, ell(q, V(.32, -.08, -.12), V(.30, .34, .25)), .14); d = su(d, cap(P, V(0, -.30, -.13), V(0, -.84, -.17), .22, .085), .12)
    e = cone_ear(q, (.38, .06, .34), (.56, .04, 1.04), .235, .5); e = ss(e, cone_ear(q, (.39, -.09, .36), (.545, -.05, .94), .155, .5), .03); return su(d, e, .06)
def foxp(P):
    q = two(P); c = np.tile(H('#c7431d'), (len(P), 1)); c = lay(c, '#fff4e6', spot(q, V(.34, -.42, -.24), V(.34, .52, .21), .3)); c = lay(c, '#fff4e6', spot(P, V(0, -.7, -.46), V(.26, .5, .30), .2)); c = lay(c, '#fff4e6', spot(q, V(.25, -.5, .33), V(.08, .3, .05), .4)); c = lay(c, '#2a1a22', smoo(P[:, 2], .60, .78)); c = lay(c, '#8d2c14', spot(P, V(0, -.6, .02), V(.09, .5, .10), .5) * .7); return lay(c, '#4a2a34', spot(q, V(.47, -.07, .64), V(.12, .10, .30), .3, rotm(0, .25)))
def foxx(root, ex, e, f):
    whisk(root, -.74, -.19, .07, .30, '#3a2a30')
    r = lambda P: su(torus(P, V(0, .04, -.44), .42, .15, .88, -.18), ell(P, V(0, -.32, -.60), V(.30, .16, .18)), .10); v, F = isos(r, (-.72, -.72, -.85), (.72, .66, -.10), .03); col = lay(np.tile(H('#fff4e6'), (len(v), 1)), '#f0b890', smoo(v[:, 1], .0, .3)); mesh('ruff', v, F, mat('rf', rough=.8, attr=True), col, root); fur('rufff', v, F, col, np.ones(len(v)), mat('foxhair', rough=.42, attr=True, sheen=.15, spec=.35), 52000, lambda P: np.full(len(P), .17), lambda P: np.c_[P[:, 0] * 1.4, P[:, 1] * .8, np.full(len(P), -.75)], root, lift=.35, rad=.006, clump=.8)
    h = lambda P: np.abs(ell(P, V(0, .05, .10), V(.56, .545, .50))) - .016; cut = lambda P: np.maximum(np.maximum(h(P), .33 - P[:, 2] - .30 * smoo(P[:, 1], -.1, .3)), -(cone_ear(two(P), (.38, .06, .34), (.56, .04, 1.04), .275, .5))); put(root, 'helm', cut, (-.64, -.60, .0), (.64, .66, .68), .017, steel2())
    put(root, 'cheek', lambda P: np.maximum(np.maximum(np.abs(fox(P) - .035) - .014, np.maximum(-.30 - P[:, 2], P[:, 2] - .36)), np.maximum(.42 - P[:, 0] - .12 * np.abs(P[:, 2] - .05), P[:, 1] - .16)) - .004, (.30, -.55, -.36), (.80, .25, .42), .016, steel2())
    put(root, 'rim', lambda P: np.maximum(np.abs(ell(P, V(0, .05, .10), V(.575, .56, .515))) - .018, np.abs(P[:, 2] - .335 + .30 * smoo(P[:, 1], -.1, .3)) - .028) - .004, (-.66, -.62, .0), (.66, .66, .42), .014, gold()); put(root, 'crest', lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - .028, np.abs(ell(P, V(0, .05, .10), V(.60, .585, .55))) - .03), .32 - P[:, 2]) - .008, (-.06, -.62, .28), (.06, .66, .72), .012, gold())
    feather(root, [(.0, .10, .62), (-.02, .22, .92), (-.26, .24, 1.06), (-.46, .24, .90)], .085, '#3ad0ff', '#e8fbff')
new('fox', sdf=fox, paint=foxp, box=((-.86, -.96, -.60), (.86, .70, 1.16)), eye=(.215, .07, .185), sink=.5, nose=(-.90, -.135, .066), nosec='#1d1620', mz=-.265, mw=.20, teeth=0, iris='#f0a81e', slit=1.4, lid='#a83a1a', brow=('#fff4e6', .028, .12), hand='#2a1a22', tip='#1c1016', gem='#3ad0ff', extra=foxx, bextra=pauld(), fur=lambda P: (1 - .9 * spot(two(P), V(.47, -.07, .66), V(.13, .12, .32), .3, rotm(0, .25))) * (1 - .97 * (ell(P, V(0, .05, .10), V(.55, .53, .49)) < .06) * smoo(P[:, 2], .30, .36) * (cone_ear(two(P), (.38, .06, .34), (.56, .04, 1.04), .24, .5) > .03)), len=lambda P: .055 + .08 * smoo(np.abs(P[:, 0]), .40, .62) * (1 - smoo(P[:, 2], .1, .3)) - .02 * spot(P, V(0, -.7, -.15), V(.25, .4, .25)), comb=comb((0, -.9, -.05)), hz=1.46, fat=.84, bs=(.95, 1.08), size=.95, top=(0, -52, .85), tail=furtail('fox', [(.15, .32, .25), (.95, .5, -.05), (1.25, .35, .55), (.95, .3, 1.25)], .12, .23, lambda u, v: lay(np.tile(H('#c7431d'), (len(v), 1)), '#fff4e6', smoo(u + .03 * np.sin(v[:, 0] * 40), .72, .78)), .17, 52000))
KINDS['fox']['grip'] = lambda: [[0, 0, 0], [0, 0, V(.72 * .95, 0, .74 * 1.08)]]
# ---- moss troll
def tro(P):
    q = two(P); d = ell(P, V(0, .06, .06), V(.46, .44, .40)); d = su(d, ell(P, V(0, -.24, -.24), V(.54, .40, .25)), .14); d = su(d, ell(P, V(0, -.42, .23), V(.36, .13, .085)), .09); d = su(d, ell(P, V(0, -.60, -.03), V(.15, .17, .13)), .06); d = su(d, ell(q, V(.10, -.58, -.07), V(.08, .10, .075)), .04)
    e = cap(q * V(1, 1.9, 1), V(.44, .10, .10), V(.94, .16, -.02), .17, .05) * .72; e = ss(e, cap(q * V(1, 1.9, 1), V(.52, -.10, .09), V(.86, -.02, .0), .09, .03) * .72, .03); return su(d, e, .06) - .012 * np.maximum(0, np.sin(P[:, 0] * 13 + 2) * np.sin(P[:, 2] * 15) * np.sin(P[:, 1] * 12))
def trop(P): q = two(P); c = np.tile(H('#7d90ad'), (len(P), 1)); c = lay(c, '#5b6b8c', smoo(P[:, 2], .15, .42) * .7); c = lay(c, '#b9a7c4', spot(P, V(0, -.7, -.05), V(.2, .22, .17), .5) * .9); c = lay(c, '#a7b6cb', spot(P, V(0, -.5, -.36), V(.42, .4, .15), .5) * .8); return lay(c, '#d59ab0', spot(q, V(.70, -.04, .05), V(.22, .12, .10), .4) * .9)
def flower(root, c, r=.05, col='#fff0fa', mid='#ffc23a'):
    c = np.array(c, float); m = mat('petal' + col, H(col), .5, sss=.4)
    for i in range(5): a = i * 1.2566; sphere('pt', c + V(math.sin(a) * r, -.01, math.cos(a) * r), (r * .62, r * .3, r * .62), m, root, 16)
    sphere('pm', c + V(0, -.02, 0), (r * .5, r * .4, r * .5), mat('pm' + mid, H(mid), .5), root, 16)
def moss(root, f, lo, hi, N, L=.09, seed=3):
    v, F = isos(f, lo, hi, .028); c = lay(np.tile(H('#5f9a35'), (len(v), 1)), '#b4d94c', smoo(np.sin(v[:, 0] * 17) + np.sin(v[:, 2] * 13 + 1) + np.sin(v[:, 1] * 15), -.5, 1.6)); mesh('moss', v, F, mat('mossb', rough=.9, attr=True), c * .6, root); fur('mossf', v, F, c, np.ones(len(v)), mat('mosshair', rough=.6, attr=True, sheen=.3), N, lambda P: np.full(len(P), L), lambda P: np.c_[P[:, 0] * .6, 0 * P[:, 0] - .1, np.full(len(P), -.5)], root, lift=.75, rad=.0075, clump=1.0, seed=seed, curl=.5)
def trox(root, ex, e, f):
    k = e['m'][0]
    for s in (-1, 1):
        x = s * .23; z = -.20 + (.04 if k in ('open',) else 0) - (.05 if k == 'open' else 0) - (.12 if k == 'o' else 0); y = front(f, x, z - .03); put(root, 'tusk', lambda P: cap(P, V(x, y + .03, z - .06), V(x * 1.12, y - .035, z + .17), .055, .012), (x - .12, y - .14, z - .16), (x + .12, y + .12, z + .24), .011, TEETH())
    moss(root, lambda P: np.maximum(ell(P, V(0, .10, .16), V(.47, .44, .40)), .34 - P[:, 2] - .35 * smoo(P[:, 1], -.1, .3)), (-.6, -.5, .0), (.6, .66, .66), 16000, .17); flower(root, (.22, -.33, .50), .055, '#ffe9f6'); flower(root, (-.12, -.36, .56), .042, '#ffd0ea', '#fff2a0')
def trob(K, pose):
    A = pose_arms(pose, .62, 1.02, 1.12, rest=((.34, -.10, -.36), (-.06, -.20, -.30))); bd = lambda P: su(ell(P, V(0, .06, .58), V(.74, .54, .50)), ell(P, V(0, .08, 1.00), V(.68, .42, .34)), .16)
    blob(K, bd, (-.92, -.62, .02), (.92, .72, 1.42), '#7d90ad', .03); th = lambda P: np.arctan2(P[:, 0], -P[:, 1])
    tun = lambda P: np.maximum(np.maximum(bd(P) - .045 - .018 * np.sin(th(P) * 10 + np.sin(P[:, 2] * 6)) * (1 - smoo(P[:, 2], .4, 1.0)), .20 + .03 * np.sin(th(P) * 7) - P[:, 2]), np.minimum(P[:, 2] - 1.16 - .5 * P[:, 1] * 0, 9)); neck = lambda P: ss(tun(P), ell(P, V(0, -.30, 1.32), V(.40, .52, .42)), .03); put(None, 'tunic', neck, (-.98, -.72, .1), (.98, .8, 1.3), .028, CLOTH())
    put(None, 'hem', lambda P: np.maximum(np.abs(neck(P)) - .014, np.abs(P[:, 2] - .27 - .03 * np.sin(th(P) * 7)) - .025), (-.98, -.72, .16), (.98, .8, .38), .017, gold())
    armskin(K, A, .20, .165, '#7d90ad'); hands(K, A, pose, 1.75, claw='#4a4560'); paws(K, .36, 1.45, '#7d90ad', claw='#4a4560')
    belt = lambda P: np.maximum(np.abs(bd(P) - .075) - .02, np.abs(P[:, 2] - .58) - .055) - .006; put(None, 'belt', belt, (-.98, -.72, .48), (.98, .8, .68), .024, lea2()); y = front(belt, 0, .58); put(None, 'bk', lambda P: np.maximum(np.abs(np.maximum(np.abs(P[:, 0]) - .10, np.abs(P[:, 2] - .58) - .08)) - .02, np.abs(P[:, 1] - y) - .025), (-.16, y - .06, .46), (.16, y + .06, .70), .010, gold())
    for s in (-1, 1): moss(None, lambda P: np.maximum(ell(P, V(s * .60, .06, 1.10), V(.34, .36, .25)), 1.08 - P[:, 2] - .12 * np.abs(P[:, 0] - s * .6)), (s * .60 - .42, -.4, .85), (s * .60 + .42, .5, 1.42), 14000, .11, 4 + s)
    flower(None, (-.52, -.34, 1.25), .06); flower(None, (-.74, -.26, 1.17), .045, '#ffc2e6'); flower(None, (.60, -.34, 1.24), .055, '#ffd9f2'); sp = V(.80, -.24, 1.22); sphere('ms', sp, (.03, .03, .06), mat('stem', H('#fff0d8'), .5, sss=.3)); sphere('mc', sp + V(0, 0, .06), (.075, .075, .05), mat('mcap', H('#ff7a3c'), .35, coat=.5))
new('troll', sdf=tro, paint=trop, box=((-1.06, -.84, -.56), (1.06, .62, .56)), eye=(.175, .115, .125), mz=-.255, mw=.30, mcurve=.6, iris='#ffd23c', lid='#64749a', rough=.55, sss=.15, sheen=0, bump=.25, bscale=20, teeth=0, brow=('#6fa33a', .040, .13), hand='#7d90ad', tip='#5b6b8c', extra=trox, body=trob, hz=1.40, hs=1.0, size=1.0, top=(0, -50, .85), proxy=(.45, .4, .4))
KINDS['troll']['grip'] = lambda: pose_arms('hold', .62, 1.02, 1.12)
# ---- yeti
def yet(P): q = two(P); d = ell(P, V(0, .06, .06), V(.60, .54, .56)); return su(d, ell(P, V(0, -.34, -.10), V(.40, .24, .32)), .14)
FACE = lambda P: np.maximum(spot(P, V(0, -.60, -.16), V(.34, .5, .24), .25), spot(two(P), V(.19, -.5, .10), V(.23, .5, .20), .25)) * (1 - smoo(P[:, 1], -.30, -.15))
def yetp(P): c = np.tile(H('#eaf4ff'), (len(P), 1)); c = lay(c, '#a9cdf5', 1 - smoo(P[:, 2], -.45, .0)); return lay(c, '#5b86c9', FACE(P))
def yetx(root, ex, e, f):
    for s in (-1, 1): horn(root, [(s * .40, .02, .42), (s * .60, .0, .50), (s * .74, -.02, .66), (s * .66, -.04, .86)], .10, '#5a4a6a', '#e9d9c4', .50, .80)
    k = e['m'][0]
    if k in ('smile', 'smirk', 'frown'):
        for s in (-1, 1): x = s * .10; z = -.27; y = front(f, x, z - .03); put(root, 'ug', lambda P: cap(P, V(x, y + .015, z - .02), V(x, y - .015, z + .07), .030, .010), (x - .06, y - .08, z - .08), (x + .06, y + .08, z + .12), .008, TEETH())
def yetb(K, pose):
    A = pose_arms(pose, .56, 1.12, 1.18, rest=((.36, -.06, -.42), (-.02, -.18, -.34))); bd = lambda P: su(ell(P, V(0, .06, .66), V(.72, .54, .58)), ell(P, V(0, .06, 1.20), V(.58, .44, .40)), .2); col = lambda v: lay(np.tile(H('#eaf4ff'), (len(v), 1)), '#a9cdf5', 1 - smoo(v[:, 2], .1, .8))
    blob(K, bd, (-.92, -.66, .0), (.92, .78, 1.68), col, .034, L=lambda P: .04 + .16 * smoo(P[:, 2], .12, .40), dens=lambda v: 1 - smoo(v[:, 2], .84, .94), N=60000, lift=.35, clump=.9, rad=.0068); th = lambda P: np.arctan2(P[:, 0], -P[:, 1]); armskin(K, A, .20, .17, '#dcebff', L=.16, N=15000); hands(K, A, pose, 1.55, '#5b86c9', '#46699f', claw='#2e3550'); paws(K, .34, 1.5, '#5b86c9', claw='#2e3550')
    sh = lambda P: su(su(ell(P, V(0, .04, 1.06), V(.78, .60, .46)), cap(P, A[0][0], A[0][0] * .45 + A[0][1] * .55, .27, .27), .08), cap(P, A[1][0], A[1][0] * .45 + A[1][1] * .55, .27, .27), .08)
    pon = lambda P: np.maximum(np.abs(sh(P) - .026 * np.sin(th(P) * 13 + np.sin(P[:, 2] * 5)) * (1 - smoo(P[:, 2], .8, 1.4))) - .03, .74 - .18 * (1 - np.abs(P[:, 0]) / .5) * (np.abs(P[:, 0]) < .5) + .03 * np.sin(th(P) * 13) - P[:, 2]); put(None, 'poncho', pon, (-1.25, -.78, .5), (1.25, .8, 1.75), .028, CLOTH())
    put(None, 'pb', lambda P: np.maximum(pon(P) - .012, np.abs(P[:, 2] - .86 + .18 * (1 - np.abs(P[:, 0]) / .5) * (np.abs(P[:, 0]) < .5)) - .028), (-1.25, -.80, .55), (1.25, .8, 1.0), .021, gold())
    put(None, 'pb2', lambda P: np.maximum(pon(P) - .010, np.abs(P[:, 2] - .97 + .18 * (1 - np.abs(P[:, 0]) / .5) * (np.abs(P[:, 0]) < .5)) - .018), (-1.25, -.80, .7), (1.25, .8, 1.1), .021, mat('stripe', H('#fff0d0'), .8))
    scarf(.48, .84, .15, 1.42, tails=()); clasp(-.60, 1.26, '#7ae0ff', .10)
new('yeti', sdf=yet, paint=yetp, box=((-.76, -.72, -.62), (.76, .72, .76)), eye=(.185, .10, .155), nose=(-.60, -.075, .075), nosec='#2c4478', mz=-.255, mw=.20, iris='#46d8ff', lid='#4a72b4', sheen=.2, brow=('#eaf4ff', .050, .16), hand='#5b86c9', extra=yetx, body=yetb, fur=lambda P: 1 - smoo(FACE(P), .03, .25), N=80000, len=lambda P: .13 + .14 * (1 - smoo(P[:, 2], -.4, .1)), lift=.30, clump=.9, rad=.0062, comb=lambda P: (lambda q: q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-6) + V(0, 0, -.8))(P - V(0, -.7, .1)), hz=1.66, size=.93, top=(0, -56, 1), proxy=(.6, .5, .5))
KINDS['yeti']['grip'] = lambda: pose_arms('hold', .56, 1.12, 1.18)
# ---- axolotl
def axo(P): q = two(P); d = ell(P, V(0, .03, .02), V(.70, .48, .43)); d = su(d, ell(q, V(.36, -.14, -.10), V(.32, .32, .24)), .14); return su(d, ell(P, V(0, -.36, -.08), V(.30, .20, .17)), .12)
def axop(P): q = two(P); c = np.tile(H('#ffb3cf'), (len(P), 1)); c = lay(c, '#fff0f0', spot(P, V(0, -.4, -.28), V(.52, .5, .16), .5)); c = lay(c, '#ff7ba6', spot(q, V(.46, -.36, -.08), V(.13, .3, .09), .5) * .9); return lay(c, '#ff86b0', np.clip(sum(spot(q, V(*a), V(r, r, r), .4) for a, r in (((.12, -.36, .33), .035), ((.24, -.28, .37), .025), ((.05, -.24, .42), .03), ((.38, -.26, .28), .025), ((.52, -.2, .18), .03))), 0, 1) * .7)
def axox(root, ex, e, f):
    d = {'sad': -.22, 'mad': .10, 'wow': .14, 'happy': .10, 'blink': -.08}.get(ex, 0); m = mat('gillm', H('#ff5f96'), .4, sss=.3, coat=.3)
    for s in (-1, 1):
        for i, (z, x1, z1, x2, z2) in enumerate(((.24, .84, .56, .98, .92), (.08, .96, .20, 1.24, .42), (-.08, .92, -.10, 1.18, -.12))):
            z1 += d; z2 += d * 1.6; p = bez([(s * .52, .06, z), (s * x1 * .85, .06, z + (z1 - z) * .6), (s * x1, .04, z1), (s * x2, .02, z2)], 20); tube('gs', p, [.060 * (1 - k / 19) + .018 for k in range(20)], m, root); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
            v = []; F = []; N = np.cross(T, V(0, -1, 0))
            for k in range(3, 20):
                for sg in (-1, 1):
                    L = .13 * math.sin(math.pi * min(1, (k - 1) / 20)) ** .5 + .02; b = p[k]; tube('fr', bez([b, b + N[k] * sg * L * .5 + T[k] * .02, b + N[k] * sg * L * .85 + T[k] * .06, b + N[k] * sg * L + T[k] * .11], 5), [.019, .021, .021, .017, .008], mat('frill', H('#ff3d7c'), .45, sss=.35), root)
    b = mat('bubble', (.75, .95, 1), .05, coat=1, gel=(.12, .85), emit=(.3, .7, 1), es=.15)
    for x, y, z, r in ((-.34, -.36, .56, .10), (-.18, -.34, .72, .06), (-.42, -.3, .75, .045)): sphere('bub', (x, y, z), r, b, root, 32)
def axot():
    p = bez([(.15, .3, .2), (.75, .45, .05), (1.05, .35, .25), (1.12, .3, .72)], 26); f = lambda P: np.maximum(np.min([np.linalg.norm((P - c) * V(1, 2.2, 1), axis=1) - r for c, r in zip(p, [.12 + .13 * math.sin(math.pi * (i / 25) ** 1.2) * (1 if i < 25 else 0) for i in range(26)])], 0) * .6, P[:, 1] - 1); put(None, 'tail', f, (0, 0, -.2), (1.45, .7, 1.0), .024, mat('axt', rough=.35, attr=True, sss=.35, coat=.4), lambda v: lay(np.tile(H('#ffb3cf'), (len(v), 1)), '#ff6a9c', smoo(np.linalg.norm(v[:, None, [0, 2]] - p[None][:, :, [0, 2]], axis=2).min(1), .10, .17)))
new('axolotl', sdf=axo, paint=axop, box=((-.82, -.66, -.52), (.82, .60, .54)), eye=(.40, .09, .165), sink=.45, splay=.28, mz=-.115, mw=.30, mcurve=1.1, teeth=0, iris='#5a3cff', pup=.52, lid='#ff9cc0', rough=.30, coat=.5, sss=.35, ssc=(1, .4, .4), smp=40, sheen=0, brow=('#e85a8c', .024, .11), hand='#ffb3cf', tip='#ff86b0', gem='#6ae8ff', extra=axox, tail=axot, hz=1.06, fat=.84, bs=(.98, .78), size=.98, top=(0, -40, .9), proxy=(.6, .45, .4))
KINDS['axolotl']['grip'] = lambda: [[0, 0, 0], [0, 0, V(.72 * .98, 0, .74 * .78)]]
# ---- owl sorcerer
def owl(P):
    q = two(P); d = ell(P, V(0, .04, .04), V(.70, .56, .54)); d = su(d, ell(q, V(.25, -.36, .05), V(.27, .16, .27)), .08); d = ss(d, ell(q, V(.25, -.56, .06), V(.22, .10, .22)), .06); return su(d, cone_ear(q, (.42, .0, .36), (.72, -.02, .86), .17, .55), .10)
def owlp(P):
    q = two(P); r = np.linalg.norm((q - V(.25, -.45, .05)) * V(1, .3, 1), axis=1); c = np.tile(H('#9a6236'), (len(P), 1)); c = lay(c, '#5c3520', smoo(P[:, 2], .35, .75)); c = lay(c, '#e9c088', (np.sin(P[:, 0] * 34) * np.sin(P[:, 2] * 30 + np.abs(P[:, 0]) * 8) > .45) * .55); fr = 1 - smoo(P[:, 1], -.30, -.12); c = lay(c, '#fff0d4', (1 - smoo(r, .26, .30)) * fr); c = lay(c, '#6b3d22', smoo(r, .255, .285) * (1 - smoo(r, .30, .335)) * fr); return c
def owlx(root, ex, e, f):
    put(root, 'tuftb', lambda P: ell(P, V(0, -.46, .24), V(.05, .06, .15)), (-.12, -.6, .05), (.12, -.35, .42), .012, mat('otb', H('#5c3520'), .7))
    for s in (-1, 1):
        c = V(s * .262, -.60, .06); put(root, 'spec', lambda P: (lambda q: np.hypot(np.hypot(q[:, 0], q[:, 2]) - .252, q[:, 1]) - .021)((P - c)), c - .30, c + .30, .012, gold()); tube('arm', [c + V(s * .25, 0, .03), V(s * .60, -.34, .12), V(s * .70, -.05, .14)], .016, gold(), root); sphere('gl', c + V(0, .02, 0), (.238, .02, .238), mat('glass', (.8, .95, 1), .03, coat=1, gel=(.05, .30)), root, 32)
    tube('brg', bez([(-.05, -.61, .11), (-.03, -.64, .16), (.03, -.64, .16), (.05, -.61, .11)], 8), .018, gold(), root)
def owlb(K, pose):
    robed(K, pose)
def owlbf(pose):
    f = lambda P: ell(P, V(0, -.02, .42), V(.48, .56, .30)); v, F = isos(lambda P: np.maximum(f(P), np.abs(P[:, 0]) - .30 + .30 * (P[:, 2] - .1)), (-.5, -.66, .1), (.5, -.2, .75), .024)
new('owl', sdf=owl, paint=owlp, box=((-.86, -.72, -.62), (.86, .72, 1.02)), eye=(.262, .06, .215), sink=.32, splay=0, beak=1, mz=-.18, iris='#ffb01e', pup=.40, lid='#c98d54', brow=('#5c3520', .032, .17), hand='#9a6236', tip='#5c3520', gem='#a4ff6a', feet='bird', feather=1, fur=lambda P: np.ones(len(P)), N=60000, len=lambda P: .05 + .05 * smoo(P[:, 2], .45, .7), rad=.0088, comb=lambda P: np.c_[P[:, 0] * .9, np.full(len(P), .4), np.full(len(P), -.75) + 1.6 * smoo(P[:, 2], .4, .7)], lift=.24, clump=.6, hz=1.13, fat=1.28, bs=(1.02, .74), size=1.0, top=(0, -50, 1), hatx=owlx, tail=birdtail('#9a6236', '#5c3520'), proxy=(.7, .5, .5))
KINDS['owl']['extra'] = beakx(KINDS['owl'], '#ffc04a', '#e8862a', (-.50, -.13, .095, .17, .10, .07)); KINDS['owl']['grip'] = lambda: [[0, 0, 0], [0, 0, V(.72 * 1.02, 0, .74 * .74)]]
# ---- clockwork golem
def box_(P, c, b, r): q = np.abs(P - c) - (np.array(b) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def rob(P): d = box_(P, V(0, .02, .05), V(.52, .44, .42), .22); d = su(d, box_(P, V(0, -.30, -.22), V(.36, .22, .17), .12), .05); return su(d, ell(two(P), V(.235, -.42, .10), V(.225, .10, .215)), .03)
def robp(P): q = two(P); c = np.tile(H('#f5b45c'), (len(P), 1)); c = lay(c, '#e58a58', spot(P, V(0, -.45, -.24), V(.42, .3, .20), .15)); return lay(c, '#7a4a22', spot(q, V(.60, .05, .0), V(.12, .3, .3), .5) * .4)
def robx(root, ex, e, f):
    cu = mat('copper', H('#d8764a'), .25, 1, bump=.1, bscale=20)
    for s in (-1, 1): put(root, 'bolt', lambda P: np.maximum(np.hypot(P[:, 1] - .02, P[:, 2] - .05) - .15, np.abs(P[:, 0] - s * .56) - .06) - .02, (s * .56 - .12, -.2, -.17), (s * .56 + .12, .24, .27), .015, steel2()); sphere('bt', (s * .64, .02, .05), (.05, .07, .07), gold(), root, 24)
    put(root, 'band', lambda P: np.maximum(np.abs(box_(P, V(0, .02, .05), V(.53, .45, .43), .22)) - .02, np.abs(P[:, 2] - .345) - .026) - .004, (-.62, -.54, .25), (.62, .54, .44), .014, cu)
    for x in np.linspace(-.42, .42, 7): sphere('rv', (x, front(f, x, .345) - .03, .345), .020, gold(), root, 16)
    put(root, 'lidk', lambda P: su(np.maximum(ell(P, V(0, .02, .44), V(.36, .32, .16)), .42 - P[:, 2]), cap(P, V(0, .02, .56), V(0, .02, .66), .05, .05), .03), (-.44, -.4, .38), (.44, .44, .76), .017, cu); d = {'sad': -.1, 'wow': .1, 'happy': .06, 'mad': .03}.get(ex, 0); sphere('lamp', (0, .02, .76 + d * .3), (.085, .085, .095), glowm('#ff5a3c' if ex == 'mad' else '#ffe27a', 2.2), root, 32); put(root, 'cage', lambda P: np.abs(np.linalg.norm(P - V(0, .02, .68), axis=1) - .075) - .012, (-.12, -.1, .6), (.12, .14, .70), .010, gold())
    p = bez([(.50, .12, .20), (.86, .14, .16), (.84, .12, .42), (.84, .12, .62)], 14); tube('pipe', p, .055, cu, root); put(root, 'pt', lambda P: np.maximum(np.abs(np.hypot(P[:, 0] - .84, P[:, 1] - .12) - .072) - .016, np.abs(P[:, 2] - .64) - .04) - .004, (.72, 0, .56), (.96, .24, .72), .011, gold()); sm = mat('smoke', (.9, .88, .95), 1, sss=.3, gel=(.55, .2))
    for x, z, r in ((.86, .76, .055), (.92, .88, .075), (.87, 1.02, .05)) if ex not in ('blink', 'sad') else (): sphere('smk', (x, .1, z), r, sm, root, 24)
def robb(K, pose):
    A = pose_arms(pose, .54, .90, 1.0); br = mat('brass', H('#e0963c'), .28, 1, bump=.12, bscale=18); cu = mat('copper', H('#d8764a'), .25, 1, bump=.1, bscale=20)
    bar = lambda P: np.maximum(np.linalg.norm(P[:, :2] * V(1, 1.18), axis=1) - (.44 + .12 * np.cos((P[:, 2] - .62) * 2.6)), np.abs(P[:, 2] - .62) - .38) - .03; en = lambda P: ss(bar(P), np.linalg.norm((P - V(0, -.48, .60)) * V(1, .4, 1), axis=1) - .20, .02); put(None, 'barrel', en, (-.7, -.62, .15), (.7, .62, 1.1), .024, ENAMEL())
    for z in (.30, .94): put(None, 'bnd', lambda P: np.maximum(np.abs(bar(P) - .012) - .022, np.abs(P[:, 2] - z) - .040) - .005, (-.74, -.66, z - .08), (.74, .66, z + .08), .017, br)
    for z in (.30, .94):
        for a in np.linspace(-1.3, 1.3, 9): R = .44 + .12 * math.cos((z - .62) * 2.6) + .075; sphere('rv', (math.sin(a) * R, -math.cos(a) * R / 1.18, z), .024, gold(), None, 16)
    yw = -.485; put(None, 'ring', lambda P: np.hypot(np.hypot(P[:, 0], P[:, 2] - .60) - .205, P[:, 1] - yw) - .035, (-.28, yw - .08, .32), (.28, yw + .08, .88), .013, gold()); sphere('fire', (0, yw + .10, .60), (.19, .08, .19), glowm('#ff7a1a', 1.0), None, 32)
    for x in (-.10, 0, .10): tube('bar', [(x, yw - .015, .60 - math.sqrt(.2 ** 2 - x * x)), (x, yw - .015, .60 + math.sqrt(.2 ** 2 - x * x))], .014, DARK())
    put(None, 'neck', lambda P: np.maximum(np.linalg.norm(P[:, :2], axis=1) - .20 - .02 * np.sin(P[:, 2] * 70), np.abs(P[:, 2] - 1.06) - .12), (-.28, -.28, .9), (.28, .28, 1.22), .014, cu)
    for s, a in zip((-1, 1), A):
        sphere('shb', a[0] + V(0, 0, 0), .19, ENAMEL(), None, 40); put(None, 'shr', lambda P: np.hypot(np.hypot(P[:, 1] - a[0][1], P[:, 2] - a[0][2]) - .175, P[:, 0] - a[0][0] - s * .09) - .022, a[0] - .26, a[0] + .26, .013, gold()); p = np.array([a[0], a[0] * .4 + a[1] * .6, a[1], a[1] * .5 + a[2] * .5, a[2]]); p = np.r_[np.linspace(a[0], a[1], 14), np.linspace(a[1], a[2], 12)[1:]]; tube('at', p, [.075 + .016 * (i % 2) for i in range(len(p))], cu); sphere('el', a[1], .115, br, None, 32); c = a[1] + (a[2] - a[1]) * .72; ax = ax_(a); put(None, 'cuff', lambda P: np.maximum(np.linalg.norm((P - c) - ((P - c) @ ax)[:, None] * ax, axis=1) - .125 - .3 * ((P - c) @ ax), np.abs((P - c) @ ax) - .06) - .012, c - .22, c + .22, .015, ENAMEL())
    hands(K, A, pose, 1.35, m=br, col='#e0963c')
    for s in (-1, 1): tube('leg', [(s * .24, 0, .30), (s * .25, 0, .10)], .09, cu); put(None, 'foot', lambda P: np.maximum(ell(P, V(s * .27, -.12, .04), V(.23, .30, .17)), -P[:, 2]), (s * .27 - .27, -.46, -.03), (s * .27 + .27, .24, .26), .02, br)
def robk():
    g = gold(); tube('ks', [(.30, .5, .86), (.98, .45, .98)], .045, g); put(None, 'key', lambda P: (lambda q: np.maximum(np.minimum(np.abs(np.hypot(q[:, 0] - 1.12, q[:, 2] - 1.16) - .125) - .045, np.abs(np.hypot(q[:, 0] - 1.18, q[:, 2] - .82) - .125) - .045), np.abs(q[:, 1] - .45) - .035) - .012)(P), (.85, .35, .55), (1.45, .56, 1.42), .017, g); sphere('kb', (1.12, .45, .99), .075, g, None, 24)
new('robot', sdf=rob, paint=robp, box=((-.62, -.62, -.50), (.62, .56, .58)), eye=(.235, .10, .190), sink=.45, splay=.02, white='#24122c', smp=36, iris='#38f0ff', pup=.22, glow=5, mz=-.235, mw=.22, mcurve=.7, metal=.7, rough=.30, coat=.4, sss=0, sheen=0, bump=.12, bscale=18, rim='#5a2c18', lid='#f08a50', brow=('#6b3a1c', .034, .14), hand='#e0963c', extra=robx, body=robb, tail=robk, hz=1.52, size=.92, top=(0, -52, .9), proxy=(.5, .44, .42))
KINDS['robot']['grip'] = lambda: pose_arms('hold', .54, .90, 1.0)
# ---- ghost
def gho(P): q = two(P); d = ell(P, V(0, .02, .0), V(.50, .46, .52)); d = su(d, chain(P, bez([(0, .04, .30), (0, .06, .62), (.12, .06, .80), (.34, .04, .74)], 12), [.32 * (1 - i / 11) ** .9 + .035 for i in range(12)]), .14); return su(d, ell(q, V(.24, -.20, -.18), V(.24, .24, .20)), .12) + .006 * np.sin(P[:, 0] * 22) * smoo(-P[:, 2], .2, .5)
def ghop(P): c = np.tile(H('#d8fff0'), (len(P), 1)); c = lay(c, '#7fe8d8', smoo(np.abs(P[:, 2]), .35, .8) * .7); return lay(c, '#ff9ec8', spot(two(P), V(.30, -.40, -.13), V(.11, .3, .08), .5) * .8)
def lantern(c):
    c = np.array(c, float); tube('lh', bez([c, c + V(-.10, -.02, -.03), c + V(-.10, -.02, -.10), c + V(0, -.02, -.12)], 10), .012, gold()); q = c + V(0, -.02, -.30)
    for z in (-.13, .13): put(None, 'lt', lambda P: np.maximum(np.linalg.norm((P - q)[:, :2], axis=1) - .13 + (.3 if z > 0 else -.2) * (P[:, 2] - q[2] - z), np.abs(P[:, 2] - q[2] - z) - .032) - .008, q - .22, q + .24, .012, gold())
    for a in np.linspace(0, 6.283, 7)[:-1]: tube('lb', [q + V(math.sin(a) * .11, math.cos(a) * .11, -.12), q + V(math.sin(a) * .11, math.cos(a) * .11, .12)], .010, gold())
    sphere('lf', q, (.075, .075, .10), glowm('#ffd24a', 3.2), None, 32); sphere('lg', q, (.105, .105, .13), mat('glass', (.8, .95, 1), .03, coat=1, gel=(.05, .30)), None, 32)
def ghob(K, pose):
    A = pose_arms(pose, .34, .98, .92, rest=((.34, -.10, -.18), (.10, -.24, .02))); p = bez([(0, .02, 1.02), (0, .02, .60), (-.05, .02, .16), (.52, .0, .12)], 22); rs = [.36 - .10 * (i / 21) - .22 * (i / 21) ** 2.2 for i in range(22)]; blob(K, lambda P: chain(P, p, rs) + .012 * np.sin(np.arctan2(P[:, 0], -P[:, 1]) * 9) * smoo(-P[:, 2], -.9, -.3), (-.6, -.5, -.05), (.85, .5, 1.4), lambda v: lay(np.tile(H('#d8fff0'), (len(v), 1)), '#4fd8d0', 1 - smoo(v[:, 2], .1, .8)), .026)
    armskin(K, A, .12, .10, '#d8fff0'); hands(K, A, pose, 1.0); cape(1.06, .40, .34, .74, .28, .46, 2.55, 9, rag=.24, trim=False); th = lambda P: np.arctan2(P[:, 0], -P[:, 1])
    sh = lambda P: ell(P, V(0, .02, .86), V(.56, .46, .36)); put(None, 'capelet', lambda P: np.maximum(np.abs(sh(P) - .014 * np.sin(th(P) * 11)) - .022, .74 + .10 * np.abs(np.sin(th(P) * 4.5 + .6)) - P[:, 2]), (-.72, -.62, .55), (.72, .62, 1.3), .022, CLOTH()); scarf(.33, .88, .115, 1.03, tails=()); clasp(-.47, .93, '#ff6ad0', .085); lantern(A[0][2] + V(0, -.10, -.06))
new('ghost', sdf=gho, paint=ghop, box=((-.62, -.58, -.60), (.62, .60, .98)), eye=(.195, .04, .185), sink=.42, mz=-.215, mw=.17, teeth=0, iris='#8a5cff', pup=.52, lid='#a8f0e0', rough=.35, coat=.3, sss=.35, ssc=(.3, 1, .8), sheen=.2, gel=(.80, 1.0), smp=48, brow=('#4fb8b0', .026, .12), hand='#d8fff0', tip='#8ff0e0', body=ghob, hz=1.44, size=.98, top=(2, -48, .9), proxy=(.45, .42, .45))
KINDS['ghost']['grip'] = lambda: pose_arms('hold', .34, .98, .92)
# ---- cactus bandit
def rib(P, n=11, a=.022): return a * np.cos(np.arctan2(P[:, 0], -P[:, 1]) * n)
def cac(P): d = cap(P * V(1, 1.08, 1), V(0, .02, -.40), V(0, .02, .16), .43, .42); d = d - rib(P, 13, .017) * smoo(np.linalg.norm(P[:, :2], axis=1), .10, .3); return su(d, ell(two(P), V(.19, -.32, -.17), V(.20, .14, .15)), .10)
def cacp(P): c = np.tile(H('#6cc04a'), (len(P), 1)); c = lay(c, '#2f8a4a', smoo(-np.cos(np.arctan2(P[:, 0], -P[:, 1]) * 13), .2, 1) * .8 * smoo(np.linalg.norm(P[:, :2], axis=1), .25, .4)); return lay(c, '#ff9a8a', spot(two(P), V(.29, -.40, -.16), V(.10, .3, .07), .5) * .7)
def spines(root, pts):
    m = mat('spine', H('#fff6d8'), .4)
    for c, n in pts:
        c, n = np.array(c), np.array(n); n = n / np.linalg.norm(n); a = np.cross(n, V(0, 0, 1)); a /= np.linalg.norm(a); b = np.cross(n, a)
        for q in range(3): t = q * 2.1 + c[2] * 9; d = n + (a * math.cos(t) + b * math.sin(t)) * .6; tube('sp', [c, c + d * .075], [.0085, .002], m, root)
def cacx(root, ex, e, f):
    pt = []
    for a in np.linspace(-1.45, 1.45, 7):
        for z in (-.42, -.18, .10):
            x = math.sin(a) * .44; 
            if abs(a) < 1.0 and z > -.35: continue
            pt.append(((x, .02 - math.cos(a) * .41, z), (math.sin(a), -math.cos(a), .1)))
    spines(root, pt); t = rotm(-.12, -.09); c = V(0, .04, .30); T = lambda P: (P - c) @ t; hm = mat('felt', rough=.8, attr=True, sheen=.5, bump=.2, bscale=120)
    def g(P): p = T(P); r = np.hypot(p[:, 0], p[:, 1] * 1.1); d = np.maximum(cap(p * V(1, 1.08, 1), V(0, 0, -.1), V(0, 0, .22), .43, .30), -p[:, 2]); d = ss(d, ell(p, V(0, -.05, .56), V(.10, .34, .12)), .08); cu = .30 * smoo(np.abs(p[:, 0]), .45, .95) ** 1.3 - .06 * np.cos(np.arctan2(p[:, 0], p[:, 1]) * 2) * 0; return su(d, np.maximum(np.abs(p[:, 2] - cu) - .02, np.hypot(p[:, 0] / .98, p[:, 1] / .72) * .85 - .85) * .8 - .010, .05)
    put(root, 'hat', g, (-1.10, -.85, .05), (1.10, .95, .98), .023, hm, plain('#a8643a')); put(root, 'hb', lambda P: (lambda p: np.maximum(np.abs(cap(p * V(1, 1.08, 1), V(0, 0, -.1), V(0, 0, .22), .43, .30)) - .024, np.abs(p[:, 2] - .10) - .045))(T(P)) - .005, (-.6, -.6, .2), (.6, .6, .65), .016, lea2())
    b = c + t @ V(.30, -.34, .16)
    for i in range(8): a = i * .785; sphere('pet', b + V(math.sin(a) * .10, -.05, math.cos(a) * .10), (.055, .03, .085), mat('cpet', H('#ff4f9e'), .4, sss=.4), root, 20, (0, a, 0))
    for i in range(6): a = i * 1.047 + .4; sphere('pet2', b + V(math.sin(a) * .055, -.08, math.cos(a) * .055), (.035, .025, .055), mat('cpet2', H('#ffb0d8'), .4, sss=.4), root, 20, (0, a, 0))
    sphere('pc', b + V(0, -.105, 0), .038, mat('pmid', H('#ffd23a'), .5), root, 20)
def cacb(K, pose):
    col = lambda v: cacp(v); f = lambda P: cap(P * V(1, 1.08, 1), V(0, .02, .47), V(0, .02, 1.4), .43, .43) - rib(P, 13, .017); blob(K, f, (-.6, -.6, -.2), (.6, .6, 1.9), col, .028)
    A = {'rest': [((-.40, 0, .74), (-.80, -.04, .66), (-.82, -.08, 1.06)), ((.40, 0, .74), (.80, -.04, .60), (.84, -.10, .92))], 'up': [((-.40, 0, .80), (-.84, -.04, .84), (-.86, -.08, 1.42)), ((.40, 0, .80), (.84, -.04, .84), (.86, -.08, 1.42))], 'hold': [((-.40, 0, .74), (-.80, -.04, .66), (-.82, -.08, 1.06)), ((.40, 0, .74), (.76, -.08, .52), (.78, -.22, .78))]}[pose]
    A = [[np.array(x, float) for x in a] for a in A]
    for a in A:
        p = bez([a[0], a[1] * 1.05 - a[0] * .05, a[1], a[2]], 16); pp = np.r_[np.linspace(a[0], a[1], 8), bez([a[1], a[1] + V(np.sign(a[1][0]) * .06, 0, .02), a[1] + (a[2] - a[1]) * .4, a[2]], 10)[1:]]; put(None, 'arm', lambda P: chain(P, pp, [.155] * len(pp)) - .010 * np.cos(P[:, 0] * 40 + P[:, 1] * 30), pp.min(0) - .22, pp.max(0) + .22, .022, bsk(K), plain('#6cc04a')); s = np.sign(a[1][0])
        spines(None, [(a[1] + V(s * .15, -.04, -.02), (s, -.3, -.2)), (a[1] + V(s * .02, -.15, .02), (0, -1, 0)), ((a[1] + a[2]) / 2 + V(s * .15, -.05, 0), (s, -.4, 0)), ((a[1] + a[2]) / 2 + V(-s * .03, -.16, .04), (0, -1, .1)), (a[2] + V(s * .10, -.10, .10), (s, -.6, .8))])
    th = lambda P: np.arctan2(P[:, 0], -P[:, 1]); 
    pon = lambda P: np.maximum(np.abs(su(ell(P, V(0, .02, .86), V(.62 , .56, .50)), cap(P, V(0, .02, .70), V(0, .02, 1.1), .50, .46), .1) - .02 - .016 * np.sin(th(P) * 9)) - .026, .30 + 1.05 * np.abs(P[:, 0]) * .75 + .012 * np.sign(np.sin(P[:, 0] * 60)) - P[:, 2]); po = lambda P: np.maximum(pon(P), P[:, 2] - 1.24); put(None, 'poncho', po, (-.86, -.78, .2), (.86, .78, 1.3), .022, CLOTH())
    for off in (.10, .20): put(None, 'pb', lambda P: np.maximum(np.maximum(pon(P) - .008, P[:, 2] - 1.24), np.abs(P[:, 2] - .30 - off - 1.05 * np.abs(P[:, 0]) * .75) - .020), (-.86, -.80, .3), (.86, .8, 1.25), .017, gold() if off < .15 else mat('stripe', H('#fff0d0'), .8))
    scarf(.41, .92, .12, 1.08, tails=()); 
    for s in (-1, 1): put(None, 'boot', lambda P: np.maximum(su(ell(P, V(s * .22, -.16, .07), V(.165, .27, .12)), cap(P, V(s * .22, .0, .06), V(s * .22, 0, .30), .14, .15), .05), -P[:, 2]), (s * .22 - .24, -.48, -.03), (s * .22 + .24, .24, .5), .02, lea2()); put(None, 'spur', lambda P: np.maximum(np.abs(np.linalg.norm((P - V(s * .40, .02, .14))[:, [0, 2]], axis=1) - .05) - .014, np.abs(P[:, 1] - .02) - .02), (s * .40 - .1, -.05, .03), (s * .40 + .1, .1, .25), .009, gold())
new('cactus', sdf=cac, paint=cacp, box=((-.56, -.62, -.62), (.56, .56, .66)), eye=(.180, .02, .165), sink=.45, mz=-.235, mw=.18, iris='#7a4a22', lid='#4fa24a', rough=.42, coat=.2, sss=.2, sheen=0, brow=('#24603a', .034, .13), hand='#6cc04a', extra=cacx, body=cacb, nod=0, hz=1.74, size=.88, top=(0, -58, 1), proxy=(.43, .4, .4))
KINDS['cactus']['grip'] = lambda: [[0, 0, 0], [0, 0, V(.78, 0, .78)]]
# ---- slime
def sli(P): q = two(P); d = ell(P, V(0, .02, .0), V(.66, .54, .50)); d = su(d, ell(P, V(0, .02, -.26), V(.74, .56, .24)), .16); d = su(d, cap(P, V(-.46, -.16, -.30), V(-.50, -.20, -.52), .10, .075), .07); d = su(d, cap(P, V(.34, -.32, -.30), V(.36, -.36, -.50), .08, .065), .06); return su(d, cap(P, V(.56, .0, -.30), V(.62, .0, -.50), .09, .07), .06) - .012 * np.sin(P[:, 0] * 7 + 1) * np.sin(P[:, 2] * 8)
def slip(P): c = np.tile(H('#35e6d0'), (len(P), 1)); return lay(c, '#1aa7d8', 1 - smoo(P[:, 2], -.45, .2))
def slix(root, ex, e, f):
    b = mat('bubble2', (.6, 1, .95), .05, coat=1, gel=(.15, .9), emit=(.2, .9, .8), es=.15)
    for x, z, r in ((-.42, .42, .075), (-.24, .55, .10), (.0, .60, .125), (.25, .55, .095), (.42, .43, .07)): sphere('bub', (x, -.06, z), r, b, root, 32)
    for x, y, z, r in ((-.48, -.05, .10, .05), (.50, -.1, .18, .04), (-.36, .1, .30, .035), (.44, .0, -.18, .055), (-.55, -.1, -.22, .035)): sphere('ib', (x, y, z), r, b, root, 24)
    dk = mat('duck', H('#ffd21e'), .3, coat=.6, emit=H('#ffb400'), es=.35); r = rotm(0, .35, .3); c = V(.05, -.04, .345)
    put(root, 'duck', lambda P: (lambda p: su(su(ell(p, V(0, 0, 0), V(.17, .11, .10)), ell(p, V(-.11, 0, .13), V(.09, .085, .085)), .03), cap(p, V(.12, 0, .02), V(.20, 0, .09), .05, .02), .03))((P - c) @ r / .8) * .8, c - .3, c + .32, .013, dk); sphere('db', c + r @ V(-.215, 0, .12) * .8, (.04, .032, .018), mat('duckb', H('#ff7a1e'), .3, coat=.5), root, 20); sphere('de', c + r @ V(-.15, -.075, .16) * .8, .015, DARK(), root, 16)
def slib(K, pose):
    A = pose_arms(pose, .46, .62, .88, rest=((.30, -.10, -.18), (-.02, -.24, -.08))); blob(K, lambda P: np.maximum(su(su(ell(P, V(0, .02, .52), V(.56, .46, .42)), ell(P, V(0, .0, .06), V(.86, .62, .17)), .16), ell(P, V(.62, -.30, .03), V(.24, .18, .08)), .08), -P[:, 2]) - .010 * np.sin(P[:, 0] * 11) * np.sin(P[:, 1] * 9), (-1.0, -.72, -.03), (1.0, .72, 1.05), slip2, .028); vest(lambda P: ell(P, V(0, .02, .54), V(.60, .49, .46)), .24, .98, .10, (-.78, -.70, .12), (.78, .70, 1.05), slope=.30); sleeves(A, .19, .165, .5); armskin(K, A, .13, .11, '#35e6d0'); hands(K, A, pose, 1.2)
    cape(.86, .22, .50, 1.0, .36, .54, 1.8, 11); scarf(.48, .84, .13, .84, tails=()); bw = lambda P: np.maximum(cap(two(P) * V(1, 1, .8), V(.04, 0, .56), V(.27, -.02, .56), .045, .135) , np.abs(P[:, 1]) - .3); y = -.60
    put(None, 'bow', lambda P: (lambda p: np.maximum(cap(two(p), V(.03, 0, 0), V(.27, 0, .0), .05, .15) - .012 * np.sin(np.arctan2(p[:, 2], np.abs(p[:, 0])) * 12), np.abs(p[:, 1]) - .07))((P - V(0, y, .70))), (-.5, y - .12, .48), (.5, y + .12, .92), .016, CLOTH()); clasp(y - .07, .70, '#ffd24a', .075)
slip2 = lambda P: lay(np.tile(H('#35e6d0'), (len(P), 1)), '#1a8fd0', 1 - smoo(P[:, 2], .0, .5))
new('slime', sdf=sli, paint=slip, box=((-.86, -.66, -.66), (.86, .66, .60)), eye=(.215, .06, .200), eyey=-.40, mz=-.215, mw=.24, teeth=0, iris='#ff5ab4', pup=.48, lid='#28cfc4', rough=.08, coat=1, sss=.2, ssc=(.2, 1, .9), sheen=0, gel=(.44, .96), smp=48, brow=('#0f7fa8', .030, .13), hand='#35e6d0', extra=slix, body=slib, hz=1.14, size=.98, top=(0, -52, 1), proxy=(.6, .5, .45))
KINDS['slime']['grip'] = lambda: pose_arms('hold', .46, .62, .88)
# ---- octopus captain
def octo(P): q = two(P); d = ell(P, V(0, .02, -.08), V(.54, .46, .38)); d = su(d, ell(P, V(0, .14, .40), V(.62, .54, .52)), .10); return su(d, ell(q, V(.28, -.20, -.18), V(.27, .26, .20)), .12) - .010 * np.sin(P[:, 0] * 9 + 2) * np.sin(P[:, 2] * 8)
def octp(P): q = two(P); c = np.tile(H('#a63ac0'), (len(P), 1)); c = lay(c, '#6a2494', smoo(P[:, 2], .3, .8)); c = lay(c, '#ff8ad0', spot(q, V(.32, -.40, -.14), V(.13, .3, .09), .5) * .8); return lay(c, '#e07ae0', np.clip(sum(spot(P, V(*a), V(r, r, r), .3) for a, r in (((.42, -.22, .30), .06), ((.50, -.08, .42), .045), ((-.44, -.20, .34), .05), ((-.54, -.02, .22), .06), ((-.36, -.26, .20), .035), ((.55, -.06, .20), .04))), 0, 1) * .8)
def octx(root, ex, e, f):
    t = rotm(-.10, .30); c = V(.20, .06, .74); T = lambda P: (P - c) @ t; hm = mat('capn', rough=.7, attr=True, sheen=.4, bump=.15, bscale=120)
    def g(P): p = T(P); r = np.hypot(p[:, 0], p[:, 1]); th = np.arctan2(p[:, 0], -p[:, 1]); d = np.maximum(ell(p, V(0, 0, .06), V(.36, .35, .32)), -p[:, 2] - .02); W = .62 + .09 * np.cos(th * 3); up = .30 * smoo(r / W, .55, 1.0) * (.55 + .45 * np.cos(th * 3 + math.pi)) + .02; return su(d, np.maximum(np.abs(p[:, 2] - up) - .024, (r - W) * .8), .05)
    put(root, 'tri', g, (-.75, -.80, .40), (1.0, .95, 1.32), .021, hm, lambda v: lay(np.tile(H('#232a4e'), (len(v), 1)), '#ffc94a', smoo(np.hypot(T(v)[:, 0], T(v)[:, 1]) / (.62 + .09 * np.cos(np.arctan2(T(v)[:, 0], -T(v)[:, 1]) * 3)), .945, .955)))
    b = c + t @ V(0, -.42, .17); an = gold(); tube('an', [b + V(0, -.02, .09), b + V(0, -.02, -.10)], .017, an, root); tube('an', [b + V(-.05, -.02, .05), b + V(.05, -.02, .05)], .014, an, root); tube('an', bez([b + V(-.09, -.02, -.04), b + V(-.06, -.02, -.13), b + V(.06, -.02, -.13), b + V(.09, -.02, -.04)], 10), .016, an, root); feather(root, [(-.02, -.10, 1.0), (-.12, -.1, 1.26), (-.42, .0, 1.38), (-.62, .1, 1.18)], .08, '#ff5a4a', '#ffd06a')
def tent(p, r0, r1, seed=0):
    rs = [r0 + (r1 - r0) * (i / (len(p) - 1)) ** .8 for i in range(len(p))]; m = mat('octs', rough=.32, attr=True, coat=.5, sss=.25); put(None, 'ten', lambda P: chain(P, p, rs), p.min(0) - r0 - .05, p.max(0) + r0 + .05, .020, m, lambda v: lay(np.tile(H('#a63ac0'), (len(v), 1)), '#6a2494', smoo(np.sin(v[:, 0] * 23 + v[:, 2] * 19), .5, 1) * .5)); T = np.gradient(p, axis=0)
    for i in range(3, len(p) - 1, 2): t = T[i] / np.linalg.norm(T[i]); n = V(0, -1, -.15) - t * (V(0, -1, -.15) @ t); n /= np.linalg.norm(n); sphere('sk', p[i] + n * rs[i] * .92, (rs[i] * .42, rs[i] * .30, rs[i] * .42), mat('sucker', H('#ffb0dc'), .35, sss=.3, coat=.4), None, 14)
def spiral(a, b, side, turn=1.3, r=.13, n=14): 
    p = bez([a, a + (b - a) * .4 + V(0, 0, -.02), a + (b - a) * .8, b], 12); d = b - p[-3]; th0 = math.atan2(d[2], d[0]); c = b + V(-math.sin(th0), 0, math.cos(th0)) * r * side; q = [c + V(math.cos(th0 - side * math.pi / 2 + side * u * turn * 6.283), 0, math.sin(th0 - side * math.pi / 2 + side * u * turn * 6.283)) * r * (1 - .62 * u) for u in np.linspace(.06, 1, n)]; return np.r_[p, np.array(q)]
def octt(pose, arms=None):
    for x0, x1, y1, z1, sd, r in ((-.22, -.98, .04, .08, 1, .15), (.22, .96, .02, .08, -1, .15), (-.10, -.36, -.40, .07, 1, .13), (.10, .38, -.42, .07, -1, .13), (-.30, -.84, .30, .30, 1, .15), (.30, .86, .30, .32, -1, .15)):
        p = spiral(V(x0, y1 * .3, .34), V(x1, y1, z1), sd, 1.15, .115); tent(p, r, .030)
def octh(pose, arms):
    for i, (s, a) in enumerate(zip((-1, 1), arms)): ax = ax_(a); g = pose == 'hold' and i; p = spiral(a[1] + (a[2] - a[1]) * .5, a[2] + ax * (.02 if g else .10), s * (1 if pose != 'up' else -1), .95, .075 if g else .085, 12); tent(p, .10, .030)
def octe(pose):
    if pose == 'up': return
    for s in (-1, 1):
        put(None, 'ep', lambda P: np.maximum(ell(P, V(s * .43, .0, .80), V(.19, .19, .10)), .78 - P[:, 2]), (s * .43 - .24, -.24, .7), (s * .43 + .24, .24, .95), .015, gold())
        for i in range(9): a = i / 8 * 3.0 - 1.5; q = V(s * (.43 + math.cos(a) * .18), math.sin(a) * .17 - .02, .79); tube('fr', [q, q + V(s * .015, -.01, -.11)], .016, gold())
new('octopus', sdf=octo, paint=octp, box=((-.72, -.56, -.56), (.72, .78, 1.02)), eye=(.225, -.01, .205), sink=.45, mz=-.275, mw=.17, teeth=0, iris='#ffe04a', slit=0, lid='#8a2fa8', rough=.30, coat=.5, sss=.25, sheen=0, brow=('#4a1470', .030, .13), hand='#a63ac0', gem='#ff5a4a', extra=octx, bafter=octe, bextra=octt, hands=octh, feet='none', hz=1.24, fat=.92, bs=(1.0, .88), size=.92, top=(18, -104, .7), pouch=0, proxy=(.55, .45, .42))
KINDS['octopus']['grip'] = lambda: [[0, 0, 0], [0, 0, V(.74, 0, .72 * .88)]]
# ---- unicorn, not quite right
def uni(P): q = two(P); d = ell(P, V(0, .06, .14), V(.48, .48, .46)); d = su(d, ell(q, V(.24, -.06, -.06), V(.26, .32, .28)), .14); d = su(d, cap(P, V(0, -.24, -.06), V(0, -.60, -.22), .28, .27), .12); d = ss(d, ell(q, V(.12, -.85, -.10), V(.045, .10, .032), rotm(0, .5)), .02); e = cone_ear(q, (.36, .08, .40), (.60, .04, .80), .15, .55); return su(d, ss(e, cone_ear(q, (.37, -.02, .42), (.58, -.03, .74), .09, .55), .02), .05)
def unip(P): q = two(P); c = np.tile(H('#dcc8ff'), (len(P), 1)); c = lay(c, '#ffd9ee', spot(P, V(0, -.80, -.24), V(.36, .34, .28), .3)); c = lay(c, '#b795ee', smoo(P[:, 1], .0, .3) * .5); return lay(c, '#ff9cc8', spot(q, V(.48, -.04, .60), V(.11, .10, .18), .4, rotm(0, .5)))
MANE = lambda v: (lambda k: np.where((k < 1)[:, None], H('#ff4fa0'), np.where((k < 2)[:, None], H('#2fd0e0'), H('#ffd23a'))))((np.floor((v[:, 0] * 2.6 + v[:, 2] * 1.3 + v[:, 1] * .8 + 10) * 2.2) % 3))
def tress(root, id, p, r0, r1, L, N, seed=5):
    rs = [r0 + (r1 - r0) * i / (len(p) - 1) for i in range(len(p))]; v, F = isos(lambda P: chain(P, p, rs), p.min(0) - r0 - .05, p.max(0) + r0 + .05, .03); c = MANE(v); mesh('mane', v, F, mat('maneb', rough=.8, attr=True), c * .5, root); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); fur('manef', v, F, c, np.ones(len(v)), mat('manehair', rough=.38, attr=True, sheen=.2, spec=.5), N, lambda P: np.full(len(P), L), lambda P: T[np.linalg.norm(P[:, None] - p[None], axis=2).argmin(1)], root, lift=.5, rad=.0075, clump=1.1, seed=seed, curl=.45)
def unix(root, ex, e, f):
    tress(root, 'a', bez([(.10, -.26, .56), (-.08, .0, .78), (-.30, .10, .62), (-.60, .10, .20)], 14), .17, .13, .26, 20000); tress(root, 'b', bez([(-.52, .08, .30), (-.72, .10, .0), (-.70, .02, -.30), (-.62, -.10, -.56)], 12), .14, .08, .24, 14000, 6); tress(root, 'c', bez([(.06, -.30, .58), (.18, -.40, .52), (.24, -.44, .44), (.30, -.42, .36)], 8), .10, .05, .17, 6000, 7)
    p = bez([(.04, -.30, .54), (.06, -.40, .84), (.14, -.42, 1.06), (.32, -.36, 1.30)], 26); rs = [.115 * (1 - i / 25) + .010 for i in range(26)]; put(root, 'horn', lambda P: (lambda j: chain(P, p, rs) - .012 * np.sin(j * 1.35 + np.arctan2(P[:, 0] - p[j.astype(int), 0], -P[:, 1] + p[j.astype(int), 1])))(np.linalg.norm(P[:, None] - p[None], axis=2).argmin(1).astype(float)), p.min(0) - .15, p.max(0) + .12, .012, mat('uhorn', H('#ffd87a'), .25, .4, coat=.8, emit=H('#ffb84a'), es=.25)); put(root, 'pat', lambda P: np.maximum(np.abs(chain(P, p, rs) - .012) - .012, np.abs(P[:, 2] - .84) - .035), (-.15, -.62, .75), (.35, -.15, .95), .010, mat('tape', H('#ff8ac0'), .7))
    k = e['m'][0]
    if k in ('smile', 'smirk', 'frown'):
        for s in (-1, 1): x = s * .043; z = -.355; y = front(f, x, z + .02); put(root, 'buck', lambda P: box_(P, V(x, y - .004, z - .045), V(.038, .018, .055), .014), (x - .06, y - .05, z - .13), (x + .06, y + .05, z + .04), .008, TEETH())
def hoofs(pose, arms):
    m = mat('hoof', H('#5a3a78'), .3, coat=.6)
    for i, (s, a) in enumerate(zip((-1, 1), arms)): ax = ax_(a); c = a[2]; g = pose == 'hold' and i == 1; put(None, 'fet', lambda P: cap(P, c - ax * .14, c, .10, .105), c - .3, c + .2, .018, mat('unibskin2', H('#dcc8ff'), .6, sss=.12, sheen=.3)); put(None, 'hoof', lambda P: ss(np.maximum(cap(P, c, c + ax * .13, .115, .135), (P - c) @ ax - .14), cap(P, c + ax * .16 + V(0, -.16, 0), c + ax * .16, .025), .02), c - .32, c + .32, .016, m)
def unif(pose):
    m = mat('hoof', H('#5a3a78'), .3, coat=.6)
    for s in (-1, 1): put(None, 'hf', lambda P: np.maximum(np.maximum(cap(P, V(s * .25, -.08, .0), V(s * .25, -.02, .16), .19, .13), P[:, 2] - .15), -P[:, 2]), (s * .25 - .24, -.34, -.03), (s * .25 + .24, .2, .2), .018, m); v, F = isos(lambda P: torus(P, V(s * .25, -.03, .19), .11, .05), (s * .25 - .22, -.25, .1), (s * .25 + .22, .2, .3), .022); fur('ff', v, F, np.tile(H('#fff0ff'), (len(v), 1)), np.ones(len(v)), mat('unicornhair', rough=.42, attr=True, sheen=.15, spec=.35), 9000, lambda P: np.full(len(P), .13), lambda P: np.c_[(P[:, 0] - s * .25) * 3, (P[:, 1] + .03) * 3, np.full(len(P), -.9)], None, lift=.3, rad=.006)
def unit(): tress(None, 't', bez([(.2, .3, .35), (.85, .4, .75), (1.25, .35, .45), (1.10, .3, .02)], 18), .11, .13, .28, 26000)
new('unicorn', sdf=uni, paint=unip, box=((-.76, -1.02, -.66), (.76, .72, .96)), eye=(.262, .13, .215), sink=.45, splay=.22, pup=.27, mz=-.335, mw=.21, iris='#38b8ff', lid='#b795ee', wide=8, brow=('#8a5cc8', .026, .13), hand='#dcc8ff', gem='#ffd24a', extra=unix, hands=hoofs, bafter=unif, feet='none', tail=unit, fur=lambda P: 1 - .9 * spot(two(P), V(.48, -.04, .60), V(.12, .12, .2), .3, rotm(0, .5)), N=70000, len=lambda P: np.full(len(P), .035), comb=comb((0, -.9, -.2)), hz=1.42, fat=1.14, size=.88, top=(-6, -58, .85))
# ---- crystal golem
def rock(P, c, r, seed, n=22, R=None):
    g = np.random.default_rng(seed); N = g.normal(size=(n, 3)); N /= np.linalg.norm(N, axis=1, keepdims=True); q = (P - np.array(c, float)); q = q @ R if R is not None else q; q = q / np.array(r); off = .86 + .14 * g.random(n); return (np.maximum(((q @ N.T) / off).max(1), np.linalg.norm(q, axis=1) / 1.10) - 1) * min(r) * .9
def gol(P): q = P; d = rock(P, (0, .04, .06), (.62, .52, .50), 4, 26); d = np.minimum(d, rock(P, (0, -.14, -.24), (.56, .44, .28), 9, 24)); d = np.minimum(d, rock(P, (0, -.40, .27), (.50, .20, .13), 14, 20)); d = ss(d, ell(two(P), V(.215, -.60, .055), V(.215, .235, .165)), .015); return np.minimum(d, rock(P, (0, -.54, -.03), (.095, .16, .12), 5, 14))
def golp(P): g = np.sin(P[:, 0] * 5 + P[:, 2] * 7) * np.sin(P[:, 1] * 6 + 1); c = np.tile(H('#75809c'), (len(P), 1)); c = lay(c, '#a5aec2', smoo(g, .1, .8) * .7); c = lay(c, '#4c5474', smoo(P[:, 2], .2, .5) * .4); return c
def crys(root, c, d, r, L, col='#4fe0ff'):
    c = np.array(c, float); d = np.array(d, float); d /= np.linalg.norm(d); a = np.cross(d, V(.3, 1, .1)); a /= np.linalg.norm(a); b = np.cross(d, a); v = []; 
    for k, (h, w) in enumerate(((-.1, .8), (L * .68, 1.))):
        for i in range(6): t = i * math.pi / 3; v.append(c + d * h + (a * math.cos(t) + b * math.sin(t)) * r * w)
    v.append(c + d * L); F = []
    for i in range(6): j = (i + 1) % 6; F += [(i, j, 6 + j), (i, 6 + j, 6 + i), (6 + i, 6 + j, 12)]
    m = mat('crys' + col, H(col), .08, coat=1, sss=.3, ssc=(.2, .8, 1), emit=H(col), es=.55); mesh('cr', np.array(v), np.array(F), m, None, root, False)
def golx(root, ex, e, f):
    for c, d, r, L in (((.30, .06, .44), (.45, -.05, 1), .095, .46), ((.12, .10, .48), (.05, 0, 1), .075, .34), ((.46, .10, .32), (1, 0, .75), .07, .32), ((-.36, .08, .44), (-.5, -.1, 1), .06, .24)): crys(root, c, d, r, L)
    moss(root, lambda P: np.maximum(gol(P) - .02, np.maximum(.42 - P[:, 2] - .1 * np.sin(P[:, 0] * 9), P[:, 0] - .10)), (-.6, -.55, .25), (.2, .6, .66), 6000, .06, 8)
def golb(K, pose):
    A = pose_arms(pose, .72, 1.08, 1.15, rest=((.26, -.08, -.40), (-.02, -.20, -.34))); st = bsk(K); ts = golp
    blob(K, lambda P: np.minimum(rock(P, (0, .06, .96), (.74, .46, .42), 21, 26), rock(P, (0, .04, .50), (.52, .42, .34), 22, 24)), (-.85, -.6, .1), (.85, .66, 1.45), ts, .024, sm=False)
    for i, (s, a) in enumerate(zip((-1, 1), A)):
        blob(K, lambda P: rock(P, a[0] + V(s * .06, 0, .02), (.31, .30, .29), 30 + i, 20), a[0] - .42, a[0] + .42, ts, .02, sm=False); m = (a[0] * .35 + a[1] * .65); blob(K, lambda P: rock(P, m, (.17, .17, .22), 33 + i, 18), m - .32, m + .32, ts, .018, sm=False); q = a[1] * .30 + a[2] * .70; blob(K, lambda P: np.minimum(rock(P, a[1] * .55 + a[2] * .45, (.23, .22, .25), 36 + i, 20), rock(P, a[2], (.25, .24, .22), 39 + i, 20)), np.minimum(a[1], a[2]) - .36, np.maximum(a[1], a[2]) + .36, ts, .02, sm=False)
        for u in (-.13, 0., .13): c = a[2] + V(u, -.17, .06 if pose == 'up' else -.05); blob(K, lambda P: rock(P, c, (.075, .10, .10), 50 + int(u * 10), 16), c - .15, c + .15, ts, .014, sm=False)
        blob(K, lambda P: np.maximum(np.minimum(rock(P, (s * .28, .02, .18), (.23, .25, .22), 44 + i, 18), rock(P, (s * .30, -.12, .06), (.27, .32, .15), 46 + i, 20)), -P[:, 2]), (s * .30 - .34, -.52, -.03), (s * .30 + .34, .36, .46), ts, .02, sm=False)
        if s > 0: [crys(None, a[0] + V(*o), d, r, L) for o, d, r, L in (((.10, .02, .22), (.4, 0, 1), .10, .42), ((-.08, .02, .24), (-.1, 0, 1), .075, .30), ((.24, .02, .10), (1, 0, .7), .075, .30))]
    crys(None, A[0][0] + V(-.12, .02, .20), (-.5, 0, 1), .07, .26); th = lambda P: np.arctan2(P[:, 0], -P[:, 1])
    # sash over one shoulder, wide belt cloth and a long tabard
    n = V(.60, .0, .80); n /= np.linalg.norm(n); bd = lambda P: np.minimum(ell(P, V(0, .05, .96), V(.80, .52, .47)), ell(P, V(0, .04, .52), V(.62, .50, .40))); pl = lambda P: (P - V(0, 0, .88)) @ V(-.62, 0, .785)
    put(None, 'sash', lambda P: np.maximum(np.abs(bd(P) - .03) - .035, np.abs(pl(P)) - .17) - .010 * np.sin(pl(P) * 55), (-.95, -.66, .1), (.95, .70, 1.6), .024, CLOTH()); put(None, 'sg', lambda P: np.maximum(np.abs(bd(P) - .05) - .03, np.abs(np.abs(pl(P)) - .175) - .016), (-.95, -.68, .1), (.95, .72, 1.6), .018, gold())
    put(None, 'kilt', lambda P: np.maximum(np.abs(np.linalg.norm(P[:, :2] * V(1, 1.2), axis=1) - .60 - .10 * (.6 - P[:, 2]) - .022 * np.sin(th(P) * 14)) - .024, np.maximum(P[:, 2] - .58, .20 + .02 * np.sin(th(P) * 14) - P[:, 2])), (-.80, -.70, .14), (.80, .70, .64), .022, CLOTH()); put(None, 'blt', lambda P: np.maximum(np.abs(np.linalg.norm(P[:, :2] * V(1, 1.2), axis=1) - .625) - .03, np.abs(P[:, 2] - .57) - .055) - .006, (-.74, -.62, .47), (.74, .62, .67), .018, lea2()); clasp(-.56, .57, '#4fe0ff', .12)
new('golem', sdf=gol, paint=golp, flat=1, eyey=-.33, box=((-.72, -.74, -.60), (.72, .62, .62)), eye=(.215, .055, .155), sink=.62, white='#1c2238', iris='#4fe0ff', pup=.16, glow=5, mz=-.215, mw=.24, mcurve=.6, teeth=0, rim='#2a3150', lid='#5b6684', rough=.75, sss=0, sheen=0, bump=.5, bscale=22, res=.022, brow=('#4c5474', .042, .15), hand='#75809c', extra=golx, body=golb, hz=1.60, size=.95, top=(-6, -46, .9), proxy=(.55, .45, .45))
KINDS['golem']['grip'] = lambda: pose_arms('hold', .72, 1.08, 1.15)
for K in KINDS.values():
    if callable(K.get('grip')): g = K['grip']()[1][2]; K['grip'] = [round(float(g[0]) * 100), round(-float(g[2]) * 100)]
for k, q in dict(troll=20, yeti=18, robot=15, golem=24, slime=14, cactus=15, octopus=11, unicorn=12).items(): KINDS[k]['fist'] = q
# Wide heads: raise the arms out to the sides, where they show.
for k, a in dict(owl=((.86, -.06, .90), (1.12, -.12, 1.30)), axolotl=((.86, -.06, .84), (1.16, -.12, 1.12)), shroom=((.86, -.06, .84), (1.12, -.12, 1.14)), unicorn=((.80, -.06, .94), (1.04, -.12, 1.30))).items(): KINDS[k]['uparm'] = a
