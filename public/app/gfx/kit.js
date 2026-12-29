// Drawing basics shared by every scene. No DOM in here: `env.make` supplies canvases, so the same
// code draws on the TV, on the phones and in the picture tests.
export const W = 1600, H = 900, INK = '#150822', PAPER = '#fff6e6';
export const env = { make: null, scale: 1 };
export const F = { sign: '"Bungee"', inline: '"Bungee Inline"', ui: '"Rubik"', hand: '"Permanent Marker"', neon: '"Tilt Neon"' };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  lin: k => k, out: k => 1 - (1 - k) ** 3, in: k => k ** 3, io: k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2,
  back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  boing: k => k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-9 * k) * Math.sin((k * 10 - .75) * 2.0944) + 1,
  drop: k => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + .75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + .9375 : n * (k -= 2.625 / d) * k + .984375; },
};
export const at = (t, start, dur, ease = E.out) => ease(clamp((t - start) / dur));
export const hash = (n, m = 0) => { const x = Math.sin(n * 127.1 + m * 311.7) * 43758.5453; return x - Math.floor(x); };
export const wob = (t, seed = 0) => Math.sin(t * 1.7 + seed * 5) * .6 + Math.sin(t * 2.9 + seed * 9) * .4;
const hex = c => { if (c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((x, i) => Math.round(lerp(x, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
export const dark = (c, k = .3) => mix(c, INK, k), light = (c, k = .3) => mix(c, '#ffffff', k);

export function rr(c, x, y, w, h, r = 12) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function poly(c, pts, close = true) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); }
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); }
export function oval(c, x, y, a, b, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, 7); }
export function fill(c, f, stroke, w) { if (f) { c.fillStyle = f; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }
export function put(c, x, y, fn, { rot = 0, s = 1, sx = s, sy = s, a = 1 } = {}) { if (a <= 0 || !sx || !sy) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); if (a < 1) c.globalAlpha *= a; fn(c); c.restore(); }
export const lin = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; };

// ---- things that are slow to draw get drawn once and kept ----
const kept = new Map();
export function keep(key, w, h, draw, scale = env.scale) {
  key += '@' + scale.toFixed(2); let k = kept.get(key);
  if (!k) { k = env.make(Math.max(1, Math.ceil(w * scale)), Math.max(1, Math.ceil(h * scale))); const c = k.getContext('2d'); c.scale(scale, scale); c.lineJoin = c.lineCap = 'round'; draw(c); if (kept.size > 90) kept.delete(kept.keys().next().value); }
  else kept.delete(key);
  kept.set(key, k); return k;
}
export const forget = () => kept.clear();
export function glow(c, x, y, r, color, a = 1) {
  const s = keep('glow' + color, 128, 128, g => { const G = g.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, rgba(color, .9)); G.addColorStop(.35, rgba(color, .32)); G.addColorStop(1, rgba(color, 0)); g.fillStyle = G; g.fillRect(0, 0, 128, 128); }, 1);
  const o = c.globalCompositeOperation, A = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * clamp(a); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = A;
}

