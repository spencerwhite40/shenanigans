// Every sound and every song is made on the spot, so there are no audio files to license or load.
let ctx = null, bus = null, duck = null, music = null, noise = null;
// How loud this screen was last time. 0 to 1, and off.
const kept = (() => { try { return JSON.parse(localStorage.getItem('na-sound')) ?? {}; } catch { return {}; } })(); let on = kept.on ?? true, loud = kept.loud ?? 1;
const keep = () => { try { localStorage.setItem('na-sound', JSON.stringify({ on, loud })); } catch { /* private mode */ } if (bus) bus.gain.setTargetAtTime(on ? .85 * loud * loud : 0, ctx.currentTime, .05); };
export function rig(c) { // also used by the offline sound check
  ctx = c; const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; bus = c.createGain(); bus.gain.value = on ? .85 * loud * loud : 0; bus.connect(comp).connect(c.destination); duck = c.createGain(); duck.gain.value = 0; duck.connect(bus);
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export const sound = {
  start() { try { if (!ctx) rig(new (window.AudioContext || window.webkitAudioContext)()); ctx.resume()?.catch?.(() => {}); } catch { ctx = null; bus = duck = null; } if (ctx && !music) loop(); },
  // 'none' when this browser has no sound at all, 'blocked' until somebody taps the page.
  get state() { return !(window.AudioContext || window.webkitAudioContext) ? 'none' : ctx?.state === 'running' ? 'on' : 'blocked'; },
  get on() { return on; }, toggle() { on = !on; keep(); return on; },
  get loud() { return loud; }, louder(d) { loud = Math.max(.2, Math.min(1, Math.round((loud + d) * 10) / 10)); if (d > 0) on = true; keep(); return loud; },
  play(name) { if (!ctx || !on || ctx.state !== 'running') return; try { S[name]?.(ctx.currentTime); } catch { /* one lost beep is fine */ } },
  song(id, vol = 1) { if (want.id === id && want.vol === vol) return; if (want.id !== id) { want.at = null; step = 0; } want.id = id; want.vol = vol; if (duck) duck.gain.setTargetAtTime(id ? .32 * vol : 0, ctx.currentTime, .25); },
};
function tone(t, f, len, { type = 'triangle', vol = .12, to = f, att = .008, out = bus, cut = 0, bend = len } = {}) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + bend); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); let e = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); e = l; } e.connect(g).connect(out); o.start(t); o.stop(t + len + .03); }
function hiss(t, len, { vol = .1, f = 4000, q = .7, type = 'bandpass', to = f, out = bus, att = .004 } = {}) { const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(l).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + len + .03); }
const N = n => 440 * 2 ** ((n - 69) / 12);
const run = (t, notes, gap, o) => notes.forEach((n, i) => tone(t + i * gap, N(n), o.len ?? gap * 2, o));
export const S = {
  join: t => run(t, [64, 71, 76], .07, { type: 'square', vol: .06, len: .16, cut: 2600 }),
  tick: t => { tone(t, 1300, .05, { type: 'square', vol: .05 }); tone(t, 90, .09, { vol: .12 }); },
  lock: t => { tone(t, 240, .09, { type: 'square', vol: .07, to: 420, cut: 2200 }); tone(t + .07, 620, .12, { vol: .1 }); },
  phase: t => { hiss(t, .35, { f: 500, to: 5000, vol: .09 }); run(t + .06, [57, 64, 69], .05, { type: 'sawtooth', vol: .05, len: .35, cut: 1800 }); },
  whoosh: t => hiss(t, .28, { f: 400, to: 3800, vol: .14 }), slide: t => { hiss(t, .4, { f: 3000, to: 300, vol: .12 }); run(t + .05, [60, 67, 72], .06, { type: 'square', vol: .05, len: .3, cut: 2400 }); },
  splat: t => { hiss(t + .3, .22, { f: 700, to: 180, type: 'lowpass', vol: .4 }); tone(t, 700, .3, { type: 'sine', vol: .05, to: 260 }); tone(t + .3, 170, .16, { vol: .2, to: 60 }); },
  card: t => { hiss(t, .09, { f: 2600, vol: .16 }); tone(t, 180, .06, { vol: .1, to: 90 }); }, pop: t => tone(t, 300, .11, { type: 'sine', vol: .2, to: 760 }),
  roll: t => { for (let i = 0; i < 26; i++) hiss(t + i * .05, .06, { f: 900, type: 'lowpass', vol: .05 + i * .0055 }); },
  cash: t => { hiss(t, .12, { f: 5200, vol: .12 }); run(t + .05, [88, 93], .09, { type: 'square', vol: .07, len: .5, cut: 5000 }); for (let i = 0; i < 9; i++) tone(t + .2 + i * .06, 1700 + Math.random() * 1700, .12, { vol: .035 }); tone(t, 90, .3, { vol: .2, to: 45 }); },
  bad: t => { run(t, [58, 57, 56], .2, { type: 'sawtooth', vol: .09, len: .24, cut: 1300 }); tone(t + .6, N(55), .8, { type: 'sawtooth', vol: .1, to: N(49), cut: 1200 }); },
  win: t => { run(t, [60, 64, 67, 72], .11, { type: 'square', vol: .08, len: .2, cut: 3200 }); for (const n of [60, 67, 72, 76, 79]) tone(t + .46, N(n), 1.1, { type: 'sawtooth', vol: .05, cut: 2600 }); hiss(t + .46, .9, { f: 7000, vol: .06, type: 'highpass' }); },
  fanfare: t => { run(t, [67, 67, 67, 72], .12, { type: 'sawtooth', vol: .08, len: .2, cut: 2600 }); for (const n of [60, 64, 67, 72]) tone(t + .5, N(n), .9, { type: 'sawtooth', vol: .05, cut: 2400 }); hiss(t + .5, .8, { f: 6500, vol: .07, type: 'highpass' }); },
  caught: t => { for (let i = 0; i < 4; i++) { tone(t + i * .16, 880, .09, { type: 'square', vol: .07, cut: 3500 }); tone(t + i * .16 + .08, 660, .09, { type: 'square', vol: .07, cut: 3500 }); } run(t + .7, [72, 76, 79, 84], .07, { type: 'square', vol: .07, len: .3, cut: 3500 }); },
  thunder: t => { hiss(t, 2.4, { f: 900, to: 60, type: 'lowpass', vol: .5 }); tone(t, 60, 1.8, { type: 'sine', vol: .3, to: 28 }); },
  slam: t => { hiss(t, .3, { f: 2400, to: 200, type: 'lowpass', vol: .4 }); tone(t, 140, .5, { vol: .3, to: 40 }); for (const f of [523, 787, 1190, 1480]) tone(t + .01, f, 1.1, { type: 'square', vol: .02 }); },
  laugh: t => { for (let i = 0; i < 6; i++) tone(t + i * .15, 250 - i * 14, .12, { type: 'sawtooth', vol: .12, to: 165 - i * 9, cut: 1200 }); },
  alarm: t => { for (let i = 0; i < 6; i++) tone(t + i * .14, i % 2 ? 620 : 930, .13, { type: 'square', vol: .08, cut: 3000 }); },
  power: t => { tone(t, 420, 1.3, { type: 'sawtooth', vol: .16, to: 26, cut: 1600 }); hiss(t, .2, { f: 3000, vol: .25 }); }, shutter: t => { hiss(t, .05, { f: 5200, vol: .3 }); hiss(t + .08, .07, { f: 3000, vol: .26 }); tone(t + .1, 2100, .5, { type: 'sine', vol: .03, to: 4200 }); },
  zoom: t => { tone(t, 110, 1.3, { type: 'sawtooth', vol: .1, to: 330, cut: 1500 }); hiss(t, 1.2, { f: 700, to: 2600, vol: .07 }); },
};
// Songs: a bar is 16 steps. Letters are drums, numbers are steps from the key note.
const B = s => s.trim().split(/\s+/).map(x => x === '.' ? null : x.split(',').map(Number));
export const SONGS = {
  menu: { bpm: 104, key: 45, swing: .14, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 8], [3, 7, 10, 14]], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', bass: B('0 . . 0 . . 7 . 0 . 10 . 7 . 12 .'), lead: [B('12 . 15 . . 19 . . 17 . 15 . 12 . . .'), B('. . 17 . 20 . . 17 . . 15 . 12 . 10 .'), B('14 . . 17 . . 14 . 10 . . . 14 . 17 .'), B('19 . 15 . . 14 . . 10 . . . . . . .')], wave: 'square' },
  lowball: { bpm: 92, key: 43, swing: .3, chords: [[0, 4, 7, 10], [0, 4, 7, 10], [5, 9, 12, 15], [7, 11, 14, 17]], k: 'x.....x.x.......', s: '....x.......x...', h: 'x..xx..xx..xx..x', bass: B('0 . . . 4 . . . 7 . . . 9 . 10 .'), lead: [B('12 . . 16 . . 19 . . . 16 . . . . .'), B('. . . . 22 . . 21 . 19 . . 16 . . .'), B('17 . . 21 . . 24 . . . 21 . . . . .'), B('19 . 17 . 14 . . . 11 . . . 7 . . .')], wave: 'triangle' },
  blanks: { bpm: 116, key: 40, swing: 0, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', bass: B('0 . 0 0 . 0 . 0 0 . 0 0 . 0 . 12'), lead: [B('24 . . 22 . . 19 . . . 15 . 17 . 19 .'), B('. . . . 19 . 15 . 12 . . . . . . .'), B('26 . . 22 . . 19 . . . 22 . 19 . 15 .'), B('14 . . . 17 . . . 22 . . . . . . .')], wave: 'sawtooth' },
  alibi: { bpm: 74, key: 38, swing: .26, chords: [[0, 3, 7, 11], [0, 3, 7, 10], [-4, 0, 3, 8], [-5, -1, 2, 5]], k: 'x.........x.....', s: '........x.......', h: '....x..x....x..x', bass: B('0 . . . 3 . . . 7 . . . 6 . . 5'), lead: [B('. . . . 15 . 14 . . . . . 11 . . .'), B('12 . . . . . . . . . 10 . . . 7 .'), B('. . . . 15 . . 12 . . . . 8 . . .'), B('7 . . . 11 . . . . . . . . . . .')], wave: 'triangle' },
  plug: { bpm: 126, key: 41, swing: .2, chords: [[0, 4, 7, 9], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], k: 'x...x...x...x...', s: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.', bass: B('0 . . . 7 . . . 0 . . . 7 . . .'), lead: [B('12 . 16 . 19 . 21 . 19 . 16 . 12 . . .'), B('21 . 19 . 16 . 12 . 9 . . . . . . .'), B('14 . 17 . 21 . 24 . 21 . 17 . 14 . . .'), B('19 . . 19 . . 19 . 23 . . . 19 . . .')], wave: 'square' },
  photos: { bpm: 84, key: 37, swing: 0, chords: [[0, 3, 6, 10], [1, 5, 8, 12], [0, 3, 6, 9], [-1, 2, 6, 9]], k: 'x.......x..x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', bass: B('0 . . 0 . . 6 . . . 3 . . . 1 .'), lead: [B('24 . 27 . 24 . 30 . . . 27 . 24 . . .'), B('25 . . . 29 . . . 32 . . . . . . .'), B('24 . 27 . 24 . 33 . . . 30 . 27 . . .'), B('23 . . . 26 . . . 21 . . . . . . .')], wave: 'triangle' },
  whosaid: { bpm: 138, key: 40, swing: 0, chords: [[0, 4, 7, 12], [5, 9, 12, 16], [7, 11, 14, 17], [0, 4, 7, 12]], k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', bass: B('0 . 0 . 7 . 0 . 0 . 7 . 9 . 7 .'), lead: [B('12 . 12 . 16 . 19 . . . 16 . 12 . . .'), B('17 . 17 . 21 . 24 . . . 21 . 17 . . .'), B('19 . 23 . 26 . 23 . 19 . . . 17 . . .'), B('16 . . 14 . . 12 . . . . . . . . .')], wave: 'square' },
  recap: { bpm: 122, key: 43, swing: 0, chords: [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 8]], k: 'x...x...x...x.x.', s: '....x.......x...', h: '..x...x...x...xx', bass: B('0 . . 0 . . 0 . . 0 . . 12 . 10 .'), lead: [B('19 . . . 22 . . . 24 . 22 . 19 . . .'), B('. . 15 . . . 17 . . . 19 . . . . .'), B('20 . . . 19 . . . 15 . 12 . . . . .'), B('17 . . . 22 . . . 26 . . . . . . .')], wave: 'sawtooth' },
};
const want = { id: null, vol: 1, at: null }; let step = 0;
export function beat(id, n, t) { // one sixteenth of a song
  const m = SONGS[id], bar = Math.floor(n / 16) % 8, i = n % 16, ch = m.chords[bar % 4], L = 60 / m.bpm / 4; if (i % 2) t += L * m.swing * 2; const out = duck;
  if (m.k[i] === 'x') tone(t, 130, .2, { type: 'sine', vol: .5, to: 44, out, bend: .11 }); if (m.s[i] === 'x') { hiss(t, .14, { f: 1900, vol: .22, out }); tone(t, 210, .08, { vol: .12, out, to: 130 }); } if (m.h[i] === 'x') hiss(t, i % 4 === 2 ? .07 : .035, { f: 8200, type: 'highpass', vol: .06, out });
  const b = m.bass[i]; if (b) tone(t, N(m.key + ch[0] + (b[0] > 11 ? b[0] : b[0])), L * 2.2, { type: 'triangle', vol: .34, out }); if (i === 0 || i === 6 || i === 11) for (const x of ch) tone(t, N(m.key + 24 + x), L * (i ? 1.6 : 3), { type: 'sawtooth', vol: .035, out, cut: 1500 });
  const l = bar < 4 || n % 128 < 112 ? m.lead[bar % 4][i] : null; if (l && (bar >= 2 || n >= 128)) for (const x of l) tone(t, N(m.key + 12 + x), L * 2.4, { type: m.wave, vol: m.wave === 'triangle' ? .16 : .06, out, cut: 2600 });
}
function loop() { music = setInterval(() => { if (!ctx || ctx.state !== 'running' || !want.id) { want.at = null; return; } const L = 60 / SONGS[want.id].bpm / 4; if (want.at == null || want.at < ctx.currentTime - .3) want.at = ctx.currentTime + .08; while (want.at < ctx.currentTime + .22) { if (on) beat(want.id, step, want.at); step++; want.at += L; } }, 60); if (want.id) duck.gain.setTargetAtTime(.32 * want.vol, ctx.currentTime, .25); }
