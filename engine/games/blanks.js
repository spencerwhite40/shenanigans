import { Game, clean } from '../game.js';
import { TOPICS } from '../content/blanks.js';
import { CARDS } from '../content/cards.js';
import { upTo } from '../content/util.js';

const HAND = 7;
export const blanksIn = t => Math.max(1, (t.match(/_{3,}/g) ?? []).length);

// On family night this topic goes by something Grandma can read out.
const label = (name, heat) => heat === 0 && name === 'Love & Lust' ? 'Love Life' : name;

export class NeonBlanks extends Game {
  static id = 'blanks'; static title = 'Fill Me In'; static tag = 'Finish the sentence. Make it worse'; static color = '#ff3ea5'; static min = 3; static mins = '10 to 15 min';
  static blurb = ['Your phone deals you seven answer cards. Keep them to yourself.', 'A prompt lights up. Play your best card for it.', 'The room votes, and nobody knows whose card is whose until after.'];

  start() {
    this.rounds = this.short ? 4 : this.here.length > 10 ? 6 : 8; this.r = 0;
    const old = new Set(this.room.seen.cards ?? []); this.deck = this.stack(t => !old.has(t));
    this.hands = {}; for (const id of this.here) { this.hands[id] = []; while (this.hands[id].length < HAND) this.hands[id].push(this.deal()); }
    this.wild = Object.fromEntries(this.here.map(id => [id, 1]));
    this.boss = this.pick(this.here);
    this.how('Fill Me In', NeonBlanks.blurb, 'topicPhase');
  }
  welcome(id) { this.hands[id] = []; while (this.hands[id].length < HAND) this.hands[id].push(this.deal()); this.wild[id] = 1; }
  // Shuffle the hot cards through the mild ones at a steady rate, or a big Family pile drowns them. Dealt from the end.
  stack(ok) {
    const all = upTo(CARDS, this.heat).filter(c => ok(c.text)), mild = this.shuffle(all.filter(c => !c.heat)), hot = this.shuffle(all.filter(c => c.heat)), share = [0, .4, .5, .6][this.heat], out = [];
    while (mild.length || hot.length) out.push((hot.length && (!mild.length || this.rng() < share) ? hot : mild).pop().text);
    return out.reverse();
  }
  deal() {
    if (!this.deck.length) { const out = new Set(Object.values(this.hands).flat()); const back = new Set(this.reuse('cards', upTo(CARDS, this.heat).map(c => c.text))); this.deck = this.stack(t => back.has(t) && !out.has(t)); }
    const c = this.deck.pop(); (this.room.seen.cards ??= []).push(c); return c;
  }
  topicPhase() {
    this.check('topicPhase');
    if (this.r >= this.rounds) { // Cards nobody got to play are the first to come round again.
      const kept = new Set(Object.values(this.hands).flat()); this.room.seen.cards = [...kept, ...(this.room.seen.cards ?? []).filter(c => !kept.has(c))]; return this.finish();
    }
    this.letIn(); this.r++; if (!this.person(this.boss)) this.boss = this.pick(this.here);
    this.topic = null;
    this.go('topic', 15, 'playPhase', [this.boss]);
  }
  playPhase() {
    const t = TOPICS[this.topic ?? Math.floor(this.rng() * TOPICS.length)];
    const lvl = Math.max(0, this.heat - (this.rng() < .6 ? 0 : this.rng() < .7 ? 1 : 2));
    this.prompt = { topic: label(t.name, this.heat), color: t.color, heat: lvl, text: this.draw('blanks' + t.name + lvl, t.levels[lvl]) };
    this.plays = {};
    this.go('play', 60, 'votePhase', this.here);
  }
  votePhase() {
    this.entries = this.shuffle(this.here.filter(id => this.plays[id])).map(id => ({ id, cards: this.plays[id].cards }));
    // Used cards leave the hand and get replaced.
    for (const e of this.entries) { const p = this.plays[e.id]; if (p.wild) this.wild[e.id]--; else { this.hands[e.id] = this.hands[e.id].filter(c => !e.cards.includes(c)); while (this.hands[e.id].length < HAND) this.hands[e.id].push(this.deal()); } }
    this.votes = {};
    if (this.entries.length < 2) return this.resultPhase();
    this.go('vote', 20 + this.entries.length * 3, 'resultPhase', this.here.filter(id => this.entries.some(e => e.id !== id)));
  }
  resultPhase() {
    for (const e of this.entries) { e.votes = Object.values(this.votes).filter(v => v === e.id).length; if (e.id in this.score) this.score[e.id] += e.votes * 100; }
    this.entries.sort((a, b) => b.votes - a.votes);
    const top = this.entries.filter(e => e.votes && e.votes === this.entries[0].votes && this.person(e.id));
    if (top.length) this.boss = this.pick(top).id;
    for (const [by, on] of Object.entries(this.votes)) if (top.some(e => e.id === on)) this.bump('taste', by);
    if (top.length && top[0].votes > (this.star?.votes ?? 0)) { let i = 0; const c = top[0].cards, p = this.prompt.text; this.star = { id: top[0].id, votes: top[0].votes, text: /_{3,}/.test(p) ? p.replace(/_{3,}/g, () => c[i++] ?? '') : `${p} ${c.join(', ').replace(/^./, x => x.toUpperCase())}` }; this.star.text = this.star.text.replace(/\.\.(?!\.)/g, '.'); }
    this.go('result', this.entries.length ? 10 : 5, 'topicPhase');
  }
  awards() { const t = this.most('taste', 2); return [this.star && { id: this.star.id, title: 'Card of the game', text: this.star.text }, t && { id: t.id, title: 'Best taste', text: `Voted for the winner ${t.n} times` }]; }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); }

  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'topic' && a === 'topic' && id === this.boss && Number.isInteger(v) && TOPICS[v]) { this.topic = v; this.mark(id); }
    if (this.phase === 'play' && a === 'play') {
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
    if (this.phase === 'vote' && a === 'vote') { const on = Number.isInteger(v) && this.entries[v]?.id; if (on && on !== id) { this.votes[id] = on; this.mark(id); } }
  }
  tv() {
    const b = super.tv(), common = { r: this.r, rounds: this.rounds, prompt: this.prompt };
    if (this.phase === 'topic') return { ...b, r: this.r, rounds: this.rounds, topics: TOPICS.map(t => ({ name: label(t.name, this.heat), color: t.color })), boss: this.who(this.boss), chosen: this.topic };
    if (this.phase === 'play') return { ...b, ...common };
    if (this.phase === 'vote') return { ...b, ...common, entries: this.entries.map(e => ({ cards: e.cards })) };
    if (this.phase === 'result') return { ...b, ...common, entries: this.entries.map(e => ({ cards: e.cards, votes: e.votes, who: this.who(e.id) })) };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n;
    if (this.phase === 'topic') return id === this.boss
      ? { ui: 'pick', k, a: 'topic', title: 'You pick the topic', options: TOPICS.map((t, i) => ({ v: i, label: label(t.name, this.heat), color: t.color })), chosen: this.topic }
      : { ui: 'hand', k, idle: `${this.name(this.boss)} is picking the topic`, cards: this.hands[id] };
    if (this.phase === 'play') return { ui: 'hand', k, prompt: this.prompt.text, need: blanksIn(this.prompt.text), cards: this.hands[id], wild: this.wild[id], played: this.plays[id]?.cards ?? null };
    if (this.phase === 'vote') return { ui: 'pick', k, a: 'vote', title: this.prompt.text, sub: 'Vote for the best one. Yours isn\'t on the list.', options: this.entries.map((e, i) => ({ v: i, id: e.id, label: e.cards.join(' / ') })).filter(o => o.id !== id).map(({ id: _, ...o }) => o), chosen: this.votes[id] ? this.entries.findIndex(e => e.id === this.votes[id]) : null };
    if (this.phase === 'result') { const e = this.entries.find(x => x.id === id); return { ui: 'wait', k, title: !e ? 'You sat that one out' : e.votes ? `${e.votes} ${e.votes === 1 ? 'vote' : 'votes'}` : 'Tough crowd', sub: e ? e.cards.join(' / ') : '', mood: e?.votes ? 'good' : '' }; }
    return b;
  }
}
