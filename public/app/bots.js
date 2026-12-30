// Pretend players. The tests use them to fill a room, and the preview uses them so you can play alone.
const LINES = ['I ate a whole rotisserie chicken in a parked car.', 'I told people I was in a band. I was not in a band.', 'I cried at a mattress commercial.', 'I got stuck in a dog door. We don\'t have a dog.', 'I still owe a library in another state $40.', 'I waved back at someone who wasn\'t waving, then followed through.', 'I faked an accent for an entire flight.', 'Fell off a treadmill that was off.'];
const pick = (a, r) => a[Math.floor(r() * a.length)];
const FACTS = { proud: 'lawn', waste: 'my truck', food: 'sushi', incident: 'canoe', place: 'Costco', fear: 'geese', topic: 'parking', skill: 'cornhole', quit: 'Diet Coke', junk: 'six coffee cups' };
export function botMove(v, rng = Math.random) {
  const b = v.body; if (!b || v.paused) return null;
  const act = (a, x) => ({ t: 'act', a, v: x });
  if (['ready', 'role', 'talk'].includes(b.ui)) return b.ready ? null : act('ready');
  if (b.ui === 'bid') return b.sent ? null : act('bid', rng() < .15 ? null : Math.max(1, Math.round(10 ** (rng() * 5.5) / 5) * (rng() < .5 ? 5 : 1)));
  if (b.ui === 'hand' && b.prompt) { if (b.played) return null; if (b.wild && b.need === 1 && rng() < .06) return act('play', { wild: 'my own two hands' }); const c = [...b.cards].sort(() => rng() - .5); return act('play', { cards: c.slice(0, b.need) }); }
  if (b.ui === 'pick' && b.chosen == null && b.more && rng() < .2) return act(b.more.a);
  if (b.ui === 'pick' && b.chosen == null && b.out && rng() < .05) return act(b.out.a, b.out.v);
  if (b.ui === 'pick') return b.chosen != null ? null : act(b.a, pick(b.options, rng).v);
  if (b.ui === 'mic') return !b.done || b.said || rng() < .5 ? null : act(b.hand && rng() < .1 ? 'pass' : 'said');
  if (b.ui === 'dj') return b.soon || b.ready ? null : act('ready');
  if (b.ui === 'plug') return !b.pulled && rng() < .004 ? act('plug') : null;
  if (b.ui === 'photo') return b.src || b.passed ? null : { t: 'botphoto', v: rng() < .9 };
  if (b.ui === 'write') return b.sent ? null : act(b.a, pick(LINES, rng));
  if (b.quiz) { const q = b.quiz; if (rng() < .1) return { t: 'quiz', a: 'skip', k: q.key }; return q.kind === 'ask' ? { t: 'quiz', a: 'ask', k: q.key, v: FACTS[q.key] } : { t: 'quiz', a: 'who', k: q.key, v: q.faces[rng() < .6 ? 0 : Math.floor(rng() * q.faces.length)].id }; }
  if (b.ui === 'duel') { if (b.sent) return null; return act('duel', b.k2 === 'split' ? { v: pick(['split', 'steal'], rng) } : b.k2 === 'five' ? { ms: 4200 + Math.floor(rng() * 1600) } : b.k2 === 'chicken' ? { ms: Math.floor(b.edge * (.6 + rng() * .5)) } : { ms: rng() < .1 ? -1 : 200 + Math.floor(rng() * 400) }); }
  if (b.ui === 'ask') return b.mine ? (b.done ? null : act('ready')) : b.gut ? null : act('gut', rng() < .6 ? 'ok' : 'fishy');
  return null;
}
