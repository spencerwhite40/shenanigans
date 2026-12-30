# The rest of the costumes: food, animals and things nobody should be. Same body, same poses, same light as suit.py.
# python3 tools/art/suits2.py OUT face.json name[,name] [layer,layer] [--samples 24] [--ppu 190]
from suit import *; import suit as S
PL = PLUSH; vinyl = lambda: mat('vinyl', (.50, .50, .50), .34, 0, coat=.45, bump=.04, bscale=14, cloth=True); GL = lambda n, c, r=.35, coat=.5: mat(n, H(c), r, 0, coat=coat, bump=.05, bscale=14); WHITE = lambda: GL('white', '#fffdf5', .2, 1)
def hood(name, f, lo, hi, m=PLUSH): HOOD[name] = (f, lo, hi, m)
def over(root, name, f, area, lo, hi, m, t=.016, h=.018): put(root, name, lambda P: np.maximum(np.maximum(np.abs(f(P)) - t, area(P)), -hole(P) * 0 + (.985 - np.sqrt((P[:, 0] / (RX + .06)) ** 2 + ((P[:, 2] - CZ) / (RZ + .06)) ** 2)) * RX), lo, hi, h, m)
ball = lambda root, c, r, m: sphere('b', c, r, m, root)
def eyes(root, x, y, z, r=.075, m=None):
    for s in (-1, 1): sphere('ey', (s * x, y, z), r, m or DARK(), root); sphere('eg', (s * x - .02, y - r * .92, z + r * .35), r * .26, WHITE(), root)
def fib(n): i = np.arange(n) + .5; a = np.arccos(1 - 2 * i / n); b = math.pi * (1 + 5 ** .5) * i; return np.c_[np.cos(b) * np.sin(a), np.sin(b) * np.sin(a), np.cos(a)]
ringed = lambda d, P, k=.14: su(d, ring(P, .105), k)
def flap(root, name, pts, w, t, m, h=.02): # a flat, bent strip
    p = bez(pts, 14); L = np.linspace(.6, 1, 14) if False else [w * math.sin(math.pi * (.18 + .74 * i / 13)) for i in range(14)]; put(root, name, lambda P: np.min(np.stack([ell(P, p[i], V(L[i], t + L[i] * .25, t + L[i] * .55)) for i in range(14)]), 0), p.min(0) - w - .05, p.max(0) + w + .05, h, m)
# ---- food
dog = lambda P: ringed(cap(P * V(1, 1.12, 1), V(0, .24, -.32), V(0, .24, .60), .80, .74), P); BUN = lambda: tint('bun', '#e9b872')
hood('hotdog', dog, (-1.05, -.75, -1.2), (1.05, 1.1, 1.42), lambda: GL('sausage', '#c4452c', .38, .4))
@suit
def hotdog(root):
    for s in (-1, 1): put(root, 'bun', lambda P: su(cap(P * V(1, .9, 1), V(s * .80, .20, -.52), V(s * .84, .20, .62), .40, .36), cap(P, V(s * .92, .3, -.4), V(s * .92, .3, .5), .36, .34), .1), (min(s * .3, s * 1.4), -.35, -1.05), (max(s * .3, s * 1.4), .85, 1.1), .026, PL())
    p = [V(.30 * math.sin(t * 2.9) * (1 - t / 9), 0, .80 + t * .125) for t in np.linspace(0, 4.4, 34)]; p = [V(q[0], front(dog, q[0], q[2]) - .02, q[2]) for q in p if q[2] < 1.33]; tube('mus', p, .052, GL('mustard', '#ffd21f', .3), root)
batter = lambda P: ringed(cap(P * V(1, 1.12, 1), V(0, .24, -.34), V(0, .24, .52), .86, .70), P) + .008 * np.sin(P[:, 0] * 17 + 2 * np.sin(P[:, 2] * 9)) * np.sin(P[:, 2] * 15 + P[:, 1] * 11)
hood('corndog', batter, (-1.05, -.75, -1.25), (1.05, 1.1, 1.32), lambda: mat('batter', H('#dd9a3c'), .55, sss=.1, bump=.5, bscale=60))
@suit
def corndog(root):
    put(root, 'stick', lambda P: cap(P, V(0, .22, 1.0), V(0, .22, 1.44), .075, .07), (-.12, .1, .95), (.12, .4, 1.54), .014, mat('wood', H('#e8c998'), .6, bump=.3, bscale=40))
    p = [V(.42 * math.sin(t * 2.6) * (1 - t / 7), 0, .74 + t * .115) for t in np.linspace(0, 3.9, 36)]; p = [V(q[0], front(batter, q[0], q[2]) - .025, q[2]) for q in p]; tube('ket', p, .062, vinyl(), root)
