// Little canvases inside ordinary pages: characters, game icons and the logo, moving gently.
import { env, W } from './gfx/kit.js';
import { critter, CAST, isMe, suitHead } from './gfx/critters.js';
import { icon, logo, emote } from './gfx/scenes.js'; import { lane } from './gfx/night.js'; import { SUITHEADS } from './art/suits/suits.js';
env.make ??= (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Lists of people use one small sheet with everybody's head on it, so a phone never fetches 24 full characters.
const HEADS = Object.keys(CAST), COLS = 6, CELL = 168; let sheet = null, tries = 0;
function heads() { if (sheet || tries > 3 || typeof Image === 'undefined') return; tries++; const i = new Image(); sheet = i; i.onerror = () => { sheet = null; if (tries < 3) setTimeout(heads, 2000 * tries); else tries = 9; }; i.src = '/app/art/heads.webp?v=1'; }
let suits = null, suitTries = 0; function suitSheet() { if (suits || suitTries > 3) return; suitTries++; const i = new Image(); suits = i; i.onerror = () => { suits = null; }; i.src = `/app/art/suits/heads.webp?v=${SUITHEADS}`; }
// The Chicken duel on a phone: your own car, your own cliff.
export function drive(c, u, critter_, color) { const w = c.clientWidth, h = c.clientHeight; if (!w) return; const k = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); const s = w / 760; lane(g, { critter: critter_, color }, 70 * s, w - 120 * s, h * .62, u, performance.now() / 1000, { s: s * 1.25 }); }
let roots = new Set(), going = false;
export function faces(root) { roots.add(root); if (!going) { going = true; let last = 0; const t0 = performance.now(); document.fonts?.ready.then(() => document.fonts.load('60px Bungee', 'SHENANIGANS')); const run = now => { requestAnimationFrame(run); if (now - last < (calm ? 900 : 48)) return; last = now; for (const r of roots) { if (!r.isConnected) { roots.delete(r); continue; } r.querySelectorAll('canvas[data-critter],canvas[data-icon],canvas[data-em],canvas[data-logo]').forEach((c, i) => paint(c, (now - t0) / 1000, i)); } }; requestAnimationFrame(run); } }
function paint(c, T, i) {
  const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const d = c.dataset, k = Math.min(2, devicePixelRatio || 1), still = d.icon && c._done === d.icon + w; if (still) return;
  if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
  if (d.icon) { icon(g, d.icon, w / 2, h / 2, Math.min(w, h) / 96); c._done = d.icon + w; }
  else if (d.em) emote(g, d.em, w / 2, h / 2, Math.min(w, h) / 84);
  else if (d.logo != null) { const s = w / 560; g.setTransform(k * s, 0, 0, k * s, 0, 0); logo(g, w / s / 2, h / s * .42, 70, T, { enter: T }); }
  else if (d.head != null && tries < 9 && HEADS.includes(d.critter)) { heads(); if (!sheet?.naturalWidth) return; const n = HEADS.indexOf(d.critter), q = Math.min(w, h); g.drawImage(sheet, n % COLS * CELL, Math.floor(n / COLS) * CELL, CELL, CELL, (w - q) / 2, (h - q) / 2 + Math.sin(T * 1.9 + i * 1.3) * q * .015, q, q); }
  else if (d.head != null && isMe(d.critter) && suitTries <= 3) { suitSheet(); if (!suits?.naturalWidth) return; const q = Math.min(w, h); g.translate((w - q) / 2, (h - q) / 2 + Math.sin(T * 1.9 + i * 1.3) * q * .015); suitHead(g, d.critter, d.color, suits, q); }
  else if (d.head != null) critter(g, d.critter, d.color, w / 2, h * .57, { s: Math.min(w, h) / 205, headOnly: true, t: T, seed: i, mood: d.mood });
  else { const up = d.up != null; critter(g, d.critter, d.color, w / 2, h * .95, { s: isMe(d.critter) ? Math.min(w / 312, h / 312) : Math.min(w / 262, h / 275), t: T, seed: i, mood: d.mood, up: up ? .8 + .2 * Math.sin(T * 9) : 0, hop: up ? Math.abs(Math.sin(T * 4.5)) * 16 : 0, crown: d.crown != null, look: [Math.sin(T * .6 + i) * .6, 0] }); }
}
