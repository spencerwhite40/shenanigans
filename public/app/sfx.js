// Every sound is made on the spot, so there are no audio files to license or load.
let ctx = null, on = true;
export const sound = {
  start() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { ctx = null; } },
  get on() { return on; }, toggle() { on = !on; return on; },
  play(name) { if (!ctx || !on || ctx.state !== 'running') return; (S[name] ?? (() => {}))(); },
};
function tone(f, at, len, { type = 'triangle', vol = .12, to = f } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
}
const S = {
  join: () => { tone(330, 0, .12); tone(495, .08, .18); },
  tick: () => tone(1250, 0, .05, { type: 'square', vol: .03 }),
  lock: () => tone(190, 0, .14, { type: 'square', vol: .06, to: 90 }),
  phase: () => { tone(98, 0, .5, { type: 'sawtooth', vol: .05 }); tone(147, .02, .5, { type: 'sawtooth', vol: .04 }); },
  drop: () => tone(900, 0, .8, { type: 'sine', vol: .12, to: 80 }),
  slide: () => { tone(220, 0, .16, { vol: .1 }); tone(277, .09, .16, { vol: .1 }); tone(415, .18, .3, { vol: .1 }); },
  bad: () => { tone(110, 0, .7, { type: 'sawtooth', vol: .09 }); tone(116, 0, .7, { type: 'sawtooth', vol: .09 }); },
  win: () => [262, 330, 392, 523, 659].forEach((f, i) => tone(f, i * .11, .5, { vol: .12 })),
  caught: () => { tone(660, 0, .15, { type: 'square', vol: .06 }); tone(440, .15, .15, { type: 'square', vol: .06 }); tone(660, .3, .25, { type: 'square', vol: .06 }); },
};
