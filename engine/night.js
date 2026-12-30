// What the room knows about itself tonight: three quick answers from each person, what everybody voted about each other, and
// what happened in the games. Prompts with holes in them get filled from here, a few times a game, and the awards at the end
// are read straight out of it. Everything is kept by player id, so a new name or somebody leaving is handled when it's used.
// Nothing goes in here that a game promised to keep quiet: no votes with names on, no losing bids nobody saw, no phrase nobody caught.
import { NIGHT } from './content/night.js'; import { KIDS } from './content/util.js'; import { clean } from './game.js';
export { NIGHT };
const ASKS = 3, VOTES = 3, LOG = 90, USES = 3;
const RUDE = /\b(fuck\w*|shit\w*|bitch\w*|asshole\w*|ass|dick\w*|cock\w*|pussy|tits?|boobs?|porn\w*|sex\w*|cum|penis\w*|vagina\w*|blowjobs?|handjobs?|orgasm\w*|naked|nudes?|dildos?|vibrators?|horny|slut\w*|whore\w*|weed|cocaine|meth|bong\w*|strippers?|strip clubs?|onlyfans)\b/i;
// Words nobody gets to put on the TV, kept out of plain sight.
const NEVER = new RegExp(atob('bmlnZ3xmYWdnfFxiZmFnc1xifFxia2lrZXN8XGJraWtlXGJ8XGJzcGljcz9cYnxcYmNoaW5rcz9cYnx3ZXRiYWNrfHRyYW5ueXxcYmdvb2tzP1xifHJldGFyZHxcYmR5a2VzP1xifFxiY29vbnM/XGJ8cmFnaGVhZHx0b3dlbGhlYWR8XGJyYXAoZXxpc3QpfG1vbGVzdHxwZWRvfHBhZWRvfGNoaWxkIHBvcm58c3VpY2lkZXxraWxsIG15c2VsZg=='), 'i');
const VOWEL = /[aeiouy0-9\p{L}]/iu, plain = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Tidy what somebody typed so it can sit in the middle of a sentence. Null when there's nothing to work with.
export function tidy(key, raw) {
  let s = clean(raw, 60); if (/https?:|www\.|@|\.com\b/i.test(s) || NEVER.test(s) || /[{}<>|_]/.test(s)) return null;
  s = s.replace(/["“”]/g, '').replace(/[.!,;:\s]+$/, '').replace(/^(and|um+|uh+|idk|well|probably|honestly)[, ]+/i, '').trim();
  const ask = NIGHT.ask.find(a => a.key === key); if (!ask) return null; const lead = plain(ask.text.split('____')[0]); if (lead && plain(s).startsWith(lead)) s = s.slice(s.toLowerCase().indexOf(lead.split(' ').at(-1)) + lead.split(' ').at(-1).length).trim(); // typed the whole sentence
  if (key === 'proud' || key === 'incident') s = s.replace(/^(my|the|our)\s+/i, ''); if (key === 'incident') s = s.replace(/\s+incident$/i, '');
  if (s.length > 34) s = s.slice(0, 34).replace(/\s+\S*$/, '').replace(/\s+(and|or|the|a|an|of|to|in|on|with|for|my)$/i, '').trim();
  if (s.length > 3 && s === s.toUpperCase() && /\s/.test(s)) s = s.toLowerCase(); s = s.replace(/^(My|The|A|An|Our|Being|Going|Getting|Having|Eating|Buying|Talking|Watching|Drinking|Smoking|Playing|Nothing|Fast|Old)\b/, w => w.toLowerCase());
  const p = plain(s); if (p.length < 2 || !/\p{L}/u.test(p) || !VOWEL.test(p) || /^(.)\1+$/.test(p.replace(/ /g, '')) || /[bcdfghjklmnpqrstvwxz]{6}/i.test(s) || /^(idk|none|nothing|n a|na|no|yes|nope|nah|skip|asdf\w*|qwer\w*|test|i dont know|i don t know|dont know|don t know|not sure|everything|anything|stuff|things|whatever|lol|haha\w*|me|you|it|that|this|what|hi|hello|ok|okay)$/.test(p) && !(key === 'junk' && /^nothing$/.test(p))) return null;
  return s;
}
const poss = n => `${n}'s`;
// Put the pieces into a line. `me`: the line is being read by the person it's about.
export function fill(text, h, me = false) {
  let named = false; return text.replace(/(["“])?\{(\w+)\}('s)?/g, (m, q = '', k, s = '', at) => {
    if (k === 'name') { named = true; return q + h.name + (s ? "'s" : ''); }
    let v = String(h[k] ?? ''); const before = text.slice(0, at); // "my", "me" and "I" read wrong once somebody else says them, unless it's a quote
    if (k === 'x' && !q) { const [their, them, they] = me ? ['your', 'you', 'you'] : ['their', 'them', 'they'], own = /^my\s/i.test(v); if (own) { const r = v.slice(3); v = me ? 'your ' + r : /\{name\}'s $/.test(before) ? r : named ? 'their ' + r : `${poss(h.name)} ${r}`; } v = v.replace(/\bmy\b/g, their).replace(/\bme\b/g, them).replace(/\bi\b(?!['’])/gi, they); }
    if (/(^|[.!?]["”]? )$/.test(before)) v = v.replace(/^[a-z]/, c => c.toUpperCase()); return q + v + s;
  }).replace(/\b1 seconds\b/g, '1 second').replace(/\b1 times\b/g, 'once').replace(/\."(?=,)/g, '"').replace(/([.!?])"([.!])/g, '$1"').replace(/([!?])\.(?=\s|$)/g, '$1');
}
export class Night {
  constructor(room, s) { this.room = room; this.s = { facts: {}, deal: {}, did: {}, votes: {}, order: null, cast: {}, log: [], uses: {}, stats: {}, g: 0, last: {}, n: 0, early: {}, flops: [], ...s }; }
  get heat() { return this.room.settings.heat; } get rng() { return this.room.rng; }
  has(id) { return !!this.room.player(id); } name(id) { return this.room.player(id)?.name; }
  one(a) { return a[Math.floor(this.rng() * a.length)]; }
  // ---- the quick questions on each phone ----
  dealTo(id) {
    if (this.s.deal[id]) return this.s.deal[id]; const n = Object.fromEntries(NIGHT.ask.map(a => [a.key, 0])); for (const [who, l] of Object.entries(this.s.deal)) if (this.has(who)) for (const k of l) n[k]++;
    const got = []; while (got.length < ASKS) { const free = NIGHT.ask.filter(a => !got.includes(a.key)), low = Math.min(...free.map(a => n[a.key])); got.push(this.one(free.filter(a => n[a.key] === low)).key); } return this.s.deal[id] = got;
  }
  whos() { this.s.order ??= NIGHT.who.map(w => w.key).sort(() => this.rng() - .5); return this.s.order.map(k => NIGHT.who.find(w => w.key === k)).filter(w => w && w.heat <= this.heat); }
  // The next thing this phone gets asked, or nothing. Never more than a few at a time.
  quiz(id) {
    const did = this.s.did[id] ?? [], left = this.dealTo(id).filter(k => !did.includes(k)); if (left.length) { const a = NIGHT.ask.find(x => x.key === left[0]); return { kind: 'ask', key: a.key, text: a.text, eg: a.eg, i: ASKS - left.length + 1, of: ASKS }; }
    const here = this.room.players.filter(p => this.room.isHere(p.id)); if (here.length < 3) return null; const cast = this.s.cast[id] ?? 0; if (cast >= VOTES * (this.s.g + 1)) return null;
    const w = this.whos().find(w => !did.includes('w:' + w.key) && !this.shut(w.key)); return w ? { kind: 'who', key: w.key, text: w.text, i: cast % VOTES + 1, of: VOTES } : null;
  }
  answer(id, a, key, v) {
    const did = this.s.did[id] ??= []; if (a === 'stop') { for (const k of this.dealTo(id)) if (!did.includes(k)) did.push(k); this.s.cast[id] = VOTES * (this.s.g + 1); return true; }
    const q = this.quiz(id); if (!q || q.key !== key) return false;
    if (q.kind === 'ask') { if (a === 'ask') { const t = tidy(key, v); if (!t) return 'again'; (this.s.facts[id] ??= {})[key] = t; } else if (a !== 'skip') return false; did.push(key); return true; }
    if (a === 'who') { if (!this.has(v)) return false; (this.s.votes[key] ??= {})[id] = v; } else if (a !== 'skip') return false; did.push('w:' + key); this.s.cast[id] = (this.s.cast[id] ?? 0) + 1; return true;
  }
  // Somebody wants to see or change what they said. Their own answers only.
  mine(id) { return this.dealTo(id).map(k => ({ key: k, text: NIGHT.ask.find(a => a.key === k).text, x: this.s.facts[id]?.[k] ?? '' })); }
  change(id, key, v) { if (!this.dealTo(id).includes(key)) return false; const did = this.s.did[id] ??= []; if (!did.includes(key)) did.push(key); if (!clean(v, 60)) { delete this.s.facts[id]?.[key]; return true; } const t = tidy(key, v); if (!t) return 'again'; (this.s.facts[id] ??= {})[key] = t; return true; }
  // Enough of the room agreed on one person. Nobody finds out who picked whom.
  winner(key) {
    const v = Object.entries(this.s.votes[key] ?? {}).filter(([by, on]) => this.has(by) && this.has(on)), n = {}; for (const [, on] of v) n[on] = (n[on] ?? 0) + 1; const top = Object.entries(n).sort((a, b) => b[1] - a[1]);
    return v.length >= Math.max(3, Math.ceil(this.room.players.length / 3)) && top[0][1] >= 2 && top[0][1] > (top[1]?.[1] ?? 0) ? top[0][0] : null;
  }
  shut(key) { return Object.keys(this.s.votes[key] ?? {}).filter(id => this.has(id)).length >= this.room.players.length; }
  forget(id) {
    const s = this.s; for (const k of ['facts', 'deal', 'did', 'cast', 'stats']) delete s[k][id]; for (const v of Object.values(s.votes)) { delete v[id]; for (const [by, on] of Object.entries(v)) if (on === id) delete v[by]; } s.log = s.log.filter(e => e.id !== id && e.foe !== id);
  }
  // ---- what happened ----
  note(k, id, o = {}) { if (!this.has(id)) return; this.s.log.push({ i: ++this.s.n, k, id, g: this.s.g, h: this.heat, ...o }); if (this.s.log.length > LOG) { const at = this.s.log.findIndex(e => e.used || e.g < this.s.g - 2); this.s.log.splice(Math.max(0, at), 1); } }
  stat(id, k, n = 1) { if (this.has(id)) { const s = this.s.stats[id] ??= {}; s[k] = (s[k] ?? 0) + n; } }
  over() { this.s.g++; } // a game got to its winner
  // ---- filling a prompt ----
  holes(e) { const { i, k, id, foe, g, h, used, ...o } = e; for (const q of ['act', 'job', 'line', 'ask', 'sight']) if (typeof o[q] === 'string') o[q] = o[q].replace(/["“”]/g, "'").replace(/^./, c => q === 'sight' ? c : c.toUpperCase()); return { ...o, name: this.name(id), foe: foe ? this.name(foe) : '' }; }
  clash(t) { return NEVER.test(t) || (this.heat > 0 ? KIDS.test(t) : RUDE.test(t)); }
  // Everything that could go in a prompt right now: { key, id, holes, tag, w }.
  sources({ not = [], only = null, memories = true } = {}) {
    const S = this.s, out = [], ok = id => this.has(id) && !not.includes(id) && (!only || only === id), free = t => (S.uses[t]?.n ?? 0) < USES && S.uses[t]?.g !== S.g;
    for (const [id, f] of Object.entries(S.facts)) if (ok(id)) for (const [key, x] of Object.entries(f)) if (free(`f:${id}:${key}`)) out.push({ key, id, tag: `f:${id}:${key}`, holes: { name: this.name(id), x }, w: 1, note: 'typed' });
    for (const w of this.whos()) { const id = this.winner(w.key); if (id && ok(id) && free(`w:${w.key}`)) out.push({ key: w.key, id, tag: `w:${w.key}`, holes: { name: this.name(id) }, w: .9, note: 'voted' }); }
    if (memories) for (const e of S.log) if (!e.used && e.g < S.g && e.h <= this.heat && ok(e.id) && (!e.foe || (this.has(e.foe) && !not.includes(e.foe)))) out.push({ key: e.k, id: e.id, tag: `e:${e.i}`, holes: this.holes(e), w: 1.1, note: 'earlier' });
    // the person who has come up least goes first
    const seen = id => S.stats[id]?.named ?? 0, low = Math.min(...out.map(o => seen(o.id))); return out.map(o => ({ ...o, w: o.w / (1 + seen(o.id) - low) }));
  }
  weigh(a) { let r = this.rng() * a.reduce((s, x) => s + x.w, 0); for (const x of a) if ((r -= x.w) <= 0) return x; return a.at(-1); }
  // One finished prompt for a deck, or null. `like` narrows the lines, `max` keeps them short enough for the screen.
  prompt(deck, { like = () => true, max = 150, peek = false, ...o } = {}) {
    const seen = this.room.seen['n:' + deck] ??= [], src = this.sources(o), flop = new Set(this.s.flops), lines = NIGHT[deck].filter(l => l.heat <= this.heat && like(l) && !flop.has(l.text)); let left = src.filter(s => lines.some(l => l.key === s.key));
    for (let n = 0; left.length && n < 14; n++) {
      const s = this.weigh(left), all = lines.filter(l => l.key === s.key), fresh = all.filter(l => !seen.includes(l.text)), pool = fresh.length ? fresh : all, hot = pool.filter(l => l.heat === this.heat), l = this.one(hot.length && this.rng() < .5 ? hot : pool), text = fill(l.text, s.holes), own = l.own ? fill(l.own, s.holes, true) : null;
      if (this.clash(text) || (own && this.clash(own)) || text.length > max) { left = left.filter(x => x !== s); continue; }
      if (peek) return { text }; seen.push(l.text); this.use(s.tag, s.id); return { text, own, raw: l.text, kind: l.kind, id: s.id, key: s.key, heat: l.heat, note: s.note, who: s.note === 'typed' || s.note === 'voted' ? s.holes.name : null };
    } return null;
  }
  use(tag, id) { this.stat(id, 'named'); if (tag.startsWith('e:')) { const e = this.s.log.find(x => `e:${x.i}` === tag); if (e) e.used = 1; } else { const u = this.s.uses[tag] ??= { n: 0 }; u.n++; u.g = this.s.g; } }
  // Should this draw be a personal one? Never twice running in a deck, and not left to luck the first time in a night.
  roll(deck, chance) { const l = this.s.last[deck] ?? -1; this.s.last[deck] = 0; if (l === 1) return false; const first = !this.s.early[deck], yes = this.rng() < (first ? Math.max(chance, .5) : chance); return yes; }
  maybe(deck, chance, o) { if (!this.roll(deck, chance)) return null; const p = this.prompt(deck, o); if (p) { this.s.last[deck] = 1; this.s.early[deck] = 1; } return p; }
  // A line for the idle screen. Same rules, so it comes up once and never again.
  recall() { return this.prompt('recall', {})?.text ?? null; }
}
// The small print under a personal prompt.
export const thanks = p => !p ? null : p.note === 'typed' ? `Thanks to ${p.who}` : p.note === 'voted' ? `You all voted. It's ${p.who}` : 'Earlier tonight';
