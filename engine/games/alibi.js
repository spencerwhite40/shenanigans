import { Game } from '../game.js';
import { CASES } from '../content/cases.js';

// A bigger room than this and the dock holds eight. Everybody else is the jury: they know the facts, they listen, they vote.
const CIRCLE = 10, DOCK = 8;
export class BadAlibi extends Game {
  static id = 'alibi'; static title = 'Bad Alibi'; static tag = 'One of you did it. Fake it'; static color = '#ff5252'; static min = 3; static mins = '5 min a case';
  static blurb = ['Your phone gives you a character. Everyone but the guilty one also sees what really happened that night.', 'The TV asks each of you a question. Answer out loud, in character.', 'Prove you were there, but don\'t give so much away that the guilty one can blend in. Then vote.'];

  start() { this.rounds = this.short ? 1 : 2; this.r = 0; this.sat = {}; const big = this.here.length > CIRCLE; this.how('Bad Alibi', big ? ['Eight of you are suspects, and one did it. The rest are the jury. Everyone but the guilty one sees what really happened.', 'The TV asks each suspect a question. Answer out loud, in character.', 'Suspects, prove you were there without giving it all away. Jury, listen for the fake. Then everybody votes.'] : BadAlibi.blurb, 'newCase'); }
  get opens() { return this.r < this.rounds ? 'case' : ''; }
  newCase() {
    this.check('newCase');
    if (this.r >= this.rounds || this.here.length < 3) return this.finish();
    this.letIn(); this.r++; this.case = this.draw('cases', CASES.filter(c => (c.heat ?? 0) <= this.heat), c => c.title);
    // Don't pick the same person twice running if there's anybody else.
    // Nor anybody whose phone has wandered off, unless that leaves too few.
    const up = this.here.filter(id => this.room.isHere(id)), awake = up.length >= 3 ? up : this.here;
    // Too many for one case: whoever has been a suspect least often goes first.
    this.dock = this.here.length <= CIRCLE ? [...this.here] : this.shuffle(awake).sort((a, b) => (this.sat[a] ?? 0) - (this.sat[b] ?? 0)).slice(0, DOCK);
    for (const id of this.dock) this.sat[id] = (this.sat[id] ?? 0) + 1;
    const could = awake.filter(id => this.dock.includes(id)); this.guilty = this.pick(could.filter(id => id !== this.guilty)); this.voided = false;
    const parts = this.shuffle(this.case.parts); this.part = Object.fromEntries(this.dock.map((id, i) => [id, parts[i % parts.length]]));
    this.facts = this.case.facts.map(f => this.pick(f.options));
    // First every fact gets asked about once, then again from the other side.
    const a = this.shuffle(this.case.facts.map((f, i) => i)), flip = this.case.facts.map(() => (this.rng() < .5 ? 0 : 1));
    this.questions = [...a.map(i => this.case.facts[i].questions[flip[i]]), ...this.shuffle(a).map(i => this.case.facts[i].questions[1 - flip[i]])];
    const o = this.shuffle(could);
    // Going first with nothing to copy is a death sentence, so the guilty one never does.
    if (o[0] === this.guilty) { const j = 1 + Math.floor(this.rng() * (o.length - 1)); [o[0], o[j]] = [o[j], o[0]]; }
    // A small room gets two questions each, or there's nothing to go on.
    this.order = o.length < 5 ? [...o, ...o] : o; this.q = -1; this.gut = {}; this.votes = {};
    this.go('story', 17, 'castList');
  }
  castList() { this.go('role', 60, 'nextQuestion', this.here); }
  voting() { this.go('vote', 35, 'verdict', this.here); }
  nextQuestion() {
    do { if (++this.q >= this.order.length) return this.go('talk', this.short ? 60 : 90, 'voting', this.here); } while (!this.room.isHere(this.order[this.q]));
    this.up = this.order[this.q]; this.gut[this.up] ??= {};
    this.go('question', 45, 'nextQuestion', [this.up]);
  }
  verdict() {
    if (!this.person(this.guilty)) this.voided = true;
    const n = {}; for (const [by, on] of Object.entries(this.votes)) if (this.person(by) && this.person(on)) n[on] = (n[on] ?? 0) + 1;
    this.tally = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([id, v]) => ({ id, n: v }));
    this.caught = !this.voided && this.tally[0]?.id === this.guilty && this.tally[0].n > (this.tally[1]?.n ?? 0);
    if (!this.voided) for (const id of this.here) {
      if (id === this.guilty) { if (!this.caught) this.score[id] += 300 + 50 * Math.min(8, this.here.filter(x => x !== id && this.votes[x] && this.votes[x] !== id).length); }
      else this.score[id] += (this.caught ? 200 : 0) + (this.votes[id] === this.guilty ? 100 : 0);
    }
    if (!this.voided) { if (this.caught) this.bump('nabbed', this.guilty); else this.bump('slick', this.guilty); this.room.night.note(this.caught ? 'nabbed' : 'liar', this.guilty); for (const [by, on] of Object.entries(this.votes)) if (on === this.guilty && by !== on) { this.bump('nose', by); this.room.night.stat(by, 'nose'); } }
    this.go('verdict', 10, 'truth');
  }
  truth() { this.go('truth', 15, 'newCase'); }
  awards() { const s = this.most('slick'), n = this.most('nose'), b = this.most('nabbed'); return [s && { id: s.id, title: 'Best liar', text: 'Did it, and walked right out the door' }, n && { id: n.id, title: 'Sharpest nose', text: n.n > 1 ? 'Sniffed out the guilty one every time' : 'Knew exactly who was faking it' }, b && { id: b.id, title: 'Worst poker face', text: 'Did it, and everybody could tell' }]; }
  left(id) {
    if (this.need) this.need = this.need.filter(x => x !== id);
    if (id === this.guilty && ['story', 'role', 'question', 'talk', 'vote'].includes(this.phase)) { this.room.shout('The guilty one just left', 'Case closed. On to the next.'); this.guilty = null; if (this.r < this.rounds) this.newCase(); else this.finish(); }
    else if (this.phase === 'question' && id === this.up) this.nextQuestion();
  }
  act(id, a, v) {
    super.act(id, a, v);
    if (['role', 'talk'].includes(this.phase) && a === 'ready') this.mark(id);
    if (this.phase === 'question') {
      if (a === 'ready' && id === this.up) this.mark(id);
      if (a === 'gut' && id !== this.up && (v === 'ok' || v === 'fishy')) { this.gut[this.up][id] = v; this.room.changed(true); this.room.push(); }
    }
    if (this.phase === 'vote' && a === 'vote' && v !== id && this.suspects.includes(v)) { this.votes[id] = v; this.mark(id); }
  }
  get suspects() { return this.dock.filter(id => this.person(id)); }
  get jury() { return this.here.filter(id => !this.dock.includes(id)); }
  cast(id) { return { ...this.who(id), part: this.part[id] }; }
  tv() {
    const b = super.tv(); if (['how', 'final'].includes(this.phase)) return b;
    const c = { r: this.r, rounds: this.rounds, title: this.case.title, place: this.case.place, crime: this.case.crime, cast: this.suspects.map(id => this.cast(id)), jury: this.jury.map(id => this.who(id)) };
    if (this.phase === 'story') return { ...b, ...c, beats: this.case.beats };
    if (this.phase === 'question') return { ...b, ...c, up: this.cast(this.up), ask: this.questions[this.q % this.questions.length], q: this.q + 1, of: this.order.length };
    if (this.phase === 'verdict') return { ...b, ...c, tally: this.tally.map(t => ({ ...this.cast(t.id), n: t.n })), killer: this.guilty && this.person(this.guilty) ? this.cast(this.guilty) : null, caught: this.caught };
    if (this.phase === 'truth') { const g = this.gut[this.guilty] ?? {}, fishy = Object.values(g).filter(x => x === 'fishy').length; return { ...b, ...c, killer: this.guilty && this.person(this.guilty) ? this.cast(this.guilty) : null, caught: this.caught, facts: this.facts, fishy, heard: Object.keys(g).length }; }
    return { ...b, ...c };
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n; if (b.ui !== 'wait') return b;
    if (this.phase === 'story') return { ...b, title: 'Something terrible has happened' };
    const did = id === this.guilty, jury = !this.dock.includes(id), you = { part: jury ? 'The jury' : this.part[id], jury, guilty: did, crime: this.case.crime, facts: did ? [] : this.facts };
    if (this.phase === 'role') return { ui: 'role', k, you, ready: this.done.has(id) };
    if (this.phase === 'question') return { ui: 'ask', k, mine: id === this.up, name: this.name(this.up), ask: this.questions[this.q % this.questions.length], gut: this.gut[this.up][id] ?? null, done: this.done.has(id), you };
    if (this.phase === 'talk') return { ui: 'talk', k, you, ready: this.done.has(id) };
    if (this.phase === 'vote') return { ui: 'pick', k, a: 'vote', title: did ? 'Accuse somebody. Look sure' : 'Who did it?', options: this.suspects.filter(x => x !== id).map(x => ({ v: x, label: this.name(x), sub: this.part[x], color: this.person(x).color, critter: this.person(x).critter })), chosen: this.votes[id] ?? null, you };
    if (this.phase === 'verdict') return { ...b, title: 'Votes are in' };
    if (this.phase === 'truth') { const win = did ? !this.caught : this.caught; return { ...b, title: did ? (win ? 'You got away with it' : 'They got you') : this.caught ? 'You caught them' : 'They fooled you', mood: win ? 'good' : '' }; }
    return b;
  }
}
