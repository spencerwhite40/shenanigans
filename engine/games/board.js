// The walk between games. Everybody moves, anybody sharing a space duels, and two wins in a row swaps you with the person right
// ahead. Each of those is one sentence on the TV and nobody has to choose anything.
import { Game } from '../game.js'; import { NIGHT } from '../night.js';
export const LENGTH = 26;
// First place walks six, last place walks one, everybody else in between.
export function stepsFor(board, x) { if (!(x.score > 0)) return 1; const n = board.length, place = board.findIndex(y => y.score === x.score); return Math.max(1, 6 - Math.round(place * (n <= 4 ? 2 : 5 / (n - 1)))); }
const BEATS = { split: 1, steal: 1 };
// The duels. To add one: a line here, how to score it in mark1(), what it says afterwards in told(), and what the phone shows in phone.js.
// face: they do it out loud. One pair, and everybody else votes on it. More than that and they all go at once, and each lot says who lost.
// pairs: only for two. crowd: needs people watching. talk: not for anybody who asked not to be called on.
const DUELS = {
  laugh: { title: 'Don\'t Laugh', line: 'Stare each other down. First to laugh or look away loses.', secs: 45, face: true },
  death: { title: 'Death Scene', line: 'Both of you, die like that. Most dramatic one wins.', secs: 45, face: true, crowd: true, deck: 'death' },
  back: { title: 'Back and Forth', line: 'Take turns, out loud. First to freeze or repeat one loses.', secs: 60, face: true, deck: 'topic' },
  thumb: { title: 'Thumb War', line: 'One round, right now.', secs: 45, face: true, pairs: true },
  split: { title: 'Split or Steal', line: 'Talk it out, then pick in secret. Steal from somebody who splits and they go back two. If you both steal, you both do.', secs: 45, pairs: true, talk: true },
  quick: { title: 'Quick Draw', line: 'Tap the second your phone turns green. Too early and you lose.', secs: 10 },
  chicken: { title: 'Chicken', line: 'Drive at the cliff. Last one to brake wins, unless you go over.', secs: 11 },
  five: { title: 'Five Seconds', line: 'Stop your clock at exactly five. It goes dark after two.', secs: 12 },
};
export class Board extends Game {
  static id = 'board'; static title = 'The board'; static color = '#ffd23c'; static min = 2;
  get opens() { return ''; }
  start() {
    const R = this.room; if (R.lapDone) { for (const p of R.players) p.pos = 0; R.lapDone = false; }
    this.moves = (R.pend ?? []).filter(m => this.person(m.id)).map(m => { const p = this.person(m.id), from = p.pos; p.pos = Math.min(LENGTH, from + m.n); return { id: m.id, from, to: p.pos }; }); R.pend = null;
    this.home = this.moves.find(m => m.to >= LENGTH)?.id ?? null; // the list is in finishing order, so first past the line is whoever did best
    this.go('walk', 3.4 + Math.min(this.moves.length, 9) * .22 + (this.home ? .8 : 0), 'meet');
  }
  meet() {
    if (this.home && this.person(this.home)) return this.crown();
    const by = {}; for (const id of this.here) { const p = this.person(id); if (p.pos > 0 && p.pos < LENGTH && this.room.isHere(id)) (by[p.pos] ??= []).push(id); }
    this.groups = Object.entries(by).filter(([, l]) => l.length > 1).map(([pos, ids]) => ({ pos: Number(pos), ids })).sort((a, b) => b.pos - a.pos); if (!this.groups.length) return this.swaps();
    const one = this.groups.length === 1 && this.groups[0].ids.length === 2, pairs = this.groups.every(g => g.ids.length === 2), out = this.fighters, judges = this.here.filter(id => !out.includes(id) && this.room.isHere(id)), crowd = one && judges.length > 0;
    const shy = out.some(id => this.shy(id)), can = Object.keys(DUELS).filter(k => (!DUELS[k].face || !shy) && (!DUELS[k].crowd || crowd) && (!DUELS[k].pairs || pairs) && !(DUELS[k].talk && shy)), loud = can.filter(k => DUELS[k].face || DUELS[k].talk), hush = can.filter(k => !loud.includes(k)); // out loud when it can be
    this.duelId = this.draw('duels', loud.length && this.rng() < .75 ? loud : hush, k => k); this.setUp(this.duelId, crowd ? judges : null);
    this.go('clash', 5.5 + Math.min(3, this.groups.length - 1) * .7, 'duel');
  }
  get fighters() { return (this.groups ?? []).flatMap(g => g.ids).filter(id => this.person(id)); }
  setUp(k, judges) {
    const D = DUELS[k], q = this.q = { k, title: D.title, line: D.line, secs: D.secs, face: !!D.face }; this.got = {}; this.judges = D.face ? judges : null; if (D.face && !judges) q.own = true;
    if (k === 'quick') q.wait = 2200 + Math.floor(this.rng() * 3400); if (k === 'chicken') q.edge = 4300 + Math.floor(this.rng() * 2200); if (k === 'split') q.hold = 9000;
    if (D.deck) { q.what = this.draw(D.deck, NIGHT[D.deck].filter(p => p.heat <= this.heat)).text; q.say = D.deck === 'topic' ? `Name ${q.what}` : `How you went: ${q.what}`; }
  }
  onScreen() { return ['clash', 'duel'].includes(this.phase) && this.q?.what ? { deck: `duel, ${this.q.title}`, text: this.q.what } : null; }
  duel() { if (this.fighters.length < 2) return this.swaps(); this.go('duel', this.q.secs, 'fell', this.judges ?? this.fighters); }
  grace() { return this.phase === 'duel' ? 700 : 1200; }
  // Lower is better. Nothing sent in counts as the worst.
  mark1(id) { const v = this.got[id], q = this.q; if (q.k === 'split') return v?.v === 'steal' ? 0 : 1; if (v == null) return Infinity; if (q.k === 'five') return Math.abs(v.ms - 5000); if (q.k === 'quick') return v.ms < 0 ? 1e6 : v.ms; if (q.k === 'chicken') return v.ms > q.edge ? 1e6 : q.edge - v.ms; return v.ms; }
  fell() {
    const q = this.q; this.out = this.groups.map(g => {
      const ids = g.ids.filter(id => this.person(id)); if (ids.length < 2) return { ...g, ids, lost: null, won: null }; let S = Object.fromEntries(ids.map(id => [id, this.mark1(id)]));
      if (q.own) S = Object.fromEntries(ids.map(id => [id, ids.filter(x => this.got[x]?.v === id).length])); else if (q.face) S = Object.fromEntries(ids.map(id => [id, -Object.values(this.got).filter(v => v.v === id).length]));
      // both stole, or the two of them can't agree on who lost
      const all = q.k === 'split' ? ids.every(id => S[id] === 0) : !!q.own && ids.length === 2 && ids.every(id => S[id] === 1); const l = [...ids].sort((a, b) => S[a] - S[b]), last = l.at(-1), lost = S[last] > S[l.at(-2)] ? last : null, won = S[l[0]] < S[l[1]] ? l[0] : null; return { ...g, ids, lost, won, all, say: Object.fromEntries(ids.map(id => [id, this.told(id, S[id])])) };
    });
    for (const o of this.out) { if (o.all) for (const id of o.ids) { const p = this.person(id); p.pos = Math.max(0, p.pos - 2); o.back = p.pos; } if (o.lost) { const p = this.person(o.lost); p.pos = Math.max(0, p.pos - 2); o.back = p.pos; } if (o.won) { this.room.night.stat(o.won, 'duel'); if (o.ids.length === 2 && o.lost) this.room.night.note('duel', o.won, { foe: o.lost }); } }
    this.go('fell', 5.5 + Math.min(4, this.out.length - 1) * .6, 'swaps');
  }
  // What each of them did, in a word or two.
  told(id, s) { const v = this.got[id], q = this.q; if (q.own) return s ? `${s} ${s === 1 ? 'says' : 'say'} they lost` : 'Still standing'; if (q.face) return `${-s} ${-s === 1 ? 'vote' : 'votes'}`; if (q.k === 'split') return v ? v.v === 'steal' ? 'Stole' : 'Split' : 'Never picked, so that\'s a split'; if (q.k === 'chicken') return !v || v.ms > q.edge ? 'Over the cliff' : `Stopped ${Math.max(1, Math.round((q.edge - v.ms) / 40))} feet away`; if (!v) return 'No answer'; return v.ms < 0 ? 'Too early' : `${(v.ms / 1000).toFixed(2)} seconds`; }
  swaps() {
    const S = this.room.streak; this.sw = [];
    for (const id of this.here.filter(x => (S[x] ?? 0) >= 2).sort((a, b) => this.person(a).pos - this.person(b).pos)) {
      const me = this.person(id), up = this.here.map(x => this.person(x)).filter(p => p.pos > me.pos && p.pos < LENGTH), next = Math.min(...up.map(p => p.pos)); if (!up.length) continue; // out in front, so nothing to take
      const foe = this.pick(up.filter(p => p.pos === next)); this.sw.push({ a: id, b: foe.id, from: me.pos, to: foe.pos }); [me.pos, foe.pos] = [foe.pos, me.pos]; S[id] = 0; this.room.night.note('swap', id, { foe: foe.id });
    }
    this.sw.length ? this.go('swap', 4.5 + this.sw.length * 1.6, 'leave') : this.leave();
  }
  crown() { const R = this.room; R.champ = this.home; R.lapDone = true; R.streak = {}; R.night.stat(this.home, 'champ'); this.go('crown', 8, 'leave'); }
  leave() { this.room.walked(this.then); }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); if (id === this.home) this.home = null; if (this.phase === 'crown') this.leave(); }
  act(id, a, v) {
    super.act(id, a, v); if (this.phase !== 'duel' || a !== 'duel' || this.done.has(id) || !this.need?.includes(id) || !v) return; if (typeof v === 'string') v = { v }; if (typeof v !== 'object') return; const q = this.q, ms = Number(v.ms), t = Number.isFinite(ms) ? Math.max(-1, Math.min(60000, Math.round(ms))) : null;
    if (q.face) { if (!(q.own ? this.groups.find(g => g.ids.includes(id))?.ids ?? [] : this.fighters).includes(v.v)) return; this.got[id] = { v: v.v }; } else if (q.k === 'split') { if (!BEATS[v.v]) return; this.got[id] = { v: v.v }; } else { if (t == null || (t < 0 && q.k !== 'quick')) return; this.got[id] = { ms: t }; }
    this.mark(id);
  }
  // The mini game itself, without the answer in it.
  sheet() { const { k, ...q } = this.q; return { ...q, k2: k }; }
  tv() {
    const b = super.tv(), pos = Object.fromEntries(this.here.map(id => [id, this.person(id).pos])), c = { len: LENGTH, pos, people: this.here.map(id => this.who(id)) }, G = l => (l ?? []).map(g => ({ ...g, ids: undefined, who: g.ids.filter(id => this.person(id)).map(id => this.who(id)) }));
    if (this.phase === 'walk') return { ...b, ...c, moves: this.moves, home: this.home };
    if (this.phase === 'clash') return { ...b, ...c, groups: G(this.groups), q: this.sheet() };
    if (this.phase === 'duel') return { ...b, ...c, groups: G(this.groups), q: this.sheet(), judges: this.judges?.length ?? 0 };
    if (this.phase === 'fell') return { ...b, ...c, groups: G(this.out), q: this.sheet() };
    if (this.phase === 'swap') return { ...b, ...c, swaps: this.sw.map(s => ({ ...s, a: this.who(s.a), b: this.who(s.b) })) };
    if (this.phase === 'crown') return { ...b, ...c, who: this.who(this.home) };
    return { ...b, ...c };
  }
  phone(id) {
    const k = this.phase + this.n, W = (title, sub = '', mood = '') => ({ ui: 'wait', k, title, sub, mood }), mine = g => g.ids.includes(id), foes = g => g.ids.filter(x => x !== id && this.person(x)).map(x => this.name(x)), list = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '';
    if (this.phase === 'walk') { const m = this.moves.find(x => x.id === id); return m ? W(`You walk ${m.to - m.from} ${m.to - m.from === 1 ? 'space' : 'spaces'}`, 'Land on somebody and you duel them.', 'good') : W('Eyes on the TV'); }
    if (this.phase === 'clash') { const g = this.groups.find(mine); return g ? { ...W(`Duel. You against ${list(foes(g))}`, this.q.k === 'split' ? `${this.q.title}. ${this.q.line}` : `${this.q.title}. ${this.q.line} ${g.ids.length > 2 ? 'Whoever does worst' : 'The loser'} goes back two spaces.`, 'good') } : W('It\'s a duel', `${list(this.fighters.length > 4 ? [`${this.fighters.length} people`] : this.fighters.map(x => this.name(x)))} landed on the same space.`); }
    if (this.phase === 'duel') {
      const g = this.groups.find(mine); if (this.q.own) return g ? { ui: 'pick', k, a: 'duel', wrap: 1, title: this.q.say ?? this.q.title, sub: `${this.q.line} Then tap whoever lost.${g.ids.length === 2 ? ' If you two don\'t agree, you both go back.' : ''}`, options: g.ids.filter(x => this.person(x)).map(x => ({ v: x, label: x === id ? 'Me' : this.name(x), color: this.person(x).color, critter: this.person(x).critter })), chosen: this.got[id]?.v ?? null } : W('Eyes on them', 'Watch for cheating.'); if (this.q.face) return this.judges.includes(id) ? { ui: 'pick', k, a: 'duel', wrap: 1, title: this.q.k === 'death' ? 'Who died better?' : 'Who won?', sub: 'Wait until it\'s over, then tap the winner.', options: this.fighters.map(x => ({ v: x, label: this.name(x), color: this.person(x).color, critter: this.person(x).critter })), chosen: this.got[id]?.v ?? null } : g ? { ui: 'mic', k, title: this.q.title, text: this.q.say ?? this.q.line, how: this.q.say ? this.q.line : 'Go. Everybody else decides who won.' } : W('Eyes on the TV');
      if (!g) return W('Pick a side', 'Be loud about it.'); return { ui: 'duel', k, ...this.sheet(), sent: this.done.has(id), foes: list(foes(g)) };
    }
    if (this.phase === 'fell') { const o = this.out.find(mine); return !o ? W('Eyes on the TV') : o.lost === id || o.all ? W('Back two spaces', o.say?.[id] ?? '') : !o.lost ? W(this.q.k === 'split' ? 'You both split. Nobody moves' : this.q.own ? 'Nobody moves' : 'A tie. Nobody moves', o.say?.[id] ?? '') : W(o.won === id ? 'You won the duel' : 'You\'re safe', o.say?.[id] ?? '', 'good'); }
    if (this.phase === 'swap') { const s = this.sw.find(x => x.a === id || x.b === id); return !s ? W('Eyes on the TV') : s.a === id ? W(`You swapped with ${this.name(s.b)}`, 'Two wins in a row.', 'good') : W(`${this.name(s.a)} swapped with you`, 'They won two games in a row.'); }
    if (this.phase === 'crown') return id === this.home ? W('You made it all the way round', 'Champion. Say something.', 'good') : W(`${this.name(this.home)} is the champion`, 'Everybody starts a new lap after this.');
    return W('Eyes on the TV');
  }
}