// ---- words ----
export const font = (f, size, weight = '') => `${weight ? weight + ' ' : ''}${size}px ${F[f] ?? f}, "Rubik", sans-serif`;
export function text(c, s, x, y, { f = 'ui', size = 32, w = '', color = '#fff', align = 'center', base = 'alphabetic', out = null, ow = size * .16, sh = 0, shc = INK, max = 0, a = 1, ls = 0 } = {}) {
  s = String(s); if (a <= 0) return 0; c.save(); c.globalAlpha *= a; c.textAlign = align; c.textBaseline = base; if (ls) c.letterSpacing = ls + 'px'; c.font = font(f, size, w);
  let m = c.measureText(s).width; if (max && m > max) { size *= max / m; ow *= max / m; c.font = font(f, size, w); m = max; }
  c.lineJoin = 'round'; if (sh) { c.fillStyle = shc; if (out) { c.strokeStyle = shc; c.lineWidth = ow; c.strokeText(s, x, y + sh); } c.fillText(s, x, y + sh); }
  if (out) { c.strokeStyle = out; c.lineWidth = ow; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); c.restore(); return m;
}
// A paragraph that picks the biggest size that fits. "___" becomes a glowing blank, or a filled-in answer.
const laid = new Map();
function lay(c, s, w, h, { f = 'hand', wt = '', max = 90, min = 18, lh = 1.14, fills = null, blank = 3.1 }) {
  const key = [s, w | 0, h | 0, f, wt, max, min, lh, fills?.join('|')].join('~'); if (laid.has(key)) return laid.get(key);
  let bi = 0; const words = [];
  for (const raw of String(s).split(/\s+/).filter(Boolean)) {
    const m = raw.match(/^(.*?)(_{2,})(.*)$/); if (!m) { words.push({ t: raw }); continue; }
    const card = fills?.[bi++]?.replace(/[.]$/, ''); if (card == null) { words.push({ pre: m[1], blank: true, post: m[3] }); continue; }
    const parts = card.split(/\s+/); parts.forEach((p, i) => words.push({ t: p, mark: true, pre: i ? '' : m[1], post: i === parts.length - 1 ? m[3] : '', first: !i, last: i === parts.length - 1 }));
  }
  const wrap = (size, w) => {
    const sp = size * .27, lines = [[]]; let x = 0, wide = 0, ok = true;
    for (const wd of words) {
      const ww = wd.ww ??= wd.blank ? c.measureText(wd.pre).width + size * blank + c.measureText(wd.post).width : c.measureText((wd.pre ?? '') + wd.t + (wd.post ?? '')).width; if (ww > w) ok = false;
      if (x && x + sp + ww > w) { wide = Math.max(wide, x); lines.push([]); x = 0; }
      const px = x ? x + sp : 0; lines[lines.length - 1].push({ ...wd, x: px, w: ww }); x = px + ww; lines[lines.length - 1].w = x;
    }
    return { size, lines, wide: Math.max(wide, x), high: lines.length * size * lh, lh, sp, ok };
  };
  let best = null;
  for (let size = max; size >= min; size -= size > 60 ? 4 : 2) { c.font = font(f, size, wt); for (const wd of words) delete wd.ww; best = wrap(size, w); if (best.ok && best.high <= h) break; }
  // Even out the lines, so nothing ends on one lonely word.
  if (best && best.lines.length > 1 && best.lines.length < 7) { let lo = best.wide / best.lines.length, hi = best.wide; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2, q = wrap(best.size, mid); if (q.ok && q.lines.length === best.lines.length) { hi = mid; best = q; } else lo = mid; } }
  if (laid.size > 300) laid.clear(); laid.set(key, best); return best;
}
export function para(c, s, x, y, w, h, o = {}) {
  c.save(); const L = lay(c, s, w, h, o), { size, lines, high, lh, sp } = L; const { align = 'center', v = 'mid', color = '#fff', out = null, sh = 0, shc = INK, a = 1, mark = '#b6ff3c', reveal = 1, f = 'hand', wt = '', dance = 0, t = 0 } = o;
  c.globalAlpha *= a; c.font = font(f, size, wt); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
  const top = v === 'mid' ? y - high / 2 : v === 'bot' ? y - high : y, total = lines.reduce((n, l) => n + l.length, 0); let n = 0;
  lines.forEach((ln, i) => {
    const bx = align === 'center' ? x - ln.w / 2 : align === 'right' ? x - ln.w : x, by = top + i * size * lh + size * (lh * .5 + .34);
    for (const d of ln) {
      const k = clamp(reveal * total - n); n++; if (k <= 0) continue; const X = bx + d.x, Y = by + (1 - E.back(k)) * size * .6 + (dance ? Math.sin(t * 5 + n * .7) * dance : 0); c.save(); if (k < 1) c.globalAlpha *= k;
      const put1 = (str, px, col) => { if (!str) return 0; if (sh) { c.fillStyle = shc; if (out) { c.strokeStyle = shc; c.lineWidth = size * .16; c.strokeText(str, px, Y + sh); } c.fillText(str, px, Y + sh); } if (out) { c.strokeStyle = out; c.lineWidth = size * .16; c.strokeText(str, px, Y); } c.fillStyle = col; c.fillText(str, px, Y); return c.measureText(str).width; };
      if (d.blank) { let px = X; px += put1(d.pre, px, color); const bw = size * (o.blank ?? 3.1) - size * .16, p = .75 + .25 * Math.sin(t * 4); c.save(); rr(c, px + size * .08, Y - size * .02, bw, size * .13, size * .06); fill(c, '#fff'); glow(c, px + bw / 2, Y + size * .05, bw * .62, mark, p * .7); c.restore(); put1(d.post, px + size * (o.blank ?? 3.1), color); }
      else if (d.mark) { const pw = d.pre ? c.measureText(d.pre).width : 0, tw = c.measureText(d.t).width; if (d.pre) put1(d.pre, X, color); c.fillStyle = mark; c.fillRect(X + pw - (d.first ? size * .12 : sp * .6), Y - size * .82, tw + (d.first ? size * .12 : sp * .6) + (d.last ? size * .12 : sp * .5), size * 1.04); c.fillStyle = INK; c.fillText(d.t, X + pw, Y); if (d.post) put1(d.post, X + pw + tw + size * .1, color); }
      else put1(d.t, X, color);
      c.restore();
    }
  });
  c.restore(); return { ...L, top, x: x - L.wide / 2 };
}
// Glass-tube lettering, kept as a picture because glow is slow.
export function neon(c, s, x, y, size, color, { f = 'neon', on = 1, align = 'center', max = 0 } = {}) {
  c.font = font(f, size); let w = c.measureText(s).width; if (max && w > max) { size = Math.floor(size * max / w); c.font = font(f, size); w = c.measureText(s).width; }
  const p = size * .7, pic = lit => keep(`neon${s}|${size}|${color}|${f}|${lit}`, w + p * 2, size * 1.2 + p * 2, g => {
    g.font = font(f, size); g.textBaseline = 'alphabetic'; const Y = p + size * .92;
    if (lit) { for (const [b, a] of [[size * .5, .55], [size * .22, .7], [size * .08, .9]]) { g.save(); g.shadowColor = color; g.shadowBlur = b * env.scale; g.globalAlpha = a; g.fillStyle = color; g.fillText(s, p, Y); g.restore(); } g.fillStyle = light(color, .82); g.fillText(s, p, Y); }
    else { g.fillStyle = mix(color, '#2b2038', .78); g.fillText(s, p, Y); }
  });
  const X = (align === 'center' ? x - w / 2 : align === 'right' ? x - w : x) - p, Y = y - p - size * .92, im = pic(on > .3), A = c.globalAlpha; c.globalAlpha = A * (on > .3 ? clamp(on) : 1); c.drawImage(im, X, Y, w + p * 2, size * 1.2 + p * 2); c.globalAlpha = A; return w;
}
export const flicker = (t, seed = 0) => { const n = Math.floor(t * 14 + seed * 97), r = hash(n, seed); return hash(Math.floor(t / 3), seed) > .72 && r > .55 ? .25 : .92 + r * .08; };