def fold(y, r): return lambda P: (lambda q: np.maximum(np.maximum(np.linalg.norm(q[:, [0, 2]] * V(1, 1.0), axis=1) - r, np.abs(q[:, 1] - y - .10 * np.maximum(0, .5 - q[:, 2])) - .055), -.42 - q[:, 2]) - .045)(P - V(0, 0, -.06))
tac = lambda P: ringed(su(ell(P, V(0, .22, -.06), V(.92, .66, .88)), fold(.02, 1.18)(P), .10), P)
hood('taco', tac, (-1.35, -.75, -1.0), (1.35, 1.0, 1.25))
@suit
def taco(root):
    put(root, 'backs', fold(.58, 1.26), (-1.4, .35, -.6), (1.4, .85, 1.32), .026, PL()); g = np.random.default_rng(4)
    for i in range(17): a = math.pi * (.04 + .92 * i / 16); c = V(math.cos(a) * 1.16, .22 + .10 * (i % 2), -.06 + math.sin(a) * 1.18); put(root, 'let', lambda P: ell(P, c, V(.15, .10, .13)) + .022 * np.sin((P[:, 0] + P[:, 2]) * 34 + i), c - .25, c + .25, .018, tint('lettuce', '#6fd03c'))
    for i in range(7): a = math.pi * (.12 + .76 * (i + .3) / 7); c = V(math.cos(a) * 1.20, .40, -.06 + math.sin(a) * 1.24); put(root, 'tom', lambda P: S.box_(P, c, V(.085, .07, .085), .03), c - .2, c + .2, .016, GL('tomato', '#f0402c'))
    for i in range(12): a = math.pi * (.06 + .88 * (i + .6) / 12); c = V(math.cos(a) * 1.15, .13, -.06 + math.sin(a) * 1.17); d = V(math.cos(a + 1.1), -.1, math.sin(a + 1.1)) * .12; put(root, 'chz', lambda P: cap(P, c - d, c + d, .034), c - .25, c + .25, .014, GL('cheddar', '#ffb21f'))
bp = bez([(0, .24, .40), (-.02, .26, .85), (.06, .26, 1.05), (.34, .24, 1.20)], 14); br = [.66 * (1 - (i / 13) ** 1.0) + .11 for i in range(14)]
ban = lambda P: ringed(su(ell(P, V(0, .22, -.04), V(.90, .70, .94)), chain(P, bp, br), .20), P) - .022 * np.cos(np.arctan2(P[:, 0] - .05, -P[:, 1] + .24) * 5) * smoo(np.linalg.norm(P[:, :2] - V(0, .24), axis=1), .08, .4)
hood('banana', ban, (-1.05, -.75, -1.05), (1.05, 1.1, 1.62))
@suit
def banana(root):
    put(root, 'tip', lambda P: cap(P, bp[-1] - V(.03, 0, .02), bp[-1] + V(.05, 0, .07), .145, .11), bp[-1] - .3, bp[-1] + .3, .016, mat('btip', H('#5a3a1c'), .7, bump=.4, bscale=30))
    for a, b in ((-1, .0), (1, .0), (-.38, -.24), (.42, -.24)):
        P0 = [V(a * .42, -.30 + b * .2, -.72), V(a * .80, -.62 + b * .2, -.80), V(a * 1.05, -.62 + b, -1.02), V(a * 1.10, -.46 + b, -1.32)]; flap(root, 'peel', P0, .20, .03, PL()); flap(root, 'in', [q + V(-.015 * np.sign(a), -.045, .035) for q in P0], .155, .025, tint('pith', '#fff3c9'))
pk = lambda P: ringed(cap(P * V(1, 1.1, 1), V(0, .24, -.36), V(.05, .24, .58), .82, .66), P)
BP = [(x * V(.90, .80, 1.05) + V(0, .22, .12)) for x in fib(74)]
hood('pickle', pk, (-1.05, -.75, -1.3), (1.05, 1.1, 1.34), vinyl)
@suit
def pickle(root):
    P0 = np.array([q for q in BP if q[1] < .55 and (abs(q[0]) / (RX + .20)) ** 2 + ((q[2] - CZ) / (RZ + .20)) ** 2 > 1]); n = 0
    for q in P0:
        for _ in range(12): e = 1e-3; d = pk(q[None])[0]; g = np.array([pk((q + e * np.eye(3)[k])[None])[0] - d for k in range(3)]) / e; q = q - g * d
        r = .055 + .035 * ((n * 7) % 5) / 5; n += 1; sphere('wart', q, r, vinyl(), root, 20)
    p = bez([(.05, .22, 1.20), (.06, .22, 1.36), (.16, .16, 1.44), (.24, .10, 1.36)], 12); tube('stem', p, [.075 - .03 * i / 11 for i in range(12)], tint('stem', '#4f8a2a'), root)
def tri(P): z = P[:, 2]; w = np.clip(1.16 * (z + 1.62) / 2.55, .02, 9); return np.maximum(np.maximum((np.abs(P[:, 0]) - w) * .91, np.abs(P[:, 1] - .02) - .13), np.maximum(z - .92, -1.30 - z)) - .06
piz = lambda P: ringed(su(tri(P), ell(P, V(0, .30, -.02), V(.80, .60, .80)), .10), P)
hood('pizza', piz, (-1.35, -.75, -1.45), (1.35, 1.0, 1.05), lambda: GL('cheese', '#ffc64a', .4, .3))
@suit
def pizza(root):
    put(root, 'crust', lambda P: cap(P * V(1, .9, 1), V(-1.02, .0, .98), V(1.02, .0, .98), .22) + .012 * np.sin(P[:, 0] * 13) * np.sin(P[:, 1] * 11), (-1.35, -.4, .7), (1.35, .4, 1.28), .022, mat('crust', H('#c07a34'), .7, bump=.7, bscale=22))
    for x, z, r in ((-.80, .60, .19), (.78, .64, .18), (.02, .80, .13), (-.62, -.48, .10), (.60, -.44, .10), (.02, -1.02, .16)): y = front(piz, x, z); put(root, 'pep', lambda P: np.maximum(np.linalg.norm((P - V(x, y, z))[:, [0, 2]], axis=1) - r, np.abs(P[:, 1] - y) - .035) - .02, V(x, y, z) - .3, V(x, y, z) + .3, .015, vinyl())
    for x, z in ((-.42, .78), (.46, .80), (-.95, .72), (.36, -.92)): y = front(piz, x, z); sphere('ol', (x, y - .01, z), (.055, .03, .055), GL('olive', '#3a4a22'), root, 20)
