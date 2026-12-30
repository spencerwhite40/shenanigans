import { Game, clean } from '../game.js';
import { TOPICS } from '../content/blanks.js';
import { CARDS } from '../content/cards.js';
import { upTo, grown } from '../content/util.js'; import { thanks } from '../night.js';

const HAND = 7, OURS = 99; // the topic that's about the people here
export const blanksIn = t => Math.max(1, (t.match(/_{3,}/g) ?? []).length);
// The sentence with the cards in it, the way somebody would say it.
export const fillIn = (p, cards) => { let i = 0; const s = /_{3,}/.test(p) ? p.replace(/_{3,}/g, () => cards[i++] ?? '') : `${p} ${cards.join(', ')}`; return s.replace(/^./, x => x.toUpperCase()).replace(/([.!?]) ([a-z])/g, (m, a, b, at) => /\b[ap]\.m$/.test(s.slice(0, at)) ? m : `${a} ${b.toUpperCase()}`).replace(/\.\.(?!\.)/g, '.').replace(/([?!])\./g, '$1'); };

// On family night this topic goes by something Grandma can read out.
const label = (name, heat) => heat === 0 && name === 'Love & Lust' ? 'Love Life' : name;

export class NeonBlanks extends Game {
  static id = 'blanks'; static title = 'Fill Me In'; static tag = 'Finish the sentence. Make it worse'; static color = '#ff3ea5'; static min = 3; static mins = '12 to 18 min';
  static blurb = ['One of you is the judge, and it changes every round. Everybody else gets seven cards.', 'A sentence lights up. Play your best card for it.', 'The judge reads every answer out loud, then picks the winner. Nobody knows whose is whose until after.'];