// ---- confetti, coins, sparks, smoke ----
export class Bits {
  constructor() { this.p = []; }
  burst(x, y, n, o = {}) { for (let i = 0; i < n && this.p.length < 420; i++) { const a = o.a ?? -Math.PI / 2, sp = o.spread ?? Math.PI * 2, d = a + (Math.random() - .5) * sp, v = (o.v ?? 500) * (.4 + Math.random() * .8); this.p.push({ x: x + (Math.random() - .5) * (o.w ?? 0), y: y + (Math.random() - .5) * (o.h ?? 0), vx: Math.cos(d) * v, vy: Math.sin(d) * v, g: o.g ?? 900, drag: o.drag ?? .985, life: (o.life ?? 2) * (.6 + Math.random() * .6), t: 0, s: (o.s ?? 14) * (.6 + Math.random() * .8), r: Math.random() * 6, vr: (Math.random() - .5) * 12, kind: o.kind ?? 'paper', c: (o.colors ?? PARTY)[Math.floor(Math.random() * (o.colors ?? PARTY).length)] }); } }
  rain(x0, x1, n, o = {}) { for (let i = 0; i < n; i++) this.burst(lerp(x0, x1, Math.random()), -40 - Math.random() * 400, 1, { v: 120, g: 260, life: 6, drag: .99, ...o }); }
  step(dt) { for (const p of this.p) { p.t += dt; p.vy += p.g * dt; const d = p.drag ** (dt * 60); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; } this.p = this.p.filter(p => p.t < p.life && p.y < 1300); }
  draw(c) { for (const p of this.p) { const a = clamp((p.life - p.t) * 3); c.save(); c.globalAlpha *= a; c.translate(p.x, p.y); if (p.kind === 'spark') { c.globalCompositeOperation = 'lighter'; c.rotate(Math.atan2(p.vy, p.vx)); c.fillStyle = p.c; c.fillRect(-p.s, -2, p.s * 2, 4); } else if (p.kind === 'coin') { c.scale(Math.abs(Math.cos(p.r)) * .9 + .1, 1); circ(c, 0, 0, p.s); fill(c, '#ffd23c', '#8a5a00', p.s * .22); circ(c, 0, 0, p.s * .55); fill(c, null, '#c98a00', p.s * .14); } else if (p.kind === 'puff') { const k = p.t / p.life; circ(c, 0, 0, p.s * (1 + k * 2)); c.globalAlpha *= .5 * (1 - k); c.fillStyle = p.c; c.fill(); } else { c.rotate(p.r); c.scale(1, Math.cos(p.r * 1.7)); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); } c.restore(); } }
}
export const PARTY = ['#ff3ea5', '#28dcff', '#b6ff3c', '#ffd23c', '#c77dff', '#ff8a2a', '#ffffff'];

