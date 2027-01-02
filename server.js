// One small process: serves the pages, holds the rooms in memory, and talks to phones over WebSocket.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws'; import QRCode from 'qrcode';
import { Room } from './engine/room.js';

const DIR = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(DIR, 'public');
const PORT = Number(process.env.PORT ?? 3000), SPEED = Number(process.env.SPEED ?? 1), HOURS = 18 * 3600e3;
const CODE = 'BCDFGHJKLMNPQRSTVWXZ', MAX_ROOMS = Number(process.env.MAX_ROOMS ?? 200), MAX_PHOTO = 1.5e6, MAX_BODY = 2.1e6;
// Seals the save that each phone keeps. Set SECRET when hosting, so a restart can still open them.
const KEY = crypto.createHash('sha256').update(process.env.SECRET || localSecret()).digest();
function localSecret() { const f = path.join(DIR, '.secret'); try { return fs.readFileSync(f, 'utf8'); } catch { const s = crypto.randomBytes(32).toString('hex'); try { fs.writeFileSync(f, s, { mode: 0o600 }); } catch { /* read-only disk */ } return s; } }
const seal = o => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv); const d = Buffer.concat([c.update(JSON.stringify(o)), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64'); };
const unseal = s => { try { const b = Buffer.from(String(s), 'base64'), c = crypto.createDecipheriv('aes-256-gcm', KEY, b.subarray(0, 12)); c.setAuthTag(b.subarray(12, 28)); const o = JSON.parse(Buffer.concat([c.update(b.subarray(28)), c.final()])); return o.v === 1 && Date.now() - o.born < HOURS ? o : null; } catch { return null; } };

const rooms = new Map(), socks = new Map(); let nextConn = 1;
const lan = () => Object.values(os.networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal)?.address;
// The address phones should use. On a laptop at home, "localhost" would point each phone at itself.
function hostFor(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, '');
  const proto = String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0] === 'https' ? 'https' : 'http', host = String(req.headers.host ?? '').replace(/[^\w.:[\]-]/g, '');
  return `${proto}://${/^(localhost|127\.)/.test(host) && lan() ? host.replace(/^[^:]+/, lan()) : host}`;
}
function build(code, origin, snap) {
  const photos = new Map(), flops = new Map(); let timer = null, all = false;
  const opts = { code, speed: SPEED, joinHost: origin.replace(/^https?:\/\//, ''), send: (id, m) => { const s = socks.get(id); if (s?.readyState === 1) s.send(JSON.stringify(m)); },
    dropPhotos: src => { if (src) return photos.delete(src.split('/').pop()); for (const [id, b] of photos) if (!e.room.keeps(b.src)) photos.delete(id); },
    onFlop: f => { clearTimeout(flops.get(f.text)); flops.set(f.text, setTimeout(() => { flops.delete(f.text); if (f.taps) console.log('flop', JSON.stringify(f)); }, 20000)); }, // the prompt's own words and how many taps, nobody's name
    onChange: (r, light) => { all ||= !light; timer ??= setTimeout(() => { timer = null; const blob = seal(r.snapshot()), every = all; all = false; for (const [id, c] of r.conns) if (every || c.role === 'tv' || c.id === r.hostId) opts.send(id, { t: 'save', blob }); }, 700); } };
  const e = { room: null, origin, photos }, room = e.room = snap ? Room.restore(snap, opts) : new Room(opts); room.onFlop = opts.onFlop; rooms.set(code, e); return e;
}
function newCode() { for (;;) { const c = Array.from({ length: 4 }, () => CODE[crypto.randomInt(CODE.length)]).join(''); if (!rooms.has(c)) return c; } }
// Find the room, or bring it back from the save a phone or TV is carrying.
function find(code, save, origin) {
  code = String(code ?? '').toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) return null;
  const e = rooms.get(code), snap = save ? unseal(save) : null;
  if (snap?.code === code) { if (!e) return rooms.size < MAX_ROOMS ? build(code, origin, snap) : null; e.room.absorb(snap); }
  return rooms.get(code) ?? null;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.wasm': 'application/wasm', '.task': 'application/octet-stream', '.txt': 'text/plain; charset=utf-8' };
const CSP = "default-src 'self'; img-src 'self' data: blob:; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; frame-ancestors 'self'; base-uri 'none'";
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponentSafe((req.url ?? '/').split('?')[0]);
  const end = (n, body = '', h = {}) => { res.writeHead(n, { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...h }); res.end(body); };
  try {
    if (p === '/healthz') { const L = [...rooms.values()].filter(e => e.room.conns.size); return end(200, `ok rooms=${rooms.size} open=${L.length} playing=${L.filter(e => e.room.game).length} phones=${L.reduce((n, e) => n + e.room.players.filter(p => p.conn).length, 0)} mb=${Math.round(process.memoryUsage().rss / 1048576)}`); }
    let m;
    if ((m = p.match(/^\/(photo|face)\/([A-Z]{4})$/)) && req.method === 'POST') return void takePhoto(req, m[2], end, m[1] === 'face');
    if (p === '/oops' && req.method === 'POST') return void oops(req, end);
    if (p === '/line' || p.startsWith('/line/')) return void poll(req, res, p, end);
    if (req.method !== 'GET' && req.method !== 'HEAD') return end(405);
    if ((m = p.match(/^\/(?:photo|face)\/([A-Z]{4})\/([\w-]{16,})$/))) { const b = rooms.get(m[1])?.photos.get(m[2])?.jpg; return b ? end(200, b, { 'content-type': b[0] === 0x89 ? 'image/png' : 'image/jpeg', 'cache-control': 'no-store' }) : end(404); }
    if ((m = p.match(/^\/qr\/([A-Z]{4})\.svg$/))) { const e = rooms.get(m[1]); if (!e) return end(404); return end(200, await QRCode.toString(`${e.origin}/?r=${m[1]}`, { type: 'svg', margin: 1, width: 520, errorCorrectionLevel: 'M' }), { 'content-type': 'image/svg+xml' }); }
    const file = p === '/' || p === '/tv' ? 'index.html' : p.slice(1), full = path.join(PUB, file);
    if (!full.startsWith(PUB + path.sep) || !TYPES[path.extname(full)]) return end(404, 'Not here');
    const zip = !fs.existsSync(full) && file.endsWith('.wasm') && fs.existsSync(full + '.gz'); if (!zip && !fs.existsSync(full)) return end(404, 'Not here'); // the face finder is kept packed
    end(200, fs.readFileSync(zip ? full + '.gz' : full), { 'content-type': TYPES[path.extname(full)], ...(zip ? { 'content-encoding': 'gzip' } : {}), 'content-security-policy': CSP, 'cache-control': /^fonts\/|\.webp$|\/vision\//.test(file) ? 'public, max-age=604800' : 'no-cache' });
  } catch { end(500); }
});
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return '/bad'; } }
function takePhoto(req, code, end, face) {
  const e = rooms.get(code), who = e?.room.players.find(x => x.token === req.headers['x-token']);
  if (!who) return end(403);
  const parts = []; let n = 0, over = false;
  req.on('data', d => { n += d.length; if (n > MAX_BODY) { over = true; parts.length = 0; } else if (!over) parts.push(d); });
  req.on('end', () => {
    let raw = over ? null : Buffer.concat(parts); parts.length = 0; if (raw && /^text\/plain/.test(req.headers['content-type'] ?? '')) raw = Buffer.from(raw.toString('latin1').replace(/^data:image\/(?:jpeg|png);base64,/, ''), 'base64');
    if (over || raw.length > MAX_PHOTO) return end(413); const jpg = plainJpeg(raw) ?? plainPng(raw) ?? (face && raw.length > 2000 && raw.readUInt32BE(0) >>> 8 === 0xffd8ff ? raw : null); // a face is drawn by our own page, so an oddly built one is still just a face
    if (!jpg) { console.log('picture turned away', face ? 'face' : 'photo', raw.length, raw.subarray(0, 4).toString('hex')); return end(415); }
    const id = crypto.randomBytes(18).toString('base64url'); const src = `/${face ? 'face' : 'photo'}/${code}/${id}`; e.photos.set(id, { jpg, src });
    if (face) { const old = e.room.setFace(who.id, src, String(req.headers['x-suit'] ?? '')); if (!old) { e.photos.delete(id); return end(409); } if (old.old) e.photos.delete(old.old.split('/').pop()); return end(204); }
    const old = e.room.game?.pics?.[who.id]?.src;
    if (!e.room.photo(who.id, src)) { e.photos.delete(id); return end(409); }
    if (old) e.photos.delete(old.split('/').pop()); end(204);
  });
}
// Only real JPEGs, with every metadata block (location, camera, comments) cut out, even if a phone sent them.
export function plainJpeg(b) {
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const out = [b.subarray(0, 2)]; let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null; const t = b[i + 1]; if (t === 0xff) { i++; continue; } if (t === 1 || (t >= 0xd0 && t <= 0xd7)) { i += 2; continue; } const len = b.readUInt16BE(i + 2); // padding and bare markers are allowed
    if (t === 0xda) { out.push(b.subarray(i)); return Buffer.concat(out); }
    if (len < 2 || i + 2 + len > b.length) return null;
    if (!((t >= 0xe1 && t <= 0xef) || t === 0xfe)) out.push(b.subarray(i, i + 2 + len)); i += 2 + len;
  }
  return null;
}

