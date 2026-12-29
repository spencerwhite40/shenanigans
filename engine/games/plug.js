import { Game } from '../game.js';
import { SONGS, VOICES, STANDUP, BITS, TWISTS } from '../content/acts.js';
import { upTo } from '../content/util.js';

const RATE = [['Refund, please', 0], ['It was fine', 1], ['Good stuff', 2], ['Sign them now', 3]];
export class PullThePlug extends Game {
  static id = 'plug'; static title = 'No Talent Required'; static tag = 'Sixty seconds, or until they pull the plug'; static color = '#ff8a2a'; static min = 3; static mins = '2 min a person';
  static blurb = ['One at a time, you get a ridiculous act to perform out loud.', 'Everybody else holds a plug. When more than half are pulled, the lights go out.', 'Last the whole time and the room rates you.'];

  start() {
    this.order = this.shuffle(this.here); this.i = -1; this.log = {}; this.turn = 0;
    this.duo = this.here.length > 8; // a big room performs in pairs, or it takes all night
    this.secs = this.short ? 40 : 60;
    this.how('No Talent Required', this.duo ? ['Two at a time, you get a ridiculous act to perform out loud, together.', PullThePlug.blurb[1], 'Last the whole time and the room rates you both.'] : PullThePlug.blurb, 'nextUp');
  }
  // Whoever turns up late gets a turn too, at the end of the line.
  welcome(id) { this.order.push(id); this.score[id] = 0; }
  get opens() { return this.phase === 'final' ? '' : 'act'; }
  makeAct() {
    const r = this.rng();
    if (r < .45) { const s = this.draw('songs', upTo(SONGS, this.heat)).text, v = this.draw('voices', upTo(VOICES, this.heat)).text; return { kind: 'Sing', text: `Sing ${s} ${v}` }; }
    if (r < .68) return { kind: 'Stand-up', text: `Do stand-up about ${this.draw('standup', this.lean('standup', upTo(STANDUP, this.heat))).text}` };
    return { kind: 'Perform', text: this.draw('bits', this.lean('bits', upTo(BITS, this.heat))).text };
  }
  nextUp() {
    this.check('nextUp'); this.letIn();
    do { if (++this.i >= this.order.length) return this.finish(); } while (!this.person(this.order[this.i]));
    // Phone gone? Somebody who's here goes first, and they get their turn at the end.
    const j = this.order.findIndex((id, n) => n >= this.i && this.room.isHere(id)); if (j > this.i) this.order.push(...this.order.splice(this.i, j - this.i));
    this.star = this.order[this.i]; this.mate = null; this.turn++;
    if (this.duo) { const m = this.order.findIndex((id, n) => n > this.i && this.person(id) && this.room.isHere(id)); if (m > 0) { this.order.splice(this.i + 1, 0, ...this.order.splice(m, 1)); this.mate = this.order[++this.i]; } }
    this.offers = [this.makeAct(), this.makeAct()]; this.actOn = null; this.pulled = new Set(); this.rates = {};
    this.go('offer', 20, 'curtain', [this.star]);
  }
  curtain() { this.actOn ??= this.offers[0]; this.go('curtain', 6, 'show'); }
  on(id) { return id === this.star || id === this.mate; }
  get acts() { return [this.star, this.mate].filter(id => id && this.person(id)); }
  get names() { return this.acts.map(id => this.name(id)).join(' and ') || 'Somebody'; }
  get crowd() { return this.here.filter(id => !this.on(id) && this.room.isHere(id)); }
  get limit() { return Math.floor(this.crowd.length / 2) + 1; }
  show() {
    // Vanished before the curtain: one more chance at the end of the line.
    // One of a pair gone? The other one carries the act.
    const up = this.acts.filter(id => this.room.isHere(id));
    for (const id of this.acts) if (!up.includes(id) && !(this.missed ??= []).includes(id)) { this.missed.push(id); this.order.push(id); }
    if (!up.length) return this.nextUp(); [this.star, this.mate = null] = up;
    this.twist = null; this.pulled = new Set(); this.go('perform', this.secs, () => this.rate());
    // Halfway through, the TV makes it harder.
    const star = this.star, n = this.n; setTimeout(() => { if (this.n === n && this.star === star && this.phase === 'perform') { this.twist = this.draw('twists', upTo(TWISTS, this.heat)).text; this.room.push(); } }, this.secs * 480 * this.room.speed);
  }
  lasted() { return Math.min(this.secs, Math.round((this.room.skipped?.at ?? this.room.spent()) / 1000 / this.room.speed)); }
  blackout() {
    this.time = this.lasted(); this.cut = true; for (const id of this.acts) this.score[id] += this.time * 2;
    this.log[this.star] = { time: this.time, cut: true, act: this.actOn.text };
    if (!this.room.skipped && this.time < (this.quick?.time ?? 1e9)) this.quick = { id: this.star, time: this.time, mate: this.mate };
    this.go('blackout', 7, 'nextUp');
  }
  // Skipped by the host partway: that's lights out, with points for the time they did.
  rate() { if (this.room.skipped && this.lasted() < this.secs - 2) return this.blackout(); this.time = this.secs; this.cut = false; this.go('rate', 18, 'tally', this.here.filter(id => !this.on(id))); }
  tally() {
    const r = Object.values(this.rates); this.avg = r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0;
    this.gain = this.secs * 2 + 80 + Math.round(this.avg * 100); for (const id of this.acts) this.score[id] += this.gain;
    if (this.gain > (this.hit?.gain ?? 0)) this.hit = { id: this.star, gain: this.gain, act: this.actOn.text, mate: this.mate };
    this.go('rated', 7, 'nextUp');
  }
  awards() { return [this.hit && { id: this.hit.id, title: 'Act of the night', text: (this.hit.mate ? `With ${this.name(this.hit.mate)}: ` : '') + this.hit.act }, this.quick && { id: this.quick.id, title: 'Shortest career', text: `${this.quick.time} seconds in show business${this.quick.mate ? `, with ${this.name(this.quick.mate)}` : ''}` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); this.pulled?.delete(id); if (!this.on(id) || !['offer', 'curtain', 'perform', 'rate'].includes(this.phase)) return; if (this.star === id && !this.mate) return void this.nextUp(); if (this.star === id) this.star = this.mate; this.mate = null; if (this.phase === 'offer') this.need = [this.star]; this.room.push(); }
  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'offer' && a === 'act' && this.on(id) && Number.isInteger(v) && this.offers[v]) { this.actOn = this.offers[v]; this.mark(this.star); }
    // The first ten seconds are safe, so everybody gets a chance to be bad.
    if (this.phase === 'perform' && a === 'plug' && !this.on(id) && this.lasted() >= 10 && this.room.now() - (this.tapped?.[id] ?? 0) >= 500 * this.room.speed) {
      (this.tapped ??= {})[id] = this.room.now(); // a double tap counts once
      this.pulled.has(id) ? this.pulled.delete(id) : this.pulled.add(id);
      if ([...this.pulled].filter(x => this.crowd.includes(x)).length >= this.limit) this.blackout(); else this.room.push();
    }
    if (this.phase === 'rate' && a === 'rate' && !this.on(id) && [0, 1, 2, 3].includes(v)) { this.rates[id] = v; this.mark(id); }
  }
  tv() {
    const b = super.tv(); if (['how', 'final'].includes(this.phase)) return b;
    const c = { star: this.who(this.star), mate: this.mate ? this.who(this.mate) : null, names: this.names, r: this.turn, rounds: this.turn + Math.ceil((this.order.length - 1 - this.i) / (this.duo ? 2 : 1)), act: this.phase === 'offer' ? null : this.actOn };
    if (this.phase === 'perform') return { ...b, ...c, secs: this.secs, crowd: this.crowd.map(id => ({ ...this.who(id), out: this.pulled.has(id) })), limit: this.limit, twist: this.twist };
    if (this.phase === 'blackout') return { ...b, ...c, time: this.time };
    if (this.phase === 'rated') return { ...b, ...c, avg: this.avg, gain: this.gain, word: RATE[Math.round(this.avg)][0] };
    return { ...b, ...c };
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n; if (b.ui !== 'wait') return b;
    const star = this.on(id), n = this.names, pal = star && this.acts.find(x => x !== id), two = this.acts.length > 1;
    if (this.phase === 'offer') return star ? { ui: 'pick', k, a: 'act', title: pal ? `You're up with ${this.name(pal)}. Pick an act` : 'You\'re up. Pick your act', options: this.offers.map((o, i) => ({ v: i, label: o.text, sub: o.kind })), chosen: this.actOn ? this.offers.findIndex(o => o.text === this.actOn.text) : null } : { ui: 'wait', k, title: `${n} ${two ? 'are' : 'is'} up next`, sub: 'Get comfortable. Find your plug.' };
    if (this.phase === 'curtain') return { ui: 'wait', k, title: star ? (two ? 'Stand up, both of you' : 'Stand up') : 'Here we go', sub: star ? this.actOn.text : '' , mood: star ? 'good' : '' };
    if (this.phase === 'perform') return star ? { ui: 'wait', k, title: this.twist ?? this.actOn.text, sub: this.twist ? this.actOn.text : 'Don\'t stop until the lights go out.', mood: 'good' } : { ui: 'plug', k, pulled: this.pulled.has(id), safe: 10000 * this.room.speed, name: n };
    if (this.phase === 'rate' && !star) return { ui: 'pick', k, a: 'rate', title: `${n} went the distance. Well?`, options: RATE.map(([label, v]) => ({ v, label })), chosen: this.rates[id] ?? null };
    if (this.phase === 'rate') return { ...b, title: 'You made it', sub: 'They\'re deciding your future.', mood: 'good' };
    if (this.phase === 'blackout') return { ...b, title: star ? 'Lights out' : 'You did that', sub: star ? `You lasted ${this.time} seconds.` : `${n} lasted ${this.time} seconds.` };
    return { ...b, title: star ? `+${this.gain}` : b.title, mood: star ? 'good' : '' };
  }
}
