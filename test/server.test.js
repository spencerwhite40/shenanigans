// Real server, real sockets: a TV and a room full of phones, plus everything that goes wrong at a party.
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { WebSocket } from 'ws';
import { plainJpeg, plainPng } from '../server.js'; import { deliver, dataURL, dataBytes, isPicture } from '../public/app/send.js'; import { botMove } from '../engine/bots.js';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), PORT = 41000 + (process.pid % 2000), base = `http://127.0.0.1:${PORT}`, wait = ms => new Promise(r => setTimeout(r, ms));
let proc; const boot = async speed => { proc = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT, SPEED: speed, SECRET: 'test-only' }, stdio: ['ignore', 'ignore', 'inherit'] }); for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/healthz')).ok) return; } catch { /* not up yet */ } await wait(50); } throw new Error('server did not start'); };
const halt = () => new Promise(r => { proc.once('exit', r); proc.kill(); }); after(() => proc?.kill());
function client(hello) { const ws = new WebSocket(base.replace('http', 'ws') + '/ws'), c = { ws, log: [], v: null, save: null, me: null, send: m => ws.readyState === 1 && ws.send(JSON.stringify(m)) }; ws.on('error', () => {}); ws.on('open', () => c.send(hello)); ws.on('message', d => { const m = JSON.parse(d); c.log.push(m); if (m.t === 'view') c.v = m.v; if (m.t === 'save') c.save = m.blob; if (m.t === 'joined' || m.t === 'opened') c.me = m; c.auto?.(); }); return c; }
const until = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const x = f(); if (x) return x; await wait(10); } throw new Error('timed out: ' + f); };
const JPG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');

