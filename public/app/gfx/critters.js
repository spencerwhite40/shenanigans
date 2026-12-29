// The cast: ten alley animals in hoodies. Drawn from code, about 220 units tall, feet at 0,0.
import { INK, circ, oval, poly, rr, fill, put, clamp, lerp, mix, dark, light, wob, hash, text, E } from './kit.js';
export const CAST = { raccoon: 'Bandit', pigeon: 'Coo', cat: 'Scraps', possum: 'Gravy', goose: 'Honk', rat: 'Cheddar', toad: 'Gerald', bat: 'Dusk', gator: 'Chompers', roach: 'Rico' };
const FUR = { raccoon: '#8d8a9c', pigeon: '#7f93b8', cat: '#f2913d', possum: '#e9e4ea', goose: '#f8f6ee', rat: '#a58a7d', toad: '#77b84a', bat: '#6f58a8', gator: '#4ea368', roach: '#a4562c' };
const LW = 7;
const S = (c, f, w = LW) => fill(c, f, INK, w);

// mood: idle | happy | wow | mad | sad | smug | sleep. look: -1..1 each way.
function eyes(c, x, y, gap, r, o, { white = '#fff', pupil = INK, slit = false, r2 = r } = {}) {
  const { mood, t, seed, look = [0, 0] } = o, blink = mood !== 'wow' && (t * .9 + seed * 3.7) % 3.1 < .12, shut = mood === 'sleep' || mood === 'happy' || blink;
  [-1, 1].forEach((s, i) => {
    const X = x + s * gap, R = i ? r2 : r;
    if (shut) { c.beginPath(); if (mood === 'happy') c.arc(X, y + R * .45, R * .8, Math.PI * 1.12, Math.PI * 1.88); else c.arc(X, y - R * .3, R * .8, Math.PI * .12, Math.PI * .88); c.strokeStyle = INK; c.lineWidth = LW; c.lineCap = 'round'; c.stroke(); return; }
    const k = mood === 'wow' ? 1.2 : 1; circ(c, X, y, R * k); S(c, white, 6);
    const px = X + look[0] * R * .42, py = y + look[1] * R * .42, pr = R * (mood === 'wow' ? .3 : .52);
    if (slit) oval(c, px, py, pr * .55, pr * 1.25); else circ(c, px, py, pr); fill(c, pupil); circ(c, px - pr * .35, py - pr * .4, pr * .33); fill(c, '#fff');
    if (mood === 'mad' || mood === 'smug' || mood === 'sad') {
      c.save(); circ(c, X, y, R * k + 1); c.clip(); c.fillStyle = o.lid; c.beginPath();
      const drop = mood === 'smug' ? .1 : -.15, tilt = mood === 'mad' ? .55 : mood === 'sad' ? -.55 : 0;
      c.moveTo(X - R * 1.5, y - R * 2); c.lineTo(X + R * 1.5, y - R * 2); c.lineTo(X + R * 1.5, y + R * (drop - s * tilt)); c.lineTo(X - R * 1.5, y + R * (drop + s * tilt)); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(X - R * 1.5, y + R * (drop + s * tilt)); c.lineTo(X + R * 1.5, y + R * (drop - s * tilt)); c.stroke(); c.restore(); circ(c, X, y, R * k); fill(c, null, INK, 6);
    }
  });
}
function mouth(c, x, y, w, o, { tongue = '#ff6f8f', teeth = 0 } = {}) {
  const { mood, talk } = o; c.lineCap = 'round';
  const open = talk ? .35 + .65 * Math.abs(Math.sin(o.t * 13 + o.seed)) : mood === 'wow' ? 1 : mood === 'happy' ? .8 : 0;
  if (open > .1) { c.beginPath(); if (mood === 'wow') c.ellipse(x, y + w * .25, w * .38, w * .5 * open, 0, 0, 7); else { c.moveTo(x - w * .6, y); c.quadraticCurveTo(x, y + w * .1, x + w * .6, y); c.quadraticCurveTo(x + w * .5, y + w * (.25 + open), x, y + w * (.25 + open)); c.quadraticCurveTo(x - w * .5, y + w * (.25 + open), x - w * .6, y); } c.closePath(); S(c, '#5a1030', 6); c.save(); c.clip(); oval(c, x, y + w * (.35 + open), w * .42, w * .4); fill(c, tongue); if (teeth) { c.fillStyle = '#fff'; for (let i = 0; i < teeth; i++) poly(c, [[x - w * .55 + i * w * 1.1 / teeth, y - 3], [x - w * .55 + (i + 1) * w * 1.1 / teeth, y - 3], [x - w * .55 + (i + .5) * w * 1.1 / teeth, y + w * .26]]), c.fill(); } c.restore(); return; }
  c.beginPath(); if (mood === 'sad') { c.moveTo(x - w * .4, y + w * .22); c.quadraticCurveTo(x, y - w * .12, x + w * .4, y + w * .22); } else if (mood === 'mad') { c.moveTo(x - w * .4, y + w * .1); c.lineTo(x - w * .13, y); c.lineTo(x + w * .13, y + w * .1); c.lineTo(x + w * .4, y); } else if (mood === 'smug') { c.moveTo(x - w * .3, y + w * .1); c.quadraticCurveTo(x + w * .2, y + w * .22, x + w * .5, y - w * .14); } else { c.moveTo(x - w * .4, y); c.quadraticCurveTo(x - w * .2, y + w * .2, x, y + w * .02); c.quadraticCurveTo(x + w * .2, y + w * .2, x + w * .4, y); } c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
}
const whisk = (c, x, y, n = 3, len = 40) => { c.strokeStyle = INK; c.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x + s * 30, y + i * 9 - 8); c.lineTo(x + s * (30 + len), y + (i - 1) * 16 - 4); c.stroke(); } };
const both = (c, fn) => { fn(1); c.save(); c.scale(-1, 1); fn(-1); c.restore(); };

