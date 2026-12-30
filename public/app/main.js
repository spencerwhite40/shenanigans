import { h, morph } from './dom.js';
import { connect, store, keepAwake, canStayAwake } from './net.js';
import { mountTV } from './tv.js';
import { mountPhone } from './phone.js';
import { sound } from './sfx.js';
import { faces } from './faces.js';
import { loadArt } from './gfx/critters.js';

window.playing = true; // tells old.js this browser is up to it
const app = document.getElementById('app'), DAY = 18 * 3600e3, RECENT = 15 * 60e3;
const FLOPS = 'na-flops'; // marks of prompts this crowd threw out, so they stay gone on other nights too. Marks only, no words
const bytes = d => { const [h, b] = d.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: h.match(/:(.*?);/)?.[1] ?? 'image/jpeg' }); };
const fresh = (into = app) => { const el = document.createElement('div'); into.replaceChildren(el); return el; };
location.pathname === '/tv' ? tv() : phone();

function tv(err = '', reload = true) {
  loadArt(); const root = fresh(); let ui = null; const mine = store.get('na-tv'), has = mine && Date.now() - mine.at < DAY;
  // Refreshed by accident, or the TV went to sleep: straight back to the room it was showing.
  if (reload && !err && has && Date.now() - (mine.seen ?? 0) < RECENT && !new URLSearchParams(location.search).has('auto')) return go(mine);
  root.className = 'tv start';
  root.innerHTML = String(h`<div class="opener"><canvas class="logo" data-logo role="img" aria-label="Shenanigans"></canvas><button class="big" data-new>Start game night</button>${has ? h`<button class="big quiet" data-old>Back to room ${mine.code}</button>` : ''}<p>This screen is for the TV. Phones join with the code it shows.${canStayAwake() ? '' : ' If it goes dark while you play, turn off its screen saver.'}</p><form class="move"><label>Game already going on another screen? <input maxlength="4" placeholder="CODE" aria-label="Room code" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button>Move it here</button></form>${err ? h`<p class="err" role="alert">${err}</p>` : ''}<a href="/">On your phone? Join a game here</a></div>`);
  faces(root); root.querySelector('[data-new]').focus?.(); root.onclick = e => { const b = e.target.closest('[data-new],[data-old]'); if (b) { sound.start(); go(b.hasAttribute('data-old') ? mine : null); } };
  root.querySelector('form').onsubmit = e => { e.preventDefault(); const code = e.target.querySelector('input').value.toUpperCase().trim(); if (code.length === 4) { sound.start(); go({ code }); } };
  // Remote controls and keyboards: arrows walk through the buttons.
  root.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d || e.target.nodeName === 'INPUT' && /Left|Right/.test(e.key)) return; const all = [...root.querySelectorAll('button,input,a')], i = all.indexOf(document.activeElement); all[(i + d + all.length) % all.length]?.focus(); e.preventDefault(); };
  if (new URLSearchParams(location.search).has('auto')) go(null);
  function go(saved) {
    let room = saved, savedAt = 0; const conn = connect(), el = fresh(); keepAwake();
    const wait = waking(el, saved?.token ? `Going back to room ${saved.code}` : 'The TV is waking up', conn, saved?.token ? ['Start a new room instead', () => { conn.stop(); tv('', false); }] : ['Go back', () => { conn.stop(); tv('', false); }]);
    const note = () => { savedAt = room.seen = Date.now(); store.set('na-tv', room); };
    conn.onopen = () => conn.send(room ? { t: 'tv', code: room.code, token: room.token, save: room.save } : { t: 'open' });
    conn.onstate = up => { ui?.state(up); };
    conn.onmsg = m => {
      if (m.t === 'opened') { room = { code: m.code, token: m.token, at: room?.at ?? Date.now(), save: room?.save }; note(); if (!ui) { wait(); sound.start(); el.className = ''; el.onclick = null; ui = mountTV(el, conn, { qr: `/qr/${m.code}.svg`, leave: () => { conn.stop(); store.del('na-tv'); tv('', false); } }); } }
      else if (m.t === 'save') { room.save = m.blob; note(); }
      else if (m.t === 'view') { ui?.view(m.v, m.timer); if (Date.now() - savedAt > 60e3) note(); }
      else if (m.t === 'emote') ui?.emote(m);
      else if (m.t === 'err' || m.t === 'bye') { conn.stop(); wait(); if (m.gone) store.del('na-tv'); tv(m.err ?? m.why ?? '', false); }
    };
  }
}

