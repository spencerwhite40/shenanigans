import { describe, test } from 'node:test'; import assert from 'node:assert/strict';
import { Room } from '../engine/room.js'; import { GAMES } from '../engine/games/index.js'; import { botMove } from '../engine/bots.js';
import { PHRASES } from '../engine/content/phrases.js'; import { upTo } from '../engine/content/util.js';
import { CARDS } from '../engine/content/cards.js'; import { ACTS, TYPES } from '../engine/content/acts.js'; import { KIDS, grown } from '../engine/content/util.js'; import { NeonBlanks, blanksIn } from '../engine/games/blanks.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
function party(n, opts = {}) {
  const box = {}, room = new Room({ code: 'TEST', speed: .002, send: (c, m) => (box[c] ??= []).push(m), ...opts });
  assert.ok(room.attachTV('tv', room.tvToken).ok);
  const me = []; for (let i = 0; i < n; i++) me.push(room.join('p' + i, { name: 'P' + i }));
  const view = c => box[c].filter(m => m.t === 'view').at(-1)?.v;
  return { room, box, me, view };
}
const go = (room, i, id, m) => m.t === 'botphoto' ? (m.v ? room.photo(id, 'data:image/jpeg;base64,x' + i) : room.message('p' + i, { t: 'act', a: 'nope' })) : room.message('p' + i, m);
async function playOut({ room, view, me }, { silent = [] } = {}) {
  const phases = new Set(); let guard = 0;
  while (room.game && room.game.phase !== 'final' && guard++ < 6000) {
    phases.add(room.game.phase);
    for (let i = 0; i < me.length; i++) if (!silent.includes(i) && room.conns.has('p' + i)) { const v = view('p' + i), m = v && botMove(v); if (m) go(room, i, me[i].id, m); }
    await wait(1);
  }
  assert.equal(room.game?.phase, 'final', 'game should reach the end, stuck in ' + room.game?.phase); return phases;
}
// Through the board and whatever duels it brings, back to the menu.
async function home(p) { p.room.host('menu'); let n = 0; const seen = new Set(); while (p.room.game && n++ < 4000) { seen.add(p.room.game.phase); for (let i = 0; i < p.me.length; i++) if (p.room.conns.has('p' + i)) { const m = botMove(p.view('p' + i)); if (m) go(p.room, i, p.me[i].id, m); } await wait(1); } assert.equal(p.view('tv').screen, 'menu'); return seen; }
describe('whole games', { concurrency: 12 }, () => {
for (const G of GAMES) for (const n of [G.min, 7, 10, 15]) for (const length of ['short', 'full']) test(`${G.title} plays through with ${n} phones, ${length}`, async () => {
  const p = party(n); p.room.settings.length = length; p.room.host('select', G.id); p.room.message('tv', { t: 'host', a: 'start' });
  const ph = await playOut(p); assert.ok(ph.size > 2); assert.equal(p.view('tv').body.phase, 'final'); assert.ok(p.view('p0').body.ui === 'final');
  const seen = await home(p); assert.ok(seen.has('walk')); assert.ok(p.room.players.every(x => x.pos >= 0 && x.pos <= 26));
  p.room.host('awards'); assert.equal(p.view('tv').body.game, 'finale'); const show = await playOut(p); assert.ok(show.has('lead') && show.has('won')); const c = p.view('tv').body; assert.equal(c.rows.length, n); assert.ok(c.rows.every(x => x.titles.length && !/[{}]|undefined/.test(x.titles.join(' ')))); assert.equal(p.view('p0').body.ui, 'keep'); p.room.host('menu'); assert.equal(p.view('tv').screen, 'menu');
});
for (const G of GAMES) test(`${G.title} survives phones that never answer`, async () => { const p = party(5); p.room.settings.length = 'short'; p.room.host('select', G.id); p.room.start(); await playOut(p, { silent: [0, 1, 2, 3, 4] }); });
for (const G of GAMES) test(`${G.title} survives someone being removed midway`, async () => { const p = party(6); p.room.settings.length = 'short'; p.room.host('select', G.id); p.room.start(); setTimeout(() => p.room.kick(p.me[2].id), 60); while (p.room.game && p.room.game.phase !== 'final') { for (let i = 0; i < 6; i++) if (p.room.conns.has('p' + i)) { const m = botMove(p.view('p' + i)); if (m) go(p.room, i, p.me[i].id, m); } await wait(1); } assert.ok(!p.room.players.some(x => x.id === p.me[2].id)); });
});

test('lowest number that nobody else picked wins the job', () => {
  const p = party(4, { speed: 1 }), r = p.room; r.host('select', 'lowball'); r.start(); r.skip();
  const bid = (i, v) => r.message('p' + i, { t: 'act', a: 'bid', v }); bid(0, 5); bid(1, 5); bid(2, 40); bid(3, null); r.skip();
  assert.equal(r.game.log[0].winner, p.me[2].id); assert.deepEqual(r.game.result.clash, [{ bid: 5, n: 2 }]);
  assert.ok(!JSON.stringify(p.view('tv')).includes('"winner"'), 'the TV must not learn who won before the recap');
  r.skip(); assert.equal(r.game.phase, 'debate'); assert.deepEqual(p.view('tv').body.sides.map(x => x.bid), [40, null]); r.skip(); for (const bad of [0, -4, 1e12, 'abc', NaN, {}, undefined]) bid(0, bad); assert.equal(r.game.bids[p.me[0].id], undefined); r.close();
});
test('nobody sees another phone\'s secrets', () => {
  const p = party(5, { speed: 1 }), r = p.room; r.host('select', 'alibi'); r.start(); r.skip(); r.skip();
  const g = r.game, tv = JSON.stringify(p.view('tv')); for (const m of p.me) assert.ok(!tv.includes(r.player(m.id).phrase.text));
  p.me.forEach((m, i) => { const v = p.view('p' + i).body, all = JSON.stringify(v); assert.equal(v.ui, 'role'); if (m.id === g.guilty) { for (const f of g.facts) assert.ok(!all.includes(JSON.stringify(f).slice(1, -1)), 'the guilty phone must not see the facts'); } else assert.deepEqual(v.you.facts, g.facts); });
  assert.ok(!tv.includes(g.facts[0])); while (g.phase !== 'vote') { assert.ok(!JSON.stringify(p.view('tv')).includes('killer')); r.skip(); } r.close();
  const q = party(4, { speed: 1 }), s = q.room; s.host('select', 'blanks'); s.start(); s.skip(); s.skip();
  assert.ok(!JSON.stringify(q.view('p1')).includes(s.game.hands[q.me[0].id][0])); s.close();
});
test('Bad Alibi: a clear majority catches the guilty one, a tie lets them go', () => {
  for (const tie of [false, true]) { const p = party(5, { speed: 1 }), r = p.room; r.host('select', 'alibi'); r.start(); while (r.game.phase !== 'question') r.skip(); const g = r.game; assert.notEqual(g.up, g.guilty, 'the guilty one never goes first'); const asked = new Set([g.up]);
    while (g.phase === 'question') { asked.add(g.up); r.skip(); } assert.equal(asked.size, 5); while (g.phase !== 'vote') r.skip(); const inn = p.me.map((m, i) => [m.id, 'p' + i]).filter(([id]) => id !== g.guilty);
    inn.forEach(([, c], i) => r.message(c, { t: 'act', a: 'vote', v: tie && i > 1 ? inn[0][0] === inn[i][0] ? inn[1][0] : inn[0][0] : g.guilty })); r.skip(); assert.equal(g.caught, !tie); assert.equal(g.score[g.guilty] > 0, tie); r.close(); }
});
test('secret phrase: log, cool down, catch, miss, and it outlives a game', async () => {
  let clock = 1e6; const p = party(3, { speed: 1, now: () => clock }), r = p.room, [a, b] = p.me.map(m => r.player(m.id)), say = (i, x, v) => r.message('p' + i, { t: 'phrase', a: x, v });
  const text = a.phrase.text; say(0, 'said'); say(0, 'said'); assert.equal(a.phrase.used, 1); clock += 46000; say(0, 'said'); assert.equal(a.phrase.used, 2);
  r.host('select', 'lowball'); r.start(); r.host('menu'); assert.equal(a.phrase.text, text);
  say(1, 'lineup', a.id); const line = p.box.p1.filter(m => m.t === 'lineup').at(-1); assert.equal(line.options.length, 5); assert.ok(line.options.includes(text));
  say(1, 'call', { id: a.id, text: line.options.find(o => o !== text) }); assert.equal(b.phrase.misses, 1); say(1, 'call', { id: a.id, text }); assert.equal(b.phrase.catches, 0, 'one guess per phrase');
  say(2, 'call', { id: a.id, text }); assert.equal(r.player(p.me[2].id).phrase.catches, 1); assert.notEqual(a.phrase.text, text); assert.equal(a.phrase.total, 2); assert.equal(a.phrase.old[0].used, 2);
});
test('reconnect keeps your seat, and a restarted server gets the party back', () => {
  const p = party(3, { speed: 1 }), r = p.room, m = p.me[1], text = r.player(m.id).phrase.text;
  r.disconnect('p1'); const again = r.join('p1b', { token: m.token }); assert.equal(again.id, m.id); assert.equal(r.players.length, 3);
  const box = {}, r2 = Room.restore(JSON.parse(JSON.stringify(r.snapshot())), { send: (c, x) => (box[c] ??= []).push(x) });
  assert.equal(r2.join('z', { token: m.token }).id, m.id); assert.equal(r2.player(m.id).phrase.text, text); assert.ok(r2.attachTV('tv', r.tvToken).ok);
});
test('doors: full room, taken name, removed player, wrong screen, host handoff', async () => {
  const p = party(15, { speed: .001 }), r = p.room; assert.match(r.join('x', { name: 'Late' }).err, /full.*15/); assert.equal(new Set(r.players.map(x => x.color)).size, 15); assert.equal(new Set(r.players.map(x => x.critter)).size, 15); r.kick(p.me[9].id); assert.ok(r.join('x', { token: p.me[9].token }).gone);
  assert.match(r.join('x', { name: 'p1' }).err, /already called/); assert.ok(r.attachTV('tv2', 'nope').err);
  assert.equal(r.hostId, p.me[0].id); r.message('p1', { t: 'host', a: 'heat', v: 3 }); assert.equal(r.settings.heat, 0, 'only the host can change settings');
  r.disconnect('p0'); await wait(60); assert.equal(r.hostId, p.me[1].id);
});
test('losing the TV pauses the game, and it picks up where it was', async () => {
  const p = party(4, { speed: 1 }), r = p.room; r.host('select', 'lowball'); r.start(); r.disconnect('tv'); assert.equal(r.paused, 'tv'); r.attachTV('tv', r.tvToken); assert.equal(r.paused, null); assert.ok(r.timer.left > 20000); r.close();
});
test('two-blank prompts take exactly two different cards', () => {
  const p = party(3, { speed: 1 }), r = p.room; r.host('select', 'blanks'); r.start(); r.skip(); r.skip(); const g = r.game, i = p.me.findIndex(m => m.id !== g.judge), id = p.me[i].id, h = g.hands[id];
  g.prompt.text = 'Less ____, more ____.'; assert.equal(blanksIn(g.prompt.text), 2); const play = v => r.message('p' + i, { t: 'act', a: 'play', v });
  play({ cards: [h[0]] }); assert.equal(g.plays[id], undefined); play({ cards: [h[0], h[0]] }); assert.equal(g.plays[id], undefined); play({ cards: [h[0], 'not mine'] }); assert.equal(g.plays[id], undefined);
  play({ cards: [h[0], h[1]] }); assert.equal(g.plays[id].cards.length, 2); r.close();
});