const HEAD = {
  raccoon(c, o) {
    both(c, () => { c.beginPath(); c.moveTo(28, -52); c.quadraticCurveTo(52, -98, 72, -78); c.quadraticCurveTo(84, -50, 66, -26); c.closePath(); S(c, FUR.raccoon); c.beginPath(); c.moveTo(42, -52); c.quadraticCurveTo(54, -76, 64, -66); c.quadraticCurveTo(68, -50, 60, -38); c.closePath(); fill(c, '#3b3247'); });
    c.beginPath(); c.moveTo(-86, 14); c.quadraticCurveTo(-84, -64, 0, -66); c.quadraticCurveTo(84, -64, 86, 14); c.quadraticCurveTo(60, 58, 0, 60); c.quadraticCurveTo(-60, 58, -86, 14); c.closePath(); S(c, FUR.raccoon); c.save(); c.clip();
    both(c, () => { c.beginPath(); c.moveTo(4, -24); c.quadraticCurveTo(50, -58, 96, 6); c.lineTo(96, 40); c.quadraticCurveTo(50, 34, 12, 14); c.closePath(); fill(c, '#33293f'); c.beginPath(); c.moveTo(10, -34); c.quadraticCurveTo(50, -66, 88, -18); c.quadraticCurveTo(52, -48, 10, -22); fill(c, '#f3eef6'); }); oval(c, 0, 40, 40, 32); fill(c, '#f3eef6'); c.restore();
    eyes(c, 0, -4, 36, 21, { ...o, lid: '#33293f' }); mouth(c, 0, 36, 42, o); oval(c, 0, 20, 14, 10); S(c, INK, 2); oval(c, -4, 16, 4, 3); fill(c, '#fff');
  },
  pigeon(c, o) {
    c.beginPath(); c.moveTo(-46, 66); c.quadraticCurveTo(-70, -64, 0, -70); c.quadraticCurveTo(70, -64, 46, 66); c.closePath(); S(c, FUR.pigeon); c.save(); c.clip(); c.fillStyle = '#4fc78e'; c.fillRect(-90, 34, 180, 18); c.fillStyle = '#b25ad0'; c.fillRect(-90, 50, 180, 30); oval(c, -26, -46, 22, 12, -.5); fill(c, light(FUR.pigeon, .35)); c.restore();
    eyes(c, 0, -20, 34, 24, { ...o, lid: '#5d6f95' }, { white: '#ff9d3c' });
    const op = o.talk ? 10 * Math.abs(Math.sin(o.t * 13)) : o.mood === 'wow' || o.mood === 'happy' ? 10 : 0; c.beginPath(); c.moveTo(-15, 18 + op * .5); c.lineTo(0, 44 + op * 1.6); c.lineTo(15, 18 + op * .5); c.closePath(); S(c, '#c96f28', 6); c.beginPath(); c.moveTo(-20, 8); c.quadraticCurveTo(0, -8, 20, 8); c.lineTo(0, 36); c.closePath(); S(c, '#ffb23e', 6); oval(c, -9, 1, 10, 7); S(c, '#fff', 5); oval(c, 9, 1, 10, 7); S(c, '#fff', 5);
  },
  cat(c, o) {
    both(c, s => { poly(c, s < 0 ? [[20, -52], [58, -108], [66, -86], [74, -92], [80, -26]] : [[20, -52], [62, -106], [82, -26]]); S(c, FUR.cat); poly(c, [[40, -58], [60, -86], [68, -44]]); fill(c, '#ffc2b0'); });
    c.beginPath(); c.moveTo(-84, 6); c.quadraticCurveTo(-80, -64, 0, -64); c.quadraticCurveTo(80, -64, 84, 6); c.quadraticCurveTo(70, 58, 0, 60); c.quadraticCurveTo(-70, 58, -84, 6); c.closePath(); S(c, FUR.cat); c.save(); c.clip(); c.fillStyle = dark(FUR.cat, .28); for (const x of [-18, 0, 18]) poly(c, [[x - 7, -70], [x + 7, -70], [x, x ? -36 : -26]]), c.fill(); both(c, () => { poly(c, [[92, -8], [56, 0], [92, 8]]); c.fill(); poly(c, [[92, 16], [60, 20], [88, 32]]); c.fill(); }); oval(c, 0, 40, 34, 26); fill(c, '#fff0dc'); c.restore();
    eyes(c, 0, -8, 36, 23, { ...o, lid: dark(FUR.cat, .2) }, { white: '#eaff7a', slit: o.mood !== 'wow' }); mouth(c, 0, 28, 40, o, { teeth: 0 }); poly(c, [[-9, 14], [9, 14], [0, 25]]); S(c, '#ff7d95', 5); whisk(c, 0, 26);
  },
  possum(c, o) {
    both(c, () => { circ(c, 58, -58, 27); S(c, '#3b3247'); circ(c, 58, -56, 13); fill(c, '#ff9db4'); });
    c.beginPath(); c.moveTo(-74, -18); c.quadraticCurveTo(-56, -70, 0, -68); c.quadraticCurveTo(56, -70, 74, -18); c.quadraticCurveTo(66, 26, 26, 58); c.quadraticCurveTo(0, 72, -26, 58); c.quadraticCurveTo(-66, 26, -74, -18); c.closePath(); S(c, FUR.possum); both(c, () => { oval(c, 33, -12, 26, 24, .4); fill(c, '#b9afc2'); }); for (const [x, h] of [[-12, 20], [0, 30], [12, 18]]) { c.beginPath(); c.moveTo(x - 6, -66); c.lineTo(x + 4, -66 - h); c.lineTo(x + 8, -64); S(c, FUR.possum, 5); }
    eyes(c, 0, -14, 33, 19, { ...o, lid: '#b9afc2' }, { white: INK, pupil: '#3b2a4c' }); if (!['happy', 'sleep'].includes(o.mood)) both(c, () => { circ(c, 27, -20, 6); fill(c, '#fff'); });
    mouth(c, 0, 42, 44, o, { teeth: 7 }); if (o.mood === 'idle' && !o.talk) { c.fillStyle = '#fff'; for (const x of [-13, -4, 5]) { poly(c, [[x, 44], [x + 8, 44], [x + 4, 54]]); S(c, '#fff', 3); } } circ(c, 0, 28, 12); S(c, '#ff7d95', 6);
  },
  goose(c, o) {
    c.beginPath(); c.moveTo(-30, 90); c.quadraticCurveTo(-30, 0, -44, -30); c.quadraticCurveTo(-46, -86, 0, -88); c.quadraticCurveTo(46, -86, 44, -30); c.quadraticCurveTo(30, 0, 30, 90); c.closePath(); S(c, FUR.goose); oval(c, 0, -80, 9, 12); fill(c, '#ffb23e');
    eyes(c, 0, -52, 24, 16, { ...o, mood: o.mood === 'idle' ? 'mad' : o.mood, lid: '#dcd6c6' });
    const op = o.talk ? 16 * Math.abs(Math.sin(o.t * 13)) : ['wow', 'happy'].includes(o.mood) ? 16 : 0; if (op) { c.beginPath(); c.moveTo(-30, -20); c.quadraticCurveTo(0, 12 + op * 1.6, 30, -20); c.closePath(); S(c, '#8c2d1d', 6); oval(c, 0, -12 + op, 14, 7); fill(c, '#ff6f8f'); } c.beginPath(); c.moveTo(-34, -20); c.quadraticCurveTo(-26, -42, 0, -40); c.quadraticCurveTo(26, -42, 34, -20); c.quadraticCurveTo(0, 10, -34, -20); c.closePath(); S(c, '#ff8a2a', 6); c.fillStyle = INK; oval(c, -8, -28, 3, 4); c.fill(); oval(c, 8, -28, 3, 4); c.fill();
  },
  rat(c, o) {
    both(c, () => { circ(c, 62, -50, 36); S(c, FUR.rat); circ(c, 62, -49, 22); fill(c, '#ffb3bd'); });
    c.beginPath(); c.moveTo(-62, -14); c.quadraticCurveTo(-54, -68, 0, -68); c.quadraticCurveTo(54, -68, 62, -14); c.quadraticCurveTo(60, 30, 28, 54); c.quadraticCurveTo(0, 66, -28, 54); c.quadraticCurveTo(-60, 30, -62, -14); c.closePath(); S(c, FUR.rat); oval(c, 0, 34, 32, 24); fill(c, light(FUR.rat, .35)); eyes(c, 0, -18, 27, 20, { ...o, lid: dark(FUR.rat, .2) }, { r2: 24 });
    rr(c, -13, 44, 26, 24, 4); S(c, '#fff8dd', 5); c.beginPath(); c.moveTo(0, 46); c.lineTo(0, 66); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); mouth(c, 0, 38, 36, o); circ(c, 0, 20, 12); S(c, '#ff7d95', 6); whisk(c, 0, 28, 3, 46);
  },
  toad(c, o) {
    both(c, () => { circ(c, 46, -42, 31); S(c, FUR.toad); });
    c.beginPath(); c.moveTo(-96, 18); c.quadraticCurveTo(-92, -44, 0, -42); c.quadraticCurveTo(92, -44, 96, 18); c.quadraticCurveTo(80, 60, 0, 60); c.quadraticCurveTo(-80, 60, -96, 18); c.closePath(); S(c, FUR.toad); both(c, () => { c.save(); circ(c, 46, -42, 27); fill(c, FUR.toad); c.restore(); }); c.save(); oval(c, 0, 48, 64, 18); fill(c, '#d8eb9a'); for (const [x, y, r] of [[-74, 0, 7], [-62, -16, 5], [70, -6, 8], [82, 14, 5], [0, -28, 5]]) { circ(c, x, y, r); fill(c, dark(FUR.toad, .28)); } c.restore();
    eyes(c, 0, -44, 46, 22, { ...o, lid: dark(FUR.toad, .15) }, { white: '#ffe27a' }); if (['happy', 'wow'].includes(o.mood) || o.talk) mouth(c, 0, 6, 88, o); else { c.beginPath(); c.moveTo(-70, o.mood === 'sad' ? 28 : 12); c.quadraticCurveTo(0, o.mood === 'sad' ? 0 : 34, 70, o.mood === 'sad' ? 28 : 10); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); } c.fillStyle = INK; oval(c, -9, -8, 3, 4); c.fill(); oval(c, 9, -8, 3, 4); c.fill();
  },
  bat(c, o) {
    both(c, () => { c.beginPath(); c.moveTo(16, -46); c.quadraticCurveTo(38, -124, 76, -122); c.quadraticCurveTo(96, -70, 70, -18); c.closePath(); S(c, FUR.bat); c.beginPath(); c.moveTo(36, -52); c.quadraticCurveTo(50, -96, 70, -102); c.quadraticCurveTo(78, -66, 62, -34); c.closePath(); fill(c, '#ff9dc4'); });
    c.beginPath(); c.moveTo(-72, 0); c.quadraticCurveTo(-72, -62, 0, -62); c.quadraticCurveTo(72, -62, 72, 0); c.quadraticCurveTo(64, 56, 0, 60); c.quadraticCurveTo(-64, 56, -72, 0); c.closePath(); S(c, FUR.bat); oval(c, 0, 26, 42, 30); fill(c, light(FUR.bat, .3)); eyes(c, 0, -12, 32, 25, { ...o, lid: dark(FUR.bat, .2) }, { white: '#fff6c9' }); mouth(c, 0, 30, 46, o); both(c, () => { poly(c, [[8, 34], [19, 33], [14, 50]]); S(c, '#fff', 4); }); c.beginPath(); c.moveTo(-14, 18); c.quadraticCurveTo(-8, 4, 0, 12); c.quadraticCurveTo(8, 4, 14, 18); c.quadraticCurveTo(0, 28, -14, 18); S(c, '#ff7da8', 5);
  },
  gator(c, o) {
    both(c, () => { circ(c, 36, -56, 27); S(c, FUR.gator); });
    c.beginPath(); c.moveTo(-60, -42); c.quadraticCurveTo(0, -64, 60, -42); c.quadraticCurveTo(66, -10, 76, 24); c.quadraticCurveTo(78, 56, 40, 58); c.lineTo(-40, 58); c.quadraticCurveTo(-78, 56, -76, 24); c.quadraticCurveTo(-66, -10, -60, -42); c.closePath(); S(c, FUR.gator); both(c, () => { circ(c, 36, -56, 23); fill(c, FUR.gator); });
    eyes(c, 0, -56, 36, 19, { ...o, lid: dark(FUR.gator, .15) }, { white: '#fff3a0', slit: o.mood !== 'wow' }); for (const [x, y] of [[-22, -24], [0, -30], [22, -24], [-12, -8], [12, -8]]) { oval(c, x, y, 7, 5); fill(c, dark(FUR.gator, .25)); } both(c, () => { oval(c, 20, 10, 7, 5); fill(c, INK); });
    const op = o.talk ? 20 * Math.abs(Math.sin(o.t * 13)) : ['wow', 'happy'].includes(o.mood) ? 20 : 4; c.beginPath(); c.moveTo(-72, 30); c.quadraticCurveTo(0, 42, 72, 30); c.quadraticCurveTo(60, 48 + op, 0, 50 + op); c.quadraticCurveTo(-60, 48 + op, -72, 30); c.closePath(); S(c, '#7a1d35', 6); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const x = -60 + i * 16; poly(c, [[x, 33], [x + 14, 33], [x + 7, 46]]); fill(c, '#fff', INK, 3); }
  },
  roach(c, o) {
    const sw = Math.sin(o.t * 3 + o.seed) * 10; both(c, s => { c.beginPath(); c.moveTo(18, -56); c.quadraticCurveTo(36, -118, 82 + sw * s, -122); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); circ(c, 82 + sw * s, -122, 7); fill(c, INK); });
    c.beginPath(); c.moveTo(-66, -6); c.quadraticCurveTo(-64, -64, 0, -66); c.quadraticCurveTo(64, -64, 66, -6); c.quadraticCurveTo(56, 58, 0, 60); c.quadraticCurveTo(-56, 58, -66, -6); c.closePath(); S(c, FUR.roach); oval(c, -26, -44, 22, 9, -.35); fill(c, light(FUR.roach, .5)); eyes(c, 0, -10, 32, 28, { ...o, lid: dark(FUR.roach, .2) }); mouth(c, 0, 32, 42, o); both(c, () => { c.beginPath(); c.moveTo(16, 50); c.quadraticCurveTo(26, 66, 12, 74); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); });
  },
};
const HY = { goose: -158, toad: -118, pigeon: -132, gator: -126 }; // where the head sits
const TAIL = {
  raccoon(c, t) { c.beginPath(); c.moveTo(30, -22); c.quadraticCurveTo(108, -10, 98, -78 + t); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 42; c.stroke(); c.strokeStyle = FUR.raccoon; c.lineWidth = 29; c.stroke(); c.setLineDash([12, 16]); c.lineCap = 'butt'; c.strokeStyle = '#33293f'; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; },
  cat(c, t) { c.beginPath(); c.moveTo(30, -20); c.bezierCurveTo(100, -10, 70, -80, 104, -96 + t); line2(c, FUR.cat, 18); }, rat(c, t) { c.beginPath(); c.moveTo(30, -14); c.bezierCurveTo(90, 6, 86, -50, 120, -40 + t); line2(c, '#ffb3bd', 9); }, possum(c, t) { c.beginPath(); c.moveTo(30, -14); c.bezierCurveTo(100, 4, 110, -60, 76, -70 + t); line2(c, '#ff9db4', 11); }, gator(c, t) { c.beginPath(); c.moveTo(20, -44); c.quadraticCurveTo(80, -30, 128, -40 + t); c.quadraticCurveTo(90, 4, 20, -4); c.closePath(); S(c, FUR.gator); },
  bat(c, t, o) { both(c, () => { const f = o.up ? -30 : t; c.beginPath(); c.moveTo(34, -84); c.quadraticCurveTo(90, -150 + f, 128, -112 + f); c.quadraticCurveTo(104, -92, 112, -62); c.quadraticCurveTo(84, -72, 72, -36); c.quadraticCurveTo(56, -50, 36, -36); c.closePath(); S(c, dark(FUR.bat, .22)); }); },
  goose(c, t) { both(c, () => { c.beginPath(); c.moveTo(34, -78); c.quadraticCurveTo(82, -70 + t, 76, -26); c.quadraticCurveTo(56, -20, 34, -30); c.closePath(); S(c, FUR.goose); }); },
};
const line2 = (c, col, w) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 13; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };

