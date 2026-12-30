import { h, morph, clock, blankify } from './dom.js';
import { faces } from './faces.js';
import { clip } from './photo.js';
import { CAST, isMe } from './gfx/critters.js'; import { alias, SUIT_NAMES } from './names.js';
import { sound } from './sfx.js'; import { drive } from './faces.js';
const SUITS = SUIT_NAMES;

const face = (kind, color, o = {}) => h`<canvas class="face ${o.cls ?? ''}" data-critter="${kind}" data-color="${color}" data-mood="${o.mood ?? 'idle'}" ${o.head ? 'data-head' : ''} ${o.up ? 'data-up' : ''} ${o.crown ? 'data-crown' : ''} data-own aria-hidden="true"></canvas>`;
const fish = h`<canvas class="em" data-em="flop" data-own aria-hidden="true"></canvas>`;
const ico = id => h`<canvas class="ico" data-icon="${id}" data-own aria-hidden="true"></canvas>`;

export function mountPhone(root, conn, { onRead = () => {}, wasRead = () => false, onTurn = () => {} } = {}) {
  root.classList.add('phone');
  root.innerHTML = '<div class="screen"></div>';
  const el = root.firstChild; let v = null, S = {}, K = null, down = false, gone = null, sheet = null, peek = false, fresh = null, Y = {}, flash = null, downAt = 0, S0 = {}, skipped = -1e4; const bad = new Set(); let cab = null, asked = 0;
  const time = clock(root, (s, t) => { if (s === 1 && !t.paused) lastCall(); }); faces(root); const mine = (mood, o = {}) => face(v.me.critter, v.me.color, { mood, cls: 'big', ...o });
  const say = (text, ms = 3600) => { const f = flash = { text }; draw(); setTimeout(() => { if (flash === f) { flash = null; draw(); } }, ms); };
  const send = m => { const ok = conn.send(m); if (ok === false) say('That didn\'t go through. Hang on a second'); return ok !== false; };
  const act = (a, x) => send({ t: 'act', a, v: x });
  // One second left: whatever is picked or typed goes in, rather than nothing.
  const lastCall = () => { const b = v?.body; if (!b || v.paused || down) return; const typed = id => el.querySelector(id)?.value.trim();
    if (b.ui === 'bid' && S.bid && (!b.sent || S.edit)) { act('bid', Number(S.bid)); S.edit = false; }
    if (b.ui === 'hand' && b.prompt && !b.played) { if (S.wild != null && typed('#wild')) act('play', { wild: typed('#wild') }); else if (S.sel?.length === b.need) act('play', { cards: S.sel }); }
    if (b.ui === 'write' && (!b.sent || S.edit) && typed('#text')) { act(b.a, typed('#text')); S.edit = false; } };
  // Is this phone the one with something to do?
  const wants = b => !!b && ((b.ui === 'bid' && !b.sent) || (b.ui === 'pick' && b.chosen == null) || (b.ui === 'hand' && !!b.prompt && !b.played) || (b.ui === 'write' && !b.sent) || (b.ui === 'photo' && !b.src && !b.passed) || (b.ui === 'ask' && b.mine && !b.done) || (b.ui === 'mic' && !!b.done && !b.said) || (b.ui === 'dj' && !b.soon && !b.ready) || (b.ui === 'duel' && !b.sent));
  const people = a => a.length === 1 ? a[0] : a.length === 2 ? a.join(' and ') : `${a[0]} and ${a.length - 1} more`;
  // Every "you're done" screen says who it's waiting for.
  const hold = () => { const w = (v.waiting ?? []).filter(n => n !== v.me.name); return !v.waiting || down ? '' : h`<p class="dim who" role="status">${w.length ? `Waiting on ${people(w)}` : 'That\'s everybody. Here we go'}</p>`; };
  const draw = () => {
    if (gone) return morph(el, h`<main class="body mid"><h1>${gone.why}</h1>${gone.over ? h`<button class="go" data-x="fresh">Join a room</button>` : h`<button class="go" data-x="again">Play on this one instead</button>`}</main>`);
    if (!v) return;
    root.style.setProperty('--me', v.me.color); root.dataset.game = v.game ?? 'menu'; onTurn(!v.paused && wants(v.body));
    if (fresh) return morph(el, h`<main class="body mid reveal">${ico('phrase')}<p class="lead">Code Weird. Your secret phrase is</p><p class="phrase">${fresh}</p><p>It's yours for the rest of the day, games or no games. Slip it into conversation as often as you can, and log it here each time nobody notices.</p><button class="go" data-x="read">My lips are sealed</button></main>`);
    const b = v.body;
    morph(el, h`<header class="top"><button class="who-am-i" data-x="you" aria-label="You: name, character, leave">${face(v.me.critter, v.me.color, { head: true, cls: 'mini' })}<b>${v.me.name}</b></button><span class="secs" data-secs data-own></span>${v.rules ? h`<button class="q" data-x="rules" aria-label="How to play">?</button>` : ''}${v.host ? h`<button data-x="host">Host</button>` : ''}<button class="ph" data-x="phrase">Phrase${v.phrase.total ? h` <i>${v.phrase.total}</i>` : ''}</button><i class="barline"><i data-bar data-own></i></i></header>
      <p class="lost" role="status" ${down ? '' : 'hidden'}>Reconnecting</p>
      <main class="body" data-k="${b.k}">${UI[b.ui]?.(b) ?? UI.wait({ title: 'Eyes on the TV', k: b.k })}${v.flop && !throws(b) ? h`<button class="flopit" data-x="flop" aria-pressed="${String(v.flop === 2)}">${fish}${v.flop === 2 ? 'Thrown out. Tap to bring it back' : 'This one\'s a flop'}</button>` : ''}</main>${throws(b) ? h`<div class="throws" role="group" aria-label="Throw something at the TV">${[['haha', 'Laugh'], ['love', 'Heart'], ['wow', 'Shock'], ['star', 'Star'], ['tomato', 'Tomato']].map(([k, l]) => h`<button data-emote="${k}" aria-label="${l}"><canvas class="em" data-em="${k}" data-own aria-hidden="true"></canvas></button>`)}${v.flop ? h`<button class="fish" data-x="flop" aria-pressed="${String(v.flop === 2)}" aria-label="${v.flop === 2 ? 'Bring this prompt back' : 'This prompt is a flop'}">${fish}<span>${v.flop === 2 ? 'Undo' : 'Flop'}</span></button>` : ''}</div>` : ''}
      ${cover()}${sheet === 'phrase' ? phraseSheet() : sheet === 'host' && v.host ? hostSheet() : sheet === 'you' ? youSheet() : sheet === 'cast' ? castSheet() : sheet === 'facts' ? factSheet() : sheet === 'rules' && v.rules ? rulesSheet() : ''}${flash ? h`<p class="flash" role="status">${flash.text}</p>` : ''}`);
  };
  // A short blip only shows the bar at the top. Anything longer covers the screen and offers a way on.
  const cover = () => { const gap = down ? performance.now() - downAt : 0, off = navigator.onLine === false; if (!v.paused && gap < 2500) return '';
    const [t, p] = gap >= 2500 ? off ? ['No signal', 'This phone is offline. Turn on Wi-Fi or data, and you\'re back in by yourself. Your spot is saved.'] : ['Hang on', gap > 15000 ? 'Still trying. Your spot is saved. If this goes on, check your Wi-Fi or data.' : 'Getting back to the game. Your spot is saved.'] : { nap: ['Almost back', 'The game took a nap. It carries on as soon as the TV is back.'], tv: ['Paused', 'The TV dropped off. It\'ll pick up where it was.'], phones: ['Paused', 'Picking up again in a second.'] }[v.paused] ?? ['Paused', v.host ? 'Everybody\'s waiting for you.' : `Go get a drink. ${v.hostName || 'The host'} can start it again.`];
    return h`<div class="veil">${mine('sleep')}<h1>${t}</h1><p>${p}</p>${gap >= 2500 ? h`<button class="go" data-x="retry">Try again now</button>` : ''}${gap < 2500 && ['tv', 'nap'].includes(v.paused) ? h`<p class="dim">TV gone for good? Open ${location.host}/tv on another screen and type ${v.code}.</p>` : ''}${gap < 2500 && v.host && v.paused === 'host' ? h`<button class="go" data-h="resume">Resume</button>` : ''}${gap < 2500 && v.host && v.paused !== 'nap' && v.inGame ? sure('menu', '', 'End this game', 'End it for everybody?', 'plain') : ''}</div>`; };

  // Anybody who's only watching gets something to throw at the TV.
  const throws = b => ['wait', 'plug', 'final', 'recap', 'talk'].includes(b.ui) || (b.ui === 'lobby' && !v.host) || (b.sent && !S.edit) || b.ready || (b.ui === 'pick' && b.chosen != null) || (b.ui === 'hand' && !!b.played) || (b.ui === 'ask' && !b.mine);
  const close = h`<button class="x" data-x="close">Close</button>`;
  const phraseSheet = () => h`<div class="sheet" role="dialog" aria-label="Secret phrase"><div>${close}
    ${S.call ? callOut() : h`<h2 class="code">${ico('phrase')} Code Weird</h2><p>Your phrase for the day:</p>
    <button class="peek ${peek ? 'open' : ''}" data-peek>${peek ? v.phrase.text : 'Hold to read it'}</button>
    <button class="go" data-x="said" ${v.phrase.wait ? 'disabled' : ''}>${v.phrase.wait ? 'Logged. Wait a bit' : 'I said it, nobody noticed'}</button>
    ${v.phrase.wait ? h`<button class="plain" data-x="unsaid">Undo that one</button>` : ''}
    <p class="tally"><span><b>${v.phrase.used}</b>this phrase</span><span><b>${v.phrase.total}</b>all day</span><span><b>${v.phrase.catches}</b>people caught</span></p>
    <hr><h2>Heard something odd?</h2>
    <p>Pick who said it, then pick their phrase out of five. One guess each, and a miss costs a point.</p>
    <div class="grid">${v.others.map(p => h`<button data-x="who" data-v="${p.id}" style="--c:${p.color}">${face(p.critter, p.color, { head: true })}${p.name}</button>`)}</div>${v.others.length ? '' : h`<p class="dim">Nobody else is here yet. Once they join, they show up here.</p>`}`}</div></div>`;
  const callOut = () => { const c = S.call; return c.ask ? h`<h2>What was ${c.who}'s phrase?</h2><div class="list">${c.options.map(o => h`<button data-x="guess" data-v="${o}">${o}</button>`)}</div><button class="plain" data-x="uncall">Never mind</button>`
    : h`<h2>${c.late ? 'Too late' : c.already ? 'You already used your guess' : c.ok ? `You caught ${c.who}` : 'Nope'}</h2><p>${c.late ? `Somebody caught ${c.who} a second ago. No harm done.` : c.already ? `You get another go when ${c.who} has a new phrase.` : c.ok ? 'Three points. They get a new phrase.' : 'That wasn\'t it. Minus a point.'}</p><button class="go" data-x="uncall">Okay</button>`; };
  const HEAT = ['Family', 'Spicy', 'Raunchy', 'Unhinged'];
  const HOT = ['Clean enough for Grandma', 'Innuendo and bad behavior', 'Filthy. Send the kids to bed', 'You will not be able to look at each other'];
  const knobs = (o, lock) => h`<h3>How wild?</h3><div class="seg heat">${HEAT.map((t, i) => h`<button data-h="heat" data-n="${i}" data-lvl="${i}" ${lock ? 'disabled' : ''} aria-pressed="${String(o.settings.heat === i)}">${t}</button>`)}</div><p class="dim">${lock ? 'You can change this between games.' : `${HOT[o.settings.heat]}. It covers every game and every phrase.`}</p><h3>How long?</h3><div class="seg">${[['short', 'Quick'], ['full', 'Full']].map(([k, t]) => h`<button data-h="length" data-v="${k}" ${lock ? 'disabled' : ''} aria-pressed="${String(o.settings.length === k)}">${t}</button>`)}</div>`;
  // Two taps for anything that would hurt to hit by accident.
  const sure = (a, id, label, ask, cls = '') => Y.sure === a + id ? h`<button class="sure ${cls}" data-h="${a}" data-v="${id}">${ask}</button>` : h`<button class="${cls}" data-sure="${a}${id}">${label}</button>`;
  const startBtn = o => (g => h`<button class="go stick" data-h="start" ${o.count < g.min ? 'disabled' : ''}>${o.count < g.min ? `Needs ${g.min} players. You have ${o.count}` : `Start ${g.title}`}</button>`)(o.games.find(g => g.id === o.selected));
  const gameList = (o, cmd) => h`<div class="list games">${o.games.map(g => cmd === 'switch' && Y.sure === 'switch' + g.id ? h`<button class="sure" data-h="switch" data-v="${g.id}" style="--c:${g.color}">${ico(g.id)}<span><b>End this one and play ${g.title}?</b></span></button>` : h`<button ${cmd === 'switch' ? h`data-sure="switch${g.id}"` : h`data-h="select"`} data-v="${g.id}" aria-pressed="${String(g.id === o.selected)}" style="--c:${g.color}">${ico(g.id)}<span><b>${g.title}</b><span>${g.tag}</span></span></button>`)}</div>`;
  const hostSheet = () => { const o = v.host, live = o.inGame && !o.over; return h`<div class="sheet" role="dialog" aria-label="Host menu"><div>${close}<h2>You're the host</h2>
    ${Y.swap && o.inGame ? h`<p>Pick what to play next. ${live ? 'The game that\'s on ends without a winner.' : ''}</p>${gameList(o, 'switch')}<button class="plain" data-x="swap">Never mind</button>` : h`${o.inGame ? h`<div class="grid">${o.over ? h`<button data-h="again">Play again</button><button data-h="menu">Back to the menu</button>` : h`<button data-h="${v.paused ? 'resume' : 'pause'}" ${v.paused && v.paused !== 'host' ? 'disabled' : ''}>${v.paused ? 'Resume' : 'Pause'}</button><button data-h="skip">${o.skip || 'Skip ahead'}</button>${sure('restart', '', 'Start this game over', 'Start over for sure?')}${sure('menu', '', 'End this game', 'End it for everybody?')}`}<button data-x="swap">Switch to another game</button></div>${v.paused && v.paused !== 'host' ? h`<p class="dim">It carries on by itself once the ${v.paused === 'phones' ? 'phones are' : 'TV is'} back.</p>` : ''}` : o.count < 3 ? h`<p class="dim">Every game needs at least 3 players. You have ${o.count}, so get somebody to scan the TV.</p>` : ''}
    <h3>People</h3><div class="list folks">${v.others.map(p => h`<div class="row" style="--c:${p.color}">${face(p.critter, p.color, { head: true })}<b>${p.name}${p.here ? '' : h` <span>phone's away</span>`}</b>${Y.who === p.id ? '' : h`<button data-x="folk" data-v="${p.id}">Manage</button>`}${Y.who === p.id ? h`<div class="pair"><button data-h="host" data-v="${p.id}" ${p.here ? '' : 'disabled'}>Make host</button>${sure('kick', p.id, 'Remove', 'Remove for sure?')}</div>` : ''}</div>`)}</div>${v.others.length ? '' : h`<p class="dim">Nobody else is here yet.</p>`}
    ${knobs(o, live)}${o.inGame && !o.over ? '' : o.finale ? h`<h3>End of the night</h3><button class="wide" data-h="awards">${o.shown ? 'Do the awards show again' : 'Start the awards show'}</button>` : ''}${o.inGame ? '' : h`${o.finale ? '' : h`<h3>End of the night</h3>`}<button class="wide" data-h="report" data-b="${o.report ? '' : '1'}">${o.report ? 'Hide the phrases' : 'Reveal everybody\'s phrases on the TV'}</button>${sure('newboard', '', 'Start the board over', 'Back to GO, and wins back to zero?', 'wide')}`}`}</div></div>`; };
  const youSheet = () => h`<div class="sheet" role="dialog" aria-label="You"><div>${close}<h2>${Y.leave ? 'Leave the room?' : 'You'}</h2>
    ${Y.leave ? h`<p>Your seat, your wins and your phrase go away. The others keep playing.</p><button class="go sure" data-x="leave">Leave for good</button><button class="go quiet" data-x="stay">Stay</button>` : h`<label class="nm">Your name<span><input id="nm" maxlength="12" autocomplete="off" value="${v.me.name}"><button data-x="rename">Save</button></span></label>${Y.err ? h`<p class="err" role="alert">${Y.err}</p>` : ''}
    <button class="wide" data-x="pick">${face(v.me.critter, v.me.color, { head: true })}Change character</button><button class="wide" data-x="facts">Your answers</button>${self() ? '' : h`<button class="wide" data-x="story" aria-expanded="${String(!!Y.story)}">${Y.story ? 'Close the file' : `Read ${CAST[v.me.critter] || 'your character'}'s file`}</button>${Y.story ? story() : ''}`}${v.rules ? h`<button class="wide" data-x="rules">How to play this game</button>` : ''}
    ${conn.share && (conn.seats?.() ?? 1) < 3 ? h`<button class="wide" data-x="share">Add a player on this phone</button><p class="dim">For somebody without a phone of their own. You pass it back and forth.</p>` : ''}
    <button class="wide" data-x="quiet" aria-pressed="${String(!!v.me.quiet)}">${v.me.quiet ? 'Call on me again' : 'Don\'t call on me to talk'}</button><button class="wide" data-x="outs">Leave the room</button><p class="dim">Room ${v.code}. Closing this page keeps your seat, so you can come right back.</p>`}</div></div>`;
  const rulesSheet = () => h`<div class="sheet" role="dialog" aria-label="How to play"><div>${close}<h2>${v.rules.title}</h2><ol class="rules">${v.rules.lines.map(l => h`<li>${l}</li>`)}</ol><p>All night long, slip your secret phrase into conversation, and listen for everybody else's.</p><button class="go" data-x="close">Got it</button></div></div>`;
  const story = () => { const w = alias(v.me.critter, v.heat); return w ? h`<div class="story" tabindex="0" data-k="st${v.me.critter}"><p>${w.file}</p></div>` : ''; };
  const self = () => isMe(v.me.critter);
  // What you told the game about yourself. Only you can see or change this list.
  const factSheet = () => h`<div class="sheet" role="dialog" aria-label="Your answers"><div>${close}<h2>Your answers</h2><p>These turn up in the games, with your name on them. Change one, or clear it and it's gone.</p>${(Y.list ?? []).map(f => { const [a, z] = f.text.split('____'); return h`<label class="fact" data-k="f${f.key}">${a}<span><input data-fact="${f.key}" maxlength="40" value="${f.x}" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button data-x="fact" data-v="${f.key}">Save</button></span>${z?.trim() ?? ''}</label>${Y.fk === f.key ? h`<p class="${Y.ferr ? 'err' : 'dim'}" role="status">${Y.ferr ?? 'Saved'}</p>` : ''}`; })}${Y.list ? '' : h`<p class="dim">Getting them.</p>`}</div></div>`;
  // Three quick ones while everybody's getting settled. Always skippable, never in the way of a game.
  const quiz = q => !q ? '' : q.kind === 'ask' ? h`<section class="quiz" data-k="q${q.key}" aria-label="Quick question"><p class="lead">About you, ${q.i} of ${q.of}</p><h2>${blankify(q.text)}</h2><input id="quiz" maxlength="34" placeholder="${q.eg}" autocomplete="off" autocapitalize="off" enterkeyhint="send" aria-label="${q.text.replace('____', 'blank')}">${S.qerr ? h`<p class="err" role="alert">${S.qerr}</p>` : ''}<div class="pair"><button class="go" data-x="quiz">Put it in</button><button class="plain" data-x="qskip">Skip</button></div><p class="dim">It shows up in the games tonight, with your name on it. ${q.i === 1 ? h`<button class="link" data-x="qstop">Don't ask me these</button>` : ''}</p></section>`
    : h`<section class="quiz" data-k="q${q.key}" aria-label="Quick vote"><p class="lead">Quick vote, ${q.i} of ${q.of}</p><h2>${q.text}</h2><div class="heads">${q.faces.map(p => h`<button data-x="qwho" data-v="${p.id}">${face(p.critter, p.color, { head: true })}<span>${p.name}</span></button>`)}</div><button class="plain" data-x="qskip">Skip</button><p class="dim">Nobody sees who you picked.</p></section>`;
  const castSheet = () => h`<div class="sheet full" role="dialog" aria-label="Pick a character"><div><div class="big-one">${face(v.me.critter, v.me.color, { mood: 'happy' })}<div><h2>${self() ? v.me.name : CAST[v.me.critter] || 'You'}</h2>${self() ? h`<p class="dim">Pick a costume, or tap an animal to be that instead.</p>` : ''}${alias(v.me.critter, v.heat) ? h`<p class="rap">${alias(v.me.critter, v.heat).line}</p>` : ''}${self() ? '' : h`<button class="openfile" data-x="story" aria-expanded="${String(!!Y.story)}">${Y.story ? 'Close the file' : 'Read the file'}</button>`}</div></div>${self() ? h`<div class="suits" role="group" aria-label="Costume">${Object.keys(SUITS).map(k => h`<button data-suit="${k}" aria-pressed="${String(v.me.suit === k)}" aria-label="${SUITS[k] ?? k}">${face(v.me.critter.replace(/^me:\w+/, 'me:' + k), v.me.color, { head: true })}</button>`)}</div><button class="wide" data-x="booth">Take a new selfie</button>` : h`<button class="wide self" data-x="booth">${face('me:shark:', v.me.color, { head: true })}<span><b>Be yourself</b>Take a selfie and put your face on one</span></button>`}${Y.story && !self() ? story() : h`<p class="dim tip">${self() ? '' : 'Or tap somebody to be them. The faded ones are taken.'}</p>`}
    <div class="cast">${Object.keys(CAST).map(k => h`<button data-critter-pick="${k}" ${v.taken.includes(k) ? 'disabled' : ''} aria-pressed="${String(k === v.me.critter)}">${face(k, v.me.color, { head: true })}<span><b>${CAST[k]}</b>${alias(k, v.heat)?.line ?? ''}</span></button>`)}</div><button class="go" data-x="picked">That's me</button></div></div>`;

  const pic = (src, cls = '') => bad.has(src) ? h`<div class="nopic ${cls}">This picture didn't load</div>` : h`<img class="${cls}" src="${src}" alt="">`;
  const tight = b => b.cols === 2 ? 'two' : b.options.length > 6 && b.options.every(o => !o.sub && !o.img && String(o.label).length <= 14) ? 'two' : b.options.length > 4 && b.options.every(o => o.img) ? 'two pics' : '';
  const pick = b => h`<h1 class="${b.title.length > 48 ? 'sm' : ''}">${b.a === 'vote' && b.title.includes('____') ? blankify(b.title) : b.title}</h1>${b.sub ? h`<p>${b.sub}</p>` : ''}<div class="list picks ${tight(b)}">${b.options.map(o => h`<button data-pick="${b.a}" data-v="${o.v}" data-num="${typeof o.v === 'number' ? 1 : ''}" style="--c:${o.color ?? 'var(--me)'}" aria-pressed="${String(b.chosen === o.v)}">${o.img ? pic(o.img) : ''}${o.critter ? face(o.critter, o.color, { head: true }) : ''}<b class="${tight(b) === 'two' && /\S{10}/.test(o.label) ? 'long' : ''}">${o.label}</b>${o.sub ? h`<span>${o.sub}</span>` : ''}</button>`)}</div>${b.chosen != null ? h`<p class="dim">Locked in. You can still change it.</p>${hold()}` : ''}${b.more ? h`<button class="wide" data-act="${b.more.a}">${b.more.label}</button>` : ''}${b.out && b.chosen == null ? h`<button class="plain" data-pick="${b.out.a}" data-v="${b.out.v}">${b.out.label}</button>` : ''}${file(b.you)}`;
  const file = (y, open) => y ? h`<details class="file" ${open ? 'open' : ''}><summary>${y.guilty ? 'Who you are' : 'What really happened'}</summary><p><b>${y.part}</b></p>${y.guilty ? h`<p>It was you. Fake it.</p>` : facts(y)}</details>` : '';
  const facts = y => h`<ul class="facts">${y.facts.map(f => h`<li>${f}</li>`)}</ul>`;
  const UI = {
    lobby: b => h`<div class="me">${mine('happy', { up: S.hi })}<div><h1>${v.me.name}</h1><div class="chips">${self() ? '' : h`<button class="chip hot" data-x="booth">Be yourself</button>`}<button class="chip" data-x="pick">${self() ? 'Change costume' : 'Change character'}</button></div></div></div>${quiz(b.quiz)}
      ${v.host ? h`${v.me.pos ? '' : knobs(v.host)}<h3>What are we playing?</h3>${gameList(v.host)}${v.me.pos ? knobs(v.host) : ''}${v.host.finale ? h`<button class="wide show" data-h="awards">${v.host.shown ? 'Do the awards show again' : 'Last game done? Start the awards show'}</button>` : ''}${startBtn(v.host)}`
      : h`<p class="say">You're in! ${v.hostName || 'The host'} picks the ${v.me.pos ? 'next' : 'first'} game. While you wait, slip your phrase into conversation.</p><button class="go" data-x="phrase">Read my phrase</button>`}`,
    ready: b => h`<div class="mid"><h1 class="sign">${b.title}</h1><ol class="rules">${b.lines.map(l => h`<li>${l}</li>`)}</ol><button class="go" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'You\'re ready' : 'Got it'}</button>${b.ready ? hold() : ''}${v.host ? h`<button class="plain" data-h="skip">Everybody knows this. Start now</button>` : ''}</div>`,
    wait: b => h`<div class="mid ${b.mood ?? ''}">${mine(b.mood === 'good' ? 'happy' : b.k?.startsWith('blackout') ? 'sad' : 'idle', { up: b.mood === 'good' })}<h1 class="${b.title.length > 60 ? 'sm' : ''}">${b.title}</h1>${b.sub ? h`<p>${b.sub}</p>` : ''}${b.k?.startsWith('late') ? h`<button class="plain" data-x="phrase">Read my phrase</button>${quiz(b.quiz)}` : ''}${v.waiting?.length && !b.k?.startsWith('late') ? hold() : ''}${file(b.you)}</div>`,
    bid: b => b.sent && !S.edit ? h`<div class="mid"><p class="lead">${b.bid == null ? 'You said' : 'Your price'}</p><h1 class="huge">${b.bid == null ? 'Never' : '$' + b.bid.toLocaleString('en-US')}</h1><p>${b.job}</p><button class="plain" data-x="edit">Change it</button>${hold()}</div>`
      : h`<h1 class="sm">${b.job}</h1>${b.note ? h`<p class="dim thx">${b.note}</p>` : ''}<p class="amount ${S.bid ? '' : 'empty'} ${(S.bid ?? '').length > 6 ? 'long' : ''}">$${S.bid ? Number(S.bid).toLocaleString('en-US') : '0'}</p>
        <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'].map(d => h`<button data-key="${d}">${d}</button>`)}<button data-key="del" aria-label="Delete">Del</button></div>
        <button class="go" data-x="bid" ${S.bid ? '' : 'disabled'}>That's my price</button><button class="plain" data-x="never">Not for any money</button>`,
    hand: b => {
      const sel = S.sel ?? [];
      if (b.played) return h`<div class="mid"><p class="lead">You played</p>${b.played.map(c => h`<div class="acard big">${c}</div>`)}<button class="plain" data-act="undo">Take it back</button>${hold()}</div>`;
      if (S.wild != null) return h`<h1 class="sm">${blankify(b.prompt)}</h1><textarea id="wild" enterkeyhint="done" maxlength="60" rows="3" placeholder="Write your own card" data-in="wild" data-k="w${b.k}"></textarea><p class="dim count" data-k="n${b.k}" data-count="60" data-own>0 of 60</p><button class="go" data-x="playwild">Play it</button><button class="plain" data-x="unwild">Back to my cards</button><p class="dim">You get one of these per game.</p>`;
      return h`${b.prompt ? h`<h1 class="sm">${blankify(b.prompt)}</h1>${b.need > 1 ? h`<p>Pick ${b.need}, in order.</p>` : ''}` : h`<h1 class="sm">${b.idle}</h1><p>Your cards:</p>`}
        <div class="hand">${b.cards.map(c => { const i = sel.indexOf(c); return h`<button class="acard" data-card="${c}" aria-pressed="${String(i >= 0)}" ${b.prompt ? '' : 'disabled'}>${c}${i >= 0 && b.need > 1 ? h`<i>${i + 1}</i>` : ''}</button>`; })}${b.prompt && b.wild && b.need === 1 ? h`<button class="acard wild" data-x="wild">Write your own</button>` : ''}</div>
        ${b.prompt ? h`<button class="go stick" data-x="play" ${sel.length === b.need ? '' : 'disabled'}>${sel.length === b.need ? 'Play it' : b.need > 1 ? `Pick ${b.need - sel.length} more` : 'Pick a card'}</button>` : ''}`;
    },
    pick,
    write: b => b.sent && !S.edit ? h`<div class="mid"><p class="lead">You said</p><h1>${b.text}</h1><button class="plain" data-x="edit">Change it</button>${hold()}</div>`
      : h`<h1 class="sm">${b.title}</h1><p>${b.sub}</p><textarea id="text" enterkeyhint="done" maxlength="${b.max}" rows="3" placeholder="${b.placeholder}" data-k="${b.k}">${b.text ?? ''}</textarea><p class="dim count" data-k="n${b.k}" data-count="${b.max}" data-own>0 of ${b.max}</p><button class="go" data-x="text">Send it</button>`,
    role: b => b.you.jury ? h`<div class="dossier"><p class="lead">This time</p><h1>You're on the jury</h1><p class="stamp">You know what happened</p><p>One of the suspects doesn't. Listen for whoever is making it up, then vote. This is the truth:</p>${facts(b.you)}</div><button class="go stick" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'You\'re ready' : 'Got it'}</button>${b.ready ? hold() : ''}` : h`<div class="dossier ${b.you.guilty ? 'guilty' : ''}"><p class="lead">You are</p><h1>${b.you.part}</h1>${b.you.guilty ? h`<p class="stamp">It was you. Fake it.</p><p>${b.you.crime.replace(/^Someone/, 'You')}</p><p>Everybody else knows what happened that night. You don't. Listen hard and lie.</p>` : h`<p class="stamp">You didn't do it</p><p>You were there that night, and you remember:</p>${facts(b.you)}`}</div><button class="go stick" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'You\'re ready' : 'I know who I am'}</button>${b.ready ? hold() : ''}`,
    ask: b => b.mine ? h`<div class="mid good"><p class="lead">Out loud, in character</p><h1>${b.ask}</h1><button class="go" data-act="ready" ${b.done ? 'disabled' : ''}>${b.done ? 'Nice. Next' : 'That\'s my answer'}</button></div>${file(b.you, true)}`
      : h`<h1 class="sm">${b.name} is up. Listen close</h1><p>${b.ask}</p><div class="grid gut"><button data-act="gut" data-v="ok" aria-pressed="${String(b.gut === 'ok')}">Checks out</button><button data-act="gut" data-v="fishy" aria-pressed="${String(b.gut === 'fishy')}">Fishy</button></div><p class="dim">Nobody sees this until the end.</p>${file(b.you)}`,
    talk: b => h`<div class="mid"><h1>Who's faking it?</h1><p>Compare answers out loud. Accuse somebody.</p><button class="go" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'You\'re ready' : 'Ready to vote'}</button>${b.ready ? hold() : ''}</div>${file(b.you)}`,
    plug: b => { S.at ??= performance.now(); const safe = b.safe - (performance.now() - S.at); if (safe > 0 && !S.tm) S.tm = setTimeout(draw, safe + 50);
      return h`<div class="mid plugged ${b.pulled ? 'out' : ''}"><button class="plug" data-act="plug" ${safe > 0 ? 'disabled' : ''} aria-pressed="${String(b.pulled)}"><i></i><span>${b.pulled ? 'Plug it back in' : 'Pull the plug'}</span></button><p>${safe > 0 ? 'Be nice for ten seconds.' : b.pulled ? 'More than half the room, and the lights go out.' : `Had enough of ${b.name}?`}</p></div>`; },
    // Somebody has to say something out loud, and this is what.
    mic: b => h`<div class="mid good mic"><p class="lead">${b.title}</p><h1 class="${b.text.length > 110 ? 'sm' : ''}">${b.text}</h1>${b.how ? h`<p class="how">${b.how}</p>` : ''}${b.note ? h`<p>${b.note}</p>` : ''}${b.done ? h`<button class="go" data-act="said" ${b.said ? 'disabled' : ''}>${b.said ? 'Nice' : b.done}</button>` : ''}${b.hand && !b.said ? h`<button class="plain" data-act="pass">Hand it to somebody else</button>` : ''}</div>`,
    dj: b => h`<div class="mid good mic"><p class="lead">You're the DJ</p><h1>${b.title}</h1><p>by ${b.artist}</p><p>${b.soon ? 'Find it on this phone and turn it all the way up.' : `Press play once ${b.name} ${/ and /.test(b.name) ? 'are' : 'is'} standing.`}</p><a class="go quiet" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${b.title} ${b.artist}${b.sing ? ' karaoke' : ''}`)}">Find it on YouTube</a>${b.soon ? '' : h`<button class="go" data-act="ready" ${b.ready ? 'disabled' : ''}>${b.ready ? 'Here we go' : 'It\'s playing'}</button><button class="plain" data-act="ready" ${b.ready ? 'disabled' : ''}>No music. They'll do it without</button>`}</div>`,
    photo: b => h`<h1 class="sm">Have you ever seen ${b.sight}?</h1><div class="slot">${b.src ? pic(b.src, 'mine') : ''}</div>
      ${S.busy ? h`<div class="sending" role="status"><p>${S.part == null ? 'Getting your picture ready' : `Sending, ${Math.round(S.part * 100)}%`}</p><i><i style="width:${Math.round((S.part ?? 0) * 100)}%"></i></i></div>` : h`<label class="go file ${b.src ? 'quiet' : ''}">${b.src ? 'Pick a different one' : 'Choose a picture'}<input type="file" accept="image/*" data-file data-own></label>`}<div class="slot">${S.err ? h`<p class="err" role="alert">${S.err}</p>${S.blob ? h`<button class="go" data-x="resend">Send it again</button>` : ''}` : ''}</div>
      ${b.src ? h`<input id="cap" type="text" maxlength="50" placeholder="Add a caption" data-k="c${b.k}" autocomplete="off"><button class="plain" data-x="cap">${b.saved ? 'Caption saved' : 'Save the caption'}</button>${b.saved ? hold() : ''}<label class="tick"><input type="checkbox" data-ownpic data-own ${b.own ? '' : 'checked'}><span>If it wins, show it again at the awards tonight</span></label>` : h`${b.passed ? h`<p>You're sitting this one out. You can still change your mind.</p>${hold()}` : h`<button class="plain" data-act="nope">Skip this one</button>`}<p class="dim">Only the picture you choose leaves your phone. Location data is stripped. It's deleted when the game ends. If it wins, it can come back once at the awards tonight, and then it's deleted.</p>`}`,
    recap: b => h`<div class="mid"><div class="pcard" data-tone="${b.i % 5}"><strong class="${(b.card?.big ?? '').length > 9 ? 'long' : ''}">${b.card?.big ?? 'Look up'}</strong><span>${b.card?.sub ?? ''}</span>${b.card?.job ? h`<em>${b.card.job}</em>` : ''}</div></div>`,
    final: b => h`<div class="mid ${b.won ? 'good' : ''}">${mine(b.won ? 'happy' : 'mad', { up: b.won, crown: b.won })}<h1>${b.line ?? (b.won ? 'You won' : `You finished ${b.place} of ${b.of}`)}</h1>${b.score != null ? h`<p class="huge">${b.score}</p>` : ''}${v.host ? h`<button class="go" data-h="menu">Pick the next game</button>${v.host.finale ? h`<button class="wide" data-h="awards">That was the last one. Start the awards</button>` : ''}<button class="plain" data-h="again">Play this one again</button>` : h`<p>${v.hostName || 'The host'} picks what's next.</p>`}</div>`,
  };

  // ---- duels: each one is a single thing to do, timed on this phone so a slow connection costs nobody ----
  UI.duel = b => {
    S.t0 ??= performance.now(); const t = performance.now() - S.t0, wake = ms => { S.wk ??= {}; if (!S.wk[ms]) { S.wk[ms] = 1; const k = K; setTimeout(() => { if (k === K) draw(); }, Math.max(0, ms - t) + 5); } };
    if (b.sent || S.hit) return h`<div class="mid good">${mine('happy')}<h1>${S.hit ?? 'Locked in'}</h1><p>You against ${b.foes}. Look up.</p></div>`;
    const head = h`<p class="lead">You against ${b.foes}</p>`, G = DUEL[b.k2]; return G ? h`<div class="duel ${b.k2}">${head}${G(b, t, wake)}</div>` : UI.wait({ title: b.title, sub: b.line, k: b.k });
  };
  const DUEL = {
    five: () => h`<h1>Stop it at exactly 5</h1><p class="huge" data-five data-own>0.0</p><button class="big stop" data-x="d5" data-fast>Stop</button>`,
    quick: (b, t, wake) => { wake(b.wait); const on = t >= b.wait; if (on) S.t1 ??= performance.now(); return h`<button class="big full ${on ? 'on' : ''}" data-x="dquick" data-fast>${on ? 'Now!' : 'Wait for green'}</button>`; },
    chicken: () => h`<h1>Brake at the last second</h1><canvas class="cliff" data-cliff data-own aria-hidden="true"></canvas><button class="big stop" data-x="dbrake" data-fast>Brake</button>`,
    split: (b, t, wake) => { wake(b.hold); return t < b.hold ? h`<h1>Talk it out</h1><p>Tell ${b.foes} what you're going to pick. You can lie.</p><p class="dim">The buttons show up in a second.</p>` : h`<h1>Pick in secret</h1><div class="nums rps"><button data-x="dpick" data-v="split">Split</button><button data-x="dpick" data-v="steal">Steal</button></div><p class="dim">Steal from a splitter and they go back two. Both steal, and you both do.</p>`; },
  };
  setInterval(() => { const e = el.querySelector('[data-five]'); if (e && S.t0 != null) { const t = (performance.now() - S.t0) / 1000; e.textContent = t < 2 ? t.toFixed(1) : '?'; } const q = el.querySelector('[data-cliff]'); if (q && S.t0 != null && v?.body?.edge) drive(q, (performance.now() - S.t0) / v.body.edge, v.me.critter, v.me.color); }, 33);
  const hit = (x, line) => { if (act('duel', x)) { S.hit = line ?? 'Locked in'; navigator.vibrate?.(30); } };
  // The picture you take home: made here, on your own phone.
  UI.keep = b => {
    if (!S.kp) { S.kp = 1; const k = K; import('./keep.js').then(m => m.keepsake(v.me, b)).then(x => { if (k !== K) return; S.kb = x; S.ku = URL.createObjectURL(x); draw(); }).catch(() => { if (k === K) { S.kp = 2; draw(); } }); }
    const can = (() => { try { return !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }); } catch { return false; } })();
    return h`<div class="mid good">${S.ku ? h`<img class="keepsake" src="${S.ku}" alt="Your night: ${b.titles.join(', ')}">${can ? h`<button class="go" data-x="keep">Save or share it</button>` : h`<a class="go" href="${S.ku}" download="shenanigans.jpg">Save it</a>`}<p class="dim">Yours to keep. ${self() ? 'Your face is on this one and nowhere else once the room closes.' : 'Nothing else from tonight is kept.'}</p>` : S.kp === 2 ? h`${mine('happy', { up: true })}<h1>${b.titles.join('. ')}</h1>${b.facts.map(f => h`<p>${f}</p>`)}` : h`${mine('happy', { up: true })}<h1>Printing your picture</h1>`}${v.host ? h`<button class="plain" data-h="menu">Back to the games</button>` : ''}</div>`;
  };
  const booth = async () => {
    if (cab) return; say('Opening the booth', 1500); let B; try { B = await import('./selfie/booth.js'); } catch { return say('The booth didn\'t load. Check your signal and try again'); } if (cab || gone) return; shut(); draw();
    const bye = () => { cab?.stop(); cab = null; draw(); }; cab = B.booth(root, { color: v.me.color, suit: v.me.suit ?? undefined, close: bye, animal: () => { bye(); sheet = 'cast'; draw(); }, keep: async (blob, suit) => { await conn.face(blob, suit); bye(); say('That\'s you, all night'); } });
  };
  const shut = () => { sheet = null; peek = false; Y = {}; };
  root.addEventListener('click', e => {
    sound.start(); const t = e.target.closest('button'); if (!t || t.disabled) return; const d = t.dataset, b = v?.body; navigator.vibrate?.(8);
    if (d.emote) { send({ t: 'emote', v: d.emote }); t.animate?.([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-26px) scale(1.5) rotate(12deg)' }, { transform: 'translateY(0) scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' }); return; }
    if (d.critterPick) { if (send({ t: 'critter', v: d.critterPick })) conn.noFace?.(); return; }
    if (d.suit) { send({ t: 'face', a: 'suit', v: d.suit }); return; }
    if (d.sure) { Y.sure = d.sure; return draw(); }
    Y.sure = null;
    if (d.h) { const x = d.n != null ? Number(d.n) : d.b != null ? !!d.b : d.v; if (d.h === 'skip') skipped = performance.now(); send({ t: 'host', a: d.h, v: x }); if (['menu', 'again', 'restart', 'switch', 'skip', 'resume', 'pause', 'report', 'host', 'newboard', 'awards'].includes(d.h)) shut(); return draw(); }
    if (d.act) return void act(d.act, d.v);
    if (d.pick) return void act(d.pick, d.num ? Number(d.v) : d.v);
    if (d.key) { const c = S.bid ?? ''; const n = d.key === 'del' ? c.slice(0, -1) : (c + d.key).replace(/^0+/, ''); if (n.length <= 9) S.bid = n; return draw(); }
    if (d.card != null) { const s = S.sel ?? []; S.sel = s.includes(d.card) ? s.filter(x => x !== d.card) : b.need === 1 ? [d.card] : s.length < b.need ? [...s, d.card] : s; return draw(); }
    const X = {
      phrase() { sheet = 'phrase'; S.call = null; }, host() { Y = {}; sheet = 'host'; }, you() { Y = {}; sheet = 'you'; }, rules() { sheet = 'rules'; }, close() { shut(); }, read() { onRead(fresh); fresh = null; },
      said() { conn.send({ t: 'phrase', a: 'said' }); }, unsaid() { conn.send({ t: 'phrase', a: 'unsaid' }); },
      who() { conn.send({ t: 'phrase', a: 'lineup', v: d.v }); }, guess() { conn.send({ t: 'phrase', a: 'call', v: { id: S.call.id, text: d.v } }); }, uncall() { S.call = null; },
      pick() { sheet = 'cast'; }, story() { Y.story = !Y.story; }, picked() { sheet = null; S.hi = true; }, swap() { Y.swap = !Y.swap; }, folk() { Y.who = d.v; }, outs() { Y.leave = true; }, stay() { Y.leave = false; }, quiet() { send({ t: 'quiet', v: !v.me.quiet }); }, rename() { const n = el.querySelector('#nm').value; Y.err = null; send({ t: 'rename', v: n }); }, share() { shut(); conn.share?.(); }, retry() { conn.retry?.(); }, again() { conn.again?.(); }, fresh() { (conn.fresh ?? conn.leave)?.(); }, resend() { upload(S.blob, K); }, edit() { S.edit = true; }, bid() { act('bid', Number(S.bid)); S.edit = false; }, never() { act('bid', null); S.edit = false; },
      play() { act('play', { cards: S.sel }); S.sel = null; }, wild() { S.wild = ''; }, unwild() { S.wild = null; },
      playwild() { const w = el.querySelector('#wild').value.trim(); if (w) { act('play', { wild: w }); S.wild = null; } },
      text() { const w = el.querySelector('#text').value.trim(); if (w) { act(b.a, w); S.edit = false; } },
      cap() { act('cap', el.querySelector('#cap').value); }, flop() { if (send({ t: 'flop' }) && v.flop === 1) say('Gone. You won\'t see that one again tonight', 2600); },
      booth, facts() { Y.list = null; Y.fk = null; sheet = 'facts'; send({ t: 'facts', a: 'get' }); }, fact() { Y.fk = null; send({ t: 'facts', k: d.v, v: el.querySelector(`[data-fact="${d.v}"]`).value }); },
      quiz() { const q = b.quiz, x = el.querySelector('#quiz')?.value.trim(); S.qerr = null; if (!x) return void el.querySelector('#quiz')?.focus(); send({ t: 'quiz', a: 'ask', k: q.key, v: x }); }, qskip() { S.qerr = null; send({ t: 'quiz', a: 'skip', k: b.quiz.key }); }, qstop() { S.qerr = null; send({ t: 'quiz', a: 'stop', k: b.quiz.key }); }, qwho() { send({ t: 'quiz', a: 'who', k: b.quiz.key, v: d.v }); },
      d5() { const ms = performance.now() - S.t0; hit({ ms }, `${(ms / 1000).toFixed(2)} seconds`); }, dquick() { if (S.t1 == null) hit({ ms: -1 }, 'Too early'); else { const ms = performance.now() - S.t1; hit({ ms }, `${(ms / 1000).toFixed(2)} seconds`); } },
      dbrake() { const ms = performance.now() - S.t0, o = ms > b.edge; hit({ ms }, o ? 'You went over' : 'You stopped in time'); if (o) navigator.vibrate?.(300); }, dpick() { hit({ v: d.v }, d.v === 'split' ? 'You split' : 'You stole'); },
      async keep() { try { await navigator.share({ files: [new File([S.kb], 'shenanigans.jpg', { type: 'image/jpeg' })] }); } catch { /* they closed it */ } },
      leave() { conn.leave?.(); },
    };
    X[d.x]?.(); draw();
  });
  // Pictures: shrink it here, send it, and always say what happened.
  let kept = null, redone = 0; // the last picture that got through, in case the server restarts and asks for it again
  const upload = async (blob, k) => { const sight = v.body.sight; S.busy = true; S.err = null; S.part = 0; draw();
    try { await conn.photo(blob, x => { if (k === K) { S.part = x; draw(); } }); kept = { blob, sight }; if (k === K) S.blob = null; } catch (x) { if (k !== K) return; S.blob = [403, 409, 413, 415].includes(x?.status) ? null : blob; S.err = x?.status === 409 ? 'Too late for that one. The round moved on.' : S.blob ? 'It didn\'t go through. Check your signal and send it again.' : 'The game couldn\'t use that one. Try another picture.'; }
    if (k !== K) return; S.busy = false; draw(); };
  root.addEventListener('change', async e => {
    if (e.target.matches?.('[data-ownpic]')) return void act('own', !e.target.checked);
    if (!e.target.matches?.('[data-file]')) return; const f = e.target.files?.[0]; if (!f) return; const k = K;
    S.busy = true; S.err = null; S.part = null; S.blob = null; draw(); let blob;
    try { blob = await clip(f); } catch (x) { if (k !== K) return; S.busy = false; S.err = x?.message === 'kind' ? 'That isn\'t a picture this phone can open. Pick a photo, or take a screenshot of it and send that.' : 'This phone couldn\'t open that one. Take a screenshot of it and send that, or pick another.'; return draw(); }
    if (k === K) upload(blob, k);
  });
  // A picture that won't load leaves a note in its place, never a broken corner.
  root.addEventListener('error', e => { const i = e.target; if (i?.nodeName === 'IMG') { const src = i.getAttribute('src'); if (!bad.has(src)) { bad.add(src); draw(); setTimeout(() => { bad.delete(src); draw(); }, 6000); } } }, true);
  const count = t => { const p = t.parentElement?.querySelector('[data-count]'); if (p) p.textContent = `${t.value.length} of ${p.dataset.count}`; };
  // Half-typed answers and captions go along too, so running out of time doesn't lose them.
  let typed; root.addEventListener('input', e => { if (['text', 'wild'].includes(e.target.id)) count(e.target); if (!['cap', 'text'].includes(e.target.id)) return; clearTimeout(typed); const x = e.target.value, k = K; typed = setTimeout(() => k === K && act('draft', x), 350); });
  // Hold to read, so nobody reads it over your shoulder. A key press works too.
  const press = on => e => { if (on ? e.target.closest?.('[data-peek]') : peek) { if (on && e.type !== 'keydown') e.preventDefault?.(); peek = on; draw(); } };
  root.addEventListener('pointerdown', e => { const b = e.target.closest?.('[data-fast]'); if (b && e.isPrimary !== false) b.click(); }); // timed taps count from the touch, not from letting go
  root.addEventListener('pointerdown', press(true)); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(x, press(false));
  root.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') press(true)(e); if (e.key === 'Escape' && sheet) { shut(); draw(); } if (e.key === 'Enter' && !e.isComposing && e.target.tagName === 'TEXTAREA') { e.preventDefault(); e.target.blur(); } if (e.key === 'Enter' && e.target.id === 'nm') el.querySelector('[data-x="rename"]')?.click(); if (e.key === 'Enter' && !e.isComposing && e.target.id === 'quiz') el.querySelector('[data-x="quiz"]')?.click(); if (e.key === 'Enter' && e.target.dataset?.fact) e.target.blur(); }); root.addEventListener('keyup', press(false));
  root.addEventListener('contextmenu', e => { if (e.target.closest('[data-peek]')) e.preventDefault(); });

  return {
    view(nv, timer) {
      const had = v?.me.suit;
      const k = nv.body.k, k0 = K; if (k !== K) { if (S.ku) URL.revokeObjectURL(S.ku); K = k; S0 = S; S = { call: S.call }; el.querySelector('.body')?.scrollTo?.(0, 0); if (v && ['bid', 'pick', 'role', 'hand', 'photo', 'write'].includes(nv.body.ui) && !nv.body.idle) navigator.vibrate?.(40); }
      const missed = v && k0 !== k && v.body.ui !== 'ask' && wants(v.body) && !v.paused && performance.now() - skipped > 1500 && nv.inGame && nv.game === v.game && !['how', 'late', 'nap'].some(x => k.startsWith(x)), crowned = v && !v.host && nv.host;
      if (nv.phrase.text !== v?.phrase.text && !wasRead(nv.phrase.text)) fresh = nv.phrase.text;
      if (k !== k0 && flash?.brief) flash = null;
      v = nv; time.set(timer); if (sheet === 'rules' && !v.rules) sheet = null; if (sheet === 'host' && !v.host) shut(); draw();
      if (crowned) say('You\'re the host now. Tap Host to run things', 6000); else if (missed) { say(S0.busy ? 'Time ran out before your picture made it' : 'That one closed before you answered'); flash.brief = true; }
      if (v.me.needFace && asked !== v.me.id && !cab) { asked = v.me.id; conn.faceAgain?.().catch(() => { setTimeout(() => { asked = 0; }, 8000); }); } if (!v.me.needFace) asked = 0; if (had && !v.me.suit) conn.noFace?.();
      if (cab && nv.inGame && wants(v.body) && !v.paused) { cab.stop(); cab = null; say('The game needs you. Your selfie can wait'); }
      const b = v.body; if (b.redo && b.redo !== redone && !b.src && !S.busy && kept?.sight === b.sight) { redone = b.redo; upload(kept.blob, K); }
    },
    msg(m) {
      if (m.t === 'lineup') { S.call = { ask: true, id: m.id, who: m.who, options: m.options }; sheet = 'phrase'; }
      else if (m.t === 'called') { S.call = { who: m.who, ok: m.ok, already: m.already, late: m.late }; sheet = 'phrase'; }
      else if (m.t === 'caught') { sound.play('caught'); navigator.vibrate?.([80, 60, 80]); }
      else if (m.t === 'renamed') { Y.err = m.err; if (!m.err) say(`You're ${m.name} now`); }
      else if (m.t === 'quiz') { S.qerr = m.err; }
      else if (m.t === 'facts') { Y.list = m.list; if (m.k) { Y.fk = m.k; Y.ferr = m.err; } }
      else if (m.t === 'bye') { cab?.stop(); cab = null; gone = { why: m.why, over: !!m.gone }; }
      draw();
    },
    state(up) { if (down === !up) return; down = !up; downAt = performance.now(); draw(); if (down) for (const ms of [2600, 15100]) setTimeout(() => down && draw(), ms); },
    // The phone's back button: close what's open first.
    back() { if (cab) { cab.stop(); cab = null; draw(); return true; } if (sheet) { shut(); draw(); return true; } if (S.wild != null || S.edit) { S.wild = null; S.edit = false; draw(); return true; } say('Go back again to leave. Your seat is saved', 4000); return false; },
  };
}

