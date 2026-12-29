import { h, morph, clock, blankify } from './dom.js';
import { faces } from './faces.js';
import { CAST } from './gfx/critters.js';
import { sound } from './sfx.js';

const face = (kind, color, o = {}) => h`<canvas class="face ${o.cls ?? ''}" data-critter="${kind}" data-color="${color}" data-mood="${o.mood ?? 'idle'}" ${o.head ? 'data-head' : ''} ${o.up ? 'data-up' : ''} ${o.crown ? 'data-crown' : ''} data-own aria-hidden="true"></canvas>`;
const ico = id => h`<canvas class="ico" data-icon="${id}" data-own aria-hidden="true"></canvas>`;

export function mountPhone(root, conn, { onRead = () => {}, wasRead = () => false } = {}) {
  root.classList.add('phone');
  root.innerHTML = '<div class="screen"></div>';
  const el = root.firstChild; let v = null, S = {}, K = null, down = false, gone = null, sheet = null, note = null, peek = false, fresh = null;
  const time = clock(root); faces(root); const mine = (mood, o = {}) => face(v.me.critter, v.me.color, { mood, cls: 'big', ...o });
  const act = (a, x) => conn.send({ t: 'act', a, v: x });
  const draw = () => {
    if (gone) return morph(el, h`<main class="body mid"><h1>${gone}</h1><button class="go" data-x="leave">Join a room</button></main>`);
    if (!v) return;
    root.style.setProperty('--me', v.me.color); root.dataset.game = v.game ?? 'menu';
    if (fresh) return morph(el, h`<main class="body mid reveal">${ico('phrase')}<p class="lead">Code Weird. Your secret phrase is</p><p class="phrase">${fresh}</p><p>It's yours for the rest of the day, games or no games. Slip it into conversation as often as you can, and log it here each time nobody notices.</p><button class="go" data-x="read">My lips are sealed</button></main>`);
    const b = v.body;
    morph(el, h`<header class="top">${face(v.me.critter, v.me.color, { head: true, cls: 'mini' })}<b>${v.me.name}</b><span class="secs" data-secs data-own></span>${v.host ? h`<button data-x="host">Host</button>` : ''}<button class="ph" data-x="phrase">Phrase${v.phrase.total ? h` <i>${v.phrase.total}</i>` : ''}</button><i class="barline"><i data-bar data-own></i></i></header>
      <main class="body" data-k="${b.k}">${UI[b.ui]?.(b)}</main>${throws(b) ? h`<div class="throws" role="group" aria-label="Throw something at the TV">${[['haha', 'Laugh'], ['love', 'Heart'], ['wow', 'Shock'], ['star', 'Star'], ['tomato', 'Tomato']].map(([k, l]) => h`<button data-emote="${k}" aria-label="${l}"><canvas class="em" data-em="${k}" data-own aria-hidden="true"></canvas></button>`)}</div>` : ''}
      ${v.paused || down ? h`<div class="veil">${mine('sleep')}<h1>${down ? 'Hang on' : v.paused === 'nap' ? 'Almost back' : 'Paused'}</h1><p>${down ? 'Waking the game back up. Your spot is saved.' : v.paused === 'nap' ? 'The game took a nap. It carries on as soon as the TV is back.' : v.paused === 'tv' ? 'The TV dropped off. It\'ll pick up where it was.' : 'Go get a drink.'}</p>${!down && v.paused === 'tv' ? h`<p class="dim">New screen? Open ${location.host}/tv on it and type ${v.code}.</p>` : ''}${!down && v.host && v.paused === 'host' ? h`<button class="go" data-h="resume">Resume</button>` : ''}</div>` : ''}
      ${sheet === 'phrase' ? phraseSheet() : sheet === 'host' && v.host ? hostSheet() : ''}`);
  };

  // Anybody who's only watching gets something to throw at the TV.
  const throws = b => ['wait', 'plug', 'final', 'recap', 'talk'].includes(b.ui) || (b.ui === 'lobby' && !v.host) || b.sent || b.ready || (b.ui === 'pick' && b.chosen != null) || (b.ui === 'hand' && !!b.played) || (b.ui === 'ask' && !b.mine);
  const close = h`<button class="x" data-x="close" aria-label="Close">Close</button>`;
  const phraseSheet = () => h`<div class="sheet" role="dialog" aria-label="Secret phrase"><div>${close}
    ${S.call ? callOut() : h`<h2 class="code">${ico('phrase')} Code Weird</h2><p>Your phrase for the day:</p>
    <button class="peek ${peek ? 'open' : ''}" data-peek>${peek ? v.phrase.text : 'Hold to read it'}</button>
    <button class="go" data-x="said" ${v.phrase.wait ? 'disabled' : ''}>${v.phrase.wait ? 'Logged. Wait a bit' : 'I said it, nobody noticed'}</button>
    ${v.phrase.wait ? h`<button class="plain" data-x="unsaid">Undo that one</button>` : ''}
    <p class="tally"><span><b>${v.phrase.used}</b>this phrase</span><span><b>${v.phrase.total}</b>all day</span><span><b>${v.phrase.catches}</b>people caught</span></p>
    <hr><h2>Heard something odd?</h2>
    <p>Pick who said it, then pick their phrase out of five. One guess each, and a miss costs a point.</p>
    <div class="grid">${v.others.map(p => h`<button data-x="who" data-v="${p.id}" style="--c:${p.color}">${face(p.critter, p.color, { head: true })}${p.name}</button>`)}</div>${v.others.length ? '' : h`<p class="dim">Nobody else is here yet.</p>`}`}</div></div>`;
  const callOut = () => { const c = S.call; return c.ask ? h`<h2>What was ${c.who}'s phrase?</h2><div class="list">${c.options.map(o => h`<button data-x="guess" data-v="${o}">${o}</button>`)}</div><button class="plain" data-x="uncall">Never mind</button>`
    : h`<h2>${c.late ? 'Too late' : c.already ? 'You already used your guess' : c.ok ? `You caught ${c.who}` : 'Nope'}</h2><p>${c.late ? `Somebody caught ${c.who} a second ago. No harm done.` : c.already ? `You get another go when ${c.who} has a new phrase.` : c.ok ? 'Three points. They get a new phrase.' : 'That wasn\'t it. Minus a point.'}</p><button class="go" data-x="uncall">Okay</button>`; };
  const HEAT = ['Family', 'Spicy', 'Raunchy', 'Unhinged'];
  const HOT = ['Clean enough for Grandma', 'Innuendo and bad behavior', 'Filthy. Send the kids to bed', 'You will not be able to look at each other'];
  const knobs = o => h`<h3>How wild?</h3><div class="seg heat">${HEAT.map((t, i) => h`<button data-h="heat" data-n="${i}" data-lvl="${i}" aria-pressed="${String(o.settings.heat === i)}">${t}</button>`)}</div><p class="dim">${HOT[o.settings.heat]}. It covers every game and every phrase.</p><h3>How long?</h3><div class="seg">${[['short', 'Quick'], ['full', 'Full']].map(([k, t]) => h`<button data-h="length" data-v="${k}" aria-pressed="${String(o.settings.length === k)}">${t}</button>`)}</div>`;
  // Two taps for anything that would hurt to hit by accident.
  const sure = (a, id, label, ask) => S.sure === a + id ? h`<button class="sure" data-h="${a}" data-v="${id}">${ask}</button>` : h`<button data-sure="${a}${id}">${label}</button>`;
  const hostSheet = () => { const o = v.host; return h`<div class="sheet" role="dialog" aria-label="Host menu"><div>${close}<h2>You're the host</h2>
    ${o.inGame ? h`<div class="grid">${o.over ? h`<button data-h="again">Play again</button>` : h`<button data-h="${v.paused ? 'resume' : 'pause'}">${v.paused ? 'Resume' : 'Pause'}</button><button data-h="skip">Skip ahead</button>`}${sure('menu', '', 'Back to the menu', 'End this game?')}</div>` : h`${knobs(o)}<h3>End of the night</h3><button class="wide" data-h="report" data-b="${o.report ? '' : '1'}">${o.report ? 'Hide the phrases' : 'Reveal everybody\'s phrases on the TV'}</button><button class="wide" data-h="newboard">Start the board over</button>`}
    <h3>People</h3><div class="list">${v.others.map(p => h`<div class="row" style="--c:${p.color}">${face(p.critter, p.color, { head: true })}<b>${p.name}</b><button data-h="host" data-v="${p.id}">Make host</button>${sure('kick', p.id, 'Remove', 'Sure?')}</div>`)}</div></div></div>`; };

  const pick = b => h`<h1 class="${b.title.length > 48 ? 'sm' : ''}">${b.a === 'vote' && b.title.includes('____') ? blankify(b.title) : b.title}</h1>${b.sub ? h`<p>${b.sub}</p>` : ''}<div class="list picks">${b.options.map(o => h`<button data-pick="${b.a}" data-v="${o.v}" data-num="${typeof o.v === 'number' ? 1 : ''}" style="--c:${o.color ?? 'var(--me)'}" aria-pressed="${String(b.chosen === o.v)}">${o.img ? h`<img src="${o.img}" alt="">` : ''}${o.critter ? face(o.critter, o.color, { head: true }) : ''}<b>${o.label}</b>${o.sub ? h`<span>${o.sub}</span>` : ''}</button>`)}</div>${b.chosen != null ? h`<p class="dim">Locked in. You can still change it.</p>` : ''}${file(b.you)}`;
  const file = (y, open) => y ? h`<details class="file" ${open ? 'open' : ''}><summary>${y.guilty ? 'Who you are' : 'What really happened'}</summary><p><b>${y.part}</b></p>${y.guilty ? h`<p>It was you. Fake it.</p>` : facts(y)}</details>` : '';
  const facts = y => h`<ul class="facts">${y.facts.map(f => h`<li>${f}</li>`)}</ul>`;
  const UI = {
    lobby: () => S.pick ? h`<h1>Who are you?</h1><div class="cast">${Object.keys(CAST).map(k => h`<button data-critter-pick="${k}" ${v.taken.includes(k) ? 'disabled' : ''} aria-pressed="${String(k === v.me.critter)}">${face(k, v.me.color, { mood: k === v.me.critter ? 'happy' : 'idle' })}<span>${CAST[k]}</span></button>`)}</div><button class="go stick" data-x="picked">That's me</button>`
      : h`<div class="me">${mine('happy', { up: S.hi })}<div><h1>${v.me.name}</h1><button class="chip" data-x="pick">Change character</button></div></div>
      ${v.host ? h`${v.me.pos ? '' : knobs(v.host)}<h3>What are we playing?</h3><div class="list games">${v.host.games.map(g => h`<button data-h="select" data-v="${g.id}" aria-pressed="${String(g.id === v.host.selected)}" style="--c:${g.color}">${ico(g.id)}<span><b>${g.title}</b><span>${g.tag}</span></span></button>`)}</div>${v.me.pos ? knobs(v.host) : ''}
        ${(g => h`<button class="go stick" data-h="start" ${v.host.count < g.min ? 'disabled' : ''}>${v.host.count < g.min ? `${g.title} needs ${g.min}. You have ${v.host.count}` : `Start ${g.title}`}</button>`)(v.host.games.find(g => g.id === v.host.selected))}`
      : h`<p class="say">You're in! The host picks the first game. While you wait, slip your phrase into conversation.</p><button class="go" data-x="phrase">Read my phrase</button>`}`,
    ready: b => h`<div class="mid"><h1 class="sign">${b.title}</h1><ol class="rules">${b.lines.map(l => h`<li>${l}</li>`)}</ol><button class="go" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'Waiting for the others' : 'Got it'}</button></div>`,
    wait: b => h`<div class="mid ${b.mood ?? ''}">${mine(b.mood === 'good' ? 'happy' : b.k?.startsWith('blackout') ? 'sad' : 'idle', { up: b.mood === 'good' })}<h1 class="${b.title.length > 60 ? 'sm' : ''}">${b.title}</h1>${b.sub ? h`<p>${b.sub}</p>` : ''}${file(b.you)}</div>`,
    bid: b => b.sent && !S.edit ? h`<div class="mid"><p class="lead">${b.bid == null ? 'You said' : 'Your price'}</p><h1 class="huge">${b.bid == null ? 'Never' : '$' + b.bid.toLocaleString('en-US')}</h1><p>${b.job}</p><button class="plain" data-x="edit">Change it</button></div>`
      : h`<h1 class="sm">${b.job}</h1><p class="amount ${S.bid ? '' : 'empty'}">$${S.bid ? Number(S.bid).toLocaleString('en-US') : '0'}</p>
        <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'].map(d => h`<button data-key="${d}">${d}</button>`)}<button data-key="del" aria-label="Delete">Del</button></div>
        <button class="go" data-x="bid" ${S.bid ? '' : 'disabled'}>That's my price</button><button class="plain" data-x="never">Not for any money</button>`,
    hand: b => {
      const sel = S.sel ?? [];
      if (b.played) return h`<div class="mid"><p class="lead">You played</p>${b.played.map(c => h`<div class="acard big">${c}</div>`)}<button class="plain" data-act="undo">Take it back</button></div>`;
      if (S.wild != null) return h`<h1 class="sm">${blankify(b.prompt)}</h1><textarea id="wild" maxlength="60" rows="3" placeholder="Write your own card" data-in="wild" data-k="w${b.k}"></textarea><button class="go" data-x="playwild">Play it</button><button class="plain" data-x="unwild">Back to my cards</button><p class="dim">You get one of these per game.</p>`;
      return h`${b.prompt ? h`<h1 class="sm">${blankify(b.prompt)}</h1>${b.need > 1 ? h`<p>Pick ${b.need}, in order.</p>` : ''}` : h`<h1 class="sm">${b.idle}</h1><p>Your cards:</p>`}
        <div class="hand">${b.cards.map(c => { const i = sel.indexOf(c); return h`<button class="acard" data-card="${c}" aria-pressed="${String(i >= 0)}" ${b.prompt ? '' : 'disabled'}>${c}${i >= 0 && b.need > 1 ? h`<i>${i + 1}</i>` : ''}</button>`; })}${b.prompt && b.wild && b.need === 1 ? h`<button class="acard wild" data-x="wild">Write your own</button>` : ''}</div>
        ${b.prompt ? h`<button class="go stick" data-x="play" ${sel.length === b.need ? '' : 'disabled'}>${sel.length === b.need ? 'Play it' : b.need > 1 ? `Pick ${b.need - sel.length} more` : 'Pick a card'}</button>` : ''}`;
    },
    pick,
    write: b => b.sent && !S.edit ? h`<div class="mid"><p class="lead">You said</p><h1>${b.text}</h1><button class="plain" data-x="edit">Change it</button></div>`
      : h`<h1 class="sm">${b.title}</h1><p>${b.sub}</p><textarea id="text" maxlength="${b.max}" rows="3" placeholder="${b.placeholder}" data-k="${b.k}"></textarea><button class="go" data-x="text">Send it</button>`,
    role: b => h`<div class="dossier ${b.you.guilty ? 'guilty' : ''}"><p class="lead">You are</p><h1>${b.you.part}</h1>${b.you.guilty ? h`<p class="stamp">It was you. Fake it.</p><p>${b.you.crime.replace(/^Someone/, 'You')}</p><p>Everybody else knows what happened that night. You don't. Listen hard and lie.</p>` : h`<p class="stamp">You didn't do it</p><p>You were there that night, and you remember:</p>${facts(b.you)}`}</div><button class="go stick" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'Waiting for the others' : 'I know who I am'}</button>`,
    ask: b => b.mine ? h`<div class="mid good"><p class="lead">Out loud, in character</p><h1>${b.ask}</h1><button class="go" data-act="ready" ${b.done ? 'disabled' : ''}>That's my answer</button></div>${file(b.you, true)}`
      : h`<h1 class="sm">${b.name} is up. Listen close</h1><p>${b.ask}</p><div class="grid gut"><button data-act="gut" data-v="ok" aria-pressed="${String(b.gut === 'ok')}">Checks out</button><button data-act="gut" data-v="fishy" aria-pressed="${String(b.gut === 'fishy')}">Fishy</button></div><p class="dim">Nobody sees this until the end.</p>${file(b.you)}`,
    talk: b => h`<div class="mid"><h1>Who's faking it?</h1><p>Compare answers out loud. Accuse somebody.</p><button class="go" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'Waiting for the others' : 'Ready to vote'}</button></div>${file(b.you)}`,
    plug: b => { S.at ??= performance.now(); const safe = b.safe - (performance.now() - S.at); if (safe > 0 && !S.tm) S.tm = setTimeout(draw, safe + 50);
      return h`<div class="mid plugged ${b.pulled ? 'out' : ''}"><button class="plug" data-act="plug" ${safe > 0 ? 'disabled' : ''} aria-pressed="${String(b.pulled)}"><i></i><span>${b.pulled ? 'Plug it back in' : 'Pull the plug'}</span></button><p>${safe > 0 ? 'Be nice for ten seconds.' : b.pulled ? 'More than half the room, and the lights go out.' : `Had enough of ${b.name}?`}</p></div>`; },
    photo: b => h`<h1 class="sm">Have you ever seen ${b.sight}?</h1>${b.src ? h`<img class="mine" src="${b.src}" alt="Your picture">` : ''}
      <label class="go file ${b.src ? 'quiet' : ''}">${S.busy ? 'Sending' : b.src ? 'Pick a different one' : 'Choose a picture'}<input type="file" accept="image/*" data-file data-own></label>${S.err ? h`<p class="err">${S.err}</p>` : ''}
      ${b.src ? h`<input id="cap" type="text" maxlength="50" placeholder="Add a caption" data-k="c${b.k}" autocomplete="off"><button class="plain" data-x="cap">${b.saved ? 'Caption saved' : 'Save the caption'}</button>` : h`${b.passed ? h`<p>You're sitting this one out. You can still change your mind.</p>` : h`<button class="plain" data-act="nope">I've got nothing</button>`}<p class="dim">Only the picture you choose leaves your phone. Location data is stripped, and it's deleted when the game ends.</p>`}`,
    recap: b => h`<div class="mid"><div class="pcard" data-tone="${b.i % 5}"><strong class="${(b.card?.big ?? '').length > 9 ? 'long' : ''}">${b.card?.big ?? 'Look up'}</strong><span>${b.card?.sub ?? ''}</span>${b.card?.job ? h`<em>${b.card.job}</em>` : ''}</div></div>`,
    final: b => h`<div class="mid ${b.won ? 'good' : ''}">${mine(b.won ? 'happy' : 'mad', { up: b.won, crown: b.won })}<h1>${b.line ?? (b.won ? 'You won' : `You finished ${b.place} of ${b.of}`)}</h1>${b.score != null ? h`<p class="huge">${b.score}</p>` : ''}${v.host ? h`<button class="go" data-h="again">Play again</button><button class="plain" data-h="menu">Pick another game</button>` : h`<p>The host picks what's next.</p>`}</div>`,
  };

  root.addEventListener('click', e => {
    sound.start(); const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset, b = v?.body; navigator.vibrate?.(8);
    if (d.emote) { conn.send({ t: 'emote', v: d.emote }); t.animate?.([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-26px) scale(1.5) rotate(12deg)' }, { transform: 'translateY(0) scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' }); return; }
    if (d.critterPick) { conn.send({ t: 'critter', v: d.critterPick }); return; }
    if (d.sure) { S.sure = d.sure; return draw(); }
    S.sure = null;
    if (d.h) { const x = d.n != null ? Number(d.n) : d.b != null ? !!d.b : d.v; conn.send({ t: 'host', a: d.h, v: x }); if (['menu', 'again', 'skip', 'resume', 'pause', 'report', 'host'].includes(d.h)) sheet = null; return draw(); }
    if (d.act) return void act(d.act, d.v);
    if (d.pick) return void act(d.pick, d.num ? Number(d.v) : d.v);
    if (d.key) { const c = S.bid ?? ''; const n = d.key === 'del' ? c.slice(0, -1) : (c + d.key).replace(/^0+/, ''); if (n.length <= 9) S.bid = n; return draw(); }
    if (d.card != null) { const s = S.sel ?? []; S.sel = s.includes(d.card) ? s.filter(x => x !== d.card) : b.need === 1 ? [d.card] : s.length < b.need ? [...s, d.card] : s; return draw(); }
    const X = {
      phrase() { sheet = 'phrase'; S.call = null; }, host() { sheet = 'host'; }, close() { sheet = null; peek = false; }, read() { onRead(fresh); fresh = null; },
      said() { conn.send({ t: 'phrase', a: 'said' }); }, unsaid() { conn.send({ t: 'phrase', a: 'unsaid' }); },
      who() { conn.send({ t: 'phrase', a: 'lineup', v: d.v }); }, guess() { conn.send({ t: 'phrase', a: 'call', v: { id: S.call.id, text: d.v } }); }, uncall() { S.call = null; },
      pick() { S.pick = true; }, picked() { S.pick = false; S.hi = true; }, edit() { S.edit = true; }, bid() { act('bid', Number(S.bid)); S.edit = false; }, never() { act('bid', null); S.edit = false; },
      play() { act('play', { cards: S.sel }); S.sel = null; }, wild() { S.wild = ''; }, unwild() { S.wild = null; },
      playwild() { const w = el.querySelector('#wild').value.trim(); if (w) { act('play', { wild: w }); S.wild = null; } },
      text() { const w = el.querySelector('#text').value.trim(); if (w) { act(b.a, w); S.edit = false; } },
      cap() { act('cap', el.querySelector('#cap').value); },
      leave() { conn.leave?.(); },
    };
    X[d.x]?.(); draw();
  });
  root.addEventListener('change', async e => {
    if (!e.target.matches?.('[data-file]')) return; const f = e.target.files?.[0]; if (!f) return; const k = K;
    S.busy = true; S.err = null; draw();
    try { const blob = await shrink(f); if (k !== K) return; await conn.photo(blob); } catch { S.err = 'That one didn\'t work. Try another picture.'; }
    S.busy = false; e.target.value = ''; draw();
  });
  // Half-typed answers and captions go along too, so running out of time doesn't lose them.
  let typed; root.addEventListener('input', e => { if (!['cap', 'text'].includes(e.target.id)) return; clearTimeout(typed); const x = e.target.value, k = K; typed = setTimeout(() => k === K && act('draft', x), 350); });
  // Hold to read, so nobody reads it over your shoulder. A key press works too.
  const hold = on => e => { if (on ? e.target.closest?.('[data-peek]') : peek) { if (on && e.type !== 'keydown') e.preventDefault?.(); peek = on; draw(); } };
  root.addEventListener('pointerdown', hold(true)); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(x, hold(false));
  root.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') hold(true)(e); if (e.key === 'Escape' && sheet) { sheet = null; draw(); } }); root.addEventListener('keyup', hold(false));
  root.addEventListener('contextmenu', e => { if (e.target.closest('[data-peek]')) e.preventDefault(); });

  return {
    view(nv, timer) {
      const k = nv.body.k; if (k !== K) { K = k; S = { call: S.call }; el.querySelector('.body')?.scrollTo?.(0, 0); if (v && ['bid', 'pick', 'role', 'hand', 'photo', 'write'].includes(nv.body.ui) && !nv.body.idle) navigator.vibrate?.(40); }
      if (nv.phrase.text !== v?.phrase.text && !wasRead(nv.phrase.text)) fresh = nv.phrase.text;
      v = nv; time.set(timer); draw();
    },
    msg(m) {
      if (m.t === 'lineup') { S.call = { ask: true, id: m.id, who: m.who, options: m.options }; sheet = 'phrase'; }
      else if (m.t === 'called') { S.call = { who: m.who, ok: m.ok, already: m.already, late: m.late }; sheet = 'phrase'; }
      else if (m.t === 'caught') { sound.play('caught'); navigator.vibrate?.([80, 60, 80]); }
      else if (m.t === 'bye') { gone = m.why; }
      draw();
    },
    state(up) { down = !up; draw(); },
  };
}

// Redraw the picture at a sane size. Drawing it again also leaves the location and camera details behind.
async function shrink(file, max = 1280) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no image')), 'image/jpeg', .8));
  } finally { URL.revokeObjectURL(url); }
}