// Shown while the free server is still getting out of bed. Says more the longer it takes, and always has a way on.
function waking(el, line, conn, [out, leave]) {
  const t0 = Date.now(); el.className = 'phone'; el.innerHTML = '<div class="waking"></div>'; faces(el);
  const draw = () => { const s = (Date.now() - t0) / 1000, off = navigator.onLine === false;
    morph(el.firstChild, h`<canvas class="face" data-critter="possum" data-color="#c77dff" data-mood="sleep" data-own></canvas><h1>${off ? 'No internet' : s > 90 ? 'Still knocking' : 'One second'}</h1><p>${off ? 'This device is offline. Check the Wi-Fi, and it picks up from here by itself.' : s > 90 ? 'This is taking longer than it should. Check the internet here, or try again.' : s > 6 ? `${line}. Nobody has played in a while, so it can take up to a minute.` : `${line}.`}</p>${s > 20 || off ? h`<button class="go" data-try>Try again</button>` : ''}${s > 4 ? h`<button class="plain" data-out>${out}</button>` : ''}`); };
  const tick = setInterval(() => el.isConnected ? draw() : clearInterval(tick), 1000); draw();
  el.onclick = e => { if (e.target.closest('[data-try]')) conn.retry(); if (e.target.closest('[data-out]')) { clearInterval(tick); leave(); } };
  return () => clearInterval(tick);
}

