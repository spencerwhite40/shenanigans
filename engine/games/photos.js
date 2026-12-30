import { Game, clean } from '../game.js';
import { SIGHTS } from '../content/photos.js';
import { upTo, grown } from '../content/util.js'; import { thanks } from '../night.js';

export class EverSeen extends Game {
  static id = 'photos'; static title = 'Cursed Camera Roll'; static tag = 'Your camera roll is evidence'; static color = '#3cffc5'; static min = 3; static mins = '10 min';
  static blurb = ['The TV asks if you\'ve ever seen something.', 'Answer with a picture from your camera roll. A caption helps.', 'The room votes, then finds out whose phone that came from. Photos are deleted after the game. A winner can come back once, at the awards.'];

  start() { this.rounds = this.short ? 3 : this.here.length > 10 ? 4 : 5; this.r = 0; this.pics = {}; this.how('Cursed Camera Roll', EverSeen.blurb, 'ask'); }
  ask() {
    this.check('ask');
    if (this.r >= this.rounds) { this.pics = {}; this.room.dropPhotos?.(); return this.finish(); }
    this.letIn(); this.r++; const us = this.room.night.maybe('sights', .24, { max: 92 }); this.ours = us ? { raw: us.raw, note: thanks(us) } : null; this.sight = us?.text ?? this.draw('sights', this.lean('sights', grown(upTo(SIGHTS, this.heat), this.heat > 1 ? 1 : 0))).text; this.pics = {}; this.room.dropPhotos?.();
    this.old = null; this.go('snap', 120, 'reel', this.here);
  }
  onScreen() { return this.sight && ['snap', 'reel', 'vote', 'result'].includes(this.phase) ? { deck: this.ours ? 'camera roll, about the room' : 'camera roll', text: this.ours?.raw ?? this.sight } : null; }
  // Pictures only live in the server's memory, so after a restart the phones that still have theirs send them again.
  carryOn() {
    const go = this.cp.go; if (go?.phase === 'result') return this.nextAsk(); if (go?.phase !== 'snap') return super.carryOn();
    const had = { ...this.old, ...this.pics }; if (!this.show && !Object.keys(had).length) return super.carryOn();
    const out = this.here.filter(id => !had[id] && (this.show || this.done.has(id))); this.old = had; this.pics = {}; this.show = null; this.redo = (this.redo ?? 0) + 1; this.room.shout('Back again', 'Phones are sending their pictures one more time.');
    this.go('snap', 90, 'reel', this.here, out);
  }
  // The host app calls this once a picture has been checked and stored. Phones can't pass a link of their own.
  photo(id, src) { if (this.phase !== 'snap' || !this.ids.includes(id)) return false; const was = this.pics[id] ?? this.old?.[id]; this.pics[id] = { src, cap: was?.cap ?? '', set: was?.set, own: was?.own }; this.mark(id); return true; }
  // The last picture in still gets time for its caption.
  grace() { return this.phase === 'snap' && Object.values(this.pics).some(p => !p.set) ? 15000 : 1200; }
  reel() { this.old = null; this.show = this.shuffle(this.here.filter(id => this.pics[id])); this.at = -1; if (this.show.length < 2) return this.result(); this.nextPic(); }
  nextPic() { if (++this.at >= this.show.length) { this.votes = {}; return this.go('vote', 24 + this.show.length * 2, () => this.result(), this.here); } this.go('reel', this.show.length > 8 ? 3.6 : 5, () => this.nextPic()); }
  result() {
    this.votes ??= {}; this.tally = this.show.filter(id => this.person(id)).map(id => ({ id, n: Object.values(this.votes).filter(v => v === id).length })).sort((a, b) => b.n - a.n);
    for (const t of this.tally) this.score[t.id] += t.n * 100;
    const top = this.tally[0]; if (top?.n) { for (const [by, on] of Object.entries(this.votes)) if (on === top.id) this.bump('taste', by); if (top.n > (this.gem?.n ?? 0)) this.gem = { id: top.id, n: top.n, sight: this.sight }; }
    // The winning picture waits for the awards at the end of the night, unless its owner said no. Three at the most.
    if (top?.n > 1 && this.tally[1]?.n !== top.n && !this.ours) { const N = this.room.night, P = this.pics[top.id]; N.note('pic', top.id, { sight: this.sight, n: top.n, ...(P?.src && !P.own ? { src: P.src, cap: P.cap } : {}) }); const kept = N.s.log.filter(e => e.src).sort((a, b) => b.n - a.n); for (const e of kept.slice(3)) delete e.src; }
    this.go('result', this.tally.length ? 11 : 5, 'nextAsk');
  }
  nextAsk() { this.votes = {}; this.show = null; this.ask(); }
  awards() { const t = this.most('taste', 2); return [this.gem && { id: this.gem.id, title: 'Most cursed phone', text: `Ever seen ${this.gem.sight}? They have` }, t && { id: t.id, title: 'Trained eye', text: `Picked the winning photo ${t.n} times` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); }
  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'snap' && a === 'cap' && this.pics[id]) { this.pics[id].cap = clean(v, 50); this.pics[id].set = true; this.settle(); this.room.push(); }
    if (this.phase === 'snap' && a === 'draft' && this.pics[id] && !this.pics[id].set) this.pics[id].cap = clean(v, 50);
    if (this.phase === 'snap' && a === 'own' && this.pics[id]) { this.pics[id].own = !!v; this.room.changed(true); this.room.push(); }
    if (this.phase === 'snap' && a === 'nope') this.mark(id);
    if (this.phase === 'vote' && a === 'vote') { const pid = Number.isInteger(v) && this.show[v]; if (pid && pid !== id) { this.votes[id] = pid; this.mark(id); } }
  }
  tv() {
    const b = super.tv(), c = { sight: this.sight, note: this.ours?.note, r: this.r, rounds: this.rounds }, P = id => ({ src: this.pics[id]?.src ?? '', cap: this.pics[id]?.cap ?? '' });
    if (this.phase === 'snap') return { ...b, ...c };
    if (this.phase === 'reel') return { ...b, ...c, pic: P(this.show[this.at]), i: this.at };
    if (this.phase === 'vote') return { ...b, ...c, pics: this.show.map(P) };
    if (this.phase === 'result') return { ...b, ...c, pics: this.tally.map(t => ({ ...P(t.id), who: this.who(t.id), n: t.n })) };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n; if (b.ui !== 'wait') return b;
    if (this.phase === 'snap') return { ui: 'photo', k, redo: this.old?.[id] ? this.redo : 0, sight: this.sight, src: this.pics[id]?.src ?? null, saved: !!this.pics[id]?.set, own: !!this.pics[id]?.own, passed: this.done.has(id) && !this.pics[id] };
    if (this.phase === 'vote') return { ui: 'pick', k, a: 'vote', title: `Have you ever seen ${this.sight}?`, options: this.show.map((x, i) => ({ v: i, id: x, label: this.pics[x].cap || `Picture ${i + 1}`, img: this.pics[x].src })).filter(o => o.id !== id).map(({ id: _, ...o }) => o), chosen: this.votes[id] ? this.show.indexOf(this.votes[id]) : null };
    if (this.phase === 'result') { const t = this.tally.find(x => x.id === id); return { ...b, title: !t ? 'No picture, no points' : t.n ? `${t.n} ${t.n === 1 ? 'vote' : 'votes'}` : 'Nobody was impressed', mood: t?.n ? 'good' : '' }; }
    return b;
  }
}
