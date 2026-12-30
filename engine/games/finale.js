// The awards show. Everything in it really happened tonight: the winners come out of the notes, never out of thin air.
import { Game } from '../game.js'; import { NIGHT, fill } from '../night.js'; import { upTo } from '../content/util.js';
const s = n => n === 1 ? '' : 's', times = n => n === 1 ? 'once' : `${n} times`;
// How each award finds its winner: from things that happened, or from counts. `why` is the evidence next to a nominee.
const EVENT = { bid: [(a, b) => a.n - b.n, e => `${e.bid} to "${e.job}"`], high: [(a, b) => b.n - a.n, e => `${e.bid} to "${e.job}"`], act: [(a, b) => b.n - a.n, e => `"${e.act}"`], cut: [(a, b) => a.secs - b.secs, e => `Lasted ${e.secs} second${s(e.secs)}`],
  line: [(a, b) => a.n === b.n ? 0 : b.n - a.n, e => `"${e.line}"`], card: [(a, b) => b.i - a.i, e => `"${e.line}"`], pic: [(a, b) => b.n - a.n, e => `Had "${e.sight}"`], liar: [(a, b) => b.i - a.i, () => 'Did it and walked'], nabbed: [(a, b) => b.i - a.i, () => 'Did it. Got caught'], caught: [(a, b) => b.i - a.i, e => `Said "${e.line}" near ${e.foe}`], swap: [(a, b) => b.i - a.i, e => `Swapped places with ${e.foe}`] };