// The same for a PNG, which some phones make instead: only the parts that are the picture.
export function plainPng(b) {
  if (b.length < 100 || b.readUInt32BE(0) !== 0x89504e47 || b.readUInt32BE(4) !== 0x0d0a1a0a) return null; const out = [b.subarray(0, 8)]; let i = 8;
  while (i + 12 <= b.length) { const len = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8); if (i + 12 + len > b.length) return null; if (['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'].includes(t)) out.push(b.subarray(i, i + 12 + len)); i += 12 + len; if (t === 'IEND') return Buffer.concat(out); }
  return null;
}
// A phone saying what broke, in a few plain words. No names, no pictures, and not more than a handful a minute.
let oopses = 0; setInterval(() => { oopses = 0; }, 60000).unref();
function oops(req, end) { let s = ''; req.on('data', d => { if (s.length < 400) s += d; }); req.on('end', () => { if (++oopses <= 40) console.log('phone trouble', (req.headers['user-agent']?.match(/(?:Version|Chrome|Firefox)\/[\d.]+/)?.[0] ?? '?'), s.replace(/[^\w .,:()/-]/g, '').slice(0, 160)); end(204); }); }

// One player's or TV's line to a room, whichever way it got here.
function line(req, io) {
  const id = nextConn++, origin = hostFor(req); let e = null, budget = 80;
  socks.set(id, io); const say = m => io.send(JSON.stringify(m)), refill = setInterval(() => { budget = Math.min(80, budget + 20); }, 1000);
  return {
    message(d) {
      if (--budget < 0) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return;
      try {
        if (m.t === 'ping') return say({ t: 'pong' });
        if (e) return e.room.message(id, m);
        if (m.t === 'open') { if (rooms.size >= MAX_ROOMS) return say({ t: 'err', err: 'Too many rooms are open right now.' }); e = build(newCode(), origin); say({ t: 'opened', code: e.room.code, token: e.room.tvToken }); e.room.attachTV(id, e.room.tvToken); }
        else if (m.t === 'tv' || m.t === 'join') {
          const f = find(m.code, m.save, origin); if (!f) return say({ t: 'err', err: m.t === 'tv' ? 'That room has closed. Start a new one.' : 'No room with that code. Check the TV.', gone: true });
          if (m.t === 'tv') { // A new screen can take over with just the code, once the old one is off.
            if (m.token !== f.room.tvToken && (m.token || f.room.tvs.length)) return say({ t: 'err', err: m.token ? 'That screen isn\'t part of this room.' : 'That room is still on another screen. Close it there first. If you just did, wait half a minute.', gone: true }); e = f; say({ t: 'opened', code: f.room.code, token: f.room.tvToken }); f.room.attachTV(id, f.room.tvToken); }
          else { const orig = f.room.send; let early = []; f.room.send = (c, x) => c === id ? early.push(x) : orig(c, x); const r = f.room.join(id, { name: m.name, token: typeof m.token === 'string' ? m.token : null }); f.room.send = orig; if (r.err) return say({ t: 'err', ...r }); e = f; say({ t: 'joined', id: r.id, token: r.token }); early.forEach(say); }
        }
      } catch (x) { console.error('message failed', x); }
    },
    close() { clearInterval(refill); socks.delete(id); e?.room.disconnect(id); },
  };
}
const foreign = req => { if (!req.headers.origin) return false; try { return new URL(req.headers.origin).host !== req.headers.host; } catch { return true; } };
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });
wss.on('connection', (ws, req) => {
  if (foreign(req)) return ws.close(1008);
  ws.alive = true; const l = line(req, ws);
  ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => {}); ws.on('message', d => l.message(d)); ws.on('close', () => l.close());
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000).unref();

