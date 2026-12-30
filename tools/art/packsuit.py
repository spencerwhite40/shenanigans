# Pack the costumes: one webp each with every layer and its dye mask, one small picture of the light on the face, and suits.js.
# The first five have six views of the hood, the rest one. Costumes that are all head share one plain body.
# python3 tools/art/packsuit.py RENDERS public/app/art/suits 190 [RENDERS2]
import sys, os, json, hashlib; import numpy as np; from PIL import Image
src1, dst, ppu = sys.argv[1], sys.argv[2], float(sys.argv[3]); src2 = sys.argv[4] if len(sys.argv) > 4 else src1; HZ = 1.36; VIEWS = ['idle', 'left', 'right', 'happy', 'sad', 'smug']; out = {}; os.makedirs(dst, exist_ok=True)
def crop(im):
    a = np.asarray(im)[..., 3] > 6
    if not a.any(): b = (im.width // 2, im.height // 2, im.width // 2 + 2, im.height // 2 + 2); return im.crop(b), b # nothing here takes the color
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; b = (max(0, xs[0] - 1), max(0, ys[0] - 1), min(im.width, xs[-1] + 2), min(im.height, ys[-1] + 2)); return im.crop(b), b
FIRST = ['bear', 'shark', 'dino', 'frog', 'chicken']; NEXT = ['hotdog', 'unicorn', 'taco', 'turd', 'banana', 'cow', 'toilet', 'lobster', 'pickle', 'bee', 'gnome', 'cactus', 'cone', 'pizza', 'avocado', 'corndog', 'sloth', 'flamingo', 'trashcan', 'disco', 'duck']
TOP = {'bear': -84, 'shark': -80, 'dino': -82, 'frog': -88, 'chicken': -84}; heads = []; CELL = 144
for k in FIRST + NEXT:
    src = src1 if k in FIRST else src2; path = lambda n: f'{src}/{k}-{n}.png' if os.path.exists(f'{src}/{k}-{n}.png') or n not in ('rest', 'up', 'hold') else f'{src}/plain-{n}.png'
    if not all(os.path.exists(path(n)) for n in ['rest', 'up', 'hold'] + (VIEWS if k in FIRST else ['idle'])): print('not yet', k); continue
    parts = []
    for n in ['rest', 'up', 'hold', 'tail'] + VIEWS:
        f = path(n)
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGBA')
        if k == 'hotdog' and n == 'idle': # the buns show through the hole behind the cheeks, so cut them out of it
            a = np.asarray(im).copy(); mk = np.asarray(Image.open(f.replace('.png', '-mask.png')).convert('RGBA'))[..., 0] > 20; yy, xx = np.mgrid[:im.height, :im.width]; a[mk & (((xx - im.width / 2) / ppu / .66) ** 2 + (((2.9 - yy / ppu) - HZ) / .74) ** 2 < 1)] = 0; im = Image.fromarray(a)
        c, b = crop(im); z0 = HZ if n in VIEWS else 0; at = lambda b: [round((b[0] - im.width / 2) / ppu * 100, 1), round(-(2.9 - b[1] / ppu - z0) * 100, 1)]; parts.append((n, c, at(b)))
        g = np.asarray(Image.open(f.replace('.png', '-mask.png')).convert('RGBA')).astype(float); al = np.clip(g[..., 0] / 255 * np.where(g[..., 3] > 0, 1, 0), 0, 1) * (np.asarray(im)[..., 3] > 8); q = np.full((*al.shape, 4), 255, np.uint8); q[..., 3] = (al * 255).astype(np.uint8); mi, mb = crop(Image.fromarray(q)); parts.append((n + 'M', mi, at(mb)))
    W = 1500; x = y = h = 0; pos = {}; parts.sort(key=lambda p: -p[1].height)
    for n, c, o in parts:
        if x + c.width + 2 > W: x = 0; y += h + 2; h = 0
        pos[n] = [x, y, c.width, c.height, *o]; h = max(h, c.height); x += c.width + 2
    A = Image.new('RGBA', (max(p[0] + p[2] for p in pos.values()), y + h))
    for n, c, o in parts: A.paste(c, (pos[n][0], pos[n][1]))
    f = f'{dst}/{k}.webp'; A.save(f, quality=84, method=6, alpha_quality=88); out[k] = dict(v=hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8], hz=136, at=pos, top=[0, TOP.get(k) or max(-128, round(pos['idle'][5] + 24)), 1]); print(k, A.size, os.path.getsize(f) // 1024, 'KB')
    # one small head for lists: drawn where critter({ headOnly }) would put it, color on top, its dye mask underneath
    p, U = pos['idle'], 100 / ppu; w, h, S = p[2] * U, p[3] * U, CELL / 205; z = min(1.06, 204 / w, 200 / h); cells = []
    for q in ['idle', 'idleM']:
        im = next(c for n, c, o in parts if n == q); o = pos[q]; r = S * z * U; T = Image.new('RGBA', (CELL, CELL)); sm = im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS); T.paste(sm, (round(CELL / 2 + S * z * (o[4] - (p[4] + w / 2) * .8)), round(CELL * .57 + S * z * (o[5] - (p[5] + h / 2)) - S * 13))); cells.append(T)
    heads.append(cells)
H = Image.new('RGBA', (CELL * len(heads), CELL * 2)); [H.paste(c, (CELL * i, CELL * j)) for i, cs in enumerate(heads) for j, c in enumerate(cs)]; f = f'{dst}/heads.webp'; H.save(f, quality=84, method=6, alpha_quality=88); HV = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]; print('heads', H.size, os.path.getsize(f) // 1024, 'KB'); src = src1
# the light: the head tile only (268 x 300, middle at 134, 146), at half size, six side by side
L = Image.new('RGB', (134 * 6, 150)); 
for i, v in enumerate(VIEWS):
    im = Image.open(f'{src}/bear-{v}-light.png').convert('RGBA') if os.path.exists(f'{src}/bear-{v}-light.png') else Image.open(f'{src}/shark-{v}-light.png').convert('RGBA'); x0 = im.width // 2 - 134; y0 = round((2.9 - HZ) * ppu) - 146; L.paste(Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 255)), im).convert('RGB').crop((x0, y0, x0 + 268, y0 + 300)).resize((134, 150), Image.BOX), (134 * i, 0))
f = f'{dst}/light.webp'; L.save(f, quality=92, method=6); print('light', os.path.getsize(f) // 1024, 'KB')
open(f'{dst}/suits.js', 'w').write('// Written by tools/art/packsuit.py: where each layer of each costume sits, same layout as cast.js.\nexport const LIGHT = "%s", SUITHEADS = "%s";\nexport const SUITS = %s;\n' % (hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8], HV, json.dumps(out, separators=(',', ':')).replace('},"', '},\n"')))
