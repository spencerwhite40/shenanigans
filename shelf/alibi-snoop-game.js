import { Game, clean } from '../game.js';
import { CASES, SECRETS, MOTIVES, TRAITS } from '../content/cases.js';
import { upTo } from '../content/util.js';

export class BadAlibi extends Game {
  static id = 'alibi'; static title = 'Bad Alibi'; static tag = 'Everyone is hiding something'; static color = '#ff5252'; static min = 4; static mins = '10 to 15 min';
  static blurb = ['There\'s been a murder. Your phone says who you are, and what you\'re hiding.', 'One of you did it. Snoop on people, compare notes, lie well.', 'Vote to arrest somebody. Get it wrong, and their secret comes out.'];

  start() {
    const n = this.here.length;
    this.rounds = this.short || n < 5 ? 2 : 3; this.r = 0;
    this.case = this.draw('cases', CASES, c => c.title);
    this.guilty = this.pick(this.here);
    const parts = this.shuffle(this.case.parts), secrets = this.shuffle(upTo(SECRETS, this.heat)), places = this.shuffle(this.case.places);
    this.scene = places[0]; this.how_ = this.pick(this.case.hows);
    const say = s => s.replaceAll('{v}', this.case.victim.split(',')[0]).replaceAll('{p}', '§');
    this.motive = say(this.pick(upTo(MOTIVES, this.heat)).text);
    this.traits = this.shuffle(TRAITS).slice(0, this.rounds);
    this.sheet = {};
    const inn = this.here.filter(id => id !== this.guilty);
    // Each clue also fits about half the innocent people, but nobody innocent fits them all.
    const fit = Object.fromEntries(inn.map(id => [id, new Set()]));
    this.traits.forEach((t, i) => { const k = Math.max(1, Math.round(inn.length / 2)); this.shuffle(inn).slice(0, k).forEach(id => { if (fit[id].size < this.rounds - 1) fit[id].add(t.id); }); });
    this.here.forEach((id, i) => {
      const place = places[1 + (i % (places.length - 1))];
      this.sheet[id] = { part: parts[i], place, secret: secrets[i % secrets.length].text.replace('{p}', place), has: id === this.guilty ? new Set(this.traits.map(t => t.id)) : fit[id], notes: [], alibi: '' };
    });
    this.jail = []; this.caught = false;
    this.how('Bad Alibi', BadAlibi.blurb, () => this.go('story', 17, () => this.go('role', 45, () => this.go('alibi', 75, () => this.statements(), this.here), this.here)));
  }
  get free() { return this.here.filter(id => !this.jail.includes(id)); }
  statements() { this.order = this.shuffle(this.here); this.st = -1; this.nextStatement(); }
  nextStatement() { if (++this.st >= this.order.length) return this.clue(); this.go('statement', 7, () => this.nextStatement()); }
  clue() { this.trait = this.traits[this.r++]; this.snoops = {}; this.go('clue', 7, () => this.go('snoop', 30, () => this.report(), this.free)); }
  report() {
    const framed = this.snoops[this.guilty], t = this.trait;
    for (const id of this.free) {
      const on = this.snoops[id]; if (!on || !this.person(on)) continue;
      const s = this.sheet[id];
      if (id === this.guilty) { s.notes.push({ plant: true, on: this.who(on), text: `You planted evidence on ${this.name(on)}. Anybody who checked on them just now saw it.` }); continue; }
      const match = this.sheet[on].has.has(t.id) || on === framed;
      s.notes.push({ on: this.who(on), match, text: `${this.name(on)} ${match ? t.yes : t.no}.` });
    }
    this.go('talk', this.short ? 60 : 90, () => { this.votes = {}; this.go('vote', 30, () => this.arrest(), this.free); }, this.free);
  }
  arrest() {
    const tally = {}; for (const [by, on] of Object.entries(this.votes)) if (this.person(by) && (on === 'none' || this.person(on))) tally[on] = (tally[on] ?? 0) + 1;
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    const got = top[0] && top[0][0] !== 'none' && top[0][1] > (top[1]?.[1] ?? 0) ? top[0][0] : null;
    this.took = got; this.tally = top.map(([on, n]) => ({ who: on === 'none' ? null : this.who(on), n }));
    if (got) this.jail.push(got);
    if (got === this.guilty) { this.caught = true; for (const id of this.free) this.score[id] += this.votes[id] === got ? 300 : 200; }
    this.go('arrest', 11, () => this.caught || this.r >= this.rounds || this.free.length < 3 ? this.truth() : this.clue());
  }
  truth() {
    if (!this.caught) { this.score[this.guilty] += 400 + 100 * this.jail.length; }
    for (const id of this.here) if (id !== this.guilty && !this.jail.includes(id)) this.score[id] += 50;
    this.go('truth', 16, () => this.finish());
  }
  left(id) {
    if (this.need) this.need = this.need.filter(x => x !== id);
    if (id === this.guilty && !['how', 'truth', 'final'].includes(this.phase)) { this.guiltyLeft = true; this.room.end(); this.room.shout('The killer left the building', 'Case closed. Start a new one.'); }
  }

  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'role' && a === 'ready') return this.mark(id);
    if (this.phase === 'alibi' && a === 'text') { const t = clean(v, 110); if (t) { this.sheet[id].alibi = t; this.mark(id); } }
    if (this.jail.includes(id)) return;
    if (this.phase === 'snoop' && a === 'snoop' && v !== id && this.here.includes(v)) { this.snoops[id] = v; this.mark(id); }
    if (this.phase === 'talk' && a === 'ready') this.mark(id);
    if (this.phase === 'vote' && a === 'vote' && v !== id && (v === 'none' || this.free.includes(v))) { this.votes[id] = v; this.mark(id); }
  }
  cast(id) { return { ...this.who(id), part: this.sheet[id].part, jailed: this.jail.includes(id) }; }
  tv() {
    const b = super.tv(), c = { title: this.case.title, place: this.case.place, victim: this.case.victim, r: this.r, rounds: this.rounds, cast: this.here.map(id => this.cast(id)), clues: this.traits.slice(0, this.r).map(t => t.clue) };
    if (this.phase === 'story') return { ...b, ...c, beats: this.case.beats };
    if (this.phase === 'statement') { const id = this.order[this.st]; return { ...b, ...c, who: this.person(id) ? this.cast(id) : null, alibi: this.sheet[id].alibi || 'No comment.' }; }
    if (this.phase === 'arrest') return { ...b, ...c, tally: this.tally, took: this.took && this.person(this.took) ? { ...this.cast(this.took), guilty: this.caught, secret: this.caught ? null : this.sheet[this.took].secret } : null };
    if (this.phase === 'truth') return { ...b, ...c, caught: this.caught, killer: this.cast(this.guilty), how: this.how_, scene: this.scene, motive: this.motive };
    if (['role', 'alibi', 'clue', 'snoop', 'talk', 'vote'].includes(this.phase)) return { ...b, ...c };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n, s = this.sheet[id], did = id === this.guilty;
    if (b.ui !== 'wait') return b;
    const you = { part: s.part, guilty: did, secret: did ? `You did it, in ${this.scene}, ${this.how_}. ${this.motive}` : s.secret, traits: this.traits.slice(0, this.r).map(t => s.has.has(t.id) ? t.you : t.notyou), notes: s.notes };
    const jailed = this.jail.includes(id);
    if (this.phase === 'story') return { ...b, title: 'Something terrible has happened' };
    if (this.phase === 'role') return { ui: 'role', k, you, ready: this.done.has(id) };
    if (this.phase === 'alibi') return { ui: 'write', k, title: `You're ${s.part}. Where were you when it happened?`, sub: did ? 'You did it. Make something up.' : `The truth: ${s.secret.replace(/^You were/, 'you were')} Lie, or don't.`, max: 110, placeholder: 'I was...', sent: this.done.has(id), text: s.alibi, you };
    if (jailed && this.phase !== 'truth') return { ui: 'wait', k: 'jail', title: 'You\'re in a cell', sub: did ? 'They got you.' : 'You can\'t vote. You can still run your mouth.', you };
    if (this.phase === 'snoop') return { ui: 'pick', k, a: 'snoop', title: did ? 'Who do you want to frame?' : 'Who do you want to check on?', sub: did ? 'Anybody who checks on them this round sees what you planted.' : this.trait.clue, options: this.here.filter(x => x !== id && !this.jail.includes(x)).map(x => ({ v: x, label: this.name(x), sub: this.sheet[x].part, color: this.person(x).color })), chosen: this.snoops[id] ?? null, you };
    if (this.phase === 'talk') return { ui: 'talk', k, clue: this.trait.clue, note: s.notes.at(-1)?.round === undefined && this.snoops[id] ? s.notes.at(-1) : null, you, ready: this.done.has(id) };
    if (this.phase === 'vote') return { ui: 'pick', k, a: 'vote', title: 'Who gets arrested?', options: [...this.free.filter(x => x !== id).map(x => ({ v: x, label: this.name(x), sub: this.sheet[x].part, color: this.person(x).color })), { v: 'none', label: 'Nobody yet' }], chosen: this.votes[id] ?? null, you };
    return { ...b, you };
  }
}
