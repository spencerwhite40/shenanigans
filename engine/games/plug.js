import { Game } from '../game.js';
import { TYPES, ACTS, SONGS, IMPRESSIONS, TWISTS, INTROS } from '../content/acts.js';
import { upTo, grown } from '../content/util.js'; import { thanks } from '../night.js';

const RATE = [['Refund, please', 0], ['It was fine', 1], ['Good stuff', 2], ['Sign them now', 3]];
export class PullThePlug extends Game {
  static id = 'plug'; static title = 'No Talent Required'; static tag = 'You pick the kind of act. We pick the rest'; static color = '#ff8a2a'; static min = 3; static mins = '2 min an act';
  static blurb = ['Pick your kind of act: karaoke, interpretive dance, stand-up, acting and more. Then pick one of two.', 'Somebody introduces you. Somebody else plays your song on their own phone. Then you\'re on.', 'Everybody else holds a plug. When more than half are pulled, the lights go out.'];

  start() {
    this.order = this.shuffle(this.here); this.i = -1; this.log = {}; this.turn = 0;
    this.duo = this.here.length > 8; // a big room performs in pairs, or it takes all night
    this.secs = this.short ? 35 : 50;
    this.how('No Talent Required', this.duo ? ['Two at a time. Pick your kind of act: karaoke, interpretive dance, stand-up, acting and more. Then pick one of two.', PullThePlug.blurb[1], PullThePlug.blurb[2]] : PullThePlug.blurb, 'nextUp');
  }
  // Whoever turns up late gets a turn too, at the end of the line.
  welcome(id) { this.order.push(id); this.score[id] = 0; }
  get opens() { return this.phase === 'final' ? '' : 'act'; }