export function critter(c, kind, color, x, y, { s = 1, t = 0, mood = 'idle', look = [0, 0], talk = false, up = 0, wave = false, hop = 0, flip = false, seed = 0, squash = 0, hold = null, hat = null, headOnly = false, ghost = false, walk = 0, shadow = true, rot = 0, crown = false } = {}) {
  const fur = FUR[kind] ?? FUR.raccoon, o = { mood, t, seed, look, talk, up: up > .5 }; if (!HEAD[kind]) kind = 'raccoon';
  const br = Math.sin(t * 2.6 + seed * 4) * .018 - squash, sy = 1 + br, sx = 1 - br * .8;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.lineJoin = c.lineCap = 'round'; if (ghost) c.globalAlpha *= .45;
  if (headOnly) { c.translate(0, kind === 'goose' ? 40 : 0); c.rotate(rot); HEAD[kind](c, o); if (crown) tiara(c, kind); c.restore(); return; }
  if (shadow) { const k = 1 - clamp(hop / 300) * .5; oval(c, 0, 2, 72 * k, 13 * k); c.fillStyle = 'rgba(10,3,20,.42)'; c.fill(); }
  c.translate(0, -hop); c.rotate(rot); c.scale(sx, sy); const sw = wob(t, seed);
  TAIL[kind]?.(c, sw * 8, o);
  // legs
  for (const q of [-1, 1]) { const st = walk ? Math.sin(t * walk + (q > 0 ? Math.PI : 0)) : 0; put(c, q * 21 + st * 10, -10 - Math.max(0, st) * 12, g => { rr(g, -15, -20, 30, 28, 12); S(g, kind === 'pigeon' || kind === 'goose' ? '#ff8a2a' : dark(fur, .15)); }); }
  const arm = (side, lift, front) => put(c, side * 40, -80, g => { const a = lift; g.rotate(side * (-.25 - a * 2.35)); rr(g, -14, -8, 28, 58, 14); S(g, front ? light(color, .06) : color); circ(g, 0, 52, 15); S(g, fur); });
  const L = Math.max(up, 0), R = Math.max(up, wave ? .82 + .16 * Math.sin(t * 11) : 0); if (kind === 'roach') { put(c, 0, 18, () => { arm(-1, L * .5, false); arm(1, R * .5, false); }); }
  // hoodie
  c.beginPath(); c.moveTo(-40, -98); c.quadraticCurveTo(-60, -50, -52, -14); c.quadraticCurveTo(0, 2, 52, -14); c.quadraticCurveTo(60, -50, 40, -98); c.closePath(); S(c, color); c.save(); c.clip(); c.fillStyle = dark(color, .22); c.beginPath(); c.moveTo(-64, -20); c.quadraticCurveTo(0, -6, 64, -20); c.lineTo(64, 10); c.lineTo(-64, 10); c.fill(); c.fillStyle = light(color, .28); oval(c, -32, -66, 9, 26, .1); c.fill(); c.restore();
  c.beginPath(); c.moveTo(-24, -24); c.lineTo(-17, -46); c.lineTo(17, -46); c.lineTo(24, -24); c.closePath(); fill(c, dark(color, .14), INK, 5);
  arm(-1, L, true); if (!hold) arm(1, R, true);
  const hy = (HY[kind] ?? -136); put(c, look[0] * 4, hy + (talk ? Math.abs(Math.sin(t * 13)) * -4 : 0) + (mood === 'sad' ? 8 : 0), g => { oval(g, 0, 56, 46, 17); S(g, dark(color, .1)); g.rotate(sw * .035 + (mood === 'smug' ? .08 : 0)); HEAD[kind](g, o); if (crown) tiara(g, kind); hat?.(g); }, { s: .93 });
  c.strokeStyle = '#fff'; c.lineWidth = 5; if (kind !== 'goose') for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 13, -80); c.lineTo(q * 14, -58 + sw * 3); c.stroke(); }
  if (hold) { arm(1, .32, true); put(c, 74, -70, hold); }
  c.restore();
}
function tiara(c, kind) { const y = { goose: -92, toad: -44, gator: -74 }[kind] ?? -70; put(c, 0, y, g => { poly(g, [[-34, 8], [-40, -30], [-18, -12], [0, -42], [18, -12], [40, -30], [34, 8]]); S(g, '#ffd23c', 6); for (const [x, q] of [[-40, -32], [0, -44], [40, -32]]) { circ(g, x, q, 6); S(g, '#ff3ea5', 4); } }, { rot: .1 }); }
// Name tag under a critter.
export function tag(c, name, color, x, y, { size = 26, on = false, max = 170 } = {}) {
  c.save(); c.font = `700 ${size}px "Rubik", sans-serif`; let w = c.measureText(name).width; if (w > max) { size *= max / w; w = max; } w += size * 1.1; const h = size * 1.5; rr(c, x - w / 2, y + 4, w, h, h / 2); fill(c, INK); rr(c, x - w / 2, y, w, h, h / 2); fill(c, on ? color : '#241338', INK, 5); c.restore();
  text(c, name, x, y + h * .7, { size, w: 700, color: on ? INK : light(color, .35) });
}