// The spare way in, for networks and TV browsers that won't hold a WebSocket open: the page asks, and the answer waits for news.
const polls = new Map(), MAX_POLLS = 600;
function poll(req, res, p, end) {
  const json = (n, o) => end(n, JSON.stringify(o), { 'content-type': 'application/json', 'cache-control': 'no-store' }), key = p.slice(6);
  if (foreign(req)) return end(403);
  if (req.method === 'POST' && !key) {
    if (polls.size >= MAX_POLLS) return end(503); const id = crypto.randomBytes(18).toString('base64url'), s = { q: [], wait: null, seen: Date.now() };
    s.flush = () => { if (!s.wait || !s.q.length) return; const w = s.wait; s.wait = null; clearTimeout(w.t); w.go(s.q.splice(0)); };
    s.line = line(req, { get readyState() { return 1; }, send: d => { s.q.push(d); if (s.q.length > 400) s.q.splice(0, 200); setImmediate(s.flush); } }); polls.set(id, s); return json(200, { id });
  }
  const s = polls.get(key); if (!s) return end(410); s.seen = Date.now();
  if (req.method === 'POST') { let b = ''; req.on('data', d => { b += d; if (b.length > 256 * 1024) req.destroy(); }); req.on('end', () => { try { for (const m of JSON.parse(b).slice(0, 40)) s.line.message(JSON.stringify(m)); } catch { return end(400); } end(204); }); return; }
  if (s.wait) { clearTimeout(s.wait.t); s.wait.go([]); }
  const w = s.wait = { go: q => json(200, q.map(x => JSON.parse(x))), t: setTimeout(() => { if (s.wait === w) { s.wait = null; w.go([]); } }, 20000) };
  res.on('close', () => { if (s.wait === w) { clearTimeout(w.t); s.wait = null; } }); s.flush();
}
setInterval(() => { const now = Date.now(); for (const [id, s] of polls) if (s.wait) s.seen = now; else if (now - s.seen > 9000) { polls.delete(id); s.line.close(); } }, 2000).unref();
setInterval(() => { const now = Date.now(); for (const [c, { room }] of rooms) { room.tick(); if (now - room.born > HOURS || (!room.conns.size && now - room.touched > 2 * 3600e3)) { room.close(); rooms.get(c).photos.clear(); rooms.delete(c); } } }, 5000).unref();
// One bad moment in one room must never take everybody else's night down with it.
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const k of ['uncaughtException', 'unhandledRejection']) process.on(k, x => { if (x?.code === 'EADDRINUSE') process.exit(1); console.error(k, x); });
if (process.argv[1] === fileURLToPath(import.meta.url)) server.listen(PORT, () => { console.log(`Shenanigans is on.\n  TV:     http://localhost:${PORT}/tv\n  Phones: http://${lan() ?? 'localhost'}:${PORT}`); });
export { server };
