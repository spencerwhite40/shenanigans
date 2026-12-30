// One party. Knows nothing about sockets: it gets connection ids and a send function,
// so the same code runs on the server, in the tests and inside the clickable preview.
import { clean } from './game.js';
import { GAMES } from './games/index.js';
import { PHRASES } from './content/phrases.js';
import { upTo } from './content/util.js';

const COLORS = ['#ff3ea5', '#28dcff', '#b6ff3c', '#ffd23c', '#c77dff', '#ff8a2a', '#3cffc5', '#ff5252', '#7aa2ff', '#f6f1ff', '#27b862', '#c98a5a', '#ffb7a1', '#4d6bff', '#9aa7ba'];
export const MAX_PLAYERS = COLORS.length;
// The city board. Places in a game turn into steps, and a few spaces have opinions.
export const BOARD = { length: 32, steps: [6, 4, 3, 2, 1], specials: { 5: 3, 11: -4, 14: 4, 19: -3, 22: 3, 27: -5 } };
export const TOKENS = ['raccoon', 'pigeon', 'cat', 'possum', 'goose', 'rat', 'toad', 'bat', 'gator', 'roach', 'dragon', 'shroom', 'fox', 'troll', 'yeti', 'axolotl', 'owl', 'robot', 'ghost', 'cactus', 'slime', 'octopus', 'unicorn', 'golem'];
export const EMOTES = ['haha', 'love', 'wow', 'tomato', 'star']; // thrown at the TV from any phone, any time
const GRACE = 8000;          // a locked phone still counts as here for this long
const DOZE = 180000;         // and is still dealt into a new game for this long
const SAID_COOLDOWN = 45000; // stops someone mashing "I said it"
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Room {
  constructor({ code, send, rng = Math.random, speed = 1, joinHost = '', now = () => Date.now(), onChange = () => {}, dropPhotos = () => {} }) {
    Object.assign(this, { code, send, rng, speed, joinHost, now, onChange, dropPhotos });
    this.tvToken = token(); this.players = []; this.hostId = null; this.conns = new Map(); this.banned = [];
    this.settings = { heat: 0, length: 'full', ready: false }; this.selected = GAMES[0].id; this.game = null;
    this.seen = {}; this.timer = null; this.paused = null; this.toast = null; this.toastN = 0; this.seq = 0;
    this.born = this.touched = now(); this.report = false; this.moves = null; this.champ = null; this.mic = {}; this.last = new Map();
  }

  // ---- save and restore, so a restarted server doesn't end the party ----
  snapshot() {
    return { v: 1, code: this.code, seq: this.seq, tvToken: this.tvToken, hostId: this.hostId, settings: this.settings, selected: this.selected, seen: this.seen, born: this.born, banned: this.banned, champ: this.champ, moves: this.moves, mic: this.mic, game: this.game?.cp ? { id: this.game.constructor.id, ids: this.game.ids, cp: this.game.save() } : null,
      players: this.players.map(({ id, token, name, color, critter, crowns, pos, phrase, quiet }) => ({ id, token, name, color, critter, crowns, pos, phrase, quiet })) };
  }
  static restore(snap, opts) {
    const r = new Room({ ...opts, code: snap.code });
    for (const k of ['seq', 'tvToken', 'hostId', 'settings', 'selected', 'seen', 'born', 'banned', 'champ', 'moves', 'mic']) r[k] = snap[k] ?? r[k];
    r.players = snap.players.map(p => ({ ...p, conn: null, leftAt: r.now() }));
    r.nap(snap); r.restoredAt = snap.seq; r.restored = snap.players.map(p => p.id); return r;
  }
  // Mid-game when the server went down: rebuild the round and wait for the TV before starting it again.
  nap(snap) {
    const G = snap.game && GAMES.find(g => g.id === snap.game.id); this.game = null; this.paused = null;
    if (G) { this.game = new G(this, snap.game.ids); this.game.load(snap.game.cp); this.paused = 'nap'; }
  }
  wake() {
    for (const p of this.players) if (!p.conn) p.leftAt = this.now() + 12000 * this.speed; // phones take a moment longer than the TV to find their way back
    this.paused = null; this.game.carryOn();
  }
  // A phone turned up with a newer save than the one this room was rebuilt from: take the newer night, heat and removals included.
  absorb(snap) {
    if (snap.born !== this.born || (this.game && this.paused !== 'nap') || this.restoredAt == null || snap.seq <= this.restoredAt) return;
    this.restoredAt = snap.seq; this.seq = Math.max(this.seq, snap.seq);
    for (const k of ['hostId', 'settings', 'selected', 'seen', 'banned', 'champ', 'mic']) this[k] = snap[k] ?? this[k];
    for (const id of this.restored) if (!snap.players.some(s => s.id === id)) this.drop(this.player(id));
    this.restored = snap.players.map(p => p.id);
    for (const s of snap.players) { const p = this.players.find(x => x.id === s.id); if (p) Object.assign(p, { phrase: s.phrase, crowns: s.crowns, pos: s.pos, critter: s.critter, token: s.token, quiet: s.quiet }); else if (this.players.length < MAX_PLAYERS) this.players.push({ ...s, conn: null, leftAt: 0 }); }
    if (!this.player(this.hostId)) this.hostId = this.players[0]?.id ?? null;
    this.nap(snap); if (this.game && this.tvs.length) this.wake(); this.push();
  }
  // light = one more answer is in. The TV and the host keep that; everybody else keeps a save from the start of the round.
  changed(light = false) { this.seq++; this.onChange(this, light); }

  // ---- people ----
  player(id) { return this.players.find(p => p.id === id); }
  waitingToPlay() { return this.players.filter(p => this.isHere(p.id) && !this.game?.ids.includes(p.id)).map(p => p.id); }
  dozing(p) { return !!p.conn || this.now() - p.leftAt < DOZE * this.speed; }
  isHere(id) { const p = this.player(id); return !!p && (!!p.conn || this.now() - p.leftAt < GRACE * this.speed); }
  get tvs() { return [...this.conns].filter(([, c]) => c.role === 'tv').map(([id]) => id); }

  attachTV(conn, tok) {
    if (tok !== this.tvToken) return { err: 'That screen isn\'t part of this room.' };
    this.conns.set(conn, { role: 'tv' }); this.touched = this.now();
    if (this.paused === 'nap') this.wake();
    this.back();
    this.push(); return { ok: true };
  }
  join(conn, { name, token: tok }) {
    this.touched = this.now();
    if (tok && this.banned.includes(tok)) return { err: 'The host removed you from this room.', gone: true };
    let p = tok && this.players.find(x => x.token === tok);
    if (!p) {
      name = clean(name, 12);
      if (!name) return { err: 'What should we call you?', needName: true };
      // Same name, and that phone has dropped off: treat it as the same person on a fresh tab.
      p = this.players.find(x => x.name.toLowerCase() === name.toLowerCase() && !x.conn && !this.isHere(x.id));
      if (p) p.token = token();
      else {
        if (this.players.some(x => x.name.toLowerCase() === name.toLowerCase())) return { err: `Somebody here is already called ${name}. Add a letter. If that was you a moment ago, wait half a minute and try again.`, needName: true };
        if (this.players.length >= MAX_PLAYERS && !this.freeSeat()) return { err: `This room is full. It holds ${MAX_PLAYERS}.` };
        p = { id: token().slice(0, 8), token: token(), name, color: COLORS.find(c => !this.players.some(x => x.color === c)), critter: this.spare(), crowns: 0, pos: 0, conn: null, leftAt: 0 };
        this.players.push(p); this.dealPhrase(p);
      }
    }
    if (p.conn && p.conn !== conn) { this.send(p.conn, { t: 'bye', why: 'You opened the game in another tab.' }); this.conns.delete(p.conn); }
    p.conn = conn; this.conns.set(conn, { role: 'phone', id: p.id });
    if (!this.player(this.hostId)) this.hostId = p.id;
    this.back();
    if (this.hostId !== p.id) setTimeout(() => this.afterDrop(), 20000 * this.speed); // in case the host never comes back
    // Showed up while the rules are still on screen: deal them in and run the rules again.
    if (this.game?.phase === 'how' && !this.game.ids.includes(p.id)) { const { done, ids, constructor: G } = this.game; this.game = new G(this, [...ids, p.id]); this.game.start(); this.game.done = done; }
    this.changed(); this.push();
    return { ok: true, id: p.id, token: p.token };
  }
  disconnect(conn) {
    const c = this.conns.get(conn); if (!c) return;
    this.conns.delete(conn); this.last.delete(conn);
    if (c.role === 'phone') {
      const p = this.player(c.id); if (p && p.conn === conn) { p.conn = null; p.leftAt = this.now(); }
      setTimeout(() => this.afterDrop(), 20000 * this.speed);
    }
    if (this.game && this.game.phase !== 'final' && !this.paused) {
      if (!this.tvs.length) this.pause('tv'); else if (!this.players.some(p => p.conn)) this.pause('phones');
    }
    this.push();
  }
  // The host's phone has been gone a while: hand the controls to somebody who is here.
  afterDrop() {
    const h = this.player(this.hostId);
    if (!h || (!h.conn && this.now() - h.leftAt >= 19000 * this.speed)) {
      const next = this.players.find(p => p.conn); if (next) { this.hostId = next.id; this.changed(); this.push(); }
    }
  }
  kick(id) {
    const p = this.player(id); if (!p) return;
    this.banned.push(p.token); this.drop(p);
    if (this.hostId === id) this.hostId = (this.players.find(x => x.conn) ?? this.players[0])?.id ?? null;
    this.game?.left(id); this.game?.settle();
    if (this.game && this.game.phase !== 'final' && this.game.here.length < 2) { this.end(); this.shout('Not enough players left', 'Back to the menu.'); }
    this.changed();
  }
  // Somebody leaves on purpose. Same as being removed, except they can come back.
  // Somebody new gets a character nobody has, picked at random so the room looks different every night.
  spare() { const free = TOKENS.filter(t => !this.players.some(x => x.critter === t)); return free[Math.floor(this.rng() * free.length)]; }
  leave(id) { const p = this.player(id); if (!p) return; this.kick(id); this.banned = this.banned.filter(t => t !== p.token); this.push(); }
  // Room full: give away the seat of whoever has been gone longest, if they aren't in the game that's on.
  freeSeat(after = 600000) {
    const p = this.players.filter(x => !x.conn && this.now() - x.leftAt > after * this.speed && !this.game?.ids.includes(x.id)).sort((a, b) => a.leftAt - b.leftAt)[0];
    if (!p) return false; this.drop(p); if (this.hostId === p.id) this.hostId = (this.players.find(x => x.conn) ?? this.players[0])?.id ?? null; this.changed(); return true;
  }
  rename(conn, me, v) {
    const name = clean(v, 12), err = !name ? 'Type a name first.' : this.players.some(x => x !== me && x.name.toLowerCase() === name.toLowerCase()) ? `Somebody here is already called ${name}.` : null;
    if (!err && name !== me.name) { me.name = name; this.changed(); this.push(); }
    this.send(conn, { t: 'renamed', name: me.name, err });
  }
  drop(p) {
    if (!p) return; if (p.conn) { this.send(p.conn, { t: 'bye', why: 'The host removed you from this room.', gone: true }); this.conns.delete(p.conn); }
    this.players = this.players.filter(x => x !== p);
  }

  // ---- the city board ----
  award(board) {
    const steps = {}; board.forEach((x, i) => { const place = board.findIndex(y => y.score === x.score); steps[x.id] = x.score > 0 ? BOARD.steps[Math.min(place, BOARD.steps.length - 1)] : 1; });
    for (const x of board) if (x.score > 0 && x.score === board[0].score && this.player(x.id)) this.player(x.id).crowns++;
    this.moves = board.filter(x => this.player(x.id)).map(x => this.step(x.id, steps[x.id]));
    if (!this.champ) { const done = this.moves.filter(m => m.to >= BOARD.length).map(m => m.id); if (done.length) this.champ = done[0]; }
    this.changed();
  }
  step(id, n) {
    const p = this.player(id), from = p.pos, mid = Math.min(BOARD.length, from + n), to = Math.max(0, Math.min(BOARD.length, mid + (BOARD.specials[mid] ?? 0)));
    p.pos = to; return { id, from, mid, to };
  }

  // ---- the all-day secret phrase ----
  dealPhrase(p) {
    const used = this.players.flatMap(x => x.phrase ? [...x.phrase.lineup, ...x.phrase.old.map(o => o.text)] : []);
    const all = upTo(PHRASES, this.settings.heat).map(x => x.text); let pool = all.filter(t => !used.includes(t));
    if (pool.length < 5) pool = all.filter(t => !this.players.some(x => x.phrase?.text === t)); // every phrase has had its turn
    const five = []; while (five.length < 5 && pool.length) five.push(...pool.splice(Math.floor(this.rng() * pool.length), 1));
    const text = five[0]; five.sort(() => this.rng() - .5);
    const f = p.phrase ?? { total: 0, catches: 0, misses: 0, old: [] };
    p.phrase = { ...f, text, lineup: five, used: 0, last: 0, missedBy: [] };
  }
  phraseScore(p) { return p.phrase.total + 3 * p.phrase.catches - p.phrase.misses; }
  phraseAct(conn, me, a, v) {
    const f = me.phrase;
    if (a === 'said') {
      if (this.now() - f.last < SAID_COOLDOWN * this.speed) return;
      f.used++; f.total++; f.last = this.now(); this.changed(); this.push();
    } else if (a === 'unsaid') {
      if (f.used > 0) { f.used--; f.total--; f.last = 0; this.changed(); this.push(); }
    } else if (a === 'lineup') {
      const t = this.player(v); if (!t || t === me) return;
      if (t.phrase.missedBy.includes(me.id)) return this.send(conn, { t: 'called', who: t.name, already: true });
      this.send(conn, { t: 'lineup', id: t.id, who: t.name, options: t.phrase.lineup });
    } else if (a === 'call') {
      const t = this.player(v?.id); if (!t || t === me || t.phrase.missedBy.includes(me.id) || !v?.text) return;
      if (!t.phrase.lineup.includes(v.text)) return this.send(conn, { t: 'called', who: t.name, late: true }); // somebody else caught them a second ago
      if (v.text === t.phrase.text) {
        const used = t.phrase.used; f.catches++; if (me.pos < BOARD.length - 1) me.pos++;
        t.phrase.old.push({ text: t.phrase.text, used, by: me.name });
        this.shout(`${me.name} caught ${t.name}`, `The phrase was "${t.phrase.text}". ${used ? `It got past you ${used === 1 ? 'once' : used + ' times'}.` : 'Caught on the first try.'}`);
        this.dealPhrase(t);
        this.send(conn, { t: 'called', who: t.name, ok: true });
        if (t.conn) this.send(t.conn, { t: 'caught', by: me.name });
      } else {
        f.misses++; t.phrase.missedBy.push(me.id);
        this.send(conn, { t: 'called', who: t.name, ok: false });
      }
      this.changed(); this.push();
    }
  }
  shout(title, sub) { this.toast = { n: ++this.toastN, title, sub }; }

  // ---- clock ----
  setTimer(secs, fn) {
    clearTimeout(this.timer?.h); this.timer = null;
    if (!secs) return;
    const total = secs * 1000 * this.speed;
    this.timer = { id: ++this.toastN, total, left: total, ends: this.now() + total, fn };
    if (!this.paused) this.arm();
  }
  arm() { const t = this.timer; if (!t) return; t.ends = this.now() + t.left; t.h = setTimeout(() => { if (this.timer === t && !this.paused) { this.timer = null; try { t.fn?.(); } catch (x) { console.error('a game stopped', x); this.end(); this.shout('That one tripped over its own feet', 'Back to the menu. Pick another.'); this.push(); } } }, t.left); }
  hurry(ms) { const t = this.timer; if (!t || this.paused) return; const left = t.ends - this.now(); if (left > ms * this.speed) { clearTimeout(t.h); t.left = ms * this.speed; t.id = ++this.toastN; t.total = t.left; this.arm(); } }
  pause(why) { if (this.paused) return; this.paused = why; const t = this.timer; if (t) { clearTimeout(t.h); t.left = Math.max(300, t.ends - this.now()); } }
  resume() { if (!this.paused) return; this.paused = null; this.arm(); }
  // Somebody is back. When the whole house lost its Wi-Fi, wait for the TV and at least one phone.
  back() { if (this.paused !== 'tv' && this.paused !== 'phones') return; if (!this.tvs.length) this.paused = 'tv'; else if (!this.players.some(p => p.conn)) this.paused = 'phones'; else this.resume(); }
  // How far the clock on screen has run, pauses not counted.
  spent() { const t = this.timer; return t ? t.total - (this.paused ? t.left : t.ends - this.now()) : 0; }
  skip() { const t = this.timer; if (!t) return; const at = this.spent(); clearTimeout(t.h); this.paused = null; this.timer = null; this.skipped = { at }; t.fn?.(); this.skipped = null; }

  // ---- messages ----
  message(conn, m) {
    const c = this.conns.get(conn); if (!c || !m || typeof m !== 'object') return;
    this.touched = this.now();
    if (c.role === 'tv') { if (m.t === 'host') this.host(m.a, m.v); return; }
    const me = this.player(c.id); if (!me) return;
    if (m.t === 'host') { if (me.id === this.hostId) this.host(m.a, m.v); }
    else if (m.t === 'phrase') this.phraseAct(conn, me, m.a, m.v);
    else if (m.t === 'emote') { if (EMOTES.includes(m.v) && this.now() - (me.emoted ?? 0) >= 450 * this.speed) { me.emoted = this.now(); for (const id of this.tvs) this.send(id, { t: 'emote', id: me.id, v: m.v }); } }
    else if (m.t === 'rename') this.rename(conn, me, m.v);
    else if (m.t === 'quiet') { me.quiet = !!m.v; this.changed(); this.push(); }
    else if (m.t === 'leave') this.leave(me.id);
    else if (m.t === 'critter') { if (TOKENS.includes(m.v) && !this.players.some(x => x.critter === m.v && x !== me)) { me.critter = m.v; this.changed(); this.push(); } }
    else if (m.t === 'act' && this.game && !this.paused && this.game.ids.includes(me.id)) this.game.act(me.id, m.a, m.v);
  }
  // A game is on and hasn't reached its winner yet.
  get live() { return !!this.game && this.game.phase !== 'final'; }
  // What the host's skip button would do right now, in plain words.
  skipWord() {
    const g = this.game, w = g?.waiting() ?? []; if (!this.live) return '';
    if (g.phase === 'how') return 'Skip the rules'; if (['type', 'offer', 'curtain', 'perform'].includes(g.phase) && g.star) return `Skip ${g.name(g.star)}'s act`; if (g.phase === 'question' && g.up) return `Skip ${g.name(g.up)}`;
    return w.length === 1 && w[0] !== this.player(this.hostId)?.name ? `Go on without ${w[0]}` : 'Skip ahead';
  }
  host(a, v) {
    const G = GAMES.find(g => g.id === v);
    if (a === 'select' && G && !this.game) this.selected = v;
    else if (a === 'start' && !this.game) return this.start();
    else if (a === 'again' && this.game?.phase === 'final') { this.end(); return this.start(); }
    else if (a === 'restart' && this.game) { this.end(); return this.start(); }
    else if (a === 'switch' && G) { this.end(); this.selected = v; return this.start(); }
    else if (a === 'menu') { if (this.game?.phase === 'final') this.selected = GAMES[(GAMES.findIndex(g => g.id === this.game.constructor.id) + 1) % GAMES.length].id; this.end(); } // after a winner, the next game along is ready to go
    else if (a === 'pause' && this.game && this.game.phase !== 'final') this.pause('host');
    else if (a === 'resume' && this.paused !== 'nap') this.resume();
    else if (a === 'skip' && this.game) this.skip();
    else if (a === 'kick') this.kick(v);
    else if (a === 'heat' && !this.live && [0, 1, 2, 3].includes(v)) { // hands are already dealt once a game is on
      this.settings.heat = v; this.settings.ready = true;
      // Turning the heat down swaps out any secret phrase that's now too hot, and keeps the count.
      const ok = new Set(upTo(PHRASES, v).map(x => x.text)); for (const p of this.players) if (!ok.has(p.phrase.text)) this.dealPhrase(p); else for (const [i, t] of p.phrase.lineup.entries()) if (!ok.has(t)) { const free = [...ok].filter(x => !this.players.some(q => q.phrase.text === x || q.phrase.lineup.includes(x))); if (free.length) p.phrase.lineup[i] = free[Math.floor(this.rng() * free.length)]; }
    }
    else if (a === 'newboard' && !this.game) { for (const p of this.players) { p.pos = 0; p.crowns = 0; } this.champ = null; this.moves = null; }
    else if (a === 'length' && !this.live && ['short', 'full'].includes(v)) this.settings.length = v;
    else if (a === 'host' && this.player(v)) this.hostId = v;
    else if (a === 'report' && !this.game) this.report = !!v;
    else return;
    this.changed(); this.push();
  }
  start() {
    const G = GAMES.find(g => g.id === this.selected);
    const awake = this.players.filter(p => this.isHere(p.id)).length, ids = this.players.filter(p => this.dozing(p)).map(p => p.id);
    if (awake < G.min) { this.shout(`${G.title} needs ${G.min} players`, `You've got ${awake}.`); this.push(); return; }
    this.report = false; this.paused = null; this.moves = null;
    this.game = new G(this, ids); this.game.start(); if (!this.tvs.length) this.pause('tv'); this.changed(); this.push();
  }
  photo(id, src) { return !!this.player(id) && !this.paused && !!this.game?.photo?.(id, src); }
  end() { this.setTimer(0); this.dropPhotos(); this.game = null; this.paused = null; }

  // ---- views ----
  clock() {
    const t = this.timer; if (!t) return null;
    return { id: t.id, total: t.total, left: this.paused ? t.left : Math.max(0, t.ends - this.now()), paused: !!this.paused };
  }
  menu() { return GAMES.map(({ id, title, tag, color, min, mins, blurb }) => ({ id, title, tag, color, min, mins, blurb })); }
  tvView() {
    const people = this.players.map(p => ({ id: p.id, name: p.name, color: p.color, here: !!p.conn, host: p.id === this.hostId, crowns: p.crowns, critter: p.critter, pos: p.pos, playing: !this.game || this.game.ids.includes(p.id) }));
    const slipped = this.players.reduce((n, p) => n + p.phrase.total, 0);
    const v = { code: this.code, joinHost: this.joinHost, people, settings: this.settings, paused: this.paused, toast: this.toast, slipped, waiting: this.game?.waiting() ?? null };
    if (this.game) return { ...v, screen: 'game', body: this.paused === 'nap' ? { game: this.game.constructor.id, phase: 'nap', k: 'nap', done: [], people: [] } : this.game.tv() };
    if (this.report) return { ...v, screen: 'report', rows: this.players.map(p => ({ id: p.id, name: p.name, color: p.color, text: p.phrase.text, total: p.phrase.total, catches: p.phrase.catches, caught: p.phrase.old.length, critter: p.critter, score: this.phraseScore(p) })).sort((a, b) => b.score - a.score) };
    return { ...v, screen: 'menu', games: this.menu(), selected: this.selected, moves: this.moves, champ: this.champ, board: BOARD };
  }
  phoneView(p) {
    const f = p.phrase, host = p.id === this.hostId;
    const v = { me: { id: p.id, name: p.name, color: p.color, critter: p.critter, pos: p.pos, host, quiet: !!p.quiet }, taken: this.players.filter(x => x !== p).map(x => x.critter), inGame: !!this.game, game: this.game?.constructor.id ?? null, heat: this.settings.heat, code: this.code, paused: this.paused, hostName: this.player(this.hostId)?.name ?? '', rules: this.live ? this.game.howto ?? null : null, waiting: this.game?.waiting() ?? null,
      phrase: { text: f.text, used: f.used, total: f.total, catches: f.catches, wait: Math.max(0, f.last + SAID_COOLDOWN * this.speed - this.now()) > 0, last: f.last },
      others: this.players.filter(x => x !== p).map(x => ({ id: x.id, name: x.name, color: x.color, critter: x.critter, here: this.isHere(x.id) })) };
    if (host) v.host = { games: this.menu(), selected: this.selected, settings: this.settings, count: this.players.filter(x => this.isHere(x.id)).length, inGame: !!this.game, report: this.report, over: this.game?.phase === 'final', skip: this.skipWord() };
    if (!this.game) v.body = { ui: 'lobby', k: 'lobby' };
    else if (this.paused === 'nap') v.body = { ui: 'wait', k: 'nap', title: 'Picking up where you left off', sub: 'Waiting for the TV.' };
    else if (!this.game.ids.includes(p.id)) { const next = this.game.phase === 'final' ? '' : this.game.opens; v.body = { ui: 'wait', k: 'late' + next, title: next ? `You're in from the next ${next}` : 'You\'re in for the next one', sub: `${next ? 'You came in halfway through this one' : 'This one started without you'}. Throw things at the TV, or work your secret phrase into the conversation.` }; }
    else v.body = this.game.phone(p.id);
    return v;
  }
  push() {
    const timer = this.clock();
    for (const [conn, c] of this.conns) {
      const p = c.role === 'tv' ? null : this.player(c.id);
      const v = c.role === 'tv' ? this.tvView() : this.phoneView(p);
      const key = JSON.stringify([v, timer?.id, timer?.paused]);
      if (this.last.get(conn) === key) continue;
      this.last.set(conn, key);
      this.send(conn, { t: 'view', v, timer });
    }
  }
  // Cooldown over: let that phone's button come back without waiting for the next event.
  tick() { this.unstick(); if (!this.paused && this.players.some(p => p.conn)) this.game?.settle(); this.push(); }
  // A clock that died, for whatever reason, must not leave a room staring at the TV. Two looks in a row and the game moves on.
  unstick() {
    const t = this.timer, late = t && t.ends < this.now() - 4000; if (!this.live || this.paused || (t && !late)) { this.stuck = null; return; }
    if (this.stuck !== this.game.n) { this.stuck = this.game.n; return; }
    this.stuck = null; clearTimeout(t?.h); this.timer = null; const fn = t?.fn ?? this.game.next;
    try { if (!fn) throw new Error('nowhere to go from ' + this.game.phase); fn(); } catch (x) { console.error('a stuck game was closed', x); this.end(); this.shout('That one got stuck', 'Back to the menu. Pick another.'); }
  }
  close() { this.setTimer(0); for (const conn of this.conns.keys()) this.send(conn, { t: 'bye', why: 'This room closed. Start a new one on the TV.', gone: true }); }
}
