import { h, morph, clock, money, blankify } from './dom.js';
import { sign, mug, crown } from './art.js';
import { sound } from './sfx.js';

export function mountTV(root, conn, { qr = '', code: _c } = {}) {
  root.classList.add('tv');
  root.innerHTML = '<div class="stage"></div>';
  const stage = root.firstChild; let v = null, prev = {}, toast = 0, toastOn = null, down = false;
  const fit = () => { const s = Math.min(root.clientWidth / 1600, root.clientHeight / 900) || .1; stage.style.transform = `translate(-50%,-50%) scale(${s})`; };
  new ResizeObserver(fit).observe(root); fit();
  const time = clock(root, (s, t) => { if (s <= 5 && s > 0 && !t.paused && ['bid', 'play', 'vote', 'perform', 'snap', 'write', 'guess'].includes(v?.body?.phase)) sound.play('tick'); });

  const draw = () => {
    if (!v) return;
    const b = v.body, g = b?.game;
    stage.dataset.game = g ?? 'menu';
    morph(stage, h`${v.screen === 'menu' ? menu() : v.screen === 'report' ? report() : h`${b.phase === 'recap' || (g === 'lowball' && b.phase === 'final') ? '' : bar()}${(GAME[g]?.[b.phase] ?? SHARED[b.phase] ?? (() => ''))(b, v)}`}
      ${v.paused || down ? h`<div class="veil"><p class="neon">${down ? 'Reconnecting' : 'Paused'}</p><p>${down ? 'Hang on, the game is still here.' : v.paused === 'phones' ? 'Waiting for a phone to come back.' : 'The host can start it again from their phone.'}</p></div>` : ''}
      ${toastOn ? h`<div class="toast" data-k="t${toastOn.n}" role="status"><b>${toastOn.title}</b><span>${toastOn.sub}</span></div>` : ''}
      <div class="tvctl">${v.screen === 'game' ? h`${b.phase === 'final' ? h`<button data-h="again">Play again</button>` : h`<button data-h="${v.paused ? 'resume' : 'pause'}">${v.paused ? 'Resume' : 'Pause'}</button><button data-h="skip">Skip</button>`}<button data-h="menu">Menu</button>` : ''}<button data-x="mute">${sound.on ? 'Sound on' : 'Sound off'}</button><button data-x="full">Full screen</button></div>`);
  };
  const bar = () => h`<header class="bar"><span class="barcode"><small>${v.joinHost}</small> ${v.code}</span>${v.body.rounds && v.body.r ? h`<span class="round">Round ${v.body.r} of ${v.body.rounds}</span>` : ''}<span class="secs" data-secs data-own></span><i class="barline"><i data-bar data-own></i></i></header>`;
  const chips = (b, verb = '') => h`<ul class="chips" data-n="${b.people.length}">${b.people.map(p => h`<li style="--c:${p.color}" class="${b.done.includes(p.id) ? 'on' : ''}">${p.name}</li>`)}</ul>${verb ? h`<p class="hint">${verb}</p>` : ''}`;

  function menu() {
    return h`<section class="menu">
      <div class="join"><h1><span class="neon">NEON</span><span class="drip">ALLEY</span></h1>
        <div class="ticket"><div class="qr">${qr ? h`<img src="${qr}" alt="QR code to join this room">` : h`<p>Your phone is already in</p>`}</div>
        <div><p>Scan it, or go to</p><p class="host">${v.joinHost || 'your join page'}</p><p>and type</p><p class="code">${v.code}</p></div></div>
      </div>
      <ol class="games">${v.games.map(g => h`<li style="--c:${g.color}" class="${g.id === v.selected ? 'on' : ''}"><button data-h="select" data-v="${g.id}">${sign(g.id)}<span><b>${g.title}</b><em>${g.tag}</em></span><small>${g.min}+ players<br>${g.mins}</small></button>${g.id === v.selected ? h`<div class="blurb">${g.blurb.map(x => h`<p>${x}</p>`)}</div>` : ''}</li>`)}</ol>
      <footer>${v.people.length ? h`<ul class="crew">${v.people.map(p => h`<li style="--c:${p.color}" class="${p.here ? '' : 'away'}">${p.name}${p.crowns ? h`<i>${crown}${p.crowns}</i>` : ''}</li>`)}</ul>` : h`<p class="marker">First phone in runs the show.</p>`}
        ${v.people.length ? h`<p class="marker slip">${v.slipped ? h`<b>${v.slipped}</b> secret ${v.slipped === 1 ? 'phrase has' : 'phrases have'} slipped past this room.` : 'Everyone here has a secret phrase. Listen for it.'}</p>` : ''}</footer>
    </section>`;
  }
  const report = () => h`<section class="report"><h2 class="drip">Secret phrases</h2><ol>${v.rows.map(r => h`<li style="--c:${r.color}"><b>${r.name}</b><q>${r.text}</q><span>got away with ${r.total}, caught ${r.catches}</span><strong>${r.score}</strong></li>`)}</ol><p class="hint">One point each time nobody noticed. Three for catching somebody.</p></section>`;

  const SHARED = {
    how: b => h`<section class="how" data-k="${b.k}">${sign(b.game)}<h2 class="neon">${b.title}</h2><ol>${b.lines.map(l => h`<li>${l}</li>`)}</ol>${chips(b, 'Tap "Got it" on your phone when you\'re ready.')}</section>`,
    final: b => h`<section class="final" data-k="${b.k}"><p class="marker">That's the game</p><h2 class="neon">${b.board[0]?.score > 0 ? b.board.filter(x => x.score === b.board[0].score).map(x => x.name).join(' + ') : 'Nobody'} ${b.board.filter(x => x.score === b.board[0].score).length > 1 && b.board[0].score > 0 ? 'tie it' : 'wins'}</h2><ol class="board">${b.board.map((p, i) => h`<li style="--c:${p.color};--i:${i};--w:${Math.max(4, 100 * p.score / (b.board[0].score || 1))}%"><b>${p.name}</b><i></i><strong>${p.score}</strong></li>`)}</ol><p class="hint">Host: play again or pick another game.</p></section>`,
  };
  const progress = b => h`<ol class="pips">${Array.from({ length: b.count }, (_, i) => h`<li class="${i < b.i ? 'past' : i === b.i ? 'now' : ''}">${i === b.i && b.phase === 'recap' ? h`<i data-bar-up style="animation-duration:${b.slide.secs}s" data-k="p${b.i}"></i>` : ''}</li>`)}</ol>`;
  const tagged = (big, small) => h`<div class="pricetag"><div><strong class="${String(big).length > 9 ? 'long' : ''}">${big}</strong>${small ? h`<span>${small}</span>` : ''}</div></div>`;
  const SLIDE = {
    open: s => h`<p class="lead">Tonight you got</p><p class="mega">${s.jobs} bad offers</p><p class="lead">Let's see what this room is worth.</p>`,
    count: s => h`<p class="lead">You said yes</p><p class="mega">${s.yes} ${s.yes === 1 ? 'time' : 'times'}</p><p class="lead">${s.no ? `and "not for any money" ${s.no === 1 ? 'once' : s.no + ' times'}.` : 'and never once said no.'} The whole tab comes to <b>${money(s.sum)}</b>.</p>`,
    line: s => h`<p class="lead">The line this room won't cross</p><p class="job">${s.job}</p><p class="lead">${s.no ? `${s.no} of you wouldn't do it for any money.` : `You'd want about ${money(s.mid)}.`}</p>`,
    easy: s => h`<p class="lead">You barely blinked at this one</p><p class="job">${s.job}</p>${tagged(money(s.mid), 'the going rate in here')}`,
    gap: s => h`<p class="lead">Same job. Two very different people.</p><p class="job small">${s.job}</p><div class="versus"><div style="--c:${s.hi.color}"><b>${s.hi.name}</b><strong>${money(s.hi.bid)}</strong></div><div class="lo" style="--c:${s.lo.color}"><b>${s.lo.name}</b><strong>${money(s.lo.bid)}</strong></div></div>`,
    twins: s => h`<p class="lead">Equally cheap. Same price, over and over.</p><p class="mega names"><span style="--c:${s.a.color}">${s.a.name}</span> + <span style="--c:${s.b.color}">${s.b.name}</span></p><p class="lead">You two should go into business.</p>`,
    diva: s => h`<p class="lead">Hardest to buy</p><p class="mega names"><span style="--c:${s.who.color}">${s.who.name}</span></p>${tagged(s.tag == null ? 'Not for sale' : money(s.tag), s.no ? `and said no ${s.no === 1 ? 'once' : s.no + ' times'}` : 'going rate')}`,
    steal: s => h`<p class="lead">Bargain of the night</p><p class="job">${s.job}</p><div class="stealrow">${tagged(money(s.bid), '')}<p class="mega names"><span style="--c:${s.who.color}">${s.who.name}</span></p></div>`,
    rank: s => h`<p class="lead">Jobs won</p><ol class="bars">${[...s.rows].reverse().map((p, i) => h`<li style="--c:${p.color};--i:${i};--w:${Math.max(3, 100 * p.wins / Math.max(1, s.rows[0].wins))}%"><b>${i === s.rows.length - 1 ? '?' : p.name}</b><i></i><strong>${p.wins}</strong></li>`)}</ol>`,
    winner: s => h`<p class="lead">The cheapest person in the room is</p><p class="mega names win"><span style="--c:${s.who.color}">${s.who.name}</span></p>${s.wins.length ? h`<div class="receipt"><p>Sold ${s.wins.length} ${s.wins.length === 1 ? 'time' : 'times'}</p><ul>${s.wins.map(w => h`<li><span>${w.job}</span><b>${money(w.bid)}</b></li>`)}</ul><p class="sum"><span>Total</span><b>${money(s.sum)}</b></p></div>` : h`<p class="lead">Nobody won a single job, so it goes to the lowest total.</p>`}`,
  };
  const slide = b => h`<section class="recap ${b.slide.kind}" data-k="${b.k}" data-tone="${b.i % 5}"><i class="blob a"></i><i class="blob b"></i><i class="blob c"></i>${progress(b)}<div class="slide">${SLIDE[b.slide.kind](b.slide)}</div></section>`;

  const CARD = (e, i, extra = '') => h`<li style="--i:${i}"><div class="acard">${e.cards.map(c => h`<p>${c}</p>`)}</div>${extra}</li>`;
  const signbox = (b, small) => h`<div class="signbox ${small ? 'small' : ''} ${b.prompt.text.length > 70 ? 'long' : ''}" style="--c:${b.prompt.color}"><p>${blankify(b.prompt.text, small === 'fill' ? b.entries[0]?.cards : null)}</p></div>`;
  const track = b => h`<ol class="track" style="--goal:${b.goal}">${b.lanes.map(l => h`<li style="--c:${l.color};--from:${l.was / b.goal};--to:${l.pos / b.goal}"><span class="cart">${sign('whosaid')}<b>${l.name}</b></span></li>`)}</ol>`;
  const seat = (b, who) => b.cast.findIndex(c => c.id === who.id);
  const lineup = b => h`<ol class="lineup" data-n="${b.cast.length}">${b.cast.map((p, i) => h`<li style="--c:${p.color}" class="${b.done.includes(p.id) ? 'on' : ''}">${mug(p.color, i)}<div class="placard"><b>${p.name}</b><span>${p.part}</span></div></li>`)}</ol>`;
  const GAME = {
    lowball: {
      bid: b => h`<section class="lowbid" data-k="${b.k}"><p class="lead">What's the least you'd take to</p><p class="job ${b.job.length > 62 ? 'long' : ''}">${b.job.charAt(0).toLowerCase() + b.job.slice(1)}?</p>${chips(b, 'Type your number. Match somebody and you\'re both out.')}</section>`,
      tease: b => h`<section class="tease" data-k="${b.k}"><p class="lead">${b.job}</p>${b.clash.map((c, i) => h`<p class="clash" style="--i:${i}"><s>${money(c.bid)}</s> ${c.n} of you said it, so you're all out.</p>`)}<div class="low" style="--i:${b.clash.length}">${b.low == null ? h`<strong>No deal</strong><p class="marker">Nobody gets the job.</p>` : h`<strong>${money(b.low)}</strong><p class="marker">Somebody in this room.</p>`}</div></section>`,
      recap: slide, final: slide,
    },
    blanks: {
      topic: b => h`<section class="topics" data-k="${b.k}"><p class="lead"><b style="color:${b.boss.color}">${b.boss.name}</b> picks the topic</p><ul>${b.topics.map((t, i) => h`<li style="--c:${t.color}" class="${b.chosen === i ? 'on' : ''}">${t.name}</li>`)}</ul></section>`,
      play: b => h`<section class="prompt" data-k="${b.k}"><p class="topicname" style="color:${b.prompt.color}">${b.prompt.topic}</p>${signbox(b)}${chips(b)}</section>`,
      vote: b => h`<section class="prompt voting" data-k="${b.k}">${signbox(b, 'small')}<ul class="answers" data-n="${b.entries.length}">${b.entries.map((e, i) => CARD(e, i))}</ul>${chips(b, 'Vote on your phone.')}</section>`,
      result: b => h`<section class="prompt result" data-k="${b.k}">${b.entries.length ? h`${signbox(b, 'fill')}<ul class="answers" data-n="${b.entries.length}">${b.entries.map((e, i) => CARD(e, i, h`<p class="by"><b style="color:${e.who.color}">${e.who.name}</b> <strong>${e.votes ? '+' + e.votes * 100 : 'nothing'}</strong></p>`))}</ul>` : h`<p class="neon">Nobody played a card</p>`}</section>`,
    },
    plug: {
      offer: b => h`<section class="next" data-k="${b.k}"><p class="lead">Next up</p><p class="mega names"><span style="--c:${b.star.color}">${b.star.name}</span></p><p class="hint">Picking an act. Everybody else, find your plug.</p></section>`,
      curtain: b => h`<section class="next curtain" data-k="${b.k}"><p class="lead"><b style="color:${b.star.color}">${b.star.name}</b> will now</p><p class="job ${b.act.text.length > 62 ? 'long' : ''}">${b.act.text.charAt(0).toLowerCase() + b.act.text.slice(1)}</p></section>`,
      perform: b => h`<section class="marquee" data-k="${b.k}" style="--lit:${1 - b.crowd.filter(c => c.out).length / Math.max(1, b.limit)}"><div class="frame"><p class="job ${b.act.text.length > 62 ? 'long' : ''}">${b.act.text}</p><p class="star" style="--c:${b.star.color}">${b.star.name}</p></div><ul class="bulbs">${b.crowd.map(c => h`<li style="--c:${c.color}" class="${c.out ? 'out' : ''}"><i></i>${c.name}</li>`)}</ul><p class="hint">${b.limit} plugs pulled and the lights go out.</p></section>`,
      blackout: b => h`<section class="next dark" data-k="${b.k}"><p class="mega">Lights out</p><p class="lead"><b style="color:${b.star.color}">${b.star.name}</b> lasted ${b.time} seconds.</p></section>`,
      rate: b => h`<section class="next" data-k="${b.k}"><p class="mega names"><span style="--c:${b.star.color}">${b.star.name}</span></p><p class="lead">went the distance. Rate it on your phone.</p>${chips({ ...b, people: b.people.filter(p => p.id !== b.star.id) })}</section>`,
      rated: b => h`<section class="next" data-k="${b.k}"><p class="lead"><b style="color:${b.star.color}">${b.star.name}</b>, the room has spoken</p><p class="mega">${b.word}</p><p class="lead">+${b.gain}</p></section>`,
    },
    photos: {
      snap: b => h`<section class="ask" data-k="${b.k}"><p class="lead">Have you ever seen</p><p class="job ${b.sight.length > 50 ? 'long' : ''}">${b.sight}?</p>${chips(b, 'Answer with a picture from your phone.')}</section>`,
      reel: b => h`<section class="reel" data-k="${b.k}"><p class="lead">Have you ever seen ${b.sight}?</p><figure style="--r:${b.i % 2 ? 1.5 : -1.5}deg"><img src="${b.pic.src}" alt=""><figcaption>${b.pic.cap}</figcaption></figure></section>`,
      vote: b => h`<section class="gallery" data-k="${b.k}"><p class="lead">Have you ever seen ${b.sight}?</p><ul class="pics" data-n="${b.pics.length}">${b.pics.map((p, i) => h`<li style="--i:${i}"><img src="${p.src}" alt=""><p>${p.cap}</p></li>`)}</ul>${chips(b, 'Vote on your phone.')}</section>`,
      result: b => h`<section class="gallery done" data-k="${b.k}">${b.pics.length ? h`<p class="lead">Have you ever seen ${b.sight}?</p><ul class="pics" data-n="${b.pics.length}">${b.pics.map((p, i) => h`<li style="--i:${i}"><img src="${p.src}" alt=""><p><b style="color:${p.who.color}">${p.who.name}</b> ${p.n ? '+' + p.n * 100 : 'nothing'}</p></li>`)}</ul>` : h`<p class="neon">Nobody sent a picture</p>`}</section>`,
    },
    whosaid: {
      write: b => h`<section class="said" data-k="${b.k}"><p class="job ${b.ask.length > 50 ? 'long' : ''}">${b.ask}</p>${chips(b, 'Answer on your phone. Be honest, stay anonymous.')}</section>`,
      guess: b => h`<section class="said" data-k="${b.k}"><p class="lead">${b.ask}</p><blockquote>${b.line}</blockquote><h2 class="neon">Who said that?</h2>${chips(b, `Answer ${b.at} of ${b.of}`)}</section>`,
      reveal: b => h`<section class="said told" data-k="${b.k}"><blockquote>${b.line}</blockquote><p class="lead"><b style="color:${b.by.color}">${b.by.name}</b> said that. ${b.fooled ? 'Nobody saw it coming.' : b.right.length ? h`${b.right.map((r, i) => h`${i ? ', ' : ''}<b style="color:${r.color}">${r.name}</b>`)} knew.` : ''}</p>${track(b)}</section>`,
    },
    alibi: {
      story: b => h`<section class="story" data-k="${b.k}"><p class="marker">${b.place}</p><h2 class="neon">${b.title}</h2>${b.beats.map((x, i) => h`<p class="beat" style="--i:${i}">${x}</p>`)}<p class="crime">${b.crime}</p></section>`,
      role: b => h`<section class="room" data-k="${b.k}"><h2>Read your phone. Don't react.</h2>${lineup(b)}<p class="hint">One of you did it. Everybody else was there, and remembers.</p></section>`,
      question: b => h`<section class="statement" data-k="${b.k}">${mug(b.up.color, seat(b, b.up))}<div><p class="lead"><b style="color:${b.up.color}">${b.up.name}</b>, ${b.up.part}</p><blockquote>${b.ask}</blockquote><p class="hint">Answer out loud. Question ${b.q} of ${b.of}.</p></div></section>`,
      talk: b => h`<section class="room" data-k="${b.k}"><h2>Somebody is faking it. Talk.</h2>${lineup(b)}<p class="hint">${b.crime}</p></section>`,
      vote: b => h`<section class="room" data-k="${b.k}"><h2>Who did it?</h2>${lineup(b)}<p class="hint">Accuse somebody on your phone.</p></section>`,
      verdict: b => h`<section class="room verdictroom" data-k="${b.k}"><h2>The room accuses</h2><ol class="bars">${b.tally.map((p, i) => h`<li style="--c:${p.color};--i:${i};--w:${100 * p.n / b.tally[0].n}%"><b>${p.name}</b><i></i><strong>${p.n}</strong></li>`)}</ol>${b.killer ? h`<p class="verdict"><span>It was</span> <b class="neon">${b.killer.name}</b></p>` : ''}</section>`,
      truth: b => h`<section class="statement truth" data-k="${b.k}">${b.killer ? mug(b.killer.color, seat(b, b.killer), b.caught) : ''}<div><p class="lead">${b.killer ? h`<b style="color:${b.killer.color}">${b.killer.name}</b>, ${b.killer.part}` : 'Case closed'}</p><h2 class="neon">${b.caught ? 'You got them' : 'Got away with it'}</h2>${b.heard ? h`<p>${b.fishy ? `${b.fishy} of ${b.heard} smelled something fishy in that answer.` : 'Not one of you thought that answer was fishy.'}</p>` : ''}<p class="marker">What really happened that night:</p><ul class="facts">${b.facts.map(f => h`<li>${f}</li>`)}</ul></div></section>`,
    },
  };

  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return; sound.start();
    if (t.dataset.h) { conn.send({ t: 'host', a: t.dataset.h, v: t.dataset.v }); }
    if (t.dataset.x === 'mute') { sound.toggle(); draw(); }
    if (t.dataset.x === 'full') { document.fullscreenElement ? document.exitFullscreen?.() : root.requestFullscreen?.().catch(() => {}); }
  });
  const noises = () => {
    const b = v.body, now = { n: v.people.length, k: b?.k, done: b?.done?.length ?? 0 };
    if (now.n > (prev.n ?? now.n)) sound.play('join');
    if (now.k !== prev.k && b) sound.play(b.phase === 'final' ? 'win' : b.phase === 'recap' ? 'slide' : b.phase === 'tease' ? 'drop' : b.phase === 'verdict' ? 'drop' : b.phase === 'truth' ? (b.caught ? 'win' : 'bad') : b.phase === 'blackout' ? 'bad' : 'phase');
    else if (now.done > (prev.done ?? 0)) sound.play('lock');
    prev = now;
  };
  return {
    view(nv, timer) {
      v = nv; time.set(timer);
      if (v.toast && v.toast.n !== toast) { toast = v.toast.n; const mine = toastOn = v.toast; sound.play('caught'); setTimeout(() => { if (toastOn === mine) { toastOn = null; draw(); } }, 7000); }
      noises(); draw();
    },
    state(up) { down = !up; draw(); },
  };
}
