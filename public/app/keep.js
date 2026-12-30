// The picture you keep: your character, what you won, and what you did. Drawn on your own phone, with nobody's photos in it.
import { rr, fill, text, INK, rays, font } from './gfx/kit.js'; import { critter, loadArt, hasFace } from './gfx/critters.js';
const wrapText = (g, s, w, size) => { g.font = font('ui', size, '600'); const L = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (l && g.measureText(n).width > w) { L.push(l); l = x; } else l = n; } if (l) L.push(l); return L; };
export async function keepsake(me, b, when = new Date()) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'); await Promise.race([loadArt([me.critter]), new Promise(r => setTimeout(r, 6000))]); for (let i = 0; i < 30 && !hasFace(me.critter); i++) await new Promise(r => setTimeout(r, 200)); await Promise.allSettled(['60px Bungee', '800 40px Rubik', '60px "Permanent Marker"'].map(f => document.fonts.load(f, 'ABC abc')));
  paint(g, me, b, when); return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('blob')), 'image/jpeg', .9));
}
export function paint(g, me, b, when) {
  const q = g.createLinearGradient(0, 0, 0, 1350); q.addColorStop(0, '#5a2a96'); q.addColorStop(.6, '#2c1455'); q.addColorStop(1, '#170a30'); g.fillStyle = q; g.fillRect(0, 0, 1080, 1350); g.save(); g.beginPath(); g.rect(0, 0, 1080, 1350); g.clip(); rays(g, 540, 470, 1300, 16, .3, me.color, .16); g.restore(); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#ffd23c'; g.lineWidth = 10; rr(g, 30, 30, 1020, 1290, 44); g.stroke(); text(g, 'SHENANIGANS', 540, 128, { size: 62, f: 'shout', color: '#ffd23c' }); text(g, when.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 540, 176, { size: 30, w: 700, color: '#e6d8ff' });
  g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.ellipse(540, 690, 300, 46, 0, 0, 7); g.fill(); critter(g, me.critter, me.color, 540, 690, { s: 1.72, t: 1.1, mood: 'happy', up: 1, crown: b.champ, seed: 1 });
  text(g, me.name, 540, 800, { size: 92, f: 'hand', color: '#fff', max: 940 }); let y = 838;
  for (const t of b.titles.slice(0, 3)) { const s = Math.min(46, 1500 / Math.max(20, t.length)); g.font = font('ui', s, '800'); const w = Math.min(940, g.measureText(t).width + 70); rr(g, 540 - w / 2, y, w, 74, 37); fill(g, b.won ? '#ffd23c' : '#fff6e6', INK, 6); text(g, t, 540, y + 52, { size: s, w: 800, color: INK, max: w - 40 }); y += 90; }
  y += 22; for (const f of b.facts.slice(0, b.titles.length > 2 ? 2 : b.titles.length > 1 ? 3 : 4)) { const L = wrapText(g, f, 880, 32).slice(0, 2); L.forEach((l, i) => text(g, l, 540, y + 32 + i * 40, { size: 32, w: 600, color: '#e6d8ff', max: 900 })); y += L.length * 40 + 14; }
  const who = b.others.length ? `With ${b.others.length > 1 ? b.others.slice(0, -1).join(', ') + ' and ' + b.others.at(-1) : b.others[0]}` : ''; const L = wrapText(g, who, 900, 27).slice(0, 2); L.forEach((l, i) => text(g, l, 540, 1284 - (L.length - 1 - i) * 34, { size: 27, w: 600, color: '#b9a6dd', max: 920 }));
}
