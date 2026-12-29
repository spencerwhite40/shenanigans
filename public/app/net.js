// A line to the room that comes back by itself: after a dropped connection, a locked phone or a restarted server.
// WebSocket first. If that never opens (some networks and TV browsers block it), plain requests do the same job.
let spare = false; // true once this page has learned that WebSockets don't work here
export function connect() {
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  const c = { onmsg: null, onopen: null, onstate: null, up: false, dead: false, via: '' }; let link = null, tries = 0, timer, gen = 0;
  const opened = (l, g) => { if (g !== gen || c.up || c.dead) return l.stop(); link = l; c.via = l.via; tries = 0; c.up = true; c.onstate?.(true); c.onopen?.(); };
  const lost = (l, g) => { if (g !== gen || (link && link !== l)) return; if (!link && !spare) return; link = null; c.up = false; c.onstate?.(false); again(); };
  const again = () => { clearTimeout(timer); if (!c.dead) timer = setTimeout(open, Math.min(4000, 250 * 2 ** tries++)); };
  const got = m => { if (m.t !== 'pong') c.onmsg?.(m); };
  const open = () => {
    clearTimeout(timer); if (c.dead) return; const g = ++gen; link = null;
    if (spare) return void asking(l => opened(l, g), l => lost(l, g), got);
    let failed = 0; const both = l => { if (g === gen && !link && ++failed === 2) { c.onstate?.(false); again(); } };
    const a = socket(url, l => opened(l, g), l => link === l ? lost(l, g) : both(l), got);
    // Give the WebSocket a head start, then try the other way too. Whichever opens first is used.
    setTimeout(() => { if (g !== gen || c.up || c.dead) return; asking(l => { if (g === gen && !c.up) { spare = true; a.stop(); } opened(l, g); }, l => link === l ? lost(l, g) : both(l), got); }, 2500);
  };
  c.send = m => { if (!link || !c.up) return false; return link.send(m); };
  c.stop = () => { c.dead = true; clearTimeout(timer); link?.stop(); };
  const wake = () => { if (document.visibilityState === 'visible' && !c.dead && !c.up) { tries = 0; open(); } };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', wake);
  setInterval(() => c.send({ t: 'ping' }), 20000);
  open(); return c;
}
export function socket(url, up, down, got) {
  const l = { via: 'socket' }; let ws; try { ws = new WebSocket(url); } catch { setTimeout(() => down(l)); l.stop = l.send = () => false; return l; }
  ws.onopen = () => up(l); ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } got(m); }; ws.onclose = () => down(l);
  l.send = m => { if (ws.readyState !== 1) return false; ws.send(JSON.stringify(m)); return true; }; l.stop = () => ws.close(); return l;
}
export function asking(up, down, got) {
  const l = { via: 'requests' }; let id = null, dead = false, out = [], busy = false; const end = () => { if (!dead) { dead = true; down(l); } };
  const post = (p, b) => fetch(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: b, signal: AbortSignal.timeout?.(15000) });
  const push = async () => { if (busy || !out.length || dead) return; busy = true; const q = out.splice(0, 40); try { const r = await post('/line/' + id, JSON.stringify(q)); if (!r.ok) end(); } catch { end(); } busy = false; push(); };
  const listen = async () => { while (!dead) { try { const r = await fetch('/line/' + id, { cache: 'no-store', signal: AbortSignal.timeout?.(35000) }); if (!r.ok) return end(); for (const m of await r.json()) if (!dead) got(m); } catch { return end(); } } };
  l.send = m => { if (dead || !id) return false; out.push(m); push(); return true; }; l.stop = () => { dead = true; };
  post('/line', '').then(async r => { if (!r.ok) throw 0; id = (await r.json()).id; if (dead) return; listen(); up(l); }).catch(end); return l;
}
export const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } } };
export async function keepAwake() {
  let held = null; const get = async () => { if (held && !held.released) return; try { held = await navigator.wakeLock?.request('screen') ?? null; } catch { /* some phones only allow it after a tap */ } };
  get(); document.addEventListener('click', get); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && get());
}
