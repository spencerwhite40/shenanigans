import { Game, money } from '../game.js';
import { JOBS } from '../content/lowball.js';
import { upTo } from '../content/util.js'; import { thanks } from '../night.js';

const MAX = 999_999_999;
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : Math.sqrt(s[s.length / 2 - 1] * s[s.length / 2]); };

export class Lowball extends Game {
  static id = 'lowball'; static title = 'Lowball'; static tag = 'Everybody\'s got a price'; static color = '#ffd23c'; static min = 3; static mins = '10 to 13 min';
  static blurb = ['Something awful goes up on the TV.', 'Type the least money you\'d do it for. Lowest number gets the job, but match somebody and you\'re both out.', 'Then the highest and the lowest have to stand up and debate it.'];

  start() {
    this.rounds = this.short ? 4 : 7; this.r = -1; this.log = [];
    this.how('Lowball', Lowball.blurb, 'round');
  }
  get opens() { return this.r + 1 < this.rounds && ['bid', 'tease', 'debate'].includes(this.phase) ? 'round' : ''; }
  round() {
    this.check('round');
    if (++this.r >= this.rounds) return this.recap();
    this.letIn(); const pool = upTo(JOBS, this.heat);
    const mine = this.room.night.maybe('lowball', .28, { max: 96 }); this.job = mine ? { text: mine.text, own: mine.own, about: mine.id, raw: mine.raw, note: thanks(mine) } : this.draw('lowball', this.lean('lowball', pool));
    this.bids = {};
    this.go('bid', 40, 'tease', this.here);
  }
  onScreen() { return ['bid', 'tease', 'debate'].includes(this.phase) && this.job ? { deck: this.job.raw ? 'lowball, about the room' : 'lowball', text: this.job.raw ?? this.job.text } : null; }
  jobFor(id) { return this.job.about === id && this.job.own ? this.job.own : this.job.text; }
  tease() {
    const ids = this.here, bids = ids.map(id => ({ id, bid: this.bids[id] ?? null }));
    const real = bids.filter(b => b.bid != null);
    const count = {}; for (const b of real) count[b.bid] = (count[b.bid] ?? 0) + 1;
    const alone = real.filter(b => count[b.bid] === 1).sort((a, b) => a.bid - b.bid);
    const low = alone[0] ?? null;
    const clash = Object.keys(count).filter(k => count[k] > 1).map(Number).sort((a, b) => a - b).filter(k => !low || k < low.bid);
    this.log.push({ job: this.job.text, bids, winner: low?.id ?? null, low: low?.bid ?? null });
    this.result = { low: low?.bid ?? null, clash: clash.map(k => ({ bid: k, n: count[k] })), refused: bids.length - real.length, high: real.length ? Math.max(...real.map(b => b.bid)) : null };
    this.go('tease', 6 + clash.length * 1.5, 'debate');
  }
  // The cheapest and the priciest have it out in front of everybody. "Not for any money" counts as the priciest when nobody named a higher number.
  debate() {
    const L = this.log.at(-1), ok = this.shuffle(L.bids.filter(b => !this.shy(b.id))), named = ok.filter(b => b.bid != null).sort((a, b) => a.bid - b.bid);
    const lo = named.find(b => b.id === L.winner) ?? named[0], top = named.at(-1), hi = top && top.bid > lo.bid ? top : ok.find(b => b.bid == null); if (!lo || !hi) return this.round();
    this.sides = [lo, hi]; const N = this.room.night, plain = !this.job.raw; if (plain) { if (lo.bid != null) N.note('bid', lo.id, { bid: money(lo.bid), job: L.job, n: lo.bid }); if (hi.bid != null) N.note('high', hi.id, { bid: money(hi.bid), job: L.job, n: hi.bid }); } this.go('debate', 45, 'round', [lo.id, hi.id]);
  }