av = lambda P: ringed(su(ell(P, V(0, .22, -.20), V(1.00, .74, .84)), ell(P, V(0, .22, .72), V(.58, .52, .66)), .34), P)
av2 = lambda P: su(ell(P * V(1, 0, 1), V(0, 0, -.18), V(.88, 1, .74)), ell(P * V(1, 0, 1), V(0, 0, .70), V(.44, 1, .54)), .34)
hood('avocado', av, (-1.1, -.78, -1.15), (1.1, 1.05, 1.45), lambda: mat('avskin', (.50, .50, .50), .55, 0, coat=.2, bump=.9, bscale=38, cloth=True))
@suit
def avocado(root): over(root, 'flesh', av, lambda P: np.maximum(av2(P), P[:, 1] - .16), (-1., -.78, -1.05), (1., .2, 1.35), mat('flesh', H('#e6ef9c'), .5, sss=.2, bump=.1, bscale=9), .024) 
def pit(f, pose, arms): sphere('pit', (0, front(f, 0, .46) + .05, .47), (.25, .17, .27), GL('pit', '#7a4420', .3, .7))
BODY['avocado'] = pit; TRIM['avocado'] = lambda: tint('fl2', '#e6ef9c')
# ---- animals
@suit
def lobster(root):
    eyes(root, .42, -.30, 1.10, .13)
    for s in (-1, 1): put(root, 'stalk', lambda P: cap(P, V(s * .36, -.10, .82), V(s * .42, -.24, 1.03), .11, .085), (min(s * .15, s * .6), -.5, .6), (max(s * .15, s * .6), .1, 1.2), .016, PL()); tube('ant', bez([(s * .18, -.35, .86), (s * .40, -.60, 1.40), (s * 1.15, -.5, 1.62), (s * 1.42, -.4, .92)], 26), [.040 - .024 * i / 25 for i in range(26)], PL(), root); tube('ant2', bez([(s * .10, -.42, .82), (s * .15, -.62, 1.10), (s * .30, -.62, 1.28), (s * .44, -.6, 1.30)], 14), [.026 - .012 * i / 13 for i in range(14)], PL(), root)
    put(root, 'nose', lambda P: cap(P * V(1, .8, 1), V(0, .0, .92), V(0, -.42, .98), .13, .03), (-.2, -.7, .7), (.2, .25, 1.15), .016, PL())
def claw(c, ax, s):
    if ax[2] < .3: ax = V(s * .62, -.25, .74); ax /= np.linalg.norm(ax); c = c + V(s * .10, -.08, .04)  # hanging claws point up and out
    k = 1.45
    up = V(0, 0, 1) if abs(ax[2]) < .8 else V(s, 0, 0); sd = np.cross(ax, V(0, -1, 0)); sd /= np.linalg.norm(sd) + 1e-9; sd *= s
    f = lambda P: su(ell(P, c + ax * .06, V(.17, .13, .17)), su(cap(P, c + ax * .12 + sd * .05, c + ax * .40 + sd * .015, .135, .030), cap(P, c + ax * .10 - sd * .09, c + ax * .30 - sd * .10, .075, .022), .02), .05); put(None, 'claw', lambda P: (lambda Q: ss(f(Q), cap(Q, c + ax * .20 - sd * .035, c + ax * .55 - sd * .055, .012, .075), .02) * k)(c + (P - c) / k), c - .85, c + .85, .02, PL())
MITT['lobster'] = claw
def shellbands(f, pose, arms):
    for z in (.26, .44, .62): put(None, 'band', lambda P: np.maximum(np.maximum(np.abs(f(P)) - .035, np.abs(P[:, 2] - z) - .062), np.maximum(P[:, 1] + .05, np.abs(P[:, 0]) - .40)) - .01, (-.55, -.6, z - .14), (.55, .1, z + .14), .016, PL())
BODY['lobster'] = shellbands
def lobtail():
    p = bez([V(.05, .30, .30), V(.35, .62, .14), V(.70, .55, .16), V(.86, .45, .42)], 9); r = [.24 - .012 * i for i in range(9)]; put(None, 'tail', lambda P: chain(P, p, r) + .02 * np.sin(np.linalg.norm(P - p[0], axis=1) * 34), (-.3, 0, -.05), (1.25, .95, .8), .02, PL()); e = p[-1]
    for a in (-.9, -.45, 0, .45, .9): d = V(math.sin(a) * .30 + .06, -.02, math.cos(a) * .30); put(None, 'fan', lambda P: ell(P, e + d * .8, V(.115, .06, .19), rotm(0, a, 0)), e - .1 + np.minimum(d, 0) * 1.6 - .2, e + .1 + np.maximum(d, 0) * 1.6 + .2, .017, PL())
