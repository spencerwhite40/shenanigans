// The TV: one big canvas with a few plain buttons on top for whoever has the mouse.
import { h, morph } from './dom.js';
import { sound } from './sfx.js';
import { env, W, H } from './gfx/kit.js';
import { Show } from './gfx/show.js';
env.make = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
const FACES = ['60px Bungee', '60px "Bungee Inline"', '500 40px Rubik', '800 40px Rubik', '60px "Permanent Marker"', '60px "Tilt Neon"'];
export const fonts = () => Promise.race([Promise.allSettled(FACES.map(f => document.fonts.load(f, 'ABC abc 123'))), new Promise(r => setTimeout(r, 4000))]);
const QUIET = { 'plug:perform': 0, 'plug:curtain': 0, 'alibi:question': .45, 'alibi:talk': .5, 'alibi:story': .55 };

export function mountTV(root, conn, { qr = '' } = {}) {
  root.classList.add('tv'); root.innerHTML = '<canvas class="screen" aria-hidden="true"></canvas><p class="sr" role="status"></p><div class="tvctl"></div>';
  const [cv, sr, ctl] = root.children, ctx = cv.getContext('2d', { alpha: false }), pics = new Map(); let v = null, prev = {}, down = false, q = 1, slow = 0, frames = 0, last = 0, lastS = null, ready = false, idle;
  const image = src => { if (!src) return null; let i = pics.get(src); if (!i) { i = new Image(); i.src = src; pics.set(src, i); if (pics.size > 40) pics.delete(pics.keys().next().value); } return i.complete && i.naturalWidth ? i : null; };
  const show = new Show({ ctx, now: () => performance.now() / 1000, image, qr, sfx: n => sound.play(n) });
  const size = () => { const r = root.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1920 / Math.max(1, r.width)) * q, w = Math.max(320, Math.round(r.width * k)), hh = Math.max(200, Math.round(r.height * k)); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } };
  new ResizeObserver(size).observe(root); size(); fonts().then(() => { ready = true; });
  const tick = now => { if (!root.isConnected) return; requestAnimationFrame(tick); if (!ready) return; const dt = now - last; last = now; try { show.frame(cv.width, cv.height); } catch (e) { if (!show.broke) { show.broke = true; console.error('frame failed', e); } }
    // Slow TV browser: draw fewer pixels rather than fewer frames.
    if (dt < 400) { slow = slow * .97 + dt * .03; if (++frames > 90 && slow > 34 && q > .62) { q = Math.max(.62, q * .85); frames = 0; slow = 16; size(); } }
    const c = show.clock; if (c && !c.paused) { const s = Math.ceil((c.left - (performance.now() / 1000 - c.at) * 1000) / 1000); if (s !== lastS) { lastS = s; if (s <= 5 && s > 0 && ['bid', 'play', 'vote', 'perform', 'snap', 'write', 'guess', 'question'].includes(v?.body?.phase)) sound.play('tick'); } } };
  requestAnimationFrame(tick);
  const buttons = () => { const b = v?.body, final = b?.phase === 'final'; morph(ctl, h`${v?.screen === 'game' ? h`${final ? h`<button data-h="again">Play again</button>` : h`<button data-h="${v.paused ? 'resume' : 'pause'}">${v.paused ? 'Resume' : 'Pause'}</button><button data-h="skip">Skip</button>`}<button data-h="menu">Menu</button>` : v?.screen === 'menu' ? h`<button data-h="start">Start</button>` : ''}<button data-x="mute">${sound.on ? 'Sound on' : 'Sound off'}</button><button data-x="full">Full screen</button>`); };
  const says = () => { const b = v.body; return v.screen === 'menu' ? `Room ${v.code}. ${v.people.length} players in.` : b ? [b.title, b.job, b.prompt?.text, b.ask, b.sight, b.act?.text, b.crime].filter(Boolean)[0] ?? b.phase : ''; };
  root.addEventListener('pointermove', () => { root.classList.add('awake'); clearTimeout(idle); idle = setTimeout(() => root.classList.remove('awake'), 2600); });
  root.addEventListener('click', e => { sound.start(); const t = e.target.closest('button');
    if (!t) { if (v?.screen === 'menu') { const r = cv.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H), x = (e.clientX - r.left - (r.width - W * s) / 2) / s, y = (e.clientY - r.top - (r.height - H * s) / 2) / s; v.games.forEach((g, i) => { if (Math.abs(x - 836 - (i % 3) * 262) < 122 && Math.abs(y - 200 - Math.floor(i / 3) * 168) < 78) conn.send({ t: 'host', a: 'select', v: g.id }); }); } return; }
    if (t.dataset.h) conn.send({ t: 'host', a: t.dataset.h, v: t.dataset.v }); if (t.dataset.x === 'mute') sound.toggle(); if (t.dataset.x === 'full') document.fullscreenElement ? document.exitFullscreen?.() : root.requestFullscreen?.().catch(() => {}); buttons(); });
  const noises = () => { const b = v.body, now = { n: v.people.length, k: b?.k ?? v.screen, done: b?.done?.length ?? 0, sel: v.selected }; if (now.n > (prev.n ?? now.n)) sound.play('join'); if (prev.k && now.k !== prev.k) sound.play('phase'); else if (now.done > (prev.done ?? 0)) sound.play('lock'); if (prev.sel && now.sel && now.sel !== prev.sel) sound.play('pop'); prev = now;
    const id = v.screen !== 'game' ? 'menu' : b.phase === 'nap' ? null : b.phase === 'recap' || (b.game === 'lowball' && b.phase === 'final') ? 'recap' : b.game; sound.song(v.paused ? null : id, QUIET[`${b?.game}:${b?.phase}`] ?? 1); };
  return { emote(m) { show.emote(m.id, m.v); sound.play(m.v === 'tomato' ? 'splat' : 'pop'); }, view(nv, timer) { v = nv; show.view(nv, timer); noises(); buttons(); const s = says(); if (sr.textContent !== s) sr.textContent = s; for (const p of [v.body?.pic, ...(v.body?.pics ?? [])]) if (p?.src) image(p.src); }, state(up) { down = !up; show.down = down; } };
}
