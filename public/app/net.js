// WebSocket that comes back by itself: after a dropped connection, a locked phone or a restarted server.
export function connect(path = '/ws') {
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + path;
  const c = { onmsg: null, onopen: null, onstate: null, up: false, dead: false }; let ws, tries = 0, timer;
  const open = () => {
    clearTimeout(timer); if (c.dead) return;
    ws = new WebSocket(url);
    ws.onopen = () => { tries = 0; c.up = true; c.onstate?.(true); c.onopen?.(); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t !== 'pong') c.onmsg?.(m); };
    ws.onclose = () => { c.up = false; c.onstate?.(false); if (!c.dead) timer = setTimeout(open, Math.min(4000, 250 * 2 ** tries++)); };
  };
  c.send = m => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; };
  c.stop = () => { c.dead = true; ws?.close(); };
  const wake = () => { if (document.visibilityState === 'visible' && !c.dead && ws?.readyState !== 1 && ws?.readyState !== 0) { tries = 0; open(); } };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', wake);
  setInterval(() => c.send({ t: 'ping' }), 20000);
  open(); return c;
}
export const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } } };
export async function keepAwake() {
  const get = async () => { try { await navigator.wakeLock?.request('screen'); } catch { /* not allowed on plain http */ } };
  get(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && get());
}