test('more than half the plugs cuts the lights, and the first ten seconds are safe', () => {
  let clock = 1e6; const p = party(5, { speed: 1, now: () => clock }), r = p.room; r.host('select', 'plug'); r.start(); until(r, 'perform'); const g = r.game; g.pal = null; g.actOn = { ...g.actOn, other: null };
  const crowd = p.me.map((m, i) => [m.id, 'p' + i]).filter(([id]) => id !== g.star), pull = i => r.message(crowd[i][1], { t: 'act', a: 'plug' });
  pull(0); assert.equal(g.pulled.size, 0); clock += 15000; pull(0); pull(1); assert.equal(g.phase, 'perform'); pull(1); assert.equal(g.pulled.size, 2, 'a double tap counts once'); clock += 600; pull(1); assert.equal(g.pulled.size, 1); clock += 600; pull(1); pull(2); assert.equal(g.phase, 'blackout'); assert.equal(g.time, 16); r.close();
});
test('photos: owner stays hidden until the vote is in, and everything is dropped at the end', () => {
  let drops = 0; const p = party(3, { speed: 1, dropPhotos: () => drops++ }), r = p.room; r.host('select', 'photos'); r.host('length', 'short'); r.start(); r.skip();
  const g = r.game; p.me.forEach((m, i) => assert.ok(r.photo(m.id, '/p/' + i))); r.skip(); r.skip(); r.skip(); r.skip(); assert.equal(g.phase, 'vote');
  const s = JSON.stringify([p.view('p0').body, p.view('tv').body.pics]); for (const m of p.me.slice(1)) assert.ok(!s.includes(m.id)); assert.equal(p.view('p0').body.options.length, 2);
  r.message('p0', { t: 'act', a: 'vote', v: g.show.indexOf(p.me[1].id) }); r.skip(); assert.equal(g.score[p.me[1].id], 100); const before = drops; while (g.phase !== 'final') r.skip(); assert.ok(drops > before); assert.deepEqual(g.pics, {}); r.close();
});
test('an older save never overwrites, a newer one fills in', () => {
  const p = party(2, { speed: 1 }), r = p.room, old = JSON.parse(JSON.stringify(r.snapshot())); r.message('p0', { t: 'phrase', a: 'said' }); const neu = JSON.parse(JSON.stringify(r.snapshot()));
  const x = Room.restore(old, { send() {} }); x.absorb(neu); assert.equal(x.players[0].phrase.total, 1); x.absorb(old); assert.equal(x.players[0].phrase.total, 1);
});
test('Who Said That: right guess moves one, fooling everybody moves two, first to the line ends it', () => {
  const p = party(4, { speed: 1 }), r = p.room; r.host('select', 'whosaid'); r.host('length', 'short'); r.start(); r.skip(); const g = r.game; p.me.forEach((m, i) => r.message('p' + i, { t: 'act', a: 'text', v: 'line ' + i })); r.skip();
  const conn = id => 'p' + p.me.findIndex(m => m.id === id), rest = by => p.me.map(m => m.id).filter(x => x !== by); let by = g.by; assert.ok(!('by' in p.view('tv').body), 'the TV data must not name the author early');
  rest(by).forEach((id, i, a) => r.message(conn(id), { t: 'act', a: 'guess', v: i === 0 ? by : a.find(x => x !== id) })); r.skip(); assert.equal(g.pos[rest(by)[0]], 1); assert.equal(g.pos[by], 0); r.skip();
  by = g.by; const before = g.pos[by]; rest(by).forEach((id, i, a) => r.message(conn(id), { t: 'act', a: 'guess', v: a.find(x => x !== id) })); r.skip(); assert.equal(g.pos[by], before + 2); g.pos[by] = 6; r.skip(); assert.equal(g.phase, 'final'); r.close();
});
test('family heat keeps every deck clean, and turning it down swaps hot phrases', async () => {
  const p = party(6, { speed: 1 }), r = p.room; assert.equal(r.settings.heat, 0); const { PHRASES } = await import('../engine/content/phrases.js'); const heat = t => PHRASES.find(x => x.text === t).heat; for (const x of r.players) assert.equal(heat(x.phrase.text), 0);
  r.host('heat', 2); r.players[0].phrase = { ...r.players[0].phrase, text: PHRASES.find(x => x.heat === 2).text, total: 4 }; r.host('heat', 0); assert.equal(heat(r.players[0].phrase.text), 0); assert.equal(r.players[0].phrase.total, 4);
  const { CARDS } = await import('../engine/content/cards.js'), hot = new Set(CARDS.filter(c => c.heat).map(c => c.text)); r.host('select', 'blanks'); r.start(); for (const h of Object.values(r.game.hands)) for (const c of h) assert.ok(!hot.has(c)); assert.ok(r.game.deck.every(c => !hot.has(c)));
  r.skip(); r.skip(); assert.equal(r.game.prompt.heat, 0); r.host('menu'); const { CASES } = await import('../engine/content/cases.js'); for (let i = 0; i < 30; i++) { r.host('select', 'alibi'); r.start(); r.skip(); assert.ok(!CASES.find(c => c.title === r.game.case.title).heat); r.host('menu'); }
});
for (const G of GAMES) test(`${G.title}: the server dies mid-game and the round comes back`, async () => {
  const p = party(5, { speed: .002 }), r = p.room; r.host('length', 'short'); r.host('select', G.id); r.start(); while (!r.game.cp || r.game.phase === 'how') await wait(1); r.pause('host'); const score = { ...r.game.score }, snap = JSON.parse(JSON.stringify(r.snapshot())); assert.ok(snap.game);
  const box = {}, r2 = Room.restore(snap, { speed: .002, send: (c, m) => (box[c] ??= []).push(m) }); assert.equal(r2.paused, 'nap'); p.me.forEach((m, i) => assert.equal(r2.join('p' + i, { token: m.token }).id, m.id)); assert.ok(r2.attachTV('tv', r.tvToken).ok); assert.equal(r2.paused, null); assert.deepEqual(Object.keys(r2.game.score), Object.keys(score));
  await playOut({ room: r2, me: p.me, view: c => box[c].filter(m => m.t === 'view').at(-1)?.v }); assert.ok(r2.pend.length); r.close();
});
const boardOf = (n, o = {}) => { const p = party(n, { speed: 1, ...o }), r = p.room, ids = p.me.map(m => m.id), P = i => r.player(ids[i]); const play = (scores, then = 'menu') => { r.award(scores.map((s, i) => [s, i]).filter(([s]) => s != null).sort((a, b) => b[0] - a[0]).map(([score, i]) => ({ id: ids[i], score }))); r.walk({ a: then }); }; return { ...p, r, ids, P, play, skipTo: k => { let n = 0; while (r.game && r.game.phase !== k && n++ < 20) r.skip(); } }; };
test('board: better places walk further, and first past the end is champion and starts a new lap', () => {
  const { r, P, play, view, ids } = boardOf(4); play([300, 200, 100, 0]); assert.deepEqual([0, 1, 2, 3].map(i => P(i).pos), [6, 4, 2, 1]); assert.equal(view('tv').body.phase, 'walk'); r.skip(); assert.equal(r.game, null, 'nobody shared a space, so straight back to the menu');
  P(1).pos = 24; P(2).pos = 25; play([0, 300, 200, 100]); assert.deepEqual([P(1).pos, P(2).pos], [26, 26]); r.skip(); assert.equal(r.game.phase, 'crown'); assert.equal(r.champ, ids[1], 'both got there, and the better score takes it'); r.skip(); play([5, 4, 3, 2]); assert.equal(P(1).pos, 4); assert.equal(r.champ, ids[1]); r.close();
});
test('board: land on somebody and you duel, the loser goes back two, and that never starts another duel', () => {
  const met = new Set(); for (let i = 0; i < 160; i++) { const { r, P, play, ids, view } = boardOf(4); P(1).pos = 2; P(3).pos = 9; play([300, 200, 100, 0]); // 0 and 1 both land on 6, 2 lands on 2, 3 on 10
    r.skip(); const g = r.game; assert.equal(g.phase, 'clash'); assert.deepEqual(g.fighters.toSorted(), [ids[0], ids[1]].toSorted()); assert.ok(g.q.title && g.q.line); r.skip(); assert.equal(g.phase, 'duel'); met.add(g.q.k);
    const act = (n, v) => r.message('p' + n, { t: 'act', a: 'duel', v }); if (g.q.face) { act(0, ids[0]); act(1, ids[1]); assert.deepEqual(g.got, {}, 'the fighters do not get a vote'); assert.equal(view('p0').body.ui, 'mic'); assert.equal(view('p2').body.ui, 'pick'); act(2, ids[0]); act(3, ids[0]); }
    else if (g.q.k === 'split') { act(0, 'steal'); act(1, 'split'); } else { assert.equal(view('p0').body.ui, 'duel'); act(0, { ms: { five: 5010, quick: 400, chicken: g.q.edge - 50 }[g.q.k] }); act(1, { ms: { five: 9000, quick: -1, chicken: g.q.edge + 5 }[g.q.k] }); }
    if (g.phase === 'duel') r.skip(); assert.equal(g.phase, 'fell'); assert.equal(g.out[0].lost, ids[1], g.q.k); assert.equal(g.out[0].won, ids[0]); assert.deepEqual([P(0).pos, P(1).pos], [6, 4]); P(2).pos = 4; r.skip(); assert.equal(r.game, null); r.close(); }
  assert.deepEqual([...met].sort(), ['back', 'chicken', 'death', 'five', 'laugh', 'quick', 'split', 'thumb'], 'every duel comes up');
});
const forced = (k, n, o = {}) => { const b = boardOf(n, o); for (let i = 0; i < 500; i++) { b.P(0).pos = 0; b.P(1).pos = 2; b.r.streak = {}; for (let j = 2; j < n; j++) b.P(j).pos = 8 + j; b.play([300, 200, ...Array(n - 2).fill(0)]); b.r.skip(); if (b.r.game?.q?.k === k) return b; b.r.game && b.r.end(); } assert.fail('never got ' + k); };
test('Split or Steal: both split and nobody moves, both steal and both go back, and it stays secret until then', () => {
  for (const [a, b, want] of [['split', 'split', [6, 6]], ['steal', 'steal', [4, 4]], ['split', 'steal', [4, 6]], [null, 'steal', [4, 6]], [null, null, [6, 6]]]) {
    const { r, P, view } = forced('split', 4); r.skip(); if (a) r.message('p0', { t: 'act', a: 'duel', v: a }); assert.ok(!/"steal"|"split"[^,]*"v"/.test(JSON.stringify([view('tv').body.groups, view('p1').body.sent])), 'nobody sees a pick early'); if (b) r.message('p1', { t: 'act', a: 'duel', v: b }); r.message('p1', { t: 'act', a: 'duel', v: 'burn it' }); if (r.game.phase === 'duel') r.skip();
    assert.deepEqual([P(0).pos, P(1).pos], want, `${a} against ${b}`); r.close(); }
});
test('Chicken: over the cliff loses to stopping early, and both going over is a tie', () => {
  for (const [a, b, want] of [[-900, 20, [6, 4]], [30, 900, [6, 6]], [-900, -100, [4, 6]]]) { const { r, P } = forced('chicken', 4), edge = r.game.q.edge; r.skip(); [a, b].forEach((x, i) => r.message('p' + i, { t: 'act', a: 'duel', v: { ms: edge + x } })); if (r.game.phase === 'duel') r.skip(); assert.deepEqual([P(0).pos, P(1).pos], want); r.close(); }
});
test('board: a dead heat moves nobody, and the start and the finish are safe to share', () => {
  const { r, P, play, ids } = boardOf(3); P(1).pos = 2; play([300, 200, 0]); r.skip(); r.skip(); r.game.got = {}; const face = r.game.q.face; r.skip(); assert.equal(r.game.out[0].lost, null, face ? 'no votes' : 'nobody did anything'); assert.equal(P(0).pos, P(1).pos); r.close();
});
test('board: two wins in a row swaps you with whoever is right ahead, never the leader, and never starts a duel', () => {
  const { r, P, play, ids, view, skipTo } = boardOf(4); play([300, 200, 100, 0]); while (r.game) r.skip(); [1, 14, 12, 20].forEach((x, i) => { P(i).pos = x; }); play([300, 100, 200, 0]); assert.deepEqual([0, 1, 2, 3].map(i => P(i).pos), [7, 16, 16, 21]); skipTo('swap'); const at = [1, 2].map(i => P(i).pos), s = view('tv').body.swaps;
  assert.equal(s.length, 1); assert.equal(s[0].a.id, ids[0]); assert.ok([ids[1], ids[2]].includes(s[0].b.id), 'the nearest one ahead, not the leader'); assert.ok(at.includes(7)); assert.ok(P(0).pos > 7); r.skip(); assert.equal(r.game, null); assert.equal(r.streak[ids[0]], 0);
  play([300, 0, 0, 0]); while (r.game) r.skip(); [22, 3, 5, 9].forEach((x, i) => { P(i).pos = x; }); r.streak[ids[0]] = 1; const was = P(0).pos; r.award([{ id: ids[0], score: 1 }]); r.player(ids[0]).pos = 15; r.walk({ a: 'menu' }); let sw = false; while (r.game) { sw ||= r.game.phase === 'swap'; r.skip(); } assert.ok(!sw, 'nothing to take when you are out in front'); r.close();
});
test('board: when several people meet at once they go head to head at the same time and say who lost', () => {
  const met = new Set(); for (let i = 0; i < 200; i++) { const { r, P, play, ids, view } = boardOf(5); [0, 0, 3, 3, 3].forEach((x, j) => { P(j).pos = x; }); r.pend = [0, 0, 1, 1, 1].map((n, j) => ({ id: ids[j], n: n || 5 })); r.walk({ a: 'menu' }); r.skip(); const g = r.game; assert.equal(g.groups.length, 2); assert.notEqual(g.q.k, 'death'); if (!g.q.own) { r.close(); continue; } met.add(g.q.k); r.skip();
    const act = (n, v) => r.message('p' + n, { t: 'act', a: 'duel', v }), agree = i % 2; assert.equal(view('p0').body.options.length, 2); assert.equal(view('p2').body.options.length, 3); act(0, ids[4]); assert.deepEqual(g.got, {}, 'only your own duel'); act(0, ids[1]); act(1, agree ? ids[1] : ids[0]); act(2, ids[4]); act(3, ids[4]); act(4, ids[2]); if (g.phase === 'duel') r.skip();
    assert.deepEqual([0, 1, 2, 3, 4].map(j => P(j).pos), agree ? [5, 3, 4, 4, 2] : [3, 3, 4, 4, 2]); r.close(); } assert.deepEqual([...met].sort(), ['back', 'laugh']);
});
test('board: a big room duels all at once and stays short', () => {
  const { r, P, play } = boardOf(15); play(Array.from({ length: 15 }, (_, i) => 1500 - i * 100)); r.skip(); const g = r.game; assert.ok(g.groups.length >= 5); assert.ok(g.groups.every(x => x.ids.length <= 4)); assert.ok(!g.q.face || g.q.own); r.close();
});
test('board: somebody who asked not to be called on never gets a face to face duel', () => {
  for (let i = 0; i < 80; i++) { const { r, P, play } = boardOf(4); P(1).pos = 2; P(3).pos = 9; P(1).quiet = true; play([300, 200, 100, 0]); r.skip(); assert.ok(!r.game.q.face && r.game.q.k !== 'split'); r.close(); }
});
// ---- what the room knows about itself
test('quick questions: three each, skippable, junk gets one more go, and only you can see or change yours', () => {
  const { r, view, box, ids } = boardOf(3); const q0 = r.night.quiz(ids[0]); assert.equal(q0.kind, 'ask'); assert.equal(q0.of, 3);
  for (const bad of ['', 'asdf', 'idk', '....', '{name}', '<b>', 'www.x.com', 'k', '🙂🙂', 'zzzzzz', {}, null, 7e9]) { r.message('p0', { t: 'quiz', a: 'ask', k: q0.key, v: bad }); assert.equal(r.night.quiz(ids[0]).key, q0.key, 'still waiting for a real one: ' + bad); } assert.ok(box.p0.some(m => m.t === 'quiz' && m.err));
  r.message('p0', { t: 'quiz', a: 'ask', k: q0.key, v: 'gas station sushi' }); const q1 = r.night.quiz(ids[0]); assert.notEqual(q1.key, q0.key); r.message('p0', { t: 'quiz', a: 'skip', k: q1.key }); assert.equal(r.night.quiz(ids[0]).i, 3); r.message('p1', { t: 'quiz', a: 'stop' }); assert.equal(r.night.quiz(ids[1]), null, 'stop means stop');
  r.message('p1', { t: 'facts', a: 'get' }); assert.ok(!JSON.stringify(box.p1).includes('gas station sushi') && !JSON.stringify(view('tv')).includes('gas station sushi')); r.message('p0', { t: 'facts', a: 'set', k: q0.key, v: '' }); assert.ok(!JSON.stringify(r.night.s.facts).includes('sushi'), 'cleared means gone'); r.close();
});
test('filled prompts read right and never leave a hole', async () => {
  const { NIGHT, fill, tidy } = await import('../engine/night.js'); const bits = { x: 'gas station sushi', n: 4, bid: '$40', job: 'Eat a raw egg', act: 'Moonwalk to the fridge', line: "I'm not proud", ask: 'Worst job you had', sight: 'your oldest screenshot', secs: 1, foe: 'Sam', word: 'tongs' };
  for (const [deck, l] of Object.entries(NIGHT)) for (const p of l) for (const t of [p.text, p.own].filter(x => typeof x === 'string')) { const f = fill(t, { name: 'Kim', ...bits }); assert.ok(!/[{}]|undefined|null/.test(f), `${deck}: ${t}`); assert.ok(!/\ba [aeiou]\b|  /.test(f), f); }
  assert.equal(fill('{name} wrote "{line}" tonight.', { name: 'Kim', line: 'Oops.' }), 'Kim wrote "Oops." tonight.'); assert.equal(fill('{name} is quitting {x}', { name: 'Kim', x: 'biting my nails' }), 'Kim is quitting biting their nails'); assert.equal(fill('{x} again?', { name: 'Kim', x: 'my boat' }), "Kim's boat again?");
  assert.equal(fill("{name}'s thing is {x}", { name: 'Kim', x: 'my dog' }), "Kim's thing is their dog"); for (const a of NIGHT.ask) { assert.equal(tidy(a.key, 'x'.repeat(300)), null); const long = tidy(a.key, 'talking about my old boat for hours and hours and hours every time'); assert.ok(!long || long.length <= 34); }
});
test('a second game brings the first one up, and a memory only comes back once', async () => {
  const p = party(6); for (let i = 0; i < 6; i++) { const id = p.me[i].id; for (let n = 0; n < 3; n++) { const q = p.room.night.quiz(id); p.room.message('p' + i, { t: 'quiz', a: 'ask', k: q.key, v: ['old lawn chairs', 'parallel parking', 'cold ravioli'][n] }); } } p.room.settings.length = 'full';
  for (const g of ['lowball', 'blanks', 'plug', 'whosaid']) { p.room.host(p.room.game ? 'switch' : 'select', g); if (!p.room.game) p.room.start(); let n = 0; while (p.room.game?.constructor.id !== g && n++ < 3000) { for (let i = 0; i < 6; i++) { const m = botMove(p.view('p' + i)); if (m) go(p.room, i, p.me[i].id, m); } await wait(1); } await playOut(p); }
  const S = p.room.night.s; assert.ok(S.log.length > 5); assert.ok(Object.values(S.uses).every(u => u.n <= 3)); const before = new Set(); let t; while ((t = p.room.night.recall())) { assert.ok(!before.has(t), t); assert.ok(!/[{}]|undefined/.test(t)); before.add(t); if (before.size > 200) break; } assert.ok(before.size < 200);
  assert.ok(S.log.some(e => e.used), 'things from earlier come back'); const all = JSON.stringify(S.log); for (const m of p.me) assert.ok(!all.includes(m.token)); p.room.leave(p.me[0].id); assert.ok(!S.log.some(e => e.id === p.me[0].id || e.foe === p.me[0].id), 'somebody who leaves takes their moments along'); p.room.close();
});
test('the flop button: one tap for tonight, two for good, and a phone brings its list to the next room', () => {
  const heard = [], { r, view, box, ids } = boardOf(4); r.onFlop = f => heard.push(f); r.host('select', 'lowball'); r.start(); r.skip(); const o = r.game.onScreen(); assert.ok(o.text); assert.equal(view('p0').flop, 1); const tap = i => r.message('p' + i, { t: 'flop' });
  tap(0); assert.ok(r.night.s.flops.includes(o.text)); assert.equal(view('p0').flop, 2); assert.equal(view('tv').flop.dead, false); tap(0); assert.ok(!r.night.s.flops.includes(o.text), 'tap again to take it back'); tap(0); tap(1); const v = view('tv').flop; assert.ok(v.dead && v.line); const add = box.p3.find(m => m.t === 'flops')?.add; assert.ok(add && !add.includes(' '));
  const last = heard.at(-1); assert.equal(last.taps, 2); assert.ok(!JSON.stringify(last).match(/P0|P1/), 'no names in the tally'); assert.equal(r.dead.length, 1); r.close();
  const n = boardOf(3); n.r.message('p0', { t: 'flops', v: [add, 5, null, 'x'.repeat(999), {}] }); assert.ok(n.r.dead.includes(add)); n.r.message('p1', { t: 'flops', v: 'nope' }); n.r.close();
});
test('playing as yourself: the picture is never saved, animals stay unique, and it goes when you do', () => {
  const gone = [], { r, P, ids, view } = boardOf(3, { onDrop: s => gone.push(s), dropPhotos: s => gone.push(s) }); const animal = P(0).critter; r.setFace(ids[0], '/face/TEST/abc', 'taco'); assert.equal(P(0).critter, 'me:taco:/face/TEST/abc'); r.message('p0', { t: 'face', a: 'suit', v: 'duck' }); assert.match(P(0).critter, /^me:duck:/); r.message('p0', { t: 'face', a: 'suit', v: '../../x' }); assert.match(P(0).critter, /^me:duck:/);
  r.message('p1', { t: 'critter', v: animal }); assert.notEqual(P(1).critter, animal, 'their animal is kept for them'); assert.ok(!JSON.stringify(r.dump?.() ?? r.save?.() ?? r.snapshot?.() ?? {}).includes('/face/'), 'no picture in what gets saved'); r.message('p0', { t: 'face', a: 'off' }); assert.equal(P(0).critter, animal); assert.equal(Object.keys(r.faces).length, 0); r.close();
});
test('people can throw things at the TV, but not flood it', () => {
  const got = []; const r = new Room({ code: 'EMOT', send: (id, m) => { if (m.t === 'emote') got.push([id, m.v]); } }); r.attachTV('tv', r.tvToken); r.join('a', { name: 'Al' });
  r.message('a', { t: 'emote', v: 'tomato' }); r.message('a', { t: 'emote', v: 'tomato' }); r.message('a', { t: 'emote', v: '<b>' }); assert.deepEqual(got, [['tv', 'tomato']]); r.close();
});
test('every winner screen can hand out awards, and they name people still in the room', async () => {
  for (const G of GAMES.filter(g => g.id !== 'lowball')) { const p = party(6); p.room.settings.length = 'short'; p.room.host('select', G.id); p.room.start(); await playOut(p); const got = p.view('tv').body; assert.ok(Array.isArray(got.awards), G.title); for (const a of got.awards) { assert.ok(a.title && a.text && a.who.name !== 'Gone', G.title); assert.ok(!('id' in a)); } }
});
test('a game that breaks goes back to the menu instead of freezing the night', async () => {
  const p = party(4), r = p.room, log = console.error; r.host('select', 'whosaid'); r.start(); r.game.nextLine = r.game.ask = () => { throw new Error('on purpose'); }; console.error = () => {}; r.setTimer(1, () => { throw new Error('on purpose'); });
  await wait(60); console.error = log; assert.equal(p.view('tv').screen, 'menu'); r.host('select', 'lowball'); r.start(); assert.equal(p.view('tv').screen, 'game'); r.close();
});

