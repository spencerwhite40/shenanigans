// Base class every game extends. A game owns its phases; the room owns people, timers and sending.
const SKIP = new Set(['room', 'done', 'need', 'next', 'cp', 'n', 'phase', 'args', 'nextMic', 'nextHand']);
export class Game {
  constructor(room, ids) {
    this.room = room; this.ids = ids; this.score = Object.fromEntries(ids.map(id => [id, 0]));
    this.phase = ''; this.done = new Set(); this.n = 0;
  }
  get rng() { return this.room.rng; }
  get heat() { return this.room.settings.heat; }
  get short() { return this.room.settings.length === 'short'; }
  person(id) { return this.room.player(id); }
  name(id) { return this.person(id)?.name ?? 'Somebody'; }
  who(id) { const p = this.person(id); return p ? { id, name: p.name, color: p.color, critter: p.critter } : { id, name: 'Gone', color: '#888', critter: 'raccoon' }; }
  // Players still in the room. Someone who gets removed drops out of every list.
  get here() { return this.ids.filter(id => this.person(id)); }

  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  pick(a) { return a[Math.floor(this.rng() * a.length)]; }
  // What's on the TV right now that somebody could call a flop: { deck, text }.
  onScreen() { return null; }
  // Draw from a deck that remembers, all night, what this room has already seen.
  draw(deckName, list, key = x => x.text ?? x) {
    const seen = this.room.seen[deckName] ??= [], keep = list.filter(x => !this.room.gone?.(key(x))); if (keep.length > Math.max(3, list.length * .4)) list = keep; // thrown out by the room, unless that would empty the deck
    let fresh = list.filter(x => !seen.includes(key(x)));
    if (!fresh.length) { const back = new Set(this.reuse(deckName, list.map(key))); fresh = list.filter(x => back.has(key(x))); }
    const got = this.pick(fresh);
    this.room.seen[deckName].push(key(got));
    return got;
  }

  // Lean toward the heat the host picked, so a big Family pile doesn't water down a hot night.
  lean(deckName, list) {
    if (!this.heat) return list;
    const r = this.rng(), seen = new Set(this.room.seen[deckName] ?? []), fit = f => { const a = list.filter(f); return a.filter(x => !seen.has(x.text)).length > 2 ? a : null; };
    return (r < .55 && fit(x => x.heat === this.heat)) || (r < .85 && fit(x => x.heat >= Math.max(1, this.heat - 1))) || list;
  }

  // Deck used up: bring back the half this room saw longest ago, and leave every other deck's memory alone.
  reuse(deckName, keys) {
    const own = new Set(keys), seen = this.room.seen[deckName] ?? [], mine = [...new Set(seen.filter(k => own.has(k)))], keep = new Set(mine.slice(Math.ceil(mine.length / 2)));
    this.room.seen[deckName] = seen.filter(k => !own.has(k) || keep.has(k)); return keys.filter(k => !keep.has(k));
  }

  // Move to a phase. secs = 0 waits for the host. need = who has to act before the clock is cut short.
  // next is the name of the method that follows. Named steps are saved as they happen, so a restarted server comes back to this very screen.
  // A plain function there means this screen can't be rebuilt, and the last saved step stands.
  go(phase, secs, next, need = null, done = []) {
    const fn = typeof next === 'string' ? () => this[next]() : next;
    this.mic = this.nextMic ?? null; this.hand = !!this.mic && this.nextHand !== false; this.nextMic = null; this.args = { phase, secs, next };
    if (typeof next === 'string' || phase === 'final') this.cp = { go: { phase, secs, next, need, mic: this.mic, hand: this.hand } }; else if (this.cp?.go && !this.cp.state) this.cp = this.save();
    this.phase = phase; this.n++; this.done = new Set(done); this.need = need; this.next = fn;
    this.room.setTimer(secs, fn); this.room.changed(true); this.room.push();
  }
  // ---- the microphone: one named person says something out loud, and the TV waits for them ----
  // Whoever has had it least tonight goes next. Phones that wandered off are skipped, and so is anybody who asked not to be called on.
  call(not = []) {
    const M = this.room.mic ??= {}, had = Object.values(M), up = this.here.filter(id => !not.includes(id) && this.room.isHere(id) && !this.person(id).quiet); if (!up.length) return null;
    for (const id of up) M[id] ??= had.length ? Math.min(...had) : 0;
    const low = Math.min(...up.map(id => M[id])); return this.give(this.pick(up.filter(id => M[id] === low)));
  }
  give(id) { const M = this.room.mic ??= {}; M[id] = (M[id] ?? 0) + 1; return id; }
  shy(id) { return !this.person(id) || !!this.person(id).quiet || !this.room.isHere(id); }
  // hand = they may pass it on. Someone telling their own story can only be done with it.
  speak(phase, secs, next, who, hand = true) { this.nextMic = who; this.nextHand = hand; this.passed = []; this.go(phase, secs, next, [who]); }
  passMic(id) {
    const gone = [...(this.passed ?? []), id], to = this.call([...gone, ...this.sits()]); if (!to) return this.mark(id);
    const { phase, secs, next } = this.args; this.speak(phase, secs, next, to); this.passed = gone;
  }
  // Who can't take the microphone right now, because it's about them.
  sits() { return []; }
  get spoken() { return !this.mic || this.done.has(this.mic); }
  micView(id, o) { return { ui: 'mic', k: this.phase + this.n, done: 'I said it', hand: this.hand, said: this.done.has(id), ...o }; }
  listen(title, sub = '') { return { ui: 'wait', k: this.phase + this.n, title: title ?? `${this.name(this.mic)} has the mic`, sub }; }
  dump() {
    const s = {}; for (const [k, v] of Object.entries(this)) if (!SKIP.has(k) && typeof v !== 'function' && !(v instanceof Set)) s[k] = v;
    return JSON.parse(JSON.stringify(s));
  }
  save() { return !this.cp ? null : this.cp.state ? this.cp : { ...this.cp, n: this.n, done: [...this.done], state: this.dump() }; }
  // Back from a restart: same screen, same answers in, a fresh clock.
  load(cp) { Object.assign(this, cp.state); this.cp = cp.go ? { go: cp.go } : cp; this.n = cp.n ?? 0; this.done = new Set(cp.done ?? []); }
  carryOn() {
    const { go, method } = this.cp; if (method) return this[method]();
    this.nextMic = go.mic ?? null; this.nextHand = go.hand; this.n--; this.go(go.phase, go.secs, go.next, go.need, [...this.done]);
  }
  // Remember the state at the start of a round, so a restarted server can pick the game up from here.
  check(method) {
    this.cp = { method, state: this.dump() }; this.room.changed();
  }
  // Showed up mid-game: in from the next round, level with whoever is last.
  letIn() {
    for (const id of this.room.waitingToPlay()) { const all = this.here.map(x => this.score[x] ?? 0); this.ids = [...this.ids, id]; this.score[id] = all.length ? Math.min(...all) : 0; this.welcome(id); }
  }
  welcome(_id) {}
  // What a latecomer is waiting for, in a word. Empty when this game has no room for them any more.
  get opens() { return this.r < this.rounds ? 'round' : ''; }
  mark(id) {
    const slow = this.need?.length > 2 && !this.done.has(id) && this.need.includes(id) && this.room.spent() > 6000 * this.room.speed && this.need.every(x => x === id || this.done.has(x) || !this.person(x) || !this.room.isHere(x)); this.done.add(id); if (slow) this.room.night.stat(id, 'slow'); this.room.changed(true); this.settle(); this.room.push();
  }
  // Nobody left to wait for? Cut the clock short. Also runs when somebody leaves or drops off.
  settle() { if (this.need && !this.need.some(x => this.person(x) && this.room.isHere(x) && !this.done.has(x))) this.room.hurry(this.grace()); }
  grace() { return 1200; }
  // Who everybody is waiting for right now, by name. Null when nobody has to do anything.
  waiting() { return this.need && this.phase !== 'final' ? this.need.filter(x => this.person(x) && this.room.isHere(x) && !this.done.has(x)).map(x => this.name(x)) : null; }
  unmark(id) { this.done.delete(id); this.room.changed(true); this.room.push(); }

