// Turns a selfie into the face of a little 3D character. Runs on the phone that took it (and in Node, for tests): plain
// arrays in, plain arrays out. Every photo is stretched onto the same 3D face with the photo's own light taken off,
// then turned with the head and lit by the light our animals were rendered in, so it sits in the hood instead of on it.
import { POINTS, TRIS, OVAL } from './mesh.js';
const N = 468, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const srgb = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const PPU = 190, W = 268, H = 300, CX = W / 2, CY = 146, K = 1.4, TW = Math.round(W * K), TH = Math.round(H * K); // a face tile, and the finer flat copy it is made from
export const TILE = { w: W, h: H, cx: CX, cy: CY };
const HOLE = [.605, .665, -.02];
const LEYE = [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382], REYE = [133, 173, 157, 158, 159, 160, 161, 246, 33, 7, 163, 144, 145, 153, 154, 155];
const LIPS = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95], LOW = [95, 88, 178, 87, 14, 317, 402, 318, 324], UPP = [191, 80, 81, 82, 13, 312, 311, 310, 415];
const RIGID = [10, 151, 9, 8, 168, 6, 197, 195, 4, 1, 33, 133, 362, 263, 127, 356, 234, 454, 98, 327, 2, 205, 425];
const BASE = Array.from({ length: N }, (_, i) => [POINTS[i * 3] / 1000, POINTS[i * 3 + 1] / 1000, POINTS[i * 3 + 2] / 1000]);
const mean = (P, ix) => { const m = [0, 0, 0]; for (const i of ix) for (let k = 0; k < 3; k++) m[k] += P[i][k] / ix.length; return m; };