TAILS['lobster'] = lobtail
@suit
def cow(root):
    pink = tint('pink', '#ffb7a8'); hn = GL('hornc', '#f3e3bf', .4, .3)
    for c, r in ((V(-.78, -.12, .42), V(.36, .5, .34)), (V(.34, -.1, .92), V(.30, .5, .26)), (V(.90, .0, -.18), V(.30, .5, .34)), (V(-.62, -.2, -.72), V(.34, .5, .26))): over(root, 'spot', shell, lambda P: ell(P, c, r) + .03 * np.sin(P[:, 0] * 14) * np.sin(P[:, 2] * 12), c - r - .1, c + r + .1, CREAM(), .02)
    for s in (-1, 1):
        put(root, 'horn', lambda P: chain(P, bez([(s * .44, .10, .86), (s * .60, .06, 1.02), (s * .72, .02, 1.12), (s * .66, .0, 1.34)], 9), [.12 - .010 * i for i in range(9)]), (min(s * .25, s * .95), -.2, .7), (max(s * .25, s * .95), .3, 1.45), .017, hn)
        put(root, 'ear', lambda P: ell(P, V(s * 1.02, .06, .60), V(.30, .09, .16), rotm(0, s * .35, 0)), (min(s * .6, s * 1.45), -.15, .3), (max(s * .6, s * 1.45), .3, .95), .018, PL()); put(root, 'ein', lambda P: ell(P, V(s * 1.04, -.02, .59), V(.21, .05, .09), rotm(0, s * .35, 0)), (min(s * .7, s * 1.4), -.12, .4), (max(s * .7, s * 1.4), .1, .8), .016, pink)
        sphere('nos', (s * .12, -.585, .70), (.045, .03, .06), GL('nos', '#b5565a'), root, 20)
    put(root, 'muz', lambda P: ell(P, V(0, -.40, .70), V(.33, .19, .16)), (-.45, -.7, .45), (.45, -.1, .95), .016, pink); eyes(root, .34, -.33, .90, .068)
def bell(f, pose, arms):
    y = front(f, 0, .74) - .06; put(None, 'bell', lambda P: su(cap(P, V(0, y, .80), V(0, y, .70), .07, .11), np.maximum(torus(P, V(0, y, .655), .10, .03), -9), .03), (-.25, y - .3, .5), (.25, y + .3, .95), .012, gold())
BODY['cow'] = bell
def cowtail(): p = bez([V(.20, .36, .44), V(.62, .60, .30), V(.92, .5, .52), V(.86, .42, .84)], 14); tube('tl', p, .045, PL()); put(None, 'tuft', lambda P: cap(P, p[-1], p[-1] + V(-.04, 0, .16), .105, .03), p[-1] - .3, p[-1] + .35, .016, CREAM())
TAILS['cow'] = cowtail
@suit
def bee(root):
    dk = tint('stripe', '#2b2024')
    for z in (.62, .16, -.32, -.76): over(root, 'st', shell, lambda P: np.abs(P[:, 2] - z) - (.105 if z != .62 else .075), (-1.1, -.75, z - .2), (1.1, 1.08, z + .2), dk, .02)
    for s in (-1, 1): tube('an', bez([(s * .26, -.05, .92), (s * .32, -.15, 1.20), (s * .46, -.25, 1.34), (s * .60, -.3, 1.32)], 14), .032, dk, root); sphere('ab', (s * .62, -.31, 1.32), .105, PL(), root)
    eyes(root, .34, -.34, .845, .07)
def beeb(f, pose, arms):
    for z in (.30, .58): put(None, 'bs', lambda P: np.maximum(np.maximum(np.abs(f(P)) - .02, np.abs(P[:, 2] - z) - .065), np.abs(P[:, 0]) - .46), (-.55, -.6, z - .12), (.55, .6, z + .12), .016, tint('stripe', '#2b2024'))
BODY['bee'] = beeb; TRIM['bee'] = None
def wingsb():
    w = mat('wing', H('#dff4ff'), .15, coat=.8, sss=.1, emit=H('#bfe6ff'), es=.12)
    for s in (-1, 1): put(None, 'w1', lambda P: ell(P, V(s * .92, .55, 1.02), V(.50, .05, .27), rotm(0, -s * .45, 0)), (min(0, s * 1.6), .4, .5), (max(0, s * 1.6), .7, 1.6), .02, w); put(None, 'w2', lambda P: ell(P, V(s * .78, .52, .62), V(.36, .045, .20), rotm(0, s * .25, 0)), (min(0, s * 1.3), .4, .3), (max(0, s * 1.3), .7, .95), .02, w)
    put(None, 'sting', lambda P: cap(P, V(.30, .40, .26), V(.62, .52, .14), .12, .012), (.1, .2, 0), (.75, .75, .5), .016, tint('stripe', '#2b2024'))
TAILS['bee'] = wingsb
@suit
def sloth(root):
    dk = tint('mask', '#5a4030'); fm = tint('fm', '#f3dfbf'); over(root, 'mask', shell, lambda P: (np.sqrt((P[:, 0] / .92) ** 2 + ((P[:, 2] + .02) / .90) ** 2) - 1) * .8, (-1.05, -.75, -1.), (1.05, .3, 1.), fm, .018)
    for s in (-1, 1): over(root, 'eyep', shell, lambda P: cap(P * V(1, .2, 1), V(s * .70, 0, .22), V(s * .92, 0, -.24), .13, .10), (min(s * .4, s * 1.1), -.6, -.5), (max(s * .4, s * 1.1), .3, .5), dk, .03)
    for i, (x, l) in enumerate(((-.30, .10), (-.12, .20), (.08, .24), (.26, .16))): c = V(x, -.02, .90); put(root, 'hair', lambda P: cap(P, c, c + V(.16, -.10, l), .13, .055), c - .2, c + V(.4, .2, .6), .018, PL())
    put(root, 'nz', lambda P: ell(P, V(0, -.42, .70), V(.115, .07, .07)), (-.2, -.55, .55), (.2, -.25, .85), .012, DARK())
    for s in (-1, 1): tube('slp', [V(s * .36 + .10 * math.cos(a), -.375 + .10 * abs(math.cos(a)) * .3, .80 + .05 * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi, 12)], .018, DARK(), root)
