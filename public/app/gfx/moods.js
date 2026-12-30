// Cartoon feelings, drawn around the head: steam, tears, stars, Zs. Everybody gets the same ones, animals and selfies alike.
// Nothing here touches the face. L, R, T, B: the edges of the head, with 0, 0 near the middle of the face.
import { INK, clamp, hash, circ, oval, poly, fill, put } from './kit.js';
const star = (g, r, r2 = r * .46) => poly(g, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }));
const gleam = (g, r) => poly(g, Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, q = i % 2 ? r * .24 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }));
const pop = (t, len, on) => { const u = (t % len) / on; return u < 1 ? Math.sin(u * Math.PI) : 0; };
export function feel(g, mood, t, seed, L, R, T, B, near = 1) {
  const cx = (L + R) / 2, w = R - L, h = B - T, eye = T + h * .46, s0 = seed * 1.7; g.save(); g.lineJoin = g.lineCap = 'round';
  if (mood === 'mad') {
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * 1.15 + i / 4 + (d > 0 ? .12 : 0) + hash(seed, 3)) % 1, x = (d < 0 ? L + w * .07 : R - w * .07) + d * (6 + u * 46), y = T + h * .34 - u * u * 40 + Math.sin(u * 9 + i) * 3, r = 7 + u * 15; g.globalAlpha = clamp((1 - u) * 2.2) * clamp(u * 8); circ(g, x, y, r); fill(g, '#fff', INK, 3.5); circ(g, x - r * .25, y - r * .3, r * .35); fill(g, '#dfe9ff'); }
    g.globalAlpha = 1; put(g, R - w * .20, T + h * .10, q => { for (let i = 0; i < 4; i++) { q.rotate(Math.PI / 2); q.beginPath(); q.moveTo(5, 17); q.quadraticCurveTo(5, 5, 17, 5); q.strokeStyle = INK; q.lineWidth = 10; q.stroke(); q.strokeStyle = '#ff3b4e'; q.lineWidth = 5; q.stroke(); } }, { s: .85 + .15 * Math.sin(t * 9), rot: .3 });
  } else if (mood === 'sad') {
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * .95 + i / 4 + (d > 0 ? .13 : 0)) % 1, x = cx + d * (w * .20 + u * w * .42), y = eye - Math.sin(u * Math.PI * .8) * 30 + u * u * h * .72, r = 11.5 * clamp(u * 5) * (1 - clamp((u - .86) * 7)); if (r < 1) continue; put(g, x, y, q => { q.beginPath(); q.moveTo(0, -r * 1.7); q.quadraticCurveTo(r * 1.15, -r * .1, r * .86, r * .35); q.arc(0, r * .3, r * .88, .06, Math.PI - .06); q.quadraticCurveTo(-r * 1.15, -r * .1, 0, -r * 1.7); q.closePath(); fill(q, '#5fd0ff', INK, 3.5); oval(q, -r * .32, r * .28, r * .18, r * .3, .3); fill(q, '#e8faff'); }, { rot: d * (.9 - u * 1.5) }); }
  } else if (mood === 'ko') {
    for (let i = 0; i < 5; i++) { const a = t * 3.1 + i * Math.PI * .4, back = Math.sin(a) < 0, x = cx + Math.cos(a) * w * .50, y = T + h * .06 + Math.sin(a) * 15; g.globalAlpha = back ? .75 : 1; put(g, x, y, q => { if (i % 5 === 2) { circ(q, 0, 0, 9); fill(q, '#ff9ed0', INK, 3.5); } else { star(q, 15); fill(q, '#ffd23c', INK, 4); } }, { s: back ? .72 : 1, rot: t * 2 + i }); }
  } else if (mood === 'wow') {
    const k = .8 + .2 * Math.sin(t * 13); for (const a of [-.62, -.31, 0, .31, .62]) { const x = cx + Math.sin(a) * w * .56, y = T + h * .16 - Math.cos(a) * h * .26, dx = Math.sin(a), dy = -Math.cos(a), l = (a ? 15 : 20) * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * l, y + dy * l); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#ffd23c'; g.lineWidth = 6; g.stroke(); }
  } else if (mood === 'happy') {
    for (let i = 0; i < 4; i++) { const k = pop(t + s0 + i * .47, 1.9, .8), n = Math.floor((t + s0 + i * .47) / 1.9); if (k <= 0) continue; const d = i % 2 ? 1 : -1; put(g, cx + d * w * (.46 + hash(n, i) * .12), T + h * (.02 + hash(n, i + 5) * .55), q => { star(q, 13); fill(q, ['#ffd23c', '#ff8fc8', '#8af0ff', '#c8ff7a'][(n + i) % 4], INK, 3.5); }, { s: k, rot: t * 2 }); }
  } else if (mood === 'smug') {
    const k = pop(t + s0, 2.3, .7); if (k > 0) put(g, R - w * .17, T + h * .24, q => { gleam(q, 25); fill(q, '#fff', INK, 3.5); }, { s: k, rot: t * 1.5 });
  } else if (mood === 'sleep') {
    for (let i = 0; i < 3; i++) { const u = (t * .42 + i / 3 + hash(seed, 5)) % 1, x = R - w * .16 + u * 36 + Math.sin(u * 7) * 6, y = T + h * .12 - u * 50, r = 7 + u * 9; g.globalAlpha = clamp((1 - u) * 2.5) * clamp(u * 6); g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x - r, y + r); g.lineTo(x + r, y + r); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#cfe4ff'; g.lineWidth = 5; g.stroke(); }
  } g.restore();
}