// Put the photo's points where the face goes in the hood: straightened, sized and centred, and nothing else. The face itself keeps
// its own shape and its own expression, always. We never bend one picture into a mood somebody didn't make.
function square(pts) {
  const Q = pts.slice(0, N).map(p => [p[0], -p[1], -p[2]]), a = mean(Q, RIGID), b = mean(BASE, RIGID), eye = P => { const l = mean(P, LEYE), r = mean(P, REYE); return Math.atan2(l[1] - r[1], l[0] - r[0]); }, t = -eye(Q), c = Math.cos(t), s = Math.sin(t);
  const R = Q.map(p => { const x = p[0] - a[0], y = p[1] - a[1]; return [x * c - y * s, x * s + y * c, p[2] - a[2]]; }), O = OVAL.map(i => R[i]), xs = O.map(p => p[0]), ys = O.map(p => p[1]), wide = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys);
  const k = Math.max(1.74 * HOLE[0] / wide, 1.88 * HOLE[1] / tall), ex = (mean(R, LEYE)[0] + mean(R, REYE)[0]) / 2 * .5 + (Math.max(...xs) + Math.min(...xs)) / 4, top = mean(R, [...LEYE, ...REYE])[1], mouth = mean(R, [13, 14])[1], room = tall * k - 2 * HOLE[1]; // a long face loses a little forehead and chin, evenly around eyes and mouth
  const cy = clamp((top * .62 + mouth * .38) * k, (Math.min(...ys) + tall / 2) * k - room / 2, (Math.min(...ys) + tall / 2) * k + room / 2); return R.map(p => [(p[0] - ex) * k, p[1] * k - cy + HOLE[2], 0]);
}
// The face every costume is cut for, as lines to put your own over: 68 wide, middle at nought, y going down.
export function guide() {
  const xs = OVAL.map(i => BASE[i][0]), ys = OVAL.map(i => -BASE[i][1]), k = 68 / (Math.max(...xs) - Math.min(...xs)), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2, pts = BASE.map(p => [(p[0] - cx) * k, (-p[1] - cy) * k]), at = l => l.map(i => pts[i]);
  return { pts, oval: at(OVAL), eyes: [at(LEYE), at(REYE)], mouth: at([61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146]) };
}
// ---- drawing triangles
function fillTri(o, w, h, A, B, C, ta, tb, tc, sample, zb) {
  const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
  const D = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(D) < 1e-6) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const u = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / D, v = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / D, q = 1 - u - v; if (u < -.002 || v < -.002 || q < -.002) continue;
    const i = y * w + x; if (zb) { const z = u * A[2] + v * B[2] + q * C[2]; if (z < zb[i]) continue; zb[i] = z; } sample(u * ta[0] + v * tb[0] + q * tc[0], u * ta[1] + v * tb[1] + q * tc[1], o, i * 4);
  }
}
const from = (s, w, h) => (x, y, o, i) => { x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001); const X = x | 0, Y = y | 0, a = x - X, b = y - Y, p = (Y * w + X) * 4, r = p + 4, d = p + w * 4, e = d + 4; for (let k = 0; k < 3; k++) o[i + k] = (s[p + k] * (1 - a) + s[r + k] * a) * (1 - b) + (s[d + k] * (1 - a) + s[e + k] * a) * b; o[i + 3] = 1; };
const net = (o, w, h, at, tx, sample, zb) => { for (let t = 0; t < TRIS.length; t += 3) { const [a, b, c] = [TRIS[t], TRIS[t + 1], TRIS[t + 2]]; fillTri(o, w, h, at[a], at[b], at[c], tx[a], tx[b], tx[c], sample, zb); } };
function blur(a, w, h, r) { // three box passes, in place
  const t = new Float32Array(a.length); for (let n = 0; n < 3; n++) { for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[y * w + x] = s / (2 * r + 1); s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } } return a;
}
const flat = (p, k = K) => [CX * k + p[0] * PPU * k, CY * k - p[1] * PPU * k, p[2]];
const pct = (a, q) => { const s = Float32Array.from(a).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

// One photo, laid flat on the average face, its own light and colour cast taken off. Linear colour, 0 to about 1.
function skin(shot, T, first = null) {
  const { data, w, h, pts } = shot, src = new Float32Array(data.length); for (let i = 0; i < data.length; i++) src[i] = lin[data[i]];
  const o = new Float32Array(TW * TH * 4), at = T.map(p => flat(p)), c = pts[4], P2 = pts.slice(0, N), s = from(src, w, h);
  for (const i of OVAL) P2[i] = [c[0] + (pts[i][0] - c[0]) * .965, c[1] + (pts[i][1] - c[1]) * .965]; // stay on the face, off the wall behind it
  net(o, TW, TH, at, P2, s);
  const n = TW * TH, L = new Float32Array(n), M = new Float32Array(n); for (let i = 0; i < n; i++) if (o[i * 4 + 3]) { L[i] = .3 * o[i * 4] + .59 * o[i * 4 + 1] + .11 * o[i * 4 + 2]; M[i] = 1; }
  const keep = new Uint8Array(n); for (const E of [LEYE, REYE, LIPS]) { const poly = E.map(i => at[i]), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]); for (let y = Math.max(0, Math.floor(Math.min(...ys)) - 1); y < Math.min(TH, Math.max(...ys) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs)) - 1); x < Math.min(TW, Math.max(...xs) + 1); x++) if (inside(poly, x, y)) keep[y * TW + x] = 1; }
  for (let i = 0; i < n; i++) if (keep[i]) M[i] = 0; // the light is read off skin only
  const g = L.map((v, i) => v * M[i]), m = M.slice(), G = [0, 1, 2].map(k => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = M[i] * o[i * 4 + k]; return blur(a, TW, TH, 26); }); blur(g, TW, TH, 26); blur(m, TW, TH, 26); const vals = []; for (let i = 0; i < n; i += 7) if (M[i]) vals.push(g[i] / m[i]); const mid = pct(vals, .60); for (let i = 0; i < n; i++) M[i] = o[i * 4 + 3];
  // the whites of the eyes say how bright and what colour the light was
  const wh = []; for (const E of [LEYE, REYE]) { const poly = E.map(i => at[i]), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), px = []; for (let y = Math.ceil(Math.min(...ys)); y < Math.max(...ys); y++) for (let x = Math.ceil(Math.min(...xs)); x < Math.max(...xs); x++) if (inside(poly, x, y)) { const i = (y * TW + x) * 4; px.push([o[i], o[i + 1], o[i + 2]]); } px.sort((a, b) => b[0] + b[1] * 2 + b[2] - a[0] - a[1] * 2 - a[2]); wh.push(...px.slice(Math.floor(px.length * .06), Math.floor(px.length * .22) + 1)); }
  const e = [0, 1, 2].map(k => wh.reduce((s, p) => s + p[k], 0) / Math.max(1, wh.length)), el = .3 * e[0] + .59 * e[1] + .11 * e[2];
  const sk = [0, 1, 2].map(k => { const a = []; for (let i = 0; i < n; i += 11) if (M[i]) a.push(o[i * 4 + k]); return pct(a, .55); }), sl = .3 * sk[0] + .59 * sk[1] + .11 * sk[2];
  const ok = wh.length > 12 && el > sl * .55, white = ok ? Math.max(el, sl * .95) : sl * 1.6, tone = clamp(sl / white, .07, .92), aim = first?.aim ?? clamp(.54 * tone ** .95, .055, .40), up = clamp(aim / Math.max(mid, .004), .45, 9);
  const cast = [0, 1, 2].map(k => ok ? clamp((el / Math.max(e[k], .002)) ** .6, .72, 1.4) : 1), own = [0, 1, 2].map(k => sk[k] * cast[k] / Math.max(1e-4, .3 * sk[0] * cast[0] + .59 * sk[1] * cast[1] + .11 * sk[2] * cast[2]));
  const want = [1.36, .92, .60], hue = first?.hue ?? want.map((v, k) => clamp(own[k], v * [.95, .93, .82][k], v * [1.16, 1.12, 1.16][k])), fix = hue.map((v, k) => clamp(v / own[k], .5, 2)); // never green, never grey, and the same skin in every picture
  for (let i = 0; i < n; i++) { const j = i * 4; if (!M[i]) continue; const q = clamp((mid / Math.max(g[i] / m[i], .0005)) ** .72, .45, 1.9) * up; const mi = Math.max(m[i], 1e-4), lo = Math.max(g[i] / mi, 5e-4); for (let k = 0; k < 3; k++) o[j + k] *= q * cast[k] * fix[k] * clamp((G[k][i] / mi / lo / Math.max(1e-4, sk[k] / sl)) ** -.6, .7, 1.4);
    if (!keep[i]) { const l = .3 * o[j] + .59 * o[j + 1] + .11 * o[j + 2], x = l / aim, y = x > 1.1 ? 1.1 + (x - 1.1) * .30 : x > .3 && x < 1 ? x + (1 - x) * .30 * clamp((x - .3) / .3, 0, 1) : x, f = y / Math.max(x, 1e-4); for (let k = 0; k < 3; k++) o[j + k] *= f; if (x > 1.1) { const z = clamp((x - 1.1) * .8, 0, .6), l2 = l * f; for (let k = 0; k < 3; k++) o[j + k] += (l2 * hue[k] - o[j + k]) * z; } } else { const l = Math.max(o[j], o[j + 1], o[j + 2]); if (l > .62) for (let k = 0; k < 3; k++) o[j + k] *= .62 / l; } }
  // smooth the grain, keep the edges, then a touch more colour and bite
  const soft = clamp(.12 + up * .025, .13, .34), out = o.slice(); for (let y = 2; y < TH - 2; y++) for (let x = 2; x < TW - 2; x++) { const i = y * TW + x; if (!M[i]) continue; const a = o[i * 4 + 1]; let r = 0, gg = 0, b = 0, t = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const j = i + dy * TW + dx; if (!M[j]) continue; const d = (o[j * 4 + 1] - a) / (a * soft + .012), f = Math.exp(-d * d - (dx * dx + dy * dy) * .12); r += o[j * 4] * f; gg += o[j * 4 + 1] * f; b += o[j * 4 + 2] * f; t += f; } out[i * 4] = r / t; out[i * 4 + 1] = gg / t; out[i * 4 + 2] = b / t; }
  const Y = new Float32Array(n); for (let i = 0; i < n; i++) Y[i] = .3 * out[i * 4] + .59 * out[i * 4 + 1] + .11 * out[i * 4 + 2]; const S = blur(Y.slice(), TW, TH, 4);
  for (let i = 0; i < n; i++) if (M[i]) { const l = Y[i], b = Math.max(0, l + (l - S[i]) * .14), f = l > 1e-5 ? b / l : 1; for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.max(0, b + (out[i * 4 + k] * f - b) * 1.26); }
  return { px: out, at, aim, hue, base: hue.map(v => aim * v) };
}
const VIEWS = { idle: [0, 0, 0], left: [0, 0, -.30], right: [0, 0, .30], happy: [-.09, 0, 0], sad: [.12, 0, 0], smug: [0, .09, .14] };
export const LAYERS = ['idle', 'left', 'right', 'blink', 'happy', 'talk', 'wow', 'mad', 'sad', 'smug'], viewOf = l => VIEWS[l] ? l : 'idle';
const turn = ([rx, ry, rz]) => { const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; // same order as the 3D tool: x, then y, then z
  return ([x, y, z]) => { let X = x, Y = -z + .03, Z = y, t = Y * a - Z * b; Z = Y * b + Z * a; Y = t; t = X * c + Z * d; Z = -X * d + Z * c; X = t; t = X * e - Y * f; Y = X * f + Y * e; return [t, Z, -Y]; }; };