  // The ending plays as a slideshow about the room, then the winner.
  recap() {
    this.check('recap');
    const L = this.log, ids = this.here, w = id => this.who(id);
    const yes = L.flatMap(x => x.bids.filter(b => b.bid != null && this.person(b.id)).map(b => ({ ...b, job: x.job })));
    const no = L.flatMap(x => x.bids.filter(b => b.bid == null && this.person(b.id)).map(b => ({ ...b, job: x.job })));
    const mine = id => yes.filter(b => b.id === id), wins = id => L.filter(x => x.winner === id);
    const total = id => L.reduce((s, x) => s + (x.bids.find(b => b.id === id)?.bid ?? 1e9), 0);
    const tag = id => mine(id).length ? median(mine(id).map(b => b.bid)) : null;
    const S = [{ kind: 'open', secs: 5, jobs: L.length, n: ids.length }];
    if (yes.length) S.push({ kind: 'count', secs: 6, yes: yes.length, no: no.length, sum: yes.reduce((s, b) => s + b.bid, 0) });

    const jobs = L.map(x => ({ job: x.job, no: x.bids.filter(b => b.bid == null).length, mid: x.bids.some(b => b.bid != null) ? median(x.bids.filter(b => b.bid != null).map(b => b.bid)) : Infinity }));
    const hard = [...jobs].sort((a, b) => b.no - a.no || b.mid - a.mid)[0], easy = [...jobs].filter(j => j !== hard && j.mid < Infinity).sort((a, b) => a.no - b.no || a.mid - b.mid)[0];
    if (hard) S.push({ kind: 'line', secs: 7, job: hard.job, no: hard.no, mid: hard.mid === Infinity ? null : hard.mid });
    if (easy) S.push({ kind: 'easy', secs: 7, job: easy.job, mid: easy.mid });

    let gap = null;
    for (const x of L) { const r = x.bids.filter(b => b.bid != null && this.person(b.id)).sort((a, b) => a.bid - b.bid); if (r.length > 1) { const lo = r[0], hi = r.at(-1), q = hi.bid / lo.bid; if (q > 3 && (!gap || q > gap.q)) gap = { q, job: x.job, lo: { ...w(lo.id), bid: lo.bid }, hi: { ...w(hi.id), bid: hi.bid } }; } }
    if (gap) S.push({ kind: 'gap', secs: 8, ...gap });

    let twins = null;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const both = L.map(x => [x.bids.find(b => b.id === ids[i])?.bid, x.bids.find(b => b.id === ids[j])?.bid]).filter(([a, b]) => a != null && b != null);
      if (both.length < 2) continue;
      const d = both.reduce((s, [a, b]) => s + Math.abs(Math.log10(a / b)), 0) / both.length;
      if (!twins || d < twins.d) twins = { d, a: w(ids[i]), b: w(ids[j]) };
    }
    if (twins && ids.length > 3) S.push({ kind: 'twins', secs: 6, a: twins.a, b: twins.b });

    const priced = ids.filter(id => tag(id) != null).sort((a, b) => tag(b) - tag(a));
    const pick = no.length ? [...ids].sort((a, b) => no.filter(x => x.id === b).length - no.filter(x => x.id === a).length || (tag(b) ?? 1e12) - (tag(a) ?? 1e12))[0] : priced[0];
    if (pick) S.push({ kind: 'diva', secs: 7, who: w(pick), tag: tag(pick), no: no.filter(x => x.id === pick).length });
    const deal = L.filter(x => x.winner && this.person(x.winner)).sort((a, b) => a.low - b.low)[0];
    if (deal) S.push({ kind: 'steal', secs: 8, who: w(deal.winner), bid: deal.low, job: deal.job });