  start() {
    this.rounds = this.short ? 4 : this.here.length > 8 ? 6 : Math.max(6, this.here.length); this.r = 0;
    const old = new Set(this.room.seen.cards ?? []); this.deck = this.stack(t => !old.has(t));
    this.hands = {}; for (const id of this.here) { this.hands[id] = []; while (this.hands[id].length < HAND) this.hands[id].push(this.deal()); }
    for (const id of this.shuffle(this.here)) { const c = this.room.night.prompt('cards', { max: 60 }); if (!c) break; if (!Object.values(this.hands).flat().includes(c.text)) this.hands[id].splice(Math.floor(this.rng() * HAND), 1, c.text); } // one card each about somebody here
    this.wild = Object.fromEntries(this.here.map(id => [id, 1]));
    this.sat = {}; this.judge = null;
    this.how('Fill Me In', NeonBlanks.blurb, 'topicPhase');
  }
  welcome(id) { this.hands[id] = []; while (this.hands[id].length < HAND) this.hands[id].push(this.deal()); this.wild[id] = 1; }
  // Shuffle the hot cards through the mild ones at a steady rate, or a big Family pile drowns them. Dealt from the end.
  stack(ok) {
    const all = grown(upTo(CARDS, this.heat), this.heat).filter(c => ok(c.text)), mild = this.shuffle(all.filter(c => !c.heat)), hot = this.shuffle(all.filter(c => c.heat)), share = [0, .4, .5, .6][this.heat], out = [];
    while (mild.length || hot.length) out.push((hot.length && (!mild.length || this.rng() < share) ? hot : mild).pop().text);
    return out.reverse();
  }
  deal() {
    if (!this.deck.length) { const out = new Set(Object.values(this.hands).flat()); const back = new Set(this.reuse('cards', grown(upTo(CARDS, this.heat), this.heat).map(c => c.text))); this.deck = this.stack(t => back.has(t) && !out.has(t)); }
    const c = this.deck.pop(); (this.room.seen.cards ??= []).push(c); return c;
  }
  // Whoever has judged least goes next. Somebody whose phone has wandered off, or who asked not to be called on, only when there's nobody else.
  nextJudge() {
    const low = l => { const m = Math.min(...l.map(id => this.sat[id] ?? 0)); return this.pick(l.filter(id => (this.sat[id] ?? 0) === m)); }, up = this.here.filter(id => this.room.isHere(id)), ok = up.filter(id => !this.shy(id)), l = ok.length ? ok : up.length ? up : this.here;
    const fresh = l.filter(id => id !== this.judge); this.judge = low(fresh.length ? fresh : l); this.sat[this.judge] = (this.sat[this.judge] ?? 0) + 1;
  }
  get players() { return this.here.filter(id => id !== this.judge); }
  topicPhase() {
    this.check('topicPhase');
    if (this.r >= this.rounds) { // Cards nobody got to play are the first to come round again.
      const kept = new Set(Object.values(this.hands).flat()); this.room.seen.cards = [...kept, ...(this.room.seen.cards ?? []).filter(c => !kept.has(c))]; return this.finish();
    }
    this.letIn(); this.r++; this.nextJudge(); this.topic = null; this.votes = null; this.won = null; this.wins = null;
    const N = this.room.night; this.ours = !this.rooms || this.rooms < 3 ? !!N.prompt('blanks', { peek: true, max: 120 }) : false; this.go('topic', 15, 'playPhase', [this.judge]);
  }
  onScreen() { return ['play', 'read', 'pick', 'vote', 'result'].includes(this.phase) && this.prompt ? { deck: this.prompt.raw ? 'fill me in, about the room' : 'fill me in, ' + this.prompt.topic, text: this.prompt.raw ?? this.prompt.text } : null; }
  playPhase() {
    const N = this.room.night, us = this.topic === OURS ? N.prompt('blanks', { max: 120 }) : N.maybe('blanks', .16, { max: 120 });
    if (us) { this.rooms = (this.rooms ?? 0) + 1; this.prompt = { topic: 'This Room', color: '#ffffff', heat: us.heat, text: us.text, raw: us.raw, note: thanks(us) }; this.plays = {}; return this.go('play', 60, 'gather', this.players); }
    const t = TOPICS[TOPICS[this.topic] ? this.topic : Math.floor(this.rng() * TOPICS.length)];
    const lvl = Math.max(0, this.heat - (this.rng() < .6 ? 0 : this.rng() < .7 ? 1 : 2));
    this.prompt = { topic: label(t.name, this.heat), color: t.color, heat: lvl, text: this.draw('blanks' + t.name + lvl, grown(t.levels[lvl], this.heat, x => x)) };
    this.plays = {};
    this.go('play', 60, 'gather', this.players);
  }
  gather() {
    this.entries = this.shuffle(this.here.filter(id => this.plays[id])).map(id => ({ id, cards: this.plays[id].cards }));
    // Used cards leave the hand and get replaced.
    for (const e of this.entries) { const p = this.plays[e.id]; if (p.wild) this.wild[e.id]--; else { this.hands[e.id] = this.hands[e.id].filter(c => !e.cards.includes(c)); while (this.hands[e.id].length < HAND) this.hands[e.id].push(this.deal()); } }
    this.at = -1; if (!this.entries.length) return this.crown([]); this.nextCard();
  }
  // Nothing is on the TV until the judge has said it: they read it off their phone, tap, and there it is.
  nextCard() {
    if (!this.person(this.judge)) return this.byRoom();
    if (++this.at >= this.entries.length) return this.entries.length < 2 ? this.crown(this.entries.map(e => e.id)) : this.pickPhase();
    this.speak('read', 25, 'nextCard', this.judge, false);
  }
  grace() { return this.phase === 'read' ? 1900 : 1200; } // room for the laugh
  pickPhase() { this.person(this.judge) && this.room.isHere(this.judge) ? this.go('pick', 45, 'picked', [this.judge]) : this.byRoom(); }
  picked() { this.won ? this.crown([this.won]) : this.byRoom(); }
  // The judge walked off or couldn't decide: the room does it.
  byRoom() {
    this.at = this.entries.length; if (this.entries.length < 2) return this.crown(this.entries.map(e => e.id));
    this.votes = {}; this.go('vote', 20 + this.entries.length * 2, 'counted', this.here.filter(id => this.entries.some(e => e.id !== id)));
  }
  counted() { const n = id => Object.entries(this.votes).filter(([by, on]) => on === id && this.person(by)).length, top = Math.max(0, ...this.entries.map(e => n(e.id))); this.crown(top ? this.entries.filter(e => n(e.id) === top).map(e => e.id) : []); }
  crown(ids) {
    this.wins = ids.filter(id => this.person(id)); for (const id of this.wins) { this.score[id] += 100; this.bump('best', id); } for (const e of this.entries) this.bump('tries', e.id);
    this.entries.sort((a, b) => this.wins.includes(b.id) - this.wins.includes(a.id));
    const top = this.entries.find(e => this.wins.includes(e.id)); if (top && (!this.star || this.best[top.id] >= (this.best[this.star.id] ?? 0))) this.star = { id: top.id, text: fillIn(this.prompt.text, top.cards) };
    if (top && this.entries.length > 1 && !this.prompt.raw) { const line = fillIn(this.prompt.text, top.cards); if (line.length < 130) this.room.night.note('card', top.id, { line, wild: this.plays[top.id]?.wild ? 1 : 0 }); }
    this.go('result', this.entries.length ? 9 : 5, 'topicPhase');
  }
  awards() { const r = Object.entries(this.tries ?? {}).filter(([id, n]) => n > 2 && this.person(id) && !this.best?.[id]).sort((a, b) => b[1] - a[1])[0]; return [this.star && { id: this.star.id, title: 'Card of the game', text: this.star.text }, r && { id: r[0], title: 'Robbed', text: `Played ${r[1]} cards. Won with none of them` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); if (id === this.judge && ['read', 'pick'].includes(this.phase)) this.byRoom(); }

  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'topic' && a === 'topic' && id === this.judge && Number.isInteger(v) && (TOPICS[v] || (v === OURS && this.ours))) { this.topic = v; this.mark(id); }
    if (this.phase === 'play' && a === 'play' && id !== this.judge) {
      const need = blanksIn(this.prompt.text);
      if (v?.wild != null) {
        const w = clean(v.wild, 60); if (!w || this.wild[id] < 1 || need !== 1) return;
        this.plays[id] = { cards: [w], wild: true };
      } else {
        const cards = Array.isArray(v?.cards) ? v.cards.slice(0, need) : [];
        if (cards.length !== need || new Set(cards).size !== need || !cards.every(c => this.hands[id].includes(c))) return;
        this.plays[id] = { cards };
      }
      this.mark(id);
    }
    if (this.phase === 'play' && a === 'undo' && this.plays[id]) { delete this.plays[id]; this.unmark(id); }
    if (this.phase === 'pick' && a === 'win' && id === this.judge && Number.isInteger(v) && this.entries[v]) { this.won = this.entries[v].id; this.mark(id); }
    if (this.phase === 'vote' && a === 'vote') { const on = Number.isInteger(v) && this.entries[v]?.id; if (on && on !== id) { this.votes[id] = on; this.mark(id); } }
  }
  tv() {
    const b = super.tv(), common = { r: this.r, rounds: this.rounds, prompt: this.prompt, judge: this.judge && this.person(this.judge) ? this.who(this.judge) : null };
    if (this.phase === 'topic') return { ...b, r: this.r, rounds: this.rounds, topics: [...TOPICS.map(t => ({ name: label(t.name, this.heat), color: t.color })), ...(this.ours ? [{ name: 'This Room', color: '#ffffff' }] : [])], boss: this.who(this.judge), chosen: this.topic === OURS ? TOPICS.length : this.topic };
    if (this.phase === 'play') return { ...b, ...common, people: this.players.map(id => this.who(id)) };
    if (this.phase === 'read') return { ...b, ...common, at: this.at, entries: this.entries.map((e, i) => i < this.at || (i === this.at && this.spoken) ? { cards: e.cards } : null) };
    if (this.phase === 'pick' || this.phase === 'vote') return { ...b, ...common, entries: this.entries.map(e => ({ cards: e.cards })) };
    if (this.phase === 'result') return { ...b, ...common, entries: this.entries.map(e => ({ cards: e.cards, won: this.wins.includes(e.id), who: this.who(e.id) })) };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n, boss = id === this.judge, J = this.name(this.judge);
    if (this.phase === 'topic') return boss
      ? { ui: 'pick', k, a: 'topic', title: 'You\'re the judge. Pick the topic', options: [...(this.ours ? [{ v: OURS, label: 'This Room', sub: 'About the people here', color: '#ffffff' }] : []), ...TOPICS.map((t, i) => ({ v: i, label: label(t.name, this.heat), color: t.color }))], chosen: this.topic }
      : { ui: 'hand', k, idle: `${J} is the judge, and is picking the topic`, cards: this.hands[id] };
    if (this.phase === 'play') return boss ? { ui: 'mic', k, title: 'Read this out while they pick', text: this.prompt.text.replace(/_{3,}/g, 'blank'), note: 'Their answers land here next. You read them out, one at a time.' } : { ui: 'hand', k, prompt: this.prompt.text, need: blanksIn(this.prompt.text), cards: this.hands[id], wild: this.wild[id], played: this.plays[id]?.cards ?? null };
    if (this.phase === 'read') { const e = this.entries[this.at]; return boss ? this.micView(id, { title: `Answer ${this.at + 1} of ${this.entries.length}. Read it out loud`, text: fillIn(this.prompt.text, e.cards), note: 'Nobody can see it yet. Tap once you\'ve read it.', done: 'Show it on the TV' }) : this.listen(`${J} is reading them out`, 'Keep a straight face when it\'s yours.'); }
    if (this.phase === 'pick') return boss ? { ui: 'pick', k, a: 'win', title: 'Pick the winner', sub: 'Say why, if you\'ve got a why.', options: this.entries.map((e, i) => ({ v: i, label: e.cards.join(' / ') })), chosen: this.won ? this.entries.findIndex(e => e.id === this.won) : null } : this.listen(`${J} is deciding`, 'Nobody say which one is yours yet.');
    if (this.phase === 'vote') return { ui: 'pick', k, a: 'vote', title: this.prompt.text, sub: 'The judge couldn\'t decide, so you do. Yours isn\'t on the list.', options: this.entries.map((e, i) => ({ v: i, id: e.id, label: e.cards.join(' / ') })).filter(o => o.id !== id).map(({ id: _, ...o }) => o), chosen: this.votes[id] ? this.entries.findIndex(e => e.id === this.votes[id]) : null };
    if (this.phase === 'result') { const e = this.entries.find(x => x.id === id), win = this.wins.includes(id); return { ui: 'wait', k, title: win ? '+100' : boss ? 'You\'ve made your choice' : e ? 'Tough crowd' : 'You sat that one out', sub: e ? e.cards.join(' / ') : '', mood: win ? 'good' : '' }; }
    return b;
  }
}
