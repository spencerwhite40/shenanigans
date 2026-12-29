# Crop every rendered layer, pack one webp per character and write public/app/art/cast.js (where each layer sits).
import sys, os, json, hashlib; import numpy as np; from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kinds2 import KINDS
src, dst, ppu = sys.argv[1], sys.argv[2], float(sys.argv[3]); Q = int(sys.argv[4]) if len(sys.argv) > 4 else 86
HEADS = ['idle', 'left', 'right', 'blink', 'happy', 'talk', 'wow', 'mad', 'sad', 'smug']; out = {}
os.makedirs(dst, exist_ok=True)
def calm(im):  # see-through parts come out of the renderer with grainy alpha: smooth it, keep the edge
    from scipy.ndimage import gaussian_filter as G, minimum_filter as M
    q = np.asarray(im).astype(float) / 255; a = q[..., 3]; inside = M(G(a, 1), 5) > .12; b = np.where(inside, G(a, 1.6), a); P = q[..., :3] * a[..., None]; P = np.where(inside[..., None], np.stack([G(P[..., i], .55) for i in range(3)], -1), P)
    return Image.fromarray((np.clip(np.dstack([P / np.maximum(b, 1e-3)[..., None], b]), 0, 1) * 255 + .5).astype(np.uint8))
def crop(im): a = np.asarray(im)[..., 3] > 6; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; b = (max(0, xs[0] - 1), max(0, ys[0] - 1), min(im.width, xs[-1] + 2), min(im.height, ys[-1] + 2)); return im.crop(b), b
for k, K in list(KINDS.items()) + [('crown', None)]:
    if K and not all(os.path.exists(f'{src}/{k}-{n}.png') for n in ['rest', 'up', 'hold'] + HEADS): continue  # not all rendered yet, so not in the cast yet
    parts = []; hz = K.get('hz', 1.36) if K else 1.3
    for n in (['rest', 'up', 'hold', 'tail'] + HEADS if K else ['crown']):
        f = f'{src}/{"raccoon" if not K else k}-{n}.png'
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGBA'); im = calm(im) if K and K.get('smp') else im; c, b = crop(im); z0 = hz if n in HEADS or not K else 0
        at = lambda b: [round((b[0] - im.width / 2) / ppu * 100, 1), round(-(2.9 - b[1] / ppu - z0) * 100, 1)]; parts.append((n, c, at(b)))
        m = f.replace('.png', '-mask.png')
        if os.path.exists(m): g = np.asarray(Image.open(m).convert('RGBA')).astype(float); al = np.clip(g[..., 0] / 255 * np.where(g[..., 3] > 0, 1, 0), 0, 1); q = np.full((*al.shape, 4), 255, np.uint8); q[..., 3] = (al * 255).astype(np.uint8); mi, mb = crop(Image.fromarray(q)); parts.append((n + 'M', mi, at(mb)))
    if not parts: continue
    W = 1500 if K else 256; x = y = h = 0; pos = {}; parts.sort(key=lambda p: -p[1].height)
    for n, c, o in parts:
        if x + c.width + 2 > W: x = 0; y += h + 2; h = 0
        pos[n] = [x, y, c.width, c.height, *o]; h = max(h, c.height); x += c.width + 2
    A = Image.new('RGBA', (max(p[0] + p[2] for p in pos.values()), y + h))
    for n, c, o in parts: A.paste(c, (pos[n][0], pos[n][1]))
    f = f'{dst}/{k}.webp'; q = Q; A.save(f, quality=q, method=6, alpha_quality=90)
    while os.path.getsize(f) > 305000 and q > 60: q -= 8; A.save(f, quality=q, method=6, alpha_quality=85)
    out[k] = dict(v=hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8], hz=round(hz * 100), at=pos)
    if K: out[k].update({n: K[n] for n in ('grip', 'fist', 'top', 'size') if n in K}); print(k, A.size, len(pos), 'layers', os.path.getsize(f) // 1024, 'KB')
open(f'{dst}/cast.js', 'w').write('// Written by tools/art/pack.py: where each layer sits in its sheet [x, y, w, h] and on the character [x, y], 100 units = 1.\nexport const PPU = %g;\nexport const SHEETS = %s;\n' % (ppu, json.dumps(out, separators=(',', ':')).replace('},"', '},\n"')))
