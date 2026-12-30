import { Game, clean } from '../game.js';
import { ASKS } from '../content/whosaid.js';
import { upTo, grown } from '../content/util.js'; import { thanks } from '../night.js';

const plain = t => String(t ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const LINES = 8; // a bigger room than this hears eight answers a question, or it drags
export class WhoSaidThat extends Game {
  static id = 'whosaid'; static title = 'Sounds Like You'; static tag = 'Guess right, move ahead'; static color = '#c77dff'; static min = 3; static mins = '10 min';
  static blurb = ['Everybody answers the same question about themselves.', 'The answers come up one at a time. Guess who wrote each one.', 'Guess right and your cart rolls ahead. Fool the whole room and yours rolls two.'];

  start() { this.goal = this.short ? 6 : 12; this.r = 0; this.read = {}; this.how('Sounds Like You', this.here.length > LINES ? [WhoSaidThat.blurb[0], 'Eight answers come up, one at a time. Guess who wrote each one. Left out? You\'re first in line next question.', WhoSaidThat.blurb[2]] : WhoSaidThat.blurb, 'ask'); }
  // Spaces on the track are the score.
  get pos() { return this.score; }
  get opens() { return this.r < (this.short ? 3 : 6) ? 'question' : ''; }
  ask() {
    this.check('ask');
    if (this.r >= (this.short ? 3 : 6)) return this.finish();
    this.letIn(); this.r++;
    const us = this.room.night.maybe('asks', .26, { max: 120 }); this.ours = us ? { raw: us.raw, note: thanks(us) } : null; this.q = us?.text ?? this.draw('asks', this.lean('asks', grown(upTo(ASKS, this.heat), this.heat > 1 ? 1 : 0))).text; this.said = {}; this.draft = {};
    this.go('write', 90, 'gather', this.here);
  }
  onScreen() { return this.q && ['write', 'guess', 'reveal'].includes(this.phase) ? { deck: this.ours ? 'sounds like you, about the room' : 'sounds like you', text: this.ours?.raw ?? this.q } : null; }
  gather() {
    for (const id of this.here) if (!this.said[id] && this.draft[id]?.length > 2) this.said[id] = this.draft[id]; this.queue = this.shuffle(this.here.filter(id => this.said[id])).sort((a, b) => (this.read[a] ?? 0) - (this.read[b] ?? 0)).slice(0, LINES); for (const id of this.queue) this.read[id] = (this.read[id] ?? 0) + 1; this.queue = this.shuffle(this.queue); this.count = this.queue.length; this.at = 0; this.queue.length < 2 ? this.ask() : this.nextLine();
  }
  nextLine() {
    if (this.here.some(id => this.pos[id] >= this.goal)) return this.finish();
    do { this.by = this.queue.shift(); if (!this.by) return this.ask(); this.at++; } while (!this.person(this.by));
    this.guess = {}; this.go('guess', 30, 'reveal', this.here);
  }
  reveal() {
    // Two people with the same answer: naming either one is right.
    const line = plain(this.said[this.by]); this.right = this.here.filter(id => id !== this.by && this.guess[id] && (this.guess[id] === this.by || (line && plain(this.said[this.guess[id]]) === line)));
    const voters = this.here.filter(id => id !== this.by && this.guess[id]);
    this.was = { ...this.pos }; this.fooled = voters.length > 0 && !this.right.length;
    for (const id of this.right) this.pos[id]++;
    if (this.fooled && this.person(this.by)) this.pos[this.by] += 2;
    const N = this.room.night; for (const id of this.right) { this.bump('knows', id); N.stat(id, 'nose'); }
    const said = this.said[this.by] ?? ''; if (!this.ours && this.person(this.by) && said.length > 2 && said.length < 70 && this.q.length < 90 && (this.fooled || !this.kept?.[this.by])) { this.bump('kept', this.by); N.note('line', this.by, { ask: this.q, line: said, n: voters.length - this.right.length }); }
    if (this.fooled && voters.length > (this.ghost?.n ?? 0)) this.ghost = { id: this.by, n: voters.length, line: this.said[this.by] };
    this.go('reveal', 8, 'nextLine');
  }
  awards() { const k = this.most('knows', 2); return [this.ghost && { id: this.ghost.id, title: 'Nobody saw it coming', text: this.ghost.line }, k && { id: k.id, title: 'Knows everybody', text: `Called ${k.n} of them right` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); }
  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'write' && a === 'text') { const t = clean(v, 90); if (t) { this.said[id] = t; this.mark(id); } }
    if (this.phase === 'write' && a === 'draft') this.draft[id] = clean(v, 90); // typed but not sent, in case time runs out
    if (this.phase === 'guess' && a === 'guess' && v !== id && this.here.includes(v)) { this.guess[id] = v; this.mark(id); }
  }
  lanes(from) { return this.here.map(id => ({ ...this.who(id), pos: Math.min(this.goal, this.pos[id]), was: Math.min(this.goal, (from ?? this.pos)[id]) })); }
  tv() {
    const b = super.tv(), c = { r: this.r, ask: this.q, note: this.ours?.note, goal: this.goal };
    if (this.phase === 'write') return { ...b, ...c, lanes: this.lanes() };
    if (this.phase === 'guess') return { ...b, ...c, line: this.said[this.by], at: this.at, of: this.count, lanes: this.lanes() };
    if (this.phase === 'reveal') return { ...b, ...c, line: this.said[this.by], by: this.who(this.by), right: this.right.map(id => this.who(id)), fooled: this.fooled, lanes: this.lanes(this.was) };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n; if (b.ui !== 'wait') return b;
    if (this.phase === 'write') return { ui: 'write', k, a: 'text', title: this.q, sub: 'Tell the truth. Try not to sound like yourself.', max: 90, placeholder: 'Your answer', sent: this.done.has(id), text: this.said[id] ?? '' };
    if (this.phase === 'guess') { const own = id === this.by; return { ui: 'pick', k, a: 'guess', title: this.said[this.by], sub: own ? 'That\'s yours. Tap anybody and look innocent.' : 'Who said that?', options: this.here.filter(x => x !== id).map(x => ({ v: x, label: this.name(x), color: this.person(x).color, critter: this.person(x).critter })), chosen: this.guess[id] ?? null }; }
    if (this.phase === 'reveal') { const own = id === this.by, ok = this.right.includes(id); return { ...b, title: own ? (this.fooled ? 'You fooled everybody' : `${this.right.length} of them ${this.right.length === 1 ? 'knows' : 'know'} you`) : ok ? 'Got it' : 'Nope', sub: own && this.fooled ? 'Two spaces ahead.' : ok ? 'One space ahead.' : own ? '' : `That was ${this.name(this.by)}.`, mood: ok || (own && this.fooled) ? 'good' : '' }; }
    return b;
  }
}