// A phone usually holds one player. Up to three can share it, each with their own seat and their own secrets.
function phone() {
  const want = (new URLSearchParams(location.search).get('r') ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), KEYS = ['na-me', 'na-me2', 'na-me3'], seats = []; let on = 0, last = 0;
  app.replaceChildren(); const tabs = document.createElement('div'), stage = document.createElement('div'); tabs.className = 'seats'; stage.className = 'stage'; app.append(tabs, stage);
  const bar = () => { const many = seats.length > 1; tabs.hidden = !many; app.classList.toggle('many', many); seats.forEach((s, i) => { s.box.hidden = i !== on; }); if (many) morph(tabs, h`${seats.map((s, i) => h`<button data-seat="${i}" aria-pressed="${String(i === on)}">${s.name() || 'New player'}${s.turn && i !== on ? h`<i aria-label="needs you"></i>` : ''}</button>`)}`); };
  tabs.onclick = e => { const b = e.target.closest('[data-seat]'); if (b) { on = Number(b.dataset.seat); bar(); } };
  const share = code => { if (seats.length >= KEYS.length) return; const free = KEYS.find(k => !seats.some(s => s.key === k)); store.del(free); seats.push(seat(free, code)); on = seats.length - 1; bar(); };
  const drop = s => { if (seats.length < 2) return false; s.box.remove(); seats.splice(seats.indexOf(s), 1); on = 0; bar(); return true; };
  // The back button closes what's open first, and never throws anybody out on the first press.
  if (!history.state?.inside) history.pushState({ inside: true }, '');
  addEventListener('popstate', () => { const s = seats[on]; if (!s?.playing()) return void history.back(); const closed = s.back(); if (!closed && Date.now() - last < 4000) return void history.back(); last = closed ? 0 : Date.now(); setTimeout(() => history.pushState({ inside: true }, ''), closed ? 0 : 4000); });

  function seat(key, sharing) {
    const box = document.createElement('div'); box.className = 'seat'; stage.append(box);
    const mug = 'na-face' + key.slice(5), old = store.get(mug); if (old && Date.now() - old.at > DAY) store.del(mug); const saved = store.get(key), first = key === KEYS[0]; let me = saved && Date.now() - saved.at < DAY && (!want || want === saved.code) ? saved : null, hint = sharing || want;
    let conn = null, ui = null, err = '', stopWait = () => {};
    const form = () => {
      stopWait(); ui = null; s.turn = false; const root = fresh(box); root.className = 'phone';
      root.innerHTML = String(h`<form class="join">${sharing ? h`<h1>Who else is playing on this phone?</h1><p>They get their own secrets. Pass the phone over when it's their turn.</p>` : h`<canvas class="logo" data-logo role="img" aria-label="Shenanigans"></canvas>`}<label ${sharing ? 'hidden' : ''}>Room code, it's on the TV<input id="code" value="${hint}" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ABCD" required></label><label>${sharing ? 'Their name' : 'Your name'}<input id="name" maxlength="12" autocomplete="nickname" value="${first ? store.get('na-name') ?? '' : ''}" placeholder="12 letters or less" required></label>${err ? h`<p class="err" role="alert">${err}</p>` : ''}<button class="go">Let ${sharing ? 'them' : 'me'} in</button>${sharing ? h`<button class="plain" type="button" data-never>Never mind</button>` : h`<a href="/tv">Put the game on this screen instead</a>`}</form>`);
      faces(root); root.querySelector(hint ? '#name' : '#code').focus?.(); bar(); root.querySelector('[data-never]')?.addEventListener('click', () => drop(s));
      root.querySelector('form').onsubmit = e => { e.preventDefault(); const code = root.querySelector('#code').value.toUpperCase().replace(/[^A-Z]/g, ''), name = root.querySelector('#name').value.trim(); if (first) store.set('na-name', name); hint = code; if (code.length !== 4) { err = 'The code is four letters. It\'s on the TV.'; return form(); } if (!name) { err = 'What should we call you?'; return form(); } err = ''; me = { code, name, at: Date.now() }; start(); };
    };
    function start() {
      keepAwake(); conn?.stop(); ui = null; stopWait(); conn = connect(); const c = conn, back = !!me.token;
      stopWait = waking(fresh(box), back ? `Going back to room ${me.code}` : 'Finding your room', c, [back ? 'Join a different room' : 'Go back', () => { c.stop(); if (back) store.del(key); me = null; hint = back ? '' : hint; form(); }]);
      c.onopen = () => c.send({ t: 'join', code: me.code, name: me.name, token: me.token, save: me.save });
      c.onstate = up => ui?.state(up);
      c.leave = () => { c.send({ t: 'leave' }); store.del(key); store.del(mug); me = null; hint = ''; setTimeout(() => c.stop(), 300); c.onmsg = c.onstate = null; if (!drop(s)) { history.replaceState(history.state, '', '/'); form(); } };
      c.again = () => start(); c.fresh = () => { store.del(key); store.del(mug); me = null; hint = ''; c.stop(); if (!drop(s)) form(); }; c.share = seats.length < KEYS.length ? () => share(me.code) : null; c.seats = () => seats.length;
      // Sends a picture and reports how far along it is.
      const post = (path, blob, step, more = {}) => new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open('POST', `/${path}/${me.code}`); x.timeout = 60000; x.setRequestHeader('x-token', me.token); x.setRequestHeader('content-type', 'image/jpeg'); for (const [k, v] of Object.entries(more)) x.setRequestHeader(k, v); if (x.upload) x.upload.onprogress = e => e.lengthComputable && step?.(e.loaded / e.total); x.onload = () => x.status < 300 ? ok() : no(Object.assign(new Error('refused'), { status: x.status })); x.onerror = x.ontimeout = () => no(Object.assign(new Error('lost'), { status: 0 })); x.send(blob); });
      c.photo = (blob, step) => post('photo', blob, step);
      // Your own face stays on your own phone for the night, so a restarted game can ask for it again. Gone when you leave or the room is over.
      c.face = async (blob, suit) => { await post('face', blob, null, { 'x-suit': suit }); const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(blob); }); if (d && me) store.set(mug, { code: me.code, at: Date.now(), suit, d }); };
      c.faceAgain = async () => { const f = store.get(mug); if (!f || f.code !== me?.code || Date.now() - f.at > DAY) return false; await post('face', bytes(f.d), null, { 'x-suit': f.suit }); return true; }; c.noFace = () => store.del(mug);
      c.onmsg = m => {
        if (m.t === 'joined') { const f = store.get(FLOPS); if (f?.length) c.send({ t: 'flops', v: f.slice(-400) }); me = { ...me, id: m.id, token: m.token, at: me.at }; store.set(key, me); if (first) history.replaceState(history.state, '', '/?r=' + me.code); if (!ui) { stopWait(); ui = mountPhone(fresh(box), c, { onRead: t => { store.set('na-read' + key.slice(5), t); }, wasRead: t => store.get('na-read' + key.slice(5)) === t, onTurn: x => { if (s.turn !== x) { s.turn = x; bar(); } } }); bar(); } }
        else if (m.t === 'save') { me.save = m.blob; store.set(key, me); }
        else if (m.t === 'flops') { const f = (store.get(FLOPS) ?? []).filter(k => k !== m.del && k !== m.add); if (m.add) f.push(m.add); store.set(FLOPS, f.slice(-800)); }
        else if (m.t === 'view') { if (m.v.me.name !== me.name) { me.name = m.v.me.name; store.set(key, me); if (first) store.set('na-name', me.name); bar(); } ui?.view(m.v, m.timer); }
        else if (m.t === 'err') { const over = m.gone && me.token; err = over ? 'That room is over. Type the code that\'s on the TV now.' : m.err; if (over) { hint = ''; store.del(mug); } c.stop(); store.del(key); me = null; form(); }
        else { if (m.t === 'bye') { c.stop(); if (m.gone) { store.del(key); store.del(mug); } } ui?.msg(m); }
      };
    }
    const s = { key, box, turn: false, name: () => me?.name, playing: () => !!ui, back: () => ui?.back() ?? false, go: () => me ? start() : form() };
    queueMicrotask(s.go); return s;
  }
  seats.push(seat(KEYS[0])); for (const k of KEYS.slice(1)) { const m = store.get(k), a = store.get(KEYS[0]); if (m && a && m.code === a.code && Date.now() - m.at < DAY && (!want || want === m.code)) seats.push(seat(k)); else { store.del(k); store.del('na-face' + k.slice(5)); } }
  bar();
}