  song(not = []) { return this.draw('songs', this.lean('songs', grown(upTo(SONGS, this.heat), this.heat, s => s.kids ? 'kids' : s.text)).filter(s => !not.includes(s.text))); }
  // An idea with a hole in it: the song and the other person get filled in here.
  dress(x, song = null) {
    const s = x.text.includes('{song}') ? song ?? this.song() : null, needs = x.text.includes('{other}'); if (needs) this.pal ??= this.call([this.star, this.mate]);
    return { kind: x.kind, type: x.type, raw: x, song: s && { title: s.title, artist: s.artist }, other: needs ? this.pal : null, text: x.text.replace(/\{song\}/g, s ? `"${s.title}"` : '').replace(/\{other\}/g, needs ? this.pal ? this.name(this.pal) : 'the person closest to you' : '') };
  }
  makeAct(type, not) {
    if (type === 'any') {
      if (!this.mate && this.rng() < .1) return this.dress(this.draw('impressions', upTo(IMPRESSIONS, this.heat)));
      const kinds = [...new Set(ACTS.filter(a => a.duo === !!this.mate && a.type !== not).map(a => a.type))]; type = this.pick(kinds);
    }
    const pool = grown(upTo(ACTS, this.heat).filter(a => a.type === type && a.duo === !!this.mate), this.heat); return this.dress(this.draw('acts', this.lean('acts', pool)));
  }
  // Now and then one of the two is about somebody in the room, never the one who has to do it.
  ours() {
    const T = TYPES.find(t => t.id === this.type), p = this.room.night.maybe('acts', .34, { not: [this.star, this.mate], max: 110, like: l => !T || T.kinds.includes(l.kind) }); if (!p) return null;
    return { kind: p.kind, type: TYPES.find(t => t.kinds.includes(p.kind))?.id ?? 'other', raw: { text: p.raw }, song: null, other: null, text: p.text, ours: true, note: thanks(p) };
  }
  onScreen() { return this.actOn && ['curtain', 'perform', 'blackout', 'rate', 'rated'].includes(this.phase) ? { deck: this.actOn.ours ? 'talent, about the room' : 'talent', text: this.actOn.raw.text } : null; }
  keepAct(k, o) { if (this.star && !this.actOn.ours && this.actOn.text.length < 90) this.room.night.note(k, this.star, { act: this.actOn.text, ...o }); }
  nextUp() {
    this.check('nextUp'); this.letIn();
    do { if (++this.i >= this.order.length) return this.finish(); } while (!this.person(this.order[this.i]));
    // Phone gone? Somebody who's here goes first, and they get their turn at the end.
    const j = this.order.findIndex((id, n) => n >= this.i && this.room.isHere(id)); if (j > this.i) this.order.push(...this.order.splice(this.i, j - this.i));
    this.star = this.order[this.i]; this.mate = null; this.turn++;
    if (this.duo) { const m = this.order.findIndex((id, n) => n > this.i && this.person(id) && this.room.isHere(id)); if (m > 0) { this.order.splice(this.i + 1, 0, ...this.order.splice(m, 1)); this.mate = this.order[++this.i]; } }
    this.type = null; this.offers = null; this.actOn = null; this.dj = null; this.pal = null; this.swaps = 3; this.pulled = new Set(); this.rates = {};
    this.go('type', 20, 'offer', [this.star]);
  }
  offer() {
    if (this.type === 'pass') return this.nextUp();
    this.type ??= 'any'; const a = this.makeAct(this.type), us = this.ours(), b = us ?? this.makeAct(this.type, a.type); this.offers = us && this.rng() < .5 ? [b, a] : [a, b];
    this.go('offer', 25, 'intro', [this.star]);
  }
  // Don't know the song? Same idea, another song. No song in it? Two new ideas.
  swap() {
    if (this.swaps < 1) return; this.swaps--;
    this.offers = this.offers.some(o => o.song) ? this.offers.map(o => o.song && !o.ours ? this.dress(o.raw) : o) : [this.makeAct(this.type), this.makeAct(this.type)];
    this.room.changed(true); this.room.push();
  }
  // Somebody brings them on, and for a song somebody else is the DJ.
  intro() {
    this.actOn ??= this.offers[0]; const on = this.acts;
    const who = this.call([...on, this.actOn.other]); this.dj = this.actOn.song ? this.pick(this.here.filter(id => !on.includes(id) && id !== who && this.room.isHere(id))) ?? who : null;
    const us = this.mate ? null : this.room.night.maybe('intros', .6, { only: this.star, not: [who], max: 170 }); this.line = us?.text ?? this.draw('intros', upTo(INTROS, this.heat)).text.replace(/\{name\}/g, this.names);
    who ? this.speak('intro', 22, 'curtain', who) : this.curtain();
  }
  sits() { return this.acts; }
  curtain() { const dj = this.dj && this.room.isHere(this.dj) ? this.dj : null; this.go('curtain', dj ? 30 : 7, 'show', dj ? [dj] : null); }
  on(id) { return id === this.star || id === this.mate; }
  get extra() { return this.actOn?.other && this.person(this.actOn.other) ? this.actOn.other : null; }
  get acts() { return [this.star, this.mate].filter(id => id && this.person(id)); }
  get names() { return this.acts.map(id => this.name(id)).join(' and ') || 'Somebody'; }
  get crowd() { return this.here.filter(id => !this.on(id) && id !== this.extra && this.room.isHere(id)); }
  get limit() { return Math.floor(this.crowd.length / 2) + 1; }
  show() {
    // Vanished before the curtain: one more chance at the end of the line.
    // One of a pair gone? The other one carries the act.
    const up = this.acts.filter(id => this.room.isHere(id));
    for (const id of this.acts) if (!up.includes(id) && !(this.missed ??= []).includes(id)) { this.missed.push(id); this.order.push(id); }
    if (!up.length) return this.nextUp(); [this.star, this.mate = null] = up;
    this.twist = null; this.pulled = new Set(); this.go('perform', this.secs, () => this.rate());
    // Halfway through, the TV makes it harder.
    const star = this.star, n = this.n; setTimeout(() => { if (this.n === n && this.star === star && this.phase === 'perform') { this.twist = this.draw('twists', upTo(TWISTS, this.heat)).text; this.room.push(); } }, this.secs * 520 * this.room.speed);
  }
  lasted() { return Math.min(this.secs, Math.round((this.room.skipped?.at ?? this.room.spent()) / 1000 / this.room.speed)); }
  blackout() {
    this.time = this.lasted(); this.cut = true; for (const id of this.acts) this.score[id] += this.time * 2;
    this.log[this.star] = { time: this.time, cut: true, act: this.actOn.text };
    if (!this.room.skipped && this.time < (this.quick?.time ?? 1e9)) this.quick = { id: this.star, time: this.time, mate: this.mate };
    if (!this.room.skipped && this.time >= 5) this.keepAct('cut', { secs: this.time }); this.go('blackout', 7, 'nextUp');
  }
  // Skipped by the host partway: that's lights out, with points for the time they did.
  rate() {
    if (this.room.skipped && this.lasted() < this.secs - 2) return this.blackout(); this.time = this.secs; this.cut = false;
    this.go('rate', 18, 'tally', this.here.filter(id => !this.on(id))); }
  tally() {
    const r = Object.values(this.rates); this.avg = r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0;
    this.gain = this.secs * 2 + 80 + Math.round(this.avg * 100); for (const id of this.acts) this.score[id] += this.gain;
    if (this.gain > (this.hit?.gain ?? 0)) this.hit = { id: this.star, gain: this.gain, act: this.actOn.text, mate: this.mate };
    if (this.avg >= 2) this.keepAct('act', { n: Math.round(this.avg * 100) }); this.go('rated', 6, 'nextUp');
  }
  awards() { return [this.hit && { id: this.hit.id, title: 'Act of the night', text: (this.hit.mate ? `With ${this.name(this.hit.mate)}: ` : '') + this.hit.act }, this.quick && { id: this.quick.id, title: 'Shortest career', text: `${this.quick.time} seconds in show business${this.quick.mate ? `, with ${this.name(this.quick.mate)}` : ''}` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); this.pulled?.delete(id); if (id === this.dj) this.dj = null; if (!this.on(id) || !['type', 'offer', 'intro', 'curtain', 'perform', 'rate'].includes(this.phase)) return; if (this.star === id && !this.mate) return void this.nextUp(); if (this.star === id) this.star = this.mate; this.mate = null; if (['type', 'offer'].includes(this.phase)) this.need = [this.star]; this.room.push(); }
  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'type' && a === 'type' && this.on(id) && (v === 'pass' || v === 'any' || TYPES.some(t => t.id === v))) { this.type = v; this.mark(this.star); }
    if (this.phase === 'offer' && a === 'act' && this.on(id) && Number.isInteger(v) && this.offers[v]) { this.actOn = this.offers[v]; this.mark(this.star); }
    if (this.phase === 'offer' && a === 'swap' && this.on(id) && !this.done.has(this.star)) this.swap();
    if (this.phase === 'curtain' && a === 'ready' && id === this.dj) this.mark(id);
    // The first ten seconds are safe, so everybody gets a chance to be bad.
    if (this.phase === 'perform' && a === 'plug' && this.crowd.includes(id) && this.lasted() >= 10 && this.room.now() - (this.tapped?.[id] ?? 0) >= 500 * this.room.speed) {
      (this.tapped ??= {})[id] = this.room.now(); // a double tap counts once
      this.pulled.has(id) ? this.pulled.delete(id) : this.pulled.add(id);
      if ([...this.pulled].filter(x => this.crowd.includes(x)).length >= this.limit) this.blackout(); else this.room.push();
    }
    if (this.phase === 'rate' && a === 'rate' && !this.on(id) && [0, 1, 2, 3].includes(v)) { this.rates[id] = v; this.mark(id); }
  }
  tv() {
    const b = super.tv(); if (['how', 'final'].includes(this.phase)) return b;
    const early = ['type', 'offer', 'intro'].includes(this.phase), act = this.actOn && !early ? { kind: this.actOn.kind, text: this.actOn.text, song: this.actOn.song, note: this.actOn.note } : null;
    const c = { star: this.who(this.star), mate: this.mate ? this.who(this.mate) : null, names: this.names, r: this.turn, rounds: this.turn + Math.ceil((this.order.length - 1 - this.i) / (this.duo ? 2 : 1)), act };
    if (this.phase === 'offer') return { ...b, ...c, type: TYPES.find(t => t.id === this.type)?.name ?? 'Surprise me' };
    if (this.phase === 'curtain') return { ...b, ...c, dj: this.dj ? this.who(this.dj) : null };
    if (this.phase === 'perform') return { ...b, ...c, secs: this.secs, crowd: this.crowd.map(id => ({ ...this.who(id), out: this.pulled.has(id) })), limit: this.limit, twist: this.twist };
    if (this.phase === 'blackout') return { ...b, ...c, time: this.time };
    if (this.phase === 'rated') return { ...b, ...c, avg: this.avg, gain: this.gain, word: RATE[Math.round(this.avg)][0] };
    return { ...b, ...c };
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n; if (b.ui !== 'wait') return b;
    const star = this.on(id), n = this.names, pal = star && this.acts.find(x => x !== id), two = this.acts.length > 1, dj = id === this.dj && this.actOn?.song, extra = id === this.extra;
    if (this.phase === 'type') return star ? { ui: 'pick', k, a: 'type', cols: 2, title: pal ? `You're up with ${this.name(pal)}. What kind of act?` : 'You\'re up. What kind of act?', options: [...TYPES.map(t => ({ v: t.id, label: t.name, color: t.color })), { v: 'any', label: 'Surprise me', color: '#ffffff' }], chosen: this.type, out: { a: 'type', v: 'pass', label: pal ? 'We\'ll sit this one out' : 'I\'ll sit this one out' } } : { ui: 'wait', k, title: `${n} ${two ? 'are' : 'is'} up next`, sub: 'Get comfortable. Find your plug.' };
    if (this.phase === 'offer') return star ? { ui: 'pick', k, a: 'act', title: 'Pick one', options: this.offers.map((o, i) => ({ v: i, label: o.text, sub: o.song ? `The one by ${o.song.artist}` : o.kind })), chosen: this.actOn ? this.offers.findIndex(o => o.text === this.actOn.text) : null, more: this.actOn || this.swaps < 1 ? null : { a: 'swap', label: `${this.offers.some(o => o.song) ? 'Swap the songs' : 'Give me two others'} (${this.swaps} left)` } } : { ui: 'wait', k, title: `${n} ${two ? 'are' : 'is'} picking an act`, sub: 'Get comfortable. Find your plug.' };
    const cue = { ui: 'dj', k, title: this.actOn?.song?.title, artist: this.actOn?.song?.artist, sing: this.actOn?.type === 'karaoke', name: n };
    if (this.phase === 'intro') return id === this.mic ? this.micView(id, { title: `Introduce ${n}`, text: this.line, how: 'Stand up. Big voice', done: 'They\'re on' }) : dj ? { ...cue, soon: true } : star ? { ui: 'wait', k, title: two ? 'Get ready, both of you' : 'Get ready', sub: this.actOn.text } : extra ? { ui: 'wait', k, title: 'You\'re in this one', sub: this.actOn.text } : this.listen();
    if (this.phase === 'curtain') return dj ? { ...cue, ready: this.done.has(id) } : { ui: 'wait', k, title: star ? (two ? 'Stand up, both of you' : 'Stand up') : extra ? 'You\'re in this one. Get up there' : 'Here we go', sub: star || extra ? this.actOn.text : '' , mood: star || extra ? 'good' : '' };
    if (this.phase === 'perform') return star || extra ? { ui: 'wait', k, title: this.twist ?? this.actOn.text, sub: this.twist ? this.actOn.text : extra ? `Play along with ${n}.` : 'Don\'t stop until the lights go out.', mood: 'good' } : { ui: 'plug', k, pulled: this.pulled.has(id), safe: 10000 * this.room.speed, name: n };
    if (this.phase === 'rate' && !star) return { ui: 'pick', k, a: 'rate', title: `${n} went the distance. Well?`, options: RATE.map(([label, v]) => ({ v, label })), chosen: this.rates[id] ?? null };
    if (this.phase === 'rate') return { ...b, title: 'You made it', sub: 'They\'re deciding your future.', mood: 'good' };
    if (this.phase === 'blackout') return { ...b, title: star ? 'Lights out' : 'You did that', sub: star ? `You lasted ${this.time} seconds.` : `${n} lasted ${this.time} seconds.` };
    return { ...b, title: star ? `+${this.gain}` : b.title, mood: star ? 'good' : '' };
  }
}