def slothclaw(c, ax, s):
    sd = np.cross(ax, V(0, -1, 0)); sd /= np.linalg.norm(sd) + 1e-9; put(None, 'mt', lambda P: ell(P, c + ax * .02, V(.14, .12, .14)), c - .25, c + .25, .016, PL())
    for u in (-.075, 0, .075): put(None, 'cl', lambda P: chain(P, [c + sd * u + ax * .08, c + sd * u + ax * .20 + V(0, -.05, 0), c + sd * u + ax * .30 + V(0, -.03, 0)], [.040, .034, .012]), c - .45, c + .45, .012, mat('claw', H('#fff6e0'), .35, coat=.5))
MITT['sloth'] = slothclaw
@suit
def flamingo(root):
    p = bez([(-.10, .10, .78), (-.62, .10, 1.10), (-.30, .10, 1.62), (.10, .06, 1.38)], 18); put(root, 'neck', lambda P: su(chain(P, p, [.15 - .05 * min(1, i / 9) for i in range(18)]), ell(P, V(.14, .04, 1.36), V(.18, .15, .155)), .06), (-.7, -.25, .6), (.45, .4, 1.62), .018, PL())
    put(root, 'bk', lambda P: chain(P, [V(.27, .02, 1.35), V(.42, .0, 1.31), V(.47, .0, 1.20)], [.095, .078, .055]), (.1, -.2, 1.0), (.65, .2, 1.5), .014, GL('beakw', '#fff0dc')); put(root, 'bt', lambda P: chain(P, [V(.475, .0, 1.205), V(.46, .0, 1.10)], [.062, .02]), (.35, -.15, 1.), (.6, .15, 1.3), .012, DARK()); sphere('fe', (.18, -.10, 1.40), .032, DARK(), root, 20)
    for s in (-1, 1):
        for i, a in enumerate((.35, .0, -.35)): c = V(s * .90, .10, .10 + a * .9); d = V(s * (.30 - .05 * i), .06, -.12 - .10 * i); put(root, 'fth', lambda P: cap(P * V(1, 1.6, 1), c * V(1, 1.6, 1), (c + d) * V(1, 1.6, 1), .16, .06), np.minimum(c, c + d) - .22, np.maximum(c, c + d) + .22, .02, PL())
def ftail():
    for a in (.1, .5, .9): b = V(.28, .42, .42); e = b + V(math.cos(a) * .46, .08, math.sin(a) * .44); put(None, 'tf', lambda P: cap(P, b, e, .10, .06), np.minimum(b, e) - .15, np.maximum(b, e) + .15, .02, PL())
TAILS['flamingo'] = ftail
RB = ['#ff5a6e', '#ff9d3c', '#ffd93c', '#63d96b', '#4ab8ff', '#a970ff']
@suit
def unicorn(root):
    p = bez([(0, -.08, .90), (0, -.16, 1.06), (0, -.22, 1.24), (0, -.26, 1.43)], 14); rs = [.135 * (1 - i / 14) + .012 for i in range(14)]; put(root, 'horn', lambda P: chain(P, p, rs) - .016 * np.sin(P[:, 2] * 46 + np.arctan2(P[:, 0], -P[:, 1] - .15)), (-.25, -.5, .8), (.25, .2, 1.62), .013, mat('hgold', H('#ffcf5a'), .25, .6, coat=.6))
    f = lambda P: ss(ell(P, V(.56, .10, .98), V(.15, .10, .27), rotm(0, .30, 0)), ell(P, V(.56, .0, .97), V(.09, .07, .18), rotm(0, .30, 0)), .03); pair(root, 'ear', f, (.3, -.1, .6), (.85, .3, 1.35), .018, PL()); pair(root, 'ei', lambda P: ell(P, V(.56, .055, .97), V(.09, .04, .18), rotm(0, .30, 0)), (.4, -.02, .7), (.75, .15, 1.25), .015, tint('pink', '#ffb7a8'))
    for i, c in enumerate(RB):
        a = .30 + i * .30; b = V(-.18 - .82 * math.sin(a * .82), -.10, .98 * math.cos(a * .85) + .06); e = b + V(-.22 - .03 * i, -.10, -.34 - .03 * i); q = bez([b + V(.12, .1, .06), b + V(-.12, -.08, .06), e + V(-.10, 0, .22), e], 10); put(root, 'mane', lambda P: chain(P, q, [.15 - .010 * j for j in range(10)]), q.min(0) - .2, q.max(0) + .2, .02, tint('rb%d' % i, c))
    for i, c in enumerate(RB[:4]): q = bez([V(.16 * i - .10, .0, .98 - .03 * i), V(.14 * i - .02, -.25, 1.10 - .03 * i), V(.16 * i + .08, -.38, .98 - .05 * i), V(.16 * i + .14, -.38, .80 - .06 * i)], 9); put(root, 'bang', lambda P: chain(P, q, [.095 - .007 * j for j in range(9)]), q.min(0) - .13, q.max(0) + .13, .017, tint('rb%d' % i, c))