  how(title, lines, next) {
    this.howto = { title, lines };
    this.go('how', 25, next, this.here);
  }
  // Views shared by all games. Subclasses fall through to these.
  tv() {
    const base = { game: this.constructor.id, phase: this.phase, k: this.phase + this.n, done: [...this.done], people: this.here.map(id => this.who(id)), ...(this.mic ? { mic: this.who(this.mic), said: this.spoken } : {}) };
    if (this.phase === 'how') return { ...base, ...this.howto };
    if (this.phase === 'final') return { ...base, board: this.board(), awards: this.awards().filter(a => a && this.person(a.id)).slice(0, 2).map(({ id, ...a }) => ({ ...a, who: this.who(id) })) };
    return base;
  }
  phone(id) {
    const k = this.phase + this.n;
    if (this.phase === 'how') return { ui: 'ready', k, title: this.howto.title, lines: this.howto.lines, ready: this.done.has(id) };
    if (this.phase === 'final') { const b = this.board(); const i = b.findIndex(x => x.id === id); return { ui: 'final', k, place: i + 1, of: b.length, score: b[i]?.score ?? 0, won: b[0]?.score > 0 && b[i]?.score === b[0]?.score }; }
    return { ui: 'wait', k, title: 'Eyes on the TV' };
  }
  // Two bragging rights for the winner screen, whatever the game kept track of.
  awards() { return []; }
  bump(tally, id, n = 1) { (this[tally] ??= {})[id] = (this[tally][id] ?? 0) + n; }
  most(tally, min = 1) { const e = Object.entries(this[tally] ?? {}).filter(([id, n]) => n >= min && this.person(id)).sort((a, b) => b[1] - a[1])[0]; return e ? { id: e[0], n: e[1] } : null; }
  board() { return this.here.map(id => ({ ...this.who(id), score: this.score[id] })).sort((a, b) => b.score - a.score); }
  finish() {
    const b = this.board();
    this.cp = null; this.room.award(b); this.room.night.over();
    this.go('final', 0, null);
  }
  act(id, a, v) {
    if (this.phase === 'how' && a === 'ready') this.mark(id);
    if (this.mic && id === this.mic && !this.done.has(id)) { if (a === 'said') this.mark(id); else if (a === 'pass') this.hand ? this.passMic(id) : this.mark(id); }
  }
  left(_id) {}
}
// What somebody typed. Anything that isn't text is nothing, and a cut never leaves half an emoji behind.
export const clean = (s, max) => (typeof s === 'string' || typeof s === 'number' ? String(s) : '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).replace(/[\ud800-\udbff]$/, '').trim();
export const money = n => n == null ? 'No deal' : n >= 1e9 ? '$' + trim(n / 1e9) + ' billion' : n >= 1e6 ? '$' + trim(n / 1e6) + ' million' : '$' + Math.round(n).toLocaleString('en-US');
const trim = x => (x >= 100 ? x.toFixed(0) : x.toFixed(1)).replace(/\.0$/, '');