// Which of the photos each look uses. With one photo they all use that one, and the body does the acting.
const USES = { happy: 'laugh', talk: 'laugh', wow: 'shock', mad: 'mad' };
// shots: [{ mood: normal|laugh|shock|mad, data, w, h, pts }], the first one normal. light: per view, { data, w, h, x, y } from the sheet.
export function makeFaces(shots, light) {
  const by = Object.fromEntries(shots.map((s, i) => [s.mood, i])), tex = new Map(), look = i => { if (!tex.has(i)) { const T = square(shots[i].pts); tex.set(i, { T, ...skin(shots[i], T, i ? look(0) : null) }); } return tex.get(i); }, out = {};
  for (const l of LAYERS) {
    const i = by[USES[l]] ?? 0, tx = look(i), view = viewOf(l), R = turn(VIEWS[view]), at = tx.T.map(p => { const [x, y, z] = R(p); return [CX + x * PPU, CY - y * PPU, z]; }), o = new Float32Array(W * H * 4); net(o, W, H, at, tx.at, from(tx.px, TW, TH)); spread(o); out[l] = lit(o, light?.[view] ?? light?.idle);
  }
  return out;
}
// Whatever the face doesn't reach, right at the rim of the hood, carries on in the colour next to it and falls into shadow.
function spread(o) {
  const n = W * H, m = new Float32Array(n), C = [0, 1, 2].map(() => new Float32Array(n)); for (let i = 0; i < n; i++) if (o[i * 4 + 3]) { m[i] = 1; for (let k = 0; k < 3; k++) C[k][i] = o[i * 4 + k]; }
  const has = m.slice(), near = [m.slice(), ...C.map(a => a.slice())].map(a => blur(a, W, H, 5)), far = [m, ...C].map(a => blur(a, W, H, 24));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (has[i]) continue; if (((x - CX) / 126) ** 2 + ((y - CY) / 142) ** 2 >= 1) continue; const S = near[0][i] > .02 ? near : far, q = S[0][i], sh = near[0][i] > .02 ? .5 + near[0][i] : .5; if (q < 1e-6) continue; for (let k = 0; k < 3; k++) o[i * 4 + k] = S[k + 1][i] / q * Math.min(1, sh); o[i * 4 + 3] = 1; }
}
// Our own light over the bare skin, back to ordinary colour.
function lit(o, lt) {
  const out = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4; if (!o[p + 3]) continue; const l = lt ? lt.at(x, y) : [1, 1, 1];
    for (let k = 0; k < 3; k++) { let v = o[p + k] * l[k]; v = v > .6 ? .6 + (v - .6) / (1 + (v - .6) * 1.6) : v; out[p + k] = srgb(v) * 255; } out[p + 3] = 255;
  } return out;
}
// The light on the face, one little half-size picture per view, side by side (light.webp).
const ORDER = ['idle', 'left', 'right', 'happy', 'sad', 'smug'];
export function readLight(d, w, h, ref = .60) {
  const vw = Math.floor(w / ORDER.length), out = {};
  ORDER.forEach((v, q) => {
    const n = vw * h, L = [0, 1, 2].map(() => new Float32Array(n)), M = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < vw; x++) { const s = (y * w + x + q * vw) * 4, i = y * vw + x; if (d[s] + d[s + 1] + d[s + 2] > 75) { M[i] = 1; for (let k = 0; k < 3; k++) L[k][i] = lin[d[s + k]]; } }
    const B = L.map(a => blur(a.slice(), vw, h, 4)), m = blur(M.slice(), vw, h, 4), C = L.map(a => blur(a.slice(), vw, h, 20)), c = blur(M.slice(), vw, h, 20);
    const at1 = (X, Y, k) => { const i = Y * vw + X; const v = m[i] > .6 && M[i] ? L[k][i] : m[i] > .02 ? B[k][i] / m[i] * .7 : c[i] > .0005 ? C[k][i] / c[i] * .55 : .3; return clamp(.16 + .84 * v / ref, .2, 1.5); };
    out[v] = { at(px, py) { const x = clamp(px / 2 - .25, 0, vw - 1.01), y = clamp(py / 2 - .25, 0, h - 1.01), X = x | 0, Y = y | 0, a = x - X, b = y - Y; return [0, 1, 2].map(k => (at1(X, Y, k) * (1 - a) + at1(X + 1, Y, k) * a) * (1 - b) + (at1(X, Y + 1, k) * (1 - a) + at1(X + 1, Y + 1, k) * a) * b); } };
  }); return out;
}