test('eight phones play every game over real sockets', { timeout: 60000 }, async () => {
  await boot('.012'); const tv = client({ t: 'open' }); await until(() => tv.me); const code = tv.me.code;
  const phones = Array.from({ length: 8 }, (_, i) => client({ t: 'join', code, name: 'Guest ' + i })); await until(() => phones.every(p => p.v)); await until(() => tv.v.people.length === 8);
  assert.ok((await (await fetch(`${base}/qr/${code}.svg`)).text()).includes('<svg'));
  for (const p of phones) p.auto = () => { const m = p.v && botMove(p.v); if (!m || p.busy === p.v.body.k) return; if (m.t === 'botphoto') { p.busy = p.v.body.k; if (m.v) fetch(`${base}/photo/${code}`, { method: 'POST', headers: { 'x-token': p.me.token }, body: JPG }); else p.send({ t: 'act', a: 'nope' }); } else if (p.v.body.ui !== 'plug') { p.busy = p.v.body.k; p.send(m); } };
  const host = phones.find(p => p.v.me.host); host.send({ t: 'host', a: 'length', v: 'short' });
  for (const id of ['lowball', 'blanks', 'alibi', 'plug', 'photos', 'whosaid']) {
    host.send({ t: 'host', a: 'select', v: id }); host.send({ t: 'host', a: 'start' }); await until(() => tv.v.screen === 'game' && tv.v.body.game === id).catch(() => { throw new Error(`${id} did not start: ${JSON.stringify([tv.v.screen, tv.v.toast, tv.v.paused, host.v.me, host.v.host?.count])}`); });
    let img = null; const seen = new Set(); await until(() => { seen.add(tv.v.body.phase); img ??= tv.v.body.pic?.src; return tv.v.body.phase === 'final'; }, 20000);
    assert.ok(seen.size > 2, id + ' phases: ' + [...seen]); if (id === 'photos') { assert.ok(img, 'photos reached the TV'); assert.equal((await fetch(base + img)).status, 404, 'photos are gone after the game'); }
    host.send({ t: 'host', a: 'menu' }); await until(() => tv.v.screen === 'menu');
  }
  assert.equal(phones.reduce((n, p) => n + p.log.filter(m => m.t === 'err').length, 0), 0); for (const c of [tv, ...phones]) c.ws.close(); await halt();
});
test('a phone locks mid-game, the server restarts, and the party carries on', { timeout: 30000 }, async () => {
  await boot('1'); const tv = client({ t: 'open' }); await until(() => tv.me); const code = tv.me.code, a = client({ t: 'join', code, name: 'Ana' }); await until(() => a.v); const b = client({ t: 'join', code, name: 'Bo' }), c = client({ t: 'join', code, name: 'Cy' }); await until(() => b.v && c.v);
  a.send({ t: 'host', a: 'start' }); await until(() => tv.v.screen === 'game'); b.ws.terminate(); await until(() => tv.v.people.find(p => p.name === 'Bo')?.here === false);
  const b2 = client({ t: 'join', code, token: b.me.token }); await until(() => b2.v); assert.equal(b2.me.id, b.me.id); assert.equal(b2.v.body.ui, 'ready');
  b2.send({ t: 'phrase', a: 'said' }); await until(() => b2.v.phrase.used === 1); await wait(900); const phrase = b2.v.phrase.text, save = b2.save; assert.ok(save); assert.ok(!Buffer.from(save, 'base64').toString('latin1').includes(phrase.slice(0, 8)), 'the save must not be readable');
  await halt(); await boot('1'); const b3 = client({ t: 'join', code, token: b.me.token, save }); await until(() => b3.v); assert.equal(b3.v.phrase.text, phrase); assert.equal(b3.v.phrase.used, 1);
  const tv2 = client({ t: 'tv', code, token: tv.me.token }); await until(() => tv2.v); assert.equal(tv2.v.people.length, 3);
  const bad = client({ t: 'join', code: 'ZZZZ', name: 'x' }); await until(() => bad.log.some(m => m.t === 'err')); const spy = client({ t: 'tv', code, token: 'guess' }); await until(() => spy.log.some(m => m.t === 'err')); assert.equal(spy.v, null);
  const fake = client({ t: 'join', code: 'QQQQ', name: 'x', save: Buffer.from('nonsense, forged by hand, long enough').toString('base64') }); await until(() => fake.log.some(m => m.t === 'err'));
  for (const junk of ['{', '[]', 'null', '{"t":"act"}', '{"t":"phrase","a":"call"}', '{"t":"host","a":"kick","v":{}}']) b3.ws.send(junk); await wait(100); assert.equal((await fetch(base + '/healthz')).status, 200);
  for (const [url, want] of [['/../server.js', 404], ['/%2e%2e/server.js', 404], ['/.secret', 404], ['/package.json', 404], ['/', 200], ['/tv', 200], ['/app/style.css', 200]]) assert.equal((await fetch(base + url)).status, want, url);
  assert.equal((await fetch(`${base}/photo/${code}`, { method: 'POST', headers: { 'x-token': 'nope' }, body: JPG })).status, 403);
  assert.equal((await fetch(`${base}/photo/${code}`, { method: 'POST', headers: { 'x-token': b.me.token }, body: Buffer.alloc(2e6) })).status, 413);
  assert.equal((await fetch(`${base}/photo/${code}`, { method: 'POST', headers: { 'x-token': b.me.token }, body: '<svg onload=alert(1)>' + 'x'.repeat(200) })).status, 415); proc.kill();
});
test('location data is cut out of a photo', () => { const gps = Buffer.from('Exif\0\0GPS 39.68,-84.16'), seg = Buffer.concat([Buffer.from([0xff, 0xe1, 0, gps.length + 2]), gps]); const out = plainJpeg(Buffer.concat([JPG.subarray(0, 2), seg, JPG.subarray(2)])); assert.ok(!out.includes('GPS')); assert.deepEqual(out, plainJpeg(JPG)); });
test('the spare connection plays a whole game without a WebSocket', { timeout: 40000 }, async () => {
  await boot('.012');
  const plain = async hello => { const c = { log: [], v: null, me: null, dead: false }, id = (await (await fetch(base + '/line', { method: 'POST' })).json()).id; c.send = m => fetch(`${base}/line/${id}`, { method: 'POST', body: JSON.stringify([m]) }); (async () => { while (!c.dead) { const r = await fetch(`${base}/line/${id}`).catch(() => null); if (!r?.ok) return; for (const m of await r.json()) { c.log.push(m); if (m.t === 'view') c.v = m.v; if (m.t === 'joined' || m.t === 'opened') c.me = m; c.auto?.(); } } })(); await c.send(hello); return c; };
  const tv = await plain({ t: 'open' }); await until(() => tv.me && tv.v); const ps = []; for (let i = 0; i < 4; i++) ps.push(await plain({ t: 'join', code: tv.me.code, name: 'Plain ' + i })); await until(() => ps.every(p => p.v) && tv.v.people.length === 4);
  for (const p of ps) p.auto = () => { const m = p.v && botMove(p.v); if (m && p.busy !== p.v.body.k) { p.busy = p.v.body.k; p.send(m); } };
  await ps[0].send({ t: 'host', a: 'length', v: 'short' }); await ps[0].send({ t: 'host', a: 'start' }); await until(() => tv.v.body?.phase === 'final', 20000);
  assert.equal((await fetch(`${base}/line/nope-not-a-line-here`)).status, 410); for (const c of [tv, ...ps]) c.dead = true; await halt();
});
test('the game can move to another screen with just the code, but only once the first one is off', { timeout: 20000 }, async () => {
  await boot('1'); const tv = client({ t: 'open' }); await until(() => tv.me); const code = tv.me.code, a = client({ t: 'join', code, name: 'Ana' }); await until(() => a.v); const no = client({ t: 'tv', code }); await until(() => no.log.length); assert.equal(no.log[0].t, 'err');
  tv.ws.terminate(); await wait(200); const two = client({ t: 'tv', code }); await until(() => two.v); assert.equal(two.v.people[0].name, 'Ana'); two.send({ t: 'host', a: 'select', v: 'plug' }); await until(() => two.v.selected === 'plug'); for (const c of [a, no, two]) c.ws.close(); await halt();
});