def utail():
    for i, c in enumerate(RB[:5]): q = bez([V(.20, .38, .40), V(.50 + .05 * i, .62, .62 - .10 * i), V(.86 + .02 * i, .5, .56 - .16 * i), V(1.0 - .04 * i, .42, .24 - .05 * i)], 10); put(None, 'ut', lambda P: chain(P, q, [.09 - .006 * j for j in range(10)]), q.min(0) - .13, q.max(0) + .13, .018, tint('rb%d' % i, c))
TAILS['unicorn'] = utail
@suit
def duck(root):
    bill = GL('bill', '#ff9a1f', .3, .7); put(root, 'bill', lambda P: su(ell(P, V(0, -.50, .72), V(.36, .30, .062)), ell(P, V(0, -.36, .75), V(.26, .20, .12)), .08), (-.5, -.95, .5), (.5, -.1, .95), .014, bill); eyes(root, .40, -.28, .88, .085)
    put(root, 'tuft', lambda P: np.minimum(chain(P, bez([(0, .10, .92), (.02, .08, 1.18), (.16, .02, 1.28), (.22, .0, 1.16)], 9), [.09 - .007 * i for i in range(9)]), chain(P, bez([(0, .12, .92), (-.04, .10, 1.12), (-.14, .06, 1.20), (-.20, .04, 1.12)], 9), [.075 - .006 * i for i in range(9)])), (-.35, -.15, .8), (.4, .3, 1.42), .016, vinyl())
hood('duck', shell, (-1.05, -.72, -.98), (1.05, 1.08, 1.06), vinyl)
TAILS['duck'] = lambda: put(None, 'dt', lambda P: chain(P, bez([V(.10, .34, .34), V(.46, .6, .26), V(.72, .52, .40), V(.80, .46, .70)], 10), [.20 - .016 * i for i in range(10)]), (-.2, .05, 0), (1.1, .95, .95), .02, vinyl())
# ---- things
@suit
def toilet(root):
    por = GL('porc', '#f6f8fb', .12, 1); put(root, 'tank', lambda P: S.box_(P, V(0, .92, .52), V(.80, .22, .60), .09), (-1.0, .6, -.2), (1.0, 1.25, 1.25), .026, por); put(root, 'tlid', lambda P: S.box_(P, V(0, .92, 1.17), V(.87, .27, .065), .05), (-1.0, .55, 1.02), (1.0, 1.3, 1.32), .02, por); put(root, 'hand', lambda P: su(cap(P, V(-.60, .66, .98), V(-.60, .60, .98), .05), cap(P, V(-.60, .60, .98), V(-.36, .58, .94), .035, .045), .02), (-.75, .45, .8), (-.2, .8, 1.1), .012, steel())
    lid_ = lambda P: np.maximum(np.sqrt((P[:, 0] / .74) ** 2 + ((P[:, 2] - .72) / .70) ** 2) * .73 - .73, np.abs(P[:, 1] - .46) - .045) - .03; put(root, 'lid', lid_, (-.95, .3, -.1), (.95, .62, 1.66), .022, vinyl())
    r2 = np.c_[R_[:, 0] * 1.20, R_[:, 1] - .045, (R_[:, 2] - CZ) * 1.18 + CZ]; put(root, 'seat', lambda P: np.min(np.stack([cap(P * V(1, 1.5, 1), r2[i] * V(1, 1.5, 1), r2[(i + 1) % 64] * V(1, 1.5, 1), .125) for i in range(64)]), 0), (-1.0, -.75, -1.0), (1.0, .15, 1.0), .02, vinyl())
hood('toilet', lambda P: su(ell(P, V(0, .20, -.06), V(.99, .68, .94)), ring(P, .105), .14), (-1.1, -.72, -1.1), (1.1, 1.0, 1.0), lambda: GL('porc', '#f6f8fb', .12, 1)); CUFF['toilet'] = lambda: GL('water', '#8fdcff', .1, 1)
def roll(f, pose, arms): y = front(f, 0, .5) - .10; put(None, 'tp', lambda P: np.maximum(np.maximum(np.linalg.norm(P[:, 1:] - V(y, .56), axis=1) - .15, .045 - np.linalg.norm(P[:, 1:] - V(y, .56), axis=1)), np.abs(P[:, 0]) - .17) - .01, (-.25, y - .25, .3), (.25, y + .25, .8), .012, tint('paper', '#ffffff')); put(None, 'tps', lambda P: S.box_(P, V(0, y - .145, .36), V(.165, .010, .20), .008), (-.25, y - .25, .08), (.25, y, .62), .012, tint('paper', '#ffffff'))
BODY['toilet'] = roll
ribs = lambda P: .030 * np.cos(np.arctan2(P[:, 0], -P[:, 1] + .22) * 14) * smoo(np.linalg.norm(P[:, :2] - V(0, .22), axis=1), .10, .45)
cacf = lambda P: ringed(cap(P * V(1, 1.12, 1), V(0, .25, -.34), V(0, .25, .42), .86, .80) - ribs(P), P)
hood('cactus', cacf, (-1.1, -.78, -1.3), (1.1, 1.15, 1.32))
@suit
def cactus(root):
    for s, z, u in ((1, .10, .52), (-1, -.16, .46)):
        p = [V(s * .74, .22, z), V(s * 1.16, .16, z + .02), V(s * 1.22, .14, z + .18), V(s * 1.22, .14, z + u)]; put(root, 'arm', lambda P: chain(P, p, [.17, .18, .18, .165]) - .012 * np.cos(np.arctan2(P[:, 0] - s * 1.22, -P[:, 1] + .14) * 9), (min(s * .5, s * 1.5), -.15, z - .3), (max(s * .5, s * 1.5), .5, z + u + .3), .02, PL())
    flower(root, V(.16, -.20, 1.13), .17, '#ff7fc0'); sp = mat('spine', H('#fffbe8'), .5)
    for i, k in enumerate(range(-6, 7)):
        a = (k + .5) * 2 * math.pi / 14
        for j, z in enumerate((-.72, -.38, .0, .38, .74, 1.0)):
            z += .12 * (i % 2); x = math.sin(a) * .9
            if (x / (RX + .19)) ** 2 + ((z - CZ) / (RZ + .19)) ** 2 < 1 or z > 1.1: continue
            d = V(math.sin(a), -math.cos(a), .1); o = V(0, .22, z); t = 1.4
            while t > .1 and cacf((o + d * t)[None])[0] > 0: t -= .012
            q = o + d * t
            for u in (-1, 0, 1): tube('sp', [q, q + (d + V(u * .55 * math.cos(a), u * .55 * math.sin(a), .25 * (1 - abs(u)))) * .10], [.013, .003], sp, root)