const COUNT = { duel: [2, n => `Won ${n} duel${s(n)}`], phrase: [2, n => `Slipped it in ${times(n)}`], tomato: [6, n => `${n} tomato${n === 1 ? '' : 'es'}`], slow: [3, n => `Kept you waiting ${times(n)}`], nose: [4, n => `Guessed right ${times(n)}`], games: [2, n => `Won ${n} game${s(n)}`] };
const MOMENT = { bid: e => `${e.name} said yes to "${e.job}" for ${e.bid}`, high: e => `${e.name} wanted ${e.bid} to "${e.job}"`, act: e => `${e.name} on stage: "${e.act}"`, cut: e => `${e.name} lasted ${e.secs} second${s(e.secs)} on stage`, line: e => `${e.name} wrote "${e.line}"`, card: e => `${e.name} played "${e.line}"`, pic: e => `${e.name} had "${e.sight}"`, liar: e => `${e.name} did it and got away with it`, nabbed: e => `${e.name} did it and got caught`, caught: e => `${e.foe} caught ${e.name} saying "${e.line}"`, duel: e => `${e.name} beat ${e.foe} in a duel`, swap: e => `${e.name} swapped places with ${e.foe}` };
export class Finale extends Game {
  static id = 'finale'; static title = 'The awards show'; static color = '#ffd23c'; static min = 2;
  get opens() { return ''; }
  line(deck, key, not = []) { const all = upTo(NIGHT[deck].filter(l => l.key === key), this.heat), l = all.filter(x => !not.includes(x.text)); return this.pick(l.length ? l : all); }
  start() {
    const N = this.room.night; this.log = N.s.log.filter(e => e.h <= this.heat && this.person(e.id) && (!e.foe || this.person(e.foe))).map(e => ({ ...N.holes(e), i: e.i, k: e.k, id: e.id })).filter(e => !N.clash(Object.values(e).join(' '))); this.used = [];
    this.list = this.awardsFor(); this.at = -1; this.text = this.line('open', 'any').text; this.talk('open', 24, 'nextAward', []);
  }
  // Somebody reads it off their phone. In a room where nobody wants to, the TV just shows it.
  talk(phase, secs, next, not) { const who = this.call(not); this.reader = who; who ? this.speak(phase, secs, next, who) : this.go(phase, 10, next); }
  award(key, id, nominees, h, extra = {}) {
    const name = this.name(id), t = fill(key === 'vote' ? NIGHT.voted.find(x => x.key === extra.vote).text : this.line('title', key, this.used).text, { name }), w = this.line('won', key, this.used), l = this.line('lead', key, this.used); this.used.push(t, w.text, l.text); return { key, id, title: t, lead: l.text, won: fill(w.text, { name, ...h }), nominees, ...extra };
  }
  awardsFor() {
    const N = this.room.night, all = [], stats = N.s.stats;
    for (const [k, [sort, why]] of Object.entries(EVENT)) { const L = this.shuffle(this.log.filter(e => e.k === k)).sort(sort), seen = new Set(), top = L.filter(e => !seen.has(e.id) && seen.add(e.id)); if (top.length) all.push({ key: k, id: top[0].id, h: top[0], n: top.slice(0, 3).map(e => ({ id: e.id, why: why(e) })), extra: k === 'pic' ? { pic: top[0].i } : {}, w: { act: 9, cut: 8, bid: 9, high: 7, line: 8, card: 8, pic: 9, liar: 6, nabbed: 6, caught: 7, swap: 5 }[k] }); }
    const count = k => this.here.map(id => ({ id, n: k === 'phrase' ? this.person(id).phrase.total : stats[id]?.[k] ?? 0 }));
    for (const [k, [min, why]] of Object.entries(COUNT)) { const L = this.shuffle(count(k)).filter(x => x.n >= min).sort((a, b) => b.n - a.n); if (L.length && L[0].n > (L[1]?.n ?? 0)) all.push({ key: k, id: L[0].id, h: { n: L[0].n }, n: L.slice(0, 3).map(x => ({ id: x.id, why: why(x.n) })), w: { duel: 6, phrase: 6, tomato: 6, slow: 6, nose: 5, games: 5 }[k] }); }
    // After one short game there isn't much to go on, so the bar drops: once is enough, and a kind can go to a second person.
    const more = []; for (const [k, [, why]] of Object.entries(COUNT)) if (!all.some(a => a.key === k)) { const L = this.shuffle(count(k)).filter(x => x.n > 0).sort((a, b) => b.n - a.n); if (L.length) more.push({ key: k, id: L[0].id, h: { n: L[0].n }, n: L.slice(0, 3).map(x => ({ id: x.id, why: why(x.n) })), w: k === 'games' ? 3 : 4 }); }
    for (const [k, [sort, why]] of Object.entries(EVENT)) { const first = all.find(a => a.key === k); if (!first || k === 'pic') continue; const L = this.log.filter(e => e.k === k && e.id !== first.id).sort(sort); if (L.length) more.push({ key: k, id: L[0].id, h: L[0], n: L.filter((e, i) => L.findIndex(x => x.id === e.id) === i).slice(0, 3).map(e => ({ id: e.id, why: why(e) })), extra: {}, w: 2 }); }
    const votes = this.shuffle(N.whos()).map(w => ({ w, id: N.winner(w.key) })).filter(v => v.id).slice(0, 4).map(v => ({ key: 'vote', vote: v.w.key, id: v.id, h: {}, n: [], w: 7 }));
    // Spread them around: whoever has the fewest goes first, then the best stories. At most two votes and two swaps of the same kind of thing.
    const want = Math.min(7, Math.max(3, this.here.length <= 4 ? 4 : this.here.length <= 8 ? 6 : 7)), got = [], won = {}; let pool = [...all, ...votes];
    while (got.length < want && pool.length) { const v = got.filter(g => g.key === 'vote').length, ok = pool.filter(p => p.key !== 'vote' || v < 2); if (!ok.length) break; const best = this.shuffle(ok).sort((a, b) => (won[a.id] ?? 0) - (won[b.id] ?? 0) || b.w - a.w + (this.rng() - .5) * 5)[0]; if ((won[best.id] ?? 0) >= 3 && got.length >= 3) break; won[best.id] = (won[best.id] ?? 0) + 1; got.push(best); pool = pool.filter(p => p !== best); }
    for (const m of more.sort((a, b) => (won[a.id] ?? 0) - (won[b.id] ?? 0) || b.w - a.w)) if (got.length < Math.min(want, 4) && (won[m.id] ?? 0) < 2) { got.push(m); won[m.id] = (won[m.id] ?? 0) + 1; }
    const out = this.shuffle(got).map(g => this.award(g.key, g.id, g.n, g.h, g.key === 'vote' ? { vote: g.vote } : g.extra));
    if (this.room.champ && this.person(this.room.champ)) out.push(this.award('champ', this.room.champ, [], {})); return out;
  }
  nextAward() {
    if (this.at + 1 < this.list.length && !this.person(this.list[this.at + 1].id)) { this.list.splice(this.at + 1, 1); return this.nextAward(); }
    if (++this.at >= this.list.length) return this.moments(); this.now = this.list[this.at]; this.text = this.now.lead; this.talk('lead', 24, 'open1', [this.now.id]);
  }
  open1() { this.go('won', 11, this.now.key === 'moment' ? 'bow' : 'nextAward'); }
  // The last award is live: the room picks the best thing that happened all night.
  moments() {
    const seen = {}, L = this.shuffle(this.log.filter(e => MOMENT[e.k])).sort((a, b) => ({ swap: 1, duel: 1, nabbed: 1 }[a.k] ?? 0) - ({ swap: 1, duel: 1, nabbed: 1 }[b.k] ?? 0)), pick = []; for (const lim of [1, 2]) for (const e of L) if (pick.length < 5 && !pick.includes(e) && (seen[e.id] ?? 0) < lim) { const t = MOMENT[e.k](e); if (t.length < 120) { pick.push(e); seen[e.id] = (seen[e.id] ?? 0) + 1; } }
    this.opts = pick.map(e => ({ id: e.id, text: MOMENT[e.k](e), pic: e.k === 'pic' ? e.i : null })); if (this.opts.length < 3) return this.bow(); this.votes = {}; this.go('moment', 32, 'counted', this.here);
  }
  counted() {
    const n = i => Object.entries(this.votes).filter(([by, v]) => v === i && this.person(by)).length, live = this.opts.map((o, i) => ({ ...o, n: n(i), i })).filter(o => this.person(o.id)).sort((a, b) => b.n - a.n || a.i - b.i); if (!live.length || !live[0].n) return this.bow();
    const o = live[0]; this.now = this.award('moment', o.id, live.slice(0, 3).map(x => ({ id: x.id, why: x.text })), { line: o.text.replace(/["“”]/g, "'") }, { pic: o.pic, line: o.text, n: o.n }); this.list.push(this.now); this.text = this.now.lead; this.talk('lead', 24, 'open1', [o.id]);
  }
  bow() { this.text = this.line('close', 'any').text; this.talk('close', 20, 'credits', []); }
  credits() {
    const R = this.shuffle(NIGHT.rest.filter(x => x.heat <= this.heat)), by = {}; for (const a of this.list) if (this.person(a.id)) (by[a.id] ??= []).push(a.title);
    this.rows = this.here.map(id => ({ id, titles: by[id] ?? [R.pop()?.text ?? 'Good sport'], won: !!by[id] })); this.room.shown = true; this.cp = null; this.go('final', 0, null);
  }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); if (this.phase === 'lead' && this.now?.id === id) this.now.key === 'moment' ? this.bow() : this.nextAward(); }
  act(id, a, v) { super.act(id, a, v); if (this.phase === 'moment' && a === 'moment' && Number.isInteger(v) && this.opts[v]) { this.votes[id] = v; this.mark(id); } }
  sits() { return this.now && this.phase === 'lead' ? [this.now.id] : []; }
  // The photo behind an award, if it's still here.
  src(i) { const e = i && this.room.night.s.log.find(x => x.i === i); return e?.src && this.person(e.id) ? { src: e.src, cap: e.cap ?? '' } : null; }
  facts(id) { const p = this.person(id), st = this.room.night.s.stats[id] ?? {}, out = []; if (p.crowns) out.push(`Won ${p.crowns} game${s(p.crowns)}`); if (st.duel) out.push(`Won ${st.duel} duel${s(st.duel)}`); if (p.phrase.total) out.push(`Slipped the phrase ${p.phrase.total} time${s(p.phrase.total)}`); if (st.tomato) out.push(`Threw ${st.tomato} tomato${st.tomato === 1 ? '' : 'es'}`); const m = this.log.filter(e => e.id === id && MOMENT[e.k] && !['duel', 'swap'].includes(e.k)).slice(-2).map(e => EVENT[e.k][1](e)); return [...m, ...out].slice(0, 4); }
  tv() {
    const b = { game: 'finale', phase: this.phase, k: this.phase + this.n, done: [...this.done], people: this.here.map(id => this.who(id)), ...(this.mic ? { mic: this.who(this.mic), said: this.spoken } : {}) }, a = this.now, c = { i: this.at + 1, of: this.list.length };
    if (this.phase === 'open' || this.phase === 'close') return { ...b, text: this.text };
    if (this.phase === 'lead') return { ...b, ...c, title: a.title, text: this.mic ? null : this.text, nominees: a.nominees.filter(n => this.person(n.id)).map(n => ({ ...this.who(n.id), why: n.why })), vote: a.key === 'vote', big: a.key === 'champ' || a.key === 'moment' };
    if (this.phase === 'won') return { ...b, ...c, title: a.title, who: this.who(a.id), won: a.key === 'moment' ? a.line : a.won, pic: this.src(a.pic), big: a.key === 'champ' || a.key === 'moment' };
    if (this.phase === 'moment') return { ...b, opts: this.opts.map(o => ({ who: this.who(o.id), text: o.text })) };
    if (this.phase === 'final') return { ...b, rows: this.rows.filter(r => this.person(r.id)).map(r => ({ ...this.who(r.id), titles: r.titles, won: r.won })), champ: this.room.champ && this.person(this.room.champ) ? this.who(this.room.champ) : null, games: this.room.finished };
    return b;
  }
  phone(id) {
    const k = this.phase + this.n, mic = id === this.mic, a = this.now, W = (title, sub = '', mood = '') => ({ ui: 'wait', k, title, sub, mood });
    if (['open', 'close', 'lead'].includes(this.phase)) return mic ? this.micView(id, { title: this.phase === 'open' ? 'You\'re the host. Read this out loud' : this.phase === 'close' ? 'Send everybody home. Read this out' : `Present "${a.title}". Read this out`, text: this.text, how: 'Stand up. Big voice', done: this.phase === 'lead' ? 'Open the envelope' : 'I said it' }) : this.phase === 'lead' && a.nominees.some(n => n.id === id) ? W('You\'re nominated', a.nominees.find(n => n.id === id).why, 'good') : this.listen(this.mic ? `${this.name(this.mic)} has the envelope` : 'Eyes on the TV');
    if (this.phase === 'won') return a.id === id ? W(a.title, 'Stand up. You get ten seconds.', 'good') : W(`${this.name(a.id)} wins`, 'Clap. Or throw something.');
    if (this.phase === 'moment') return { ui: 'pick', k, a: 'moment', wrap: 1, title: 'Moment of the night', sub: 'Pick the one you\'ll still be talking about.', options: this.opts.map((o, i) => ({ v: i, label: o.text })), chosen: this.votes[id] ?? null };
    if (this.phase === 'final') { const r = this.rows.find(x => x.id === id); return { ui: 'keep', k, titles: r?.titles ?? [], won: !!r?.won, facts: this.facts(id), champ: this.room.champ === id, others: this.here.filter(x => x !== id).map(x => this.name(x)) }; }
    return W('Eyes on the TV');
  }
}