test('your own face: only the room can see it, a restart asks your phone for it again, and leaving deletes it', { timeout: 30000 }, async () => {
  await boot('.05'); const tv = client({ t: 'open' }); await until(() => tv.me); const code = tv.me.code, [a, b, c] = ['Ann', 'Bo', 'Cy'].map(name => client({ t: 'join', code, name })); await until(() => a.v && b.v && c.v);
  const post = (p, suit, body = JPG) => fetch(`${base}/face/${code}`, { method: 'POST', headers: { 'x-token': p.me.token, 'x-suit': suit }, body }); assert.equal((await fetch(`${base}/face/${code}`, { method: 'POST', headers: { 'x-token': 'nope', 'x-suit': 'taco' }, body: JPG })).status, 403); assert.equal((await post(a, 'taco', 'x'.repeat(300))).status, 415);
  assert.equal((await post(a, 'taco')).status, 204); const mine = () => tv.v.people.find(p => p.name === 'Ann').critter; await until(() => mine().startsWith('me:taco:')); const one = mine().split(':')[2], got = await fetch(base + one); assert.equal(got.status, 200); assert.equal(got.headers.get('cache-control'), 'no-store');
  assert.equal((await post(a, 'duck')).status, 204); await until(() => mine().startsWith('me:duck:')); const two = mine().split(':')[2]; assert.equal((await fetch(base + one)).status, 404, 'a retake replaces the first one'); await until(() => a.save && tv.save); await wait(900); const save = tv.save;
  await halt(); await boot('.05'); const tv2 = client({ t: 'open', code, token: tv.me.token, save }); await until(() => tv2.me && tv2.v); const a2 = client({ t: 'join', code, name: 'Ann', token: a.me.token, save }); await until(() => a2.v); assert.equal(a2.v.me.needFace, true, 'the phone is asked for its picture'); assert.ok(!a2.v.me.critter.startsWith('me:')); assert.equal((await fetch(base + two)).status, 404, 'nothing survived the restart');
  assert.equal((await fetch(`${base}/face/${code}`, { method: 'POST', headers: { 'x-token': a.me.token, 'x-suit': 'duck' }, body: JPG })).status, 204); await until(() => a2.v.me.critter.startsWith('me:duck:') && !a2.v.me.needFace); const three = a2.v.me.critter.split(':')[2]; a2.send({ t: 'leave' }); await until(() => !tv2.v.people.some(p => p.name === 'Ann')); assert.equal((await fetch(base + three)).status, 404, 'gone with them'); for (const x of [tv, a, b, c, tv2, a2]) x.ws.close(); await halt();
});

const PNG = (() => { const part = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); return b; }; return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), part('IHDR', Buffer.alloc(13)), part('eXIf', Buffer.from('GPS 39.68')), part('IDAT', Buffer.alloc(90)), part('IEND', Buffer.alloc(0))]); })();
test('a face gets in however a phone manages to send it: padded, as a PNG or as text, and an empty one is turned away', { timeout: 20000 }, async () => {
  const pad = Buffer.concat([JPG.subarray(0, 2), Buffer.from([0xff, 0xff]), JPG.subarray(2)]); assert.deepEqual(plainJpeg(pad), plainJpeg(JPG)); assert.ok(!plainPng(PNG).includes('GPS')); assert.equal(plainPng(PNG.subarray(0, 120)), null); assert.deepEqual(Buffer.from(dataBytes(dataURL(new Uint8Array(JPG)))), JPG); assert.ok(isPicture(PNG) && isPicture(JPG) && !isPicture(new Uint8Array(0)));
  await boot('1'); const tv = client({ t: 'open' }); await until(() => tv.me); const code = tv.me.code, a = client({ t: 'join', code, name: 'Ann' }); await until(() => a.v); const post = (body, type = 'image/jpeg') => fetch(`${base}/face/${code}`, { method: 'POST', headers: { 'x-token': a.me.token, 'x-suit': 'taco', 'content-type': type }, body }).then(r => r.status), src = () => base + tv.v.people[0].critter.split(':')[2];
  assert.equal(await post(''), 415); assert.equal(await post(pad), 204); assert.equal(await post(PNG, 'image/png'), 204); await until(() => tv.v.people[0].critter.startsWith('me:taco:')); await wait(200); assert.equal((await fetch(src())).headers.get('content-type'), 'image/png'); assert.equal(await post(dataURL(JPG), 'text/plain'), 204); await wait(200); assert.equal((await fetch(src())).headers.get('content-type'), 'image/jpeg'); assert.equal(await post('data:image/jpeg;base64,' + Buffer.from('<svg>'.repeat(80)).toString('base64'), 'text/plain'), 415); assert.equal(await post(Buffer.alloc(3e6)), 413);
  const tries = []; await deliver(new Uint8Array(JPG), async (b, t) => { tries.push(t); if (t !== 'text/plain') throw Object.assign(new Error('no'), { status: 415 }); }); assert.deepEqual(tries, ['image/jpeg', 'text/plain']); await assert.rejects(deliver(new Uint8Array(JPG), async () => { throw Object.assign(new Error('no'), { status: 409 }); }));
  assert.equal((await fetch(base + '/oops', { method: 'POST', body: 'sew: blank <b>' })).status, 204); for (const c of [tv, a]) c.ws.close(); await halt();
});