gb = lambda P: ringed(su(ell(P, V(0, .22, .0), V(.95, .70, .90)), cap(P, V(0, -.20, -.62), V(.03, -.42, -1.16), .52, .08), .20), P) + .016 * np.sin(P[:, 0] * 22 + 3 * np.sin(P[:, 2] * 5)) * smoo(-P[:, 2], .15, .6)
hood('gnome', gb, (-1.1, -.78, -1.36), (1.1, 1.05, 1.0), lambda: tint('beard', '#fbf6ec')); CUFF['gnome'] = lambda: tint('beard', '#fbf6ec')
@suit
def gnome(root):
    hat = lambda P: (lambda z, x: np.maximum((np.hypot(x, (P[:, 1] - .20) * 1.06) - np.interp(z, [.5, .9, 1.40], [.93, .46, .0])) * .72, np.maximum(z - 1.40, .52 - z)) - .04)(P[:, 2], P[:, 0] - .20 * np.clip(P[:, 2] - .62, 0, 9) ** 1.6); put(root, 'hat', hat, (-1.15, -.95, .40), (1.15, 1.25, 1.5), .022, PL())
    put(root, 'brim', lambda P: torus(P, V(0, .20, .66), .82, .115, .92, -.16), (-1.1, -.85, .35), (1.1, 1.15, 1.05), .022, PL()); fl = tint('skin2', '#ffc9a3')
    for s in (-1, 1): put(root, 'ear', lambda P: ell(P, V(s * .98, .06, -.02), V(.13, .10, .19)), (min(s * .8, s * 1.2), -.1, -.3), (max(s * .8, s * 1.2), .25, .25), .016, fl)
def belt(f, pose, arms): put(None, 'belt', lambda P: np.maximum(np.abs(f(P)) - .03, np.abs(P[:, 2] - .42) - .065), (-.65, -.6, .3), (.65, .6, .54), .018, GL('leath', '#4a2c1c', .45, .3)); y = front(f, 0, .42) - .035; put(None, 'buck', lambda P: np.maximum(S.box_(P, V(0, y, .42), V(.12, .02, .10), .02), -S.box_(P, V(0, y, .42), V(.07, .1, .05), .01)), (-.2, y - .1, .28), (.2, y + .1, .56), .01, gold())
BODY['gnome'] = belt; TRIM['gnome'] = None
trd = lambda P: ringed(np.minimum(np.minimum(su(ell(P, V(0, .20, -.24), V(1.04, .78, .70)), ell(P, V(0, .2, .1), V(.90, .68, .70)), .1), torus(P, V(0, .20, .60), .42, .31, .85, .06)), su(torus(P, V(.02, .18, .97), .17, .24, .9, -.10), chain(P, bez([(.0, .16, 1.10), (-.06, .14, 1.30), (.06, .10, 1.44), (.22, .06, 1.40)], 10), [.19 - .016 * i for i in range(10)]), .06)), P, .12)
hood('turd', lambda P: trd(P), (-1.15, -.78, -1.05), (1.15, 1.1, 1.62), vinyl)
@suit
def turd(root):
    for s in (-1, 1): c = V(s * .17, -.42, .72); sphere('te', c, (.125, .10, .145), WHITE(), root); sphere('tp', c + V(-s * .025, -.085, -.005), (.055, .035, .07), DARK(), root)