// ---- furniture used in several games ----
export function plate(c, x, y, w, h, { fill: f = '#231338', edge = INK, r = 22, ew = 7, sh = 10, top = null } = {}) { rr(c, x, y + sh, w, h, r); fill(c, rgba(INK, .75)); rr(c, x, y, w, h, r); fill(c, f, edge, ew); if (top) { c.save(); rr(c, x, y, w, h, r); c.clip(); c.fillStyle = top; c.fillRect(x, y, w, Math.min(h * .34, 26)); c.restore(); rr(c, x, y, w, h, r); fill(c, null, edge, ew); } }
export function bulbs(c, x, y, w, h, t, { gap = 46, on = 1, color = '#ffe9a8', r = 9, chase = 3 } = {}) { const P = []; const nx = Math.round(w / gap), ny = Math.round(h / gap); for (let i = 0; i <= nx; i++) P.push([x + w * i / nx, y]); for (let i = 1; i <= ny; i++) P.push([x + w, y + h * i / ny]); for (let i = nx - 1; i >= 0; i--) P.push([x + w * i / nx, y + h]); for (let i = ny - 1; i > 0; i--) P.push([x, y + h * i / ny]); P.forEach(([bx, by], i) => { const lit = on > 0 && hash(i, 3) < on && (i + Math.floor(t * 6)) % chase !== 0; circ(c, bx, by, r); fill(c, lit ? '#fffbe8' : dark(color, .62), INK, 3); if (lit) glow(c, bx, by, r * 3.4, color, .75); }); }
export function rays(c, x, y, R, n, t, color, a = .12) { c.save(); c.translate(x, y); c.rotate(t * .12); c.globalAlpha *= a; c.fillStyle = color; for (let i = 0; i < n; i++) { const A = i / n * Math.PI * 2, B = Math.PI / n / 2 * 1.15; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(A - B) * R, Math.sin(A - B) * R); c.lineTo(Math.cos(A + B) * R, Math.sin(A + B) * R); c.fill(); } c.restore(); }