const at = (n, game, o = {}) => { const t = { now: 1e6 }, p = party(n, { speed: 1, now: () => t.now, ...o }); p.room.host('select', game); return { ...p, r: p.room, t, ids: p.me.map(m => m.id) }; };
const until = (r, phase) => { let n = 0; while (r.game.phase !== phase && n++ < 200) r.skip(); assert.equal(r.game.phase, phase); };
test('a phone that dozed off is still dealt in, and so is one that turns up during the rules', () => {
  const { r, t, me, view, ids } = at(4, 'blanks'); r.disconnect('p3'); t.now += 60000; r.host('start'); assert.ok(r.game.ids.includes(ids[3])); r.join('p3', { token: me[3].token }); assert.equal(view('p3').body.ui, 'ready');
  r.message('p0', { t: 'act', a: 'ready' }); r.join('p4', { name: 'Late' }); assert.equal(r.game.ids.length, 5); assert.ok(r.game.done.has(ids[0])); r.skip(); r.skip(); assert.equal(r.game.phase, 'play'); if (r.game.judge !== r.players[4].id) assert.equal(view('p4').body.cards.length, 7);
  r.join('p5', { name: 'Later' }); assert.equal(view('p5').body.title, 'You\'re in from the next round'); assert.ok(!r.game.ids.includes(r.players[5].id));
  until(r, 'topic'); assert.ok(r.game.ids.includes(r.players[5].id)); assert.equal(r.game.hands[r.players[5].id].length, 7); assert.equal(view('p5').body.cards?.length ?? view('p5').body.options.length, view('p5').body.cards ? 7 : view('p5').body.options.length); r.close();
});
for (const G of GAMES) for (const n of [3, 9]) test(`${G.title}: two people turn up mid-game with ${n} in, play the rest of it and finish on the board`, async () => {
  const p = party(n), r = p.room; r.host('select', G.id); r.start(); while (r.game.phase === 'how') r.skip(); r.skip();
  for (let i = n; i < n + 2; i++) p.me.push(r.join('p' + i, { name: 'P' + i })); assert.match(p.view('p' + n).body.title, /^You're in from the next (round|question|case|act)$/); assert.equal(r.game.ids.length, n);
  await playOut(p); for (let i = n; i < n + 2; i++) { assert.ok(r.game.ids.includes(p.me[i].id)); assert.equal(typeof r.game.score[p.me[i].id], 'number'); assert.equal(p.view('p' + i).body.ui, 'final'); } assert.equal(new Set(r.game.ids).size, n + 2); r.close();
});
test('turning up in the last round means the next game, and says so', () => {
  const { r, view } = at(4, 'photos'); r.start(); while (r.game.opens) r.skip(); r.join('p4', { name: 'Late' }); assert.equal(view('p4').body.title, 'You\'re in for the next one'); until(r, 'final'); assert.equal(r.game.ids.length, 4); r.close();
});
test('somebody is always the host, even if everyone dropped and the host never came back', async () => {
  const p = party(4), r = p.room; for (let i = 0; i < 4; i++) r.disconnect('p' + i); await wait(60); r.join('p2', { token: p.me[2].token }); await wait(80); assert.equal(r.hostId, p.me[2].id); r.close();
});
test('nobody waits on a player who left', () => {
  const { r, t, ids } = at(4, 'lowball'); r.start(); r.skip(); for (let i = 0; i < 3; i++) r.message('p' + i, { t: 'act', a: 'bid', v: 5 + i }); assert.ok(r.clock().left > 30000); r.kick(ids[3]); assert.ok(r.clock().left <= 1200); r.close();
  const q = at(4, 'lowball'); q.r.start(); q.r.skip(); for (let i = 0; i < 3; i++) q.r.message('p' + i, { t: 'act', a: 'bid', v: 5 + i }); q.r.disconnect('p3'); q.r.tick(); assert.ok(q.r.clock().left > 20000); q.t.now += 9000; q.r.tick(); assert.ok(q.r.clock().left <= 1200); q.r.close();
});
test('the last picture in still gets time for a caption, typed or saved', () => {
  const { r, view, ids } = at(3, 'photos'); r.start(); r.skip(); ids.forEach((id, i) => r.photo(id, '/p/' + i)); assert.ok(r.clock().left > 10000 && r.clock().left <= 15000);
  r.message('p0', { t: 'act', a: 'draft', v: 'half a capt' }); assert.equal(r.game.pics[ids[0]].cap, 'half a capt'); assert.equal(view('p0').body.saved, false); r.tick(); assert.ok(r.clock().left > 10000);
  for (const c of ['p0', 'p1', 'p2']) r.message(c, { t: 'act', a: 'cap', v: 'done' }); assert.ok(r.clock().left <= 1200); r.close();
});
test('Sounds Like You keeps a half-typed answer, and twins count either way', () => {
  const { r, ids } = at(4, 'whosaid'); r.start(); r.skip(); r.message('p0', { t: 'act', a: 'text', v: 'Pizza!' }); r.message('p1', { t: 'act', a: 'draft', v: 'pizza' }); r.message('p2', { t: 'act', a: 'text', v: 'soup' }); r.skip(); const g = r.game; assert.equal(g.count, 3); while (!['pizza', 'Pizza!'].includes(g.said[g.by])) r.skip();
  const other = g.by === ids[0] ? ids[1] : ids[0]; r.message('p3', { t: 'act', a: 'guess', v: other }); r.skip(); assert.deepEqual(g.right, [ids[3]]); r.close();
});
test('Bad Alibi never picks somebody who has wandered off', () => {
  for (let i = 0; i < 40; i++) { const { r, t, ids } = at(5, 'alibi'); r.start(); r.disconnect('p4'); t.now += 60000; r.skip(); assert.notEqual(r.game.guilty, ids[4]); assert.ok(!r.game.order.includes(ids[4])); r.close(); }
});
test('No Talent: a skip pays for time done, a pause is not time done, and an empty stage is passed over', () => {
  const { r, t, ids } = at(4, 'plug'); r.start(); until(r, 'perform'); t.now += 5000; r.pause('host'); t.now += 50000; r.resume(); t.now += 2000; assert.equal(r.game.lasted(), 7); const star = r.game.star; r.skip(); assert.equal(r.game.phase, 'blackout'); assert.equal(r.game.score[star], 14); assert.ok(!r.game.quick);
  const next = r.game.order[1], i = ids.indexOf(next); r.disconnect('p' + i); t.now += 60000; r.skip(); assert.notEqual(r.game.star, next); assert.equal(r.game.order.at(-1), next); r.close();
});
test('Lowball: nobody is crowned if nobody named a price, and a dead heat shares it', () => {
  const run = v => { const p = at(4, 'lowball'); p.r.host('length', 'short'); p.r.start(); p.r.skip(); while (['bid', 'tease', 'debate'].includes(p.r.game.phase)) { if (p.r.game.phase === 'bid') for (let i = 0; i < 4; i++) p.r.message('p' + i, { t: 'act', a: 'bid', v }); p.r.skip(); } until(p.r, 'final'); p.r.close(); return p; };
  const a = run(null); assert.ok(a.r.players.every(p => p.crowns === 0)); assert.equal(a.view('tv').body.slide.none, true); assert.equal(a.view('p0').body.won, false);
  const b = run(50); assert.ok(b.r.players.every(p => p.crowns === 1)); assert.ok(b.view('p3').body.won);
});
test('turning the heat back down cleans every phrase anybody could see', () => {
  const p = party(1, { speed: 1 }), r = p.room; r.host('heat', 3); for (let i = 1; i < 8; i++) r.join('q' + i, { name: 'Q' + i }); r.host('heat', 0);
  const ok = new Set(upTo(PHRASES, 0).map(x => x.text)); for (const x of r.players) { assert.ok(x.phrase.lineup.every(t => ok.has(t))); assert.ok(x.phrase.lineup.includes(x.phrase.text)); assert.equal(new Set(x.phrase.lineup).size, 5); } r.close();
});
test('Fill Me In: the judge shows the answers one at a time, picks the winner, and nobody learns whose card is whose before that', () => {
  const { r, view, ids } = at(4, 'blanks'); r.start(); r.skip(); const g = r.game, J = 'p' + ids.indexOf(g.judge), others = ids.filter(id => id !== g.judge), tvE = () => view('tv').body.entries; r.skip(); assert.equal(g.phase, 'play');
  assert.ok(!view(J).body.cards, 'the judge plays no card'); r.message(J, { t: 'act', a: 'play', v: { cards: g.hands[g.judge].slice(0, 1) } }); assert.equal(g.plays[g.judge], undefined);
  for (const id of others) { const c = 'p' + ids.indexOf(id); r.message(c, { t: 'act', a: 'play', v: { cards: g.hands[id].slice(0, view(c).body.need) } }); } if (g.phase === 'play') r.skip(); assert.equal(g.phase, 'read');
  const secret = () => { const s = JSON.stringify([tvE(), ...ids.map((_, i) => ({ ...view('p' + i).body, you: 0 }))]); for (const id of ids) assert.ok(!s.includes(id)); };
  for (let n = 0; n < 3; n++) { assert.equal(g.phase, 'read'); assert.equal(tvE().filter(Boolean).length, n, 'only what has been read is on the TV'); for (const id of others) assert.ok(!JSON.stringify(view('p' + ids.indexOf(id)).body).includes(g.entries[n].cards[0]) || g.plays[id].cards[0] === g.entries[n].cards[0]); assert.ok(JSON.stringify(view(J).body).includes(JSON.stringify(g.entries[n].cards[0]).slice(1, -1))); secret(); const k = g.n; r.message('p' + ids.indexOf(others[0]), { t: 'act', a: 'said' }); assert.equal(g.n, k, 'only the judge turns cards'); r.message(J, { t: 'act', a: 'said' }); if (g.n === k) r.skip(); }
  assert.equal(g.phase, 'pick'); secret(); assert.equal(tvE().filter(Boolean).length, 3); r.message('p' + ids.indexOf(others[0]), { t: 'act', a: 'win', v: 0 }); assert.equal(g.phase, 'pick'); const won = g.entries[1].id; r.message(J, { t: 'act', a: 'win', v: 1 }); if (g.phase === 'pick') r.skip();
  assert.equal(g.phase, 'result'); assert.equal(g.score[won], 100); assert.equal(Object.values(g.score).reduce((a, b) => a + b, 0), 100); assert.equal(view('tv').body.entries[0].won, true); assert.equal(view('tv').body.entries[0].who.name, r.player(won).name); const was = g.judge; until(r, 'topic'); assert.notEqual(g.judge, was, 'somebody else judges next'); r.close();
});
test('Fill Me In: if the judge leaves or never picks, the room decides', () => {
  for (const how of ['kick', 'sleep']) { const { r, ids, view } = at(5, 'blanks'); r.start(); until(r, 'play'); const g = r.game; ids.forEach((id, i) => { if (id !== g.judge) r.message('p' + i, { t: 'act', a: 'play', v: { cards: g.hands[id].slice(0, view('p' + i).body.need) } }); }); until(r, 'pick'); how === 'kick' ? r.kick(g.judge) : r.skip(); assert.equal(g.phase, 'vote', how); until(r, 'result'); until(r, 'final'); r.close(); }
});
test('Lowball: the cheapest and the priciest debate, a refusal stands in for the top, and a room that agrees has nothing to argue about', () => {
  const sides = bids => { const p = at(bids.length, 'lowball'), r = p.r; r.start(); until(r, 'bid'); bids.forEach((v, i) => r.message('p' + i, { t: 'act', a: 'bid', v })); until(r, 'tease'); r.skip(); const out = r.game.phase === 'debate' ? r.game.sides.map(s => p.ids.indexOf(s.id)) : r.game.phase, view = p.view; if (r.game.phase === 'debate') { assert.equal(view('tv').body.sides.length, 2); r.message('p' + out[0], { t: 'act', a: 'said' }); assert.equal(r.game.done.size, 1); r.message('p' + ((out[0] + 1 + (out[1] === (out[0] + 1) % bids.length)) % bids.length), { t: 'act', a: 'said' }); assert.equal(r.game.done.size, 1, 'only the two of them can end it'); r.message('p' + out[1], { t: 'act', a: 'said' }); assert.equal(r.game.done.size, 2); } r.close(); return out; };
  assert.deepEqual(sides([5, 900, 40]), [0, 1]); assert.deepEqual(sides([5, 5, 40, 90]), [2, 3], 'the winner speaks for the low side'); assert.deepEqual(sides([30, null, null]).slice(0, 1), [0]); assert.equal(sides([null, null, null]), 'bid'); assert.equal(sides([50, 50, 50]), 'bid');
});
test('No Talent: every kind has acts at every heat, alone and in pairs, and nothing with children in it once it is raunchy', () => {
  for (const heat of [0, 1, 2, 3]) for (const duo of [false, true]) for (const T of TYPES) assert.ok(grown(upTo(ACTS, heat).filter(a => a.type === T.id && a.duo === duo), heat).length >= 8, `${T.id} ${heat} ${duo}`);
  assert.ok(!grown(upTo(ACTS, 3), 1).some(a => KIDS.test(a.text))); assert.ok(!grown(upTo(CARDS, 3), 1).some(a => KIDS.test(a.text)));
});
test('No Talent: pick a kind, swap a song you do not know, a DJ plays it, or sit it out', () => {
  const { r, ids, view } = at(5, 'plug'); r.start(); until(r, 'type'); const g = r.game, me = 'p' + ids.indexOf(g.star), first = g.star; assert.equal(view(me).body.options.at(-1).label, 'Surprise me'); r.message(me, { t: 'act', a: 'type', v: 'karaoke' }); if (g.phase === 'type') r.skip(); assert.equal(g.phase, 'offer'); assert.ok(g.offers.every(o => o.type === 'karaoke' && o.song));
  const songs = g.offers.map(o => o.song.title).join(); r.message(me, { t: 'act', a: 'swap' }); assert.notEqual(g.offers.map(o => o.song.title).join(), songs); for (let i = 0; i < 5; i++) r.message(me, { t: 'act', a: 'swap' }); assert.equal(g.swaps, 0); assert.equal(view(me).body.more, null);
  r.message(me, { t: 'act', a: 'act', v: 1 }); if (g.phase === 'offer') r.skip(); assert.equal(g.phase, 'intro'); assert.ok(g.mic && g.mic !== first); const intro = 'p' + ids.indexOf(g.mic); r.message(intro, { t: 'act', a: 'pass' }); assert.ok(g.phase === 'intro' && g.mic !== ids[Number(intro[1])] && g.mic !== first, 'the introduction can be handed on'); until(r, 'curtain'); assert.ok(g.dj && g.dj !== first); const dj = 'p' + ids.indexOf(g.dj); assert.equal(view(dj).body.ui, 'dj'); assert.ok(view('tv').body.act.song.title && view('tv').body.dj.name); r.message(dj, { t: 'act', a: 'ready' }); if (g.phase === 'curtain') r.skip(); assert.equal(g.phase, 'perform');
  until(r, 'type'); const next = g.star; r.message('p' + ids.indexOf(next), { t: 'act', a: 'type', v: 'pass' }); if (g.phase === 'type' && g.star === next) r.skip(); assert.equal(g.phase, 'type'); assert.notEqual(g.star, next); r.close();
});
test('somebody who asked not to be called on is left alone, unless nobody else can', () => {
  const { r, ids } = at(4, 'lowball'); r.message('p1', { t: 'quiet', v: true }); r.start(); assert.ok(r.player(ids[1]).quiet); for (let i = 0; i < 30; i++) assert.notEqual(r.game.call(), ids[1]); assert.equal(r.game.call(ids.filter(id => id !== ids[1])) ?? null, null); r.message('p1', { t: 'quiet', v: false }); assert.ok(!r.player(ids[1]).quiet); r.close();
});
test('a router blip: the clock waits until the TV and a phone are both back', () => {
  const { r, me } = at(3, 'lowball'); r.start(); r.skip(); const off = () => { for (const c of ['p0', 'p1', 'p2']) r.disconnect(c); }, on = () => me.forEach((m, i) => r.join('p' + i, { token: m.token }));
  r.disconnect('tv'); off(); r.attachTV('tv', r.tvToken); assert.equal(r.paused, 'phones'); on(); assert.equal(r.paused, null);
  off(); r.disconnect('tv'); on(); assert.equal(r.paused, 'tv'); r.attachTV('tv', r.tvToken); assert.equal(r.paused, null); assert.ok(r.clock().left > 39000);
  r.host('menu'); r.disconnect('tv'); r.message('p0', { t: 'host', a: 'start' }); assert.equal(r.paused, 'tv', 'a game started with the TV asleep waits for it'); r.close();
});
test('removing people down to one ends the game instead of leaving somebody alone with it', () => {
  for (const G of GAMES) { const { r, ids, view } = at(4, G.id); r.start(); r.skip(); r.host('kick', ids[3]); r.host('kick', ids[2]); assert.ok(r.game, G.title); r.host('kick', ids[1]); if (r.game) assert.equal(r.game.phase, 'final'); else assert.equal(view('p0').body.ui, 'lobby'); r.close(); }
});
test('heat can only change between games, so nobody plays Family with a Raunchy hand', () => {
  const { r } = at(4, 'blanks'); r.host('heat', 3); r.start(); r.host('heat', 0); assert.equal(r.settings.heat, 3); r.host('menu'); r.host('heat', 0); assert.equal(r.settings.heat, 0); r.close();
});
test('after a restart, a newer save brings its heat, host, removals and game, not just the phrases', () => {
  const p = party(4, { speed: 1 }), r = p.room, copy = x => JSON.parse(JSON.stringify(x.snapshot())), opts = { speed: 1, send() {} }; r.host('heat', 3); r.host('select', 'lowball'); r.start(); r.skip(); const old = copy(r);
  r.host('menu'); r.host('heat', 0); r.host('host', p.me[2].id); r.host('kick', p.me[3].id); const neu = copy(r); r.host('start'); r.skip(); const later = copy(r); r.close();
  const x = Room.restore(old, opts); assert.ok(x.join('a', { token: p.me[3].token }).ok); x.absorb(neu); assert.equal(x.settings.heat, 0); assert.equal(x.game, null); assert.equal(x.paused, null); assert.equal(x.hostId, p.me[2].id); assert.equal(x.players.length, 3); assert.ok(x.join('a', { token: p.me[3].token }).gone);
  assert.ok(x.attachTV('tv', r.tvToken).ok); x.absorb(later); assert.equal(x.game.phase, 'bid'); assert.equal(x.paused, null); x.absorb(neu); assert.equal(x.game.phase, 'bid', 'an older save changes nothing'); x.close();
});
test('a used-up deck brings back what was seen longest ago, and never deals one card twice', () => {
  const { r } = at(10, 'blanks'); r.start(); const g = r.game; assert.equal(new Set(Object.values(g.hands).flat()).size, 70); r.host('menu');
  for (let i = 0; i < 12; i++) { const left = upTo(CARDS, 0).filter(c => !(r.seen.cards ?? []).includes(c.text)).length; r.start(); assert.equal(new Set(Object.values(r.game.hands).flat()).size, 70, `game ${i + 2} with ${left} fresh cards left`); while (r.game.phase !== 'final') r.skip(); r.host('menu'); while (r.game) r.skip(); assert.equal(r.selected, 'alibi', 'the next game along is up'); r.host('select', 'blanks'); }
  r.host('select', 'alibi'); r.start(); const d = [...'abcdefgh'], out = d.map(() => r.game.draw('letters', d)); assert.equal(new Set(out).size, 8); r.seen.letters.push('other'); assert.ok(out.slice(0, 4).includes(r.game.draw('letters', d))); assert.ok(r.seen.letters.includes('other'), 'other lists on the same deck are remembered'); r.close();
});
test('cards nobody played are the first to come round again', () => {
  const { r, ids } = at(3, 'blanks'); r.host('length', 'short'); r.start(); until(r, 'play'); const g = r.game; g.prompt.text = 'One ____.'; const i = ids.findIndex(id => id !== g.judge), card = g.hands[ids[i]][0]; r.message('p' + i, { t: 'act', a: 'play', v: { cards: [card] } }); until(r, 'final'); const hands = Object.values(g.hands).flat(); assert.ok(!hands.includes(card)); assert.ok(r.seen.cards.indexOf(card) >= 21); assert.deepEqual(new Set(r.seen.cards.slice(0, 21)), new Set(hands)); r.close();
});
test('junk from a phone never reaches a screen or stops a game', () => {
  const { r, ids, view } = at(3, 'blanks'); r.start(); r.skip(); const g = r.game, boss = 'p' + ids.indexOf(g.boss); r.message(boss, { t: 'act', a: 'topic', v: 'length' }); assert.equal(g.topic, null); r.skip(); assert.equal(g.phase, 'play');
  g.prompt.text = 'One ____.'; const i = ids.findIndex(id => id !== g.judge), w = 'p' + i; r.message(w, { t: 'act', a: 'play', v: { wild: {} } }); assert.equal(g.plays[ids[i]], undefined); r.message(w, { t: 'act', a: 'play', v: { wild: 'x'.repeat(59) + '🙂' } }); assert.equal(g.plays[ids[i]].cards[0], 'x'.repeat(59)); r.host('menu');
  assert.ok(r.join('z', { name: {} }).needName); r.join('z', { name: 'a🙂🙂🙂🙂🙂🙂🙂' }); assert.equal(r.players.at(-1).name, 'a🙂🙂🙂🙂🙂');
  r.host('select', 'plug'); r.start(); r.skip(); const up = [...r.conns].find(([, c]) => c.id === r.game.star)[0]; for (const v of ['length', '__proto__', {}, null, 3]) r.message(up, { t: 'act', a: 'type', v }); assert.equal(r.game.type, null); r.skip(); r.message(up, { t: 'act', a: 'act', v: 'length' }); assert.equal(r.game.actOn, null); assert.ok(view('tv')); r.close();
});
test('No Talent: whoever vanishes before the curtain gets one more turn at the end', () => {
  const { r, t, ids } = at(4, 'plug'); r.start(); until(r, 'curtain'); const star = r.game.star; r.disconnect('p' + ids.indexOf(star)); t.now += 60000; r.skip(); assert.notEqual(r.game.star, star); assert.equal(r.game.order.filter(x => x === star).length, 2); assert.equal(r.game.order.at(-1), star); until(r, 'final'); r.close();
});
test('rename: cleaned, no twins, and everybody sees it', () => {
  const { r, me, view, box } = at(3, 'lowball'), last = c => box[c].filter(m => m.t === 'renamed').at(-1); r.message('p0', { t: 'rename', v: '  Queen   Bee ' }); assert.equal(r.player(me[0].id).name, 'Queen Bee'); assert.equal(last('p0').err, null); assert.ok(view('tv').people.some(p => p.name === 'Queen Bee'));
  r.message('p1', { t: 'rename', v: 'queen bee' }); assert.match(last('p1').err, /already called/); r.message('p1', { t: 'rename', v: {} }); assert.match(last('p1').err, /Type a name/); r.message('p0', { t: 'rename', v: 'QUEEN BEE' }); assert.equal(last('p0').err, null); r.close();
});
test('leaving frees the seat, ends a game with one person left, and the door stays open', () => {
  const { r, me, view } = at(3, 'lowball'); r.start(); r.skip(); r.message('p0', { t: 'leave' }); assert.equal(r.players.length, 2); assert.ok(r.game); assert.equal(r.hostId, me[1].id); assert.ok(view('p1').host); r.message('p1', { t: 'leave' }); assert.equal(r.game, null); assert.ok(r.join('x', { name: 'Back', token: me[0].token }).ok); r.close();
});
test('phones and the TV know who everybody is waiting for', () => {
  const { r, view, ids } = at(4, 'lowball'); r.start(); r.skip(); assert.equal(view('p0').waiting.length, 4); r.message('p0', { t: 'act', a: 'bid', v: 5 }); assert.equal(view('p0').waiting.length, 3); assert.ok(!view('tv').waiting.includes(r.player(ids[0]).name)); assert.equal(view('p0').rules.lines.length, 3);
  r.message('p1', { t: 'act', a: 'bid', v: 5 }); r.message('p2', { t: 'act', a: 'bid', v: 5 }); assert.equal(view('p0').host.skip, `Go on without ${r.player(ids[3]).name}`); until(r, 'final'); assert.equal(view('p0').waiting, null); assert.equal(view('p0').rules, null); r.close();
});
test('host: start over, switch games mid-game, and change the heat on the winner screen', () => {
  const { r } = at(4, 'lowball'); r.start(); r.skip(); const g = r.game; r.host('restart'); assert.notEqual(r.game, g); assert.equal(r.game.phase, 'how'); r.host('switch', 'plug'); assert.equal(r.game.constructor.id, 'plug'); assert.equal(r.selected, 'plug'); r.host('switch', 'nope'); assert.equal(r.game.constructor.id, 'plug');
  r.host('heat', 2); assert.equal(r.settings.heat, 0); until(r, 'final'); r.host('heat', 2); assert.equal(r.settings.heat, 2); r.close();
});
test('a clock that dies moves on by itself', () => {
  const { r, t } = at(3, 'lowball'); r.start(); r.skip(); assert.equal(r.game.phase, 'bid'); clearTimeout(r.timer.h); r.timer = null; r.tick(); assert.equal(r.game.phase, 'bid'); r.tick(); assert.equal(r.game.phase, 'tease'); clearTimeout(r.timer.h); r.timer = null; r.pause('host'); r.tick(); r.tick(); assert.equal(r.game.phase, 'tease'); r.resume();
  clearTimeout(r.timer?.h); r.timer = { id: 1, total: 1, left: 1, ends: t.now - 9000, fn: r.game.next }; r.tick(); r.tick(); assert.equal(r.game.phase, 'bid'); until(r, 'final'); r.tick(); r.tick(); assert.equal(r.game.phase, 'final'); r.close();
});
test('a full room gives away the seat of somebody long gone', () => {
  const { r, t, ids } = at(4, 'lowball'); assert.equal(r.freeSeat(), false); r.disconnect('p0'); t.now += 300000; assert.equal(r.freeSeat(), false); t.now += 400000; assert.equal(r.freeSeat(), true); assert.ok(!r.player(ids[0])); assert.notEqual(r.hostId, ids[0]); r.close();
});

test('Bad Alibi at 15: eight suspects, the rest are a jury that knows the facts, and they swap next case', () => {
  const p = party(15, { speed: 1 }), r = p.room; r.host('select', 'alibi'); r.start(); const until = ph => { let i = 0; while (r.game.phase !== ph && i++ < 60) r.skip(); }; until('role'); const g = r.game, first = [...g.dock];
  assert.equal(first.length, 8); assert.equal(g.jury.length, 7); assert.ok(first.includes(g.guilty)); assert.equal(p.view('tv').body.cast.length, 8); assert.equal(p.view('tv').body.jury.length, 7);
  for (const [i, m] of p.me.entries()) { const y = p.view('p' + i).body.you; assert.equal(y.jury, !first.includes(m.id)); assert.equal(y.facts.length, m.id === g.guilty ? 0 : 6); }
  until('vote'); for (let i = 0; i < 15; i++) assert.ok(p.view('p' + i).body.options.every(o => first.includes(o.v))); const j = p.me.findIndex(m => !first.includes(m.id)); r.message('p' + j, { t: 'act', a: 'vote', v: g.jury.find(x => x !== p.me[j].id) }); assert.equal(g.votes[p.me[j].id], undefined);
  until('truth'); until('role'); assert.equal(g.dock.filter(x => !first.includes(x)).length, 7, 'last case\'s jury are this case\'s suspects'); r.close();
});
test('No Talent at 9 or more: pairs share the act, the points and the exit', () => {
  const p = party(9, { speed: 1 }), r = p.room; r.host('select', 'plug'); r.start(); const until = ph => { let i = 0; while (r.game.phase !== ph && i++ < 60) r.skip(); }; until('offer'); const g = r.game, [a, b] = [g.star, g.mate], idx = id => p.me.findIndex(m => m.id === id);
  g.offers.forEach(o => { o.other = null; }); g.pal = null; assert.ok(b && a !== b); assert.equal(p.view('tv').body.rounds, 5); assert.equal(p.view('p' + idx(b)).body.ui, 'pick'); until('curtain'); r.skip(); assert.equal(g.phase, 'perform'); assert.equal(p.view('p' + idx(b)).body.ui, 'wait'); assert.equal(g.crowd.length, 7);
  r.kick(a); assert.equal(g.star, b); assert.equal(g.mate, null); assert.equal(g.phase, 'perform'); r.kick(b); assert.equal(g.phase, 'type'); assert.ok(g.star && g.mate); r.close();
  const q = party(12, { speed: 1 }), z = q.room; z.host('select', 'plug'); z.start(); const seen = {}; let i = 0; while (z.game.phase !== 'final' && i++ < 200) { if (z.game.phase === 'offer') for (const id of z.game.acts) seen[z.game.turn + id] = id; z.skip(); } assert.deepEqual(Object.values(seen).sort(), q.me.map(m => m.id).sort(), 'everybody performs once'); z.close();
});
test('a restarted server comes back to the very same screen with the answers already in', () => {
  const box = {}, again = r => { const x = Room.restore(JSON.parse(JSON.stringify(r.snapshot())), { speed: 1, send: (c, m) => (box[c] ??= []).push(m) }); r.close(); x.join('p0', { token: x.players[0].token }); x.join('p1', { token: x.players[1].token }); x.join('p2', { token: x.players[2].token }); assert.equal(x.paused, 'nap'); x.attachTV('tv', x.tvToken); assert.equal(x.paused, null); return x; };
  let { r, ids } = at(3, 'lowball'); r.start(); until(r, 'bid'); const job = r.game.job.text; r.message('p0', { t: 'act', a: 'bid', v: 7 }); r = again(r); assert.equal(r.game.phase, 'bid'); assert.equal(r.game.job.text, job); assert.equal(r.game.bids[ids[0]], 7); assert.ok(r.game.done.has(ids[0]));
  while (r.game.phase !== 'recap') r.skip(); r.skip(); r.skip(); const s = r.game.s; r = again(r); assert.equal(r.game.s, s); while (r.game.phase !== 'final') r.skip(); const crowns = r.players.map(p => p.crowns); r = again(r); assert.equal(r.game.phase, 'final'); assert.deepEqual(r.players.map(p => p.crowns), crowns); r.close();
  ({ r, ids } = at(3, 'alibi')); r.start(); until(r, 'question'); r.skip(); const { guilty, up, q } = r.game; r = again(r); assert.deepEqual([r.game.guilty, r.game.up, r.game.q, r.game.phase], [guilty, up, q, 'question']); r.close();
});
test('pictures lost in a restart: phones that had one are asked to send it again, captions stay', () => {
  let { r, ids } = at(3, 'photos'); r.start(); until(r, 'snap'); r.photo(ids[0], '/a'); r.message('p0', { t: 'act', a: 'cap', v: 'hello' }); r.photo(ids[1], '/b'); r.message('p2', { t: 'act', a: 'nope' }); const sight = r.game.sight; until(r, 'vote');
  const x = Room.restore(JSON.parse(JSON.stringify(r.snapshot())), { speed: 1, send() {} }); r.close(); for (const i of [0, 1, 2]) x.join('p' + i, { token: x.players[i].token }); x.attachTV('tv', x.tvToken);
  assert.equal(x.game.phase, 'snap'); assert.equal(x.game.sight, sight); assert.ok(x.game.phone(ids[0]).redo > 0); assert.equal(x.game.phone(ids[2]).redo, 0); assert.ok(x.game.phone(ids[2]).passed); x.photo(ids[0], '/c'); assert.equal(x.game.pics[ids[0]].cap, 'hello'); x.photo(ids[1], '/d'); assert.equal(x.game.need.every(id => x.game.done.has(id)), true); until(x, 'final'); x.close();
});

test('every character has a name and a rap sheet, and Family only ever sees the clean one', async () => {
  const { SHEET, alias } = await import('../public/app/names.js'), { TOKENS } = await import('../engine/room.js'); const dirty = /\b(shit|damn|ass|hell|fuck|coachella|sex|drug|weed)\b/i;
  for (const k of TOKENS) { const c = alias(k, 0), h = alias(k, 3); assert.ok(c?.name && c.line && h.line, k); assert.doesNotMatch(c.line + c.name, dirty, k); assert.ok(c.name.length <= 14 && Math.max(c.line.length, h.line.length) <= 44, k); assert.equal(alias(k, undefined).line, c.line); }
  for (const k of TOKENS) for (const f of [SHEET[k].file, SHEET[k].hot]) { if (f == null) { assert.notEqual(f, SHEET[k].file, k); continue; } const n = f.split(' ').length; assert.ok(n >= 35 && n <= 75, `${k} ${n}`); assert.doesNotMatch(f, /\b(Spencer|Dave|Maison|Marlo|Benjah|Oliver)\b|undefined/, k); } for (const k of TOKENS) assert.doesNotMatch(alias(k, 0).file, /dumbass|\bass\b|stripper|widow|dating|licked/i, k);
  assert.equal(new Set(Object.values(SHEET).map(s => s.name)).size, Object.keys(SHEET).length); assert.equal(alias('nobody', 2), null);
  const { room, view } = party(3); assert.equal(view('p1').heat, 0); room.host('heat', 2); assert.equal(view('p1').heat, 2); assert.equal(view('tv').settings.heat, 2); room.close();
});
test('the TV draws every character as itself, never as a stand-in', async () => {
  const { critter, loadArt, CAST } = await import('../public/app/gfx/critters.js'), { env } = await import('../public/app/gfx/kit.js'), { TOKENS } = await import('../engine/room.js');
  const drawn = [], c = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'drawImage' ? i => drawn.push(i.src) : () => ({ addColorStop() {}, width: 1 }), set: (o, k, v) => (o[k] = v, true) }), was = [env.load, env.make];
  env.load = async src => ({ src }); env.make = () => ({ getContext: () => c }); await loadArt(TOKENS); assert.deepEqual(Object.keys(CAST).sort(), [...TOKENS].sort());
  for (const k of TOKENS) { drawn.length = 0; critter(c, k, '#ff3ea5', 0, 0, { headOnly: true }); assert.ok(drawn.some(s => s?.includes(`/${k}.webp`)), `${k} was drawn as ${drawn}`); } [env.load, env.make] = was;
});