TRIM['turd'] = None
con = lambda P: (lambda z, r: np.maximum((r - np.interp(z, [-.9, 1.42], [1.10, .13])) * .92, np.maximum(z - 1.40, -.86 - z)) - .03)(P[:, 2], np.hypot(P[:, 0], (P[:, 1] - .22) * 1.12))
cone_ = lambda P: ringed(su(con(P), ell(P, V(0, .22, -.02), V(.86, .66, .86)), .16), P)
hood('cone', cone_, (-1.25, -.95, -1.0), (1.25, 1.35, 1.5), vinyl)
@suit
def cone(root):
    ref = mat('reflect', H('#ffffff'), .3, coat=.6, emit=H('#e8f4ff'), es=.15); over(root, 'band', cone_, lambda P: np.abs(P[:, 2] - 1.02) - .125, (-.8, -.8, .85), (.8, 1., 1.2), ref, .022); over(root, 'band2', cone_, lambda P: np.maximum(np.abs(P[:, 2] + .62) - .10, .0 * P[:, 0] - 1), (-1.2, -1., -.8), (1.2, 1.4, -.45), ref, .022)
    put(root, 'base', lambda P: S.box_(P, V(0, .20, -.93), V(1.24, .82, .075), .06), (-1.4, -.8, -1.1), (1.4, 1.2, -.8), .022, vinyl())
can = lambda P: ringed((lambda r: np.maximum(r - (.90 + .05 * P[:, 2]) - .022 * np.cos(np.arctan2(P[:, 0], -P[:, 1] + .22) * 18), np.abs(P[:, 2] + .06) - .76) - .03)(np.hypot(P[:, 0], P[:, 1] - .22)), P)
hood('trashcan', can, (-1.1, -.85, -.95), (1.1, 1.25, .85), lambda: mat('tin', H('#aab4c4'), .32, .85, bump=.15, bscale=16)); CUFF['trashcan'] = lambda: tint('bag', '#2b2a33')
@suit
def trashcan(root):
    put(root, 'lid', lambda P: np.minimum(su(np.maximum(ell(P, V(0, .20, .74), V(.98, .98, .36)), .74 - P[:, 2]), torus(P, V(0, .20, .78), 1.0, .055), .04), chain(P, [V(-.20, .1, 1.04), V(-.18, .08, 1.24), V(.18, .08, 1.24), V(.20, .1, 1.04)], [.05] * 4)), (-1.15, -.95, .66), (1.15, 1.35, 1.36), .022, vinyl())
    for s in (-1, 1): tube('hd', bez([(s * .90, .15, .30), (s * 1.24, .05, .32), (s * 1.24, .05, -.04), (s * .90, .15, -.02)], 14), .045, steel(), root)
    P0 = [V(.52, -.55, .80), V(.62, -.86, .78), V(.70, -.88, .52), V(.72, -.80, .26)]; flap(root, 'bpeel', P0, .13, .022, tint('ban', '#ffdf4a'), .015); P1 = [V(.52, -.55, .80), V(.90, -.70, .80), V(1.04, -.62, .60), V(1.04, -.58, .40)]; flap(root, 'bpeel2', P1, .11, .022, tint('ban', '#ffdf4a'), .015)
@suit
def disco(root):
    g = np.random.default_rng(9); C = V(0, .20, .05); rad = V(1.0, .80, 1.0); N = 17; ms = [mat('mir%d' % i, (b, b, b), r, .92, coat=.6, cloth=True, emit=(e, e, e), es=1) for i, (b, r, e) in enumerate(((.36, .10, 0), (.55, .16, 0), (.72, .08, .03), (.92, .05, .22)))]; B = [([], []) for _ in ms]
    for i in range(N):
        a0, a1 = math.pi * (i / N - .5), math.pi * ((i + 1) / N - .5); mid = (a0 + a1) / 2; n = max(5, round(34 * math.cos(mid)))
        for j in range(n):
            b0, b1 = 2 * math.pi * j / n, 2 * math.pi * (j + 1) / n; m = lambda a, b, r=1.: V(math.cos(a) * math.sin(b), -math.cos(a) * math.cos(b), math.sin(a)) * rad * r + C; c = m(mid, (b0 + b1) / 2); o = (c[0] / (RX + .04)) ** 2 + ((c[2] - CZ) / (RZ + .04)) ** 2
            if o < 1 and c[1] < .2: continue
            q = [m(a0, b0), m(a0, b1), m(a1, b1), m(a1, b0)]; q = [c + (x - c) * .90 for x in q]; nr = c - C; nr /= np.linalg.norm(nr); tl = [nr * (g.normal() * .018) for _ in range(4)]; q = [x + nr * .035 + t for x, t in zip(q, tl)]; vs, fs = B[g.choice(4, p=(.24, .36, .26, .14))]; k = len(vs); vs += q + [x - nr * .05 for x in q]; fs += [(k, k + 1, k + 2, k + 3), (k + 1, k, k + 4, k + 5), (k + 2, k + 1, k + 5, k + 6), (k + 3, k + 2, k + 6, k + 7), (k, k + 3, k + 7, k + 4)]
    for m, (vs, fs) in zip(ms, B): mesh('tiles', np.array(vs), np.array(fs), m, None, root, smooth=False)
    put(root, 'capd', lambda P: cap(P, V(0, .20, 1.02), V(0, .20, 1.12), .17, .13), (-.3, -.1, .8), (.3, .5, 1.3), .016, steel()); tube('hk', [V(.09 * math.cos(a), .2, 1.30 + .09 * math.sin(a)) for a in np.linspace(-1.2, math.pi * 2 - 1.9, 20)], .028, steel(), root)
hood('disco', lambda P: ringed(ell(P, V(0, .20, .05), V(.98, .78, .98)), P), (-1.05, -.72, -1.), (1.05, 1.05, 1.08), lambda: mat('gap', H('#3a3a4a'), .4, .6)); CUFF['disco'] = steel
if __name__ == '__main__': run()
