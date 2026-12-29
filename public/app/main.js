import { h, morph } from './dom.js';
import { connect, store, keepAwake } from './net.js';
import { mountTV } from './tv.js';
import { mountPhone } from './phone.js';
import { sound } from './sfx.js';
import { faces } from './faces.js';
import { loadArt } from './gfx/critters.js';

window.playing = true; // tells old.js this browser is up to it
const app = document.getElementById('app'), DAY = 18 * 3600e3;
const fresh = () => { const el = document.createElement('div'); app.replaceChildren(el); return el; };
location.pathname === '/tv' ? tv() : phone();

function tv(err = '') {
  loadArt(); const root = fresh(); let ui = null; const mine = store.get('na-tv');
  root.className = 'tv start';
  root.innerHTML = String(h`<div class="opener"><canvas class="logo" data-logo role="img" aria-label="Shenanigans"></canvas><button class="big" data-new>Start game night</button>${mine && Date.now() - mine.at < DAY ? h`<button class="big quiet" data-old>Back to room ${mine.code}</button>` : ''}<p>This screen is for the TV. Phones join with the code it shows.</p><form class="move"><label>Game already going on another screen? <input maxlength="4" placeholder="CODE" aria-label="Room code" autocapitalize="characters" autocomplete="off" spellcheck="false"></label><button>Move it here</button></form>${err ? h`<p class="err" role="alert">${err}</p>` : ''}</div>`);
  faces(root); root.onclick = e => { const b = e.target.closest('[data-new],[data-old]'); if (b) { sound.start(); go(b.hasAttribute('data-old') ? mine : null); } };
  root.querySelector('form').onsubmit = e => { e.preventDefault(); const code = e.target.querySelector('input').value.toUpperCase().trim(); if (code.length === 4) { sound.start(); go({ code }); } };
  if (new URLSearchParams(location.search).has('auto')) go(null);
  function go(saved) {
    let room = saved; const conn = connect(), el = fresh(); keepAwake(); waking(el, 'The TV is waking up');
    conn.onopen = () => conn.send(room ? { t: 'tv', code: room.code, token: room.token, save: room.save } : { t: 'open' });
    conn.onstate = up => ui?.state(up);
    conn.onmsg = m => {
      if (m.t === 'opened') { room = { code: m.code, token: m.token, at: Date.now(), save: room?.save }; store.set('na-tv', room); if (!ui) { sound.start(); el.className = ''; ui = mountTV(el, conn, { qr: `/qr/${m.code}.svg` }); } }
      else if (m.t === 'save') { room.save = m.blob; store.set('na-tv', room); }
      else if (m.t === 'view') ui?.view(m.v, m.timer);
      else if (m.t === 'emote') ui?.emote(m);
      else if (m.t === 'err' || m.t === 'bye') { conn.stop(); if (m.gone) store.del('na-tv'); tv(m.err ?? m.why ?? ''); }
    };
  }
}

// Shown if the free server is still getting out of bed.
function waking(el, line) { el.className = 'phone'; el.innerHTML = String(h`<div class="waking"><canvas class="face" data-critter="possum" data-color="#c77dff" data-mood="sleep"></canvas><h1>One second</h1><p>${line}. If nobody has played in a while, this can take a minute.</p></div>`); faces(el); }

function phone() {
  const want = (new URLSearchParams(location.search).get('r') ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  const saved = store.get('na-me'); let me = saved && Date.now() - saved.at < DAY && (!want || want === saved.code) ? saved : null;
  let conn = null, ui = null, err = '', busy = false;
  const form = () => {
    ui = null; const root = fresh(); root.className = 'phone';
    root.innerHTML = String(h`<form class="join"><canvas class="logo" data-logo role="img" aria-label="Shenanigans"></canvas><label>Room code, it's on the TV<input id="code" value="${want}" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ABCD" required></label><label>Your name<input id="name" maxlength="12" autocomplete="nickname" value="${store.get('na-name') ?? ''}" placeholder="12 letters or less" required></label>${err ? h`<p class="err" role="alert">${err}</p>` : ''}<button class="go" ${busy ? 'disabled' : ''}>${busy ? 'Joining' : 'Let me in'}</button><a href="/tv">Put the game on this screen instead</a></form>`);
    faces(root); root.querySelector(want ? '#name' : '#code').focus?.();
    root.querySelector('form').onsubmit = e => { e.preventDefault(); const code = root.querySelector('#code').value.toUpperCase().trim(), name = root.querySelector('#name').value.trim(); store.set('na-name', name); err = ''; me = { code, name, at: Date.now() }; start(); };
  };
  function start() {
    keepAwake(); conn?.stop(); conn = connect();
    const c = conn; waking(fresh(), 'Finding your room');
    c.onopen = () => c.send({ t: 'join', code: me.code, name: me.name, token: me.token, save: me.save });
    c.onstate = up => ui?.state(up);
    c.leave = () => { store.del('na-me'); me = null; c.stop(); form(); };
    c.photo = async blob => { const r = await fetch(`/photo/${me.code}`, { method: 'POST', headers: { 'x-token': me.token, 'content-type': 'image/jpeg' }, body: blob }); if (!r.ok) throw new Error('refused'); };
    c.onmsg = m => {
      if (m.t === 'joined') { me = { ...me, id: m.id, token: m.token, at: me.at }; store.set('na-me', me); history.replaceState(null, '', '/?r=' + me.code); ui ??= mountPhone(fresh(), c, { onRead: t => { store.set('na-read', t); }, wasRead: t => store.get('na-read') === t }); }
      else if (m.t === 'save') { me.save = m.blob; store.set('na-me', me); }
      else if (m.t === 'view') ui?.view(m.v, m.timer);
      else if (m.t === 'err') { err = m.err; c.stop(); store.del('na-me'); me = null; form(); }
      else { if (m.t === 'bye') { c.stop(); if (m.gone) store.del('na-me'); } ui?.msg(m); }
    };
  }
  me ? start() : form();
}