    const order = [...ids].sort((a, b) => wins(b).length - wins(a).length || total(a) - total(b));
    // Dead level on jobs and dollars shares the crown. If nobody ever named a price, nobody gets it.
    const same = id => wins(id).length === wins(order[0]).length && total(id) === total(order[0]), top = yes.length ? order.filter(same) : [];
    for (const id of ids) this.score[id] = wins(id).length * 100 + (top.includes(id) ? 1 : 0);
    this.order = order; this.top = top;
    S.push({ kind: 'rank', secs: 4 + Math.min(11.5, ids.length * 1.1), rows: order.map(id => ({ ...w(id), wins: wins(id).length, tag: tag(id) })) });
    S.push({ kind: 'winner', secs: 0, none: !top.length, who: { ...w(order[0]), name: top.length > 1 ? top.map(id => w(id).name).join(' + ') : w(order[0]).name }, wins: wins(order[0]).map(x => ({ job: x.job, bid: x.low })), sum: wins(order[0]).reduce((s, x) => s + x.low, 0) });
    this.slides = S;
    this.cards = Object.fromEntries(ids.map(id => {
      const m = mine(id).sort((a, b) => a.bid - b.bid), nos = no.filter(x => x.id === id).length;
      return [id, [
        { big: 'Your night in numbers', sub: `${L.length} terrible offers` },
        { big: String(m.length), sub: m.length === 1 ? 'job you said yes to' : 'jobs you said yes to' },
        { big: String(nos), sub: nos === 0 ? 'jobs you turned down. Not one' : 'times you had some dignity' },
        m[0] ? { big: '$' + m[0].bid.toLocaleString('en-US'), sub: 'your lowest bid', job: m[0].job } : { big: '$0', sub: 'You never named a price' },
        m.length > 1 ? { big: '$' + m.at(-1).bid.toLocaleString('en-US'), sub: 'your highest', job: m.at(-1).job } : { big: 'One price', sub: 'and you stood by it' },
        { big: tag(id) == null ? 'Priceless' : '$' + Math.round(tag(id)).toLocaleString('en-US'), sub: 'your going rate' },
      ]];
    }));
    this.s = -1; this.nextSlide();
  }
  nextSlide() {
    const s = this.slides[++this.s];
    if (s.kind === 'winner') { this.room.award(this.board()); this.room.night.over(); return this.go('final', 0, null); }
    this.go('recap', s.secs, 'nextSlide');
  }
  left(id) { if (this.need) this.need = this.need.filter(x => x !== id); }

  act(id, a, v) {
    super.act(id, a, v);
    if (this.phase === 'debate' && a === 'said' && this.need.includes(id)) this.mark(id);
    if (this.phase !== 'bid' || a !== 'bid') return;
    if (v === null) this.bids[id] = null;
    else { const n = Math.floor(Number(v)); if (!(n >= 1 && n <= MAX)) return; this.bids[id] = n; }
    this.mark(id);
  }
  tv() {
    const b = super.tv();
    if (this.phase === 'bid') return { ...b, job: this.job.text, note: this.job.note, r: this.r + 1, rounds: this.rounds };
    if (this.phase === 'tease') return { ...b, job: this.job.text, r: this.r + 1, rounds: this.rounds, ...this.result };
    if (this.phase === 'debate') return { ...b, job: this.job.text, r: this.r + 1, rounds: this.rounds, sides: this.sides.map(s => ({ ...this.who(s.id), bid: s.bid })) };
    if (this.phase === 'recap') return { ...b, slide: this.slides[this.s], i: this.s, count: this.slides.length };
    if (this.phase === 'final') return { ...b, slide: this.slides.at(-1), i: this.s, count: this.slides.length };
    return b;
  }
  phone(id) {
    const b = super.phone(id), k = this.phase + this.n;
    if (this.phase === 'bid') return { ui: 'bid', k, job: this.jobFor(id), note: this.job.note, r: this.r + 1, rounds: this.rounds, sent: this.done.has(id), bid: this.bids[id] ?? null, max: MAX };
    if (this.phase === 'tease') { const mine = this.bids[id] ?? null, won = this.log.at(-1).winner === id, clash = mine != null && this.log.at(-1).bids.filter(x => x.bid === mine).length > 1;
      return { ui: 'wait', k, title: won ? 'The job is yours' : clash ? 'Somebody matched you' : mine == null ? 'You kept your dignity' : 'Too rich for this room', sub: won ? 'Don\'t react yet.' : clash ? 'Same number, so you\'re both out.' : mine == null ? 'It won\'t last.' : 'Somebody went lower.', mood: '' }; } // same quiet look on every phone, so the one next to you can't tell
    if (this.phase === 'debate') { const [lo, hi] = this.sides, at = this.sides.findIndex(s => s.id === id), foe = this.name(this.sides[1 - at]?.id);
      if (at < 0) return this.listen(`${this.name(hi.id)} against ${this.name(lo.id)}`, 'Pick a side. Be loud about it.');
      return { ui: 'mic', k, title: `Stand up. It's you against ${foe}`, text: at ? hi.bid == null ? 'You said not for any money. Tell the room why.' : `You wanted ${money(hi.bid)}. Tell the room why.` : `You'd do it for ${money(lo.bid)}. Tell the room why ${foe} is wrong.`, note: this.jobFor(id), done: 'I\'ve made my point', said: this.done.has(id) }; }
    if (this.phase === 'recap') { const c = this.cards[id]; return { ui: 'recap', k, i: this.s, card: c ? c[this.s % c.length] : null }; }
    if (this.phase === 'final') { const won = this.top.includes(id), place = won ? 1 : this.order.indexOf(id) + 1; return { ...b, place, of: this.order.length, won, score: null, line: !this.top.length ? 'Nobody here can be bought' : won ? 'You\'re the cheapest person here' : `You finished ${place} of ${this.order.length}` }; }
    return b;
  }
}
