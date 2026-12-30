// Turns room views into moving pictures. Feed it views, call frame() as often as you like.
import { alias } from '../names.js';
import { W, H, INK, env, clamp, lerp, E, at, Bits, circ, fill, forget, mix, rr, text, font } from './kit.js';
import * as night from './night.js'; import { menu, report, how, final, nap, toast, veil, thrown, wanted, dossier, recalled, flopped, sticker, SCENE as GAMES, COLOR } from './scenes.js';
const SCENE = { ...GAMES, board: night.board, finale: night.finale };
// Where the small print goes under a prompt that came from the room itself.
const NOTE = { 'lowball:bid': [800, 530], 'lowball:debate': [800, 264], 'blanks:play': [800, 526], 'plug:curtain': [800, 516], 'plug:perform': [800, 352], 'photos:snap': [800, 430], 'photos:reel': null, 'whosaid:write': [800, 430] };
// While there's something to read or a big reveal, thrown things keep to the edges.
const READING = new Set(['how', 'topic', 'bid', 'play', 'vote', 'write', 'guess', 'snap', 'story', 'role', 'question', 'tease', 'reel', 'reveal', 'verdict', 'recap', 'read', 'pick', 'curtain', 'clash', 'lead', 'won', 'moment', 'duel', 'fell']);
const k0 = v => v.body?.game;
export class Show {
  constructor({ ctx, now, image = () => null, sfx = () => {}, qr = '' }) { Object.assign(this, { ctx, now, image, sfx, qr }); this.bits = new Bits(); this.v = null; this.k = null; this.t0 = now(); this.kAt = 0; this.kick = 0; this.first = {}; this.cues = new Set(); this.wipe = null; this.down = false; this.clock = null; this.pan = null; this.air = []; this.born = now(); this.last = now(); }
  view(v, timer) {
    const T = this.now(), k = v.screen === 'game' ? v.body.k : v.screen, world = v.screen === 'game' ? v.body.game : v.screen;
    if (k !== this.k) { this.k = k; this.kAt = T; this.cues = new Set(); this.first = {}; if (this.v && world !== this.world) this.wipe = { at: T, col: COLOR[world] ?? '#ff3ea5' }; this.world = world; }
    if (v.toast && v.toast.n !== this.toastN) { if (this.v || T - this.born > 3) { this.toast = { ...v.toast, at: T }; this.sfx('caught'); } this.toastN = v.toast.n; }
    const stir = v.screen + v.selected + v.settings?.heat + v.settings?.length + v.report; if (stir !== this.stir) { this.stir = stir; this.calm = T; this.story = null; } this.arrivals(v, T);
    this.v = v; this.clock = timer ? { ...timer, at: T } : null;
  }
  // Somebody walked in, or changed character, on the menu: their poster goes up, one at a time.
  arrivals(v, T) {
    const was = this.faces; this.faces = new Map(v.people.map(p => [p.id, p.critter])); this.posters ??= []; if (v.screen !== 'menu') { this.posters = []; return; }
    this.posters = this.posters.filter(q => this.faces.has(q.id)); if (!was) return;
    for (const p of v.people) { if (was.get(p.id) === p.critter) continue; const q = this.posters.find(z => z.id === p.id); if (q) { if (q.at) q.at = Math.max(q.at, T - .6); } else this.posters.push({ id: p.id, fresh: !was.has(p.id) }); }
  }
  // Nobody has touched anything for a bit: read out one person's file, let the games show, then the next person's.
  files(c, v, T) {
    if (v.screen !== 'menu' || this.posters?.length ) { this.story = null; this.calm = T; return; }
    const heat = v.settings?.heat ?? 0; let s = this.story;
    if (!s) { const L = v.people.filter(p => p.here !== false && alias(p.critter, heat)?.file); if (v.recall && v.recall.n !== this.told2 && T - this.calm > 5) { this.told2 = v.recall.n; s = this.story = { say: v.recall.text, at: T, stay: 10 }; } else { if (!L.length || T - this.calm < 8) return; const i = L.findIndex(p => p.id === this.told), p = L[(i + 1) % L.length]; s = this.story = { id: p.id, at: T, stay: clamp(alias(p.critter, heat).file.split(' ').length / 2.8 + 4, 15, 30) }; this.told = p.id; } }
    const n = T - s.at, p = s.say ? 1 : v.people.find(z => z.id === s.id); if (!p || n > s.stay) { this.story = null; this.calm = T; return; } s.say ? recalled(c, s.say, n, s.stay - n, T) : dossier(c, p, n, s.stay - n, T, heat);
  }
  poster(c, v, T, B) {
    const q = this.posters?.[0]; if (!q || v.screen !== 'menu') return; q.at ??= T; const w = this.posters.length, stay = w > 3 ? 1.6 : w > 1 ? 2.4 : 4, n = T - q.at, p = v.people.find(z => z.id === q.id);
    if (!p || n > stay) { this.posters.shift(); return; } wanted(c, p, q.fresh, n, stay - n, T, v.settings?.heat ?? 0);
  }
  emote(id, kind) { const p = this.v?.people.find(q => q.id === id); if (!p) return; const T = this.now(); this.air = this.air.filter(e => T - e.at < 3.4).slice(-26); this.air.push({ p, kind, at: T, x: this.v.screen === 'menu' ? 700 + Math.random() * 780 : READING.has(this.v.body?.phase) ? (Math.random() < .5 ? 40 + Math.random() * 120 : 1440 + Math.random() * 120) : 120 + Math.random() * 1360, // never over the room code
      y: kind === 'tomato' ? 440 + Math.random() * 170 : 150 + Math.random() * 330, r: Math.random() - .5 }); }
  // Down to the last few people: say who everybody is waiting for, under the room code.
  late(c, v, b, t) {
    const w = v.screen === 'game' ? v.waiting : null, n = v.people.length; if (!w?.length || v.paused || t < 4 || w.length > 3 || (w.length === n && t < 20)) return;
    const s = `Waiting on ${w.length === 1 ? w[0] : w.length === 2 ? w.join(' and ') : `${w[0]} and 2 more`}`; c.save(); c.font = font('ui', 24, '700'); const wd = Math.min(350, c.measureText(s).width + 40); rr(c, 28, 84, wd, 44, 22); fill(c, 'rgba(18,6,34,.82)'); text(c, s, 28 + wd / 2, 114, { size: 24, w: 700, color: '#ffe9a8', max: wd - 30 }); c.restore();
  }
  frame(pw, ph) {
    const T = this.now(), dt = Math.min(.05, Math.max(0, T - this.last)), c = this.ctx; this.last = T; const s = Math.min(pw / W, ph / H), ox = (pw - W * s) / 2, oy = (ph - H * s) / 2, sc = Math.round(s * 100) / 100; if (Math.abs(sc - env.scale) > .02) { forget(); env.scale = sc; }
    const B = { x0: -ox / s, y0: -oy / s, x1: W + ox / s, y1: H + oy / s }; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = INK; c.fillRect(0, 0, pw, ph); this.kick *= .86; const kx = Math.sin(T * 71) * this.kick, ky = Math.cos(T * 83) * this.kick; c.setTransform(s, 0, 0, s, ox + kx * s, oy + ky * s); c.lineJoin = c.lineCap = 'round';
    const v = this.v; if (!v) return; const b = v.body, t = T - this.kAt, q = this.clock, left = q ? Math.max(0, (q.paused ? q.left : q.left - (T - q.at) * 1000) / 1000) : 0;
    const x = { v, b: b ?? {}, t, T, B, left, total: q ? q.total / 1000 : 0, key: COLOR[b?.game] ?? '#ff3ea5', bits: this.bits, qr: this.qr, sfx: n => this.sfx(n), img: src => this.image(src), shake: n => { this.kick = Math.max(this.kick, n); }, 
      since: (id, on) => { if (!on) { delete this.first[id]; return 0; } return T - (this.first[id] ??= T); }, cue: (at0, id, fn) => { if (t >= at0 && !this.cues.has(id)) { this.cues.add(id); if (t < at0 + 1.5) fn(); } } };
    const fn = v.screen === 'menu' ? menu : v.screen === 'report' ? report : b.phase === 'nap' ? nap : SCENE[b.game]?.[b.phase] ?? (b.phase === 'how' ? how : b.phase === 'final' ? final : null);
    if (fn) { c.save(); fn(c, x); c.restore(); }
    if (b && b.phase !== 'nap') { const nt = b.note ?? b.prompt?.note ?? b.act?.note, at0 = NOTE[`${b.game}:${b.phase}`]; if (nt && at0) sticker(c, nt, at0[0], at0[1], { size: 25, f: 'ui', bg: '#fff6e6', rot: -.012, k: Math.min(1, Math.max(.001, (t - .8) * 4)) }); }
    if (v.flop) { this.fl = this.fl?.line === v.flop.line && this.fl.dead === v.flop.dead && this.fl.k === k0(v) ? this.fl : { ...v.flop, at: T, k: k0(v) }; if (this.fl.at === T) this.sfx('splat'); flopped(c, v.flop, T - this.fl.at, T); } else this.fl = null;
    this.air = this.air.filter(e => T - e.at < 3.4); for (const e of this.air) thrown(c, e, T - e.at);
    this.bits.step(dt); this.bits.draw(c);
    if (this.toast) { const n = T - this.toast.at; if (n > 7) this.toast = null; else toast(c, this.toast, n, T, B); }
    this.late(c, v, b, t); this.files(c, v, T); this.poster(c, v, T, B);
    if (this.down) { this.downAt ??= T; const gap = T - this.downAt; if (gap > 2) veil(c, 'Hang on', gap > 20 ? 'Still trying. Check the internet on this screen. Nothing is lost.' : 'Getting back to the game. Nothing is lost.', T, B); } else { this.downAt = null; if (v.paused && v.paused !== 'nap') veil(c, 'Paused', v.paused === 'phones' ? 'Waiting for a phone to come back.' : `${v.people.find(p => p.host)?.name ?? 'The host'} can start it again, or press Resume here.`, T, B); }
    if (this.wipe) { const n = (T - this.wipe.at) / .7; if (n >= 1) this.wipe = null; else { c.save(); c.beginPath(); c.rect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); c.moveTo(800 + 1150 * E.io(n) + 1, 450); c.arc(800, 450, 1150 * E.io(n) + 1, 0, Math.PI * 2, true); c.fillStyle = this.wipe.col; c.fill('evenodd'); circ(c, 800, 450, 1150 * E.io(n) + 14); c.strokeStyle = INK; c.lineWidth = 30; c.stroke(); c.restore(); } }
  }
}
