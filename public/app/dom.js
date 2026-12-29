// Tiny view layer: build HTML with h`...` (every value is escaped) and patch it in place with morph().
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Raw(s);
export const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = v => v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v);
export const h = (s, ...v) => new Raw(s.reduce((a, x, i) => a + out(v[i - 1]) + x));

// data-k: when it changes the element is rebuilt, which restarts its entrance animation.
// data-own: the element looks after its own contents (timers, inputs mid-typing).
export function morph(el, html) { const t = document.createElement('template'); t.innerHTML = String(html); kids(el, t.content); }
function kids(a, b) {
  const old = [...a.childNodes], neu = [...b.childNodes];
  neu.forEach((n, i) => {
    const o = old[i];
    if (!o) a.appendChild(n);
    else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && o.dataset.k !== n.dataset.k)) a.replaceChild(n, o);
    else if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; }
    else if (o.nodeType === 1) {
      const own = o.hasAttribute('data-own');
      for (const { name, value } of [...n.attributes]) if (o.getAttribute(name) !== value && !(own && name === 'style')) o.setAttribute(name, value);
      for (const { name } of [...o.attributes]) if (!n.hasAttribute(name) && !(o.nodeName === 'CANVAS' && (name === 'width' || name === 'height')) && !(own && name === 'style')) o.removeAttribute(name);
      if (!own && !/^(INPUT|TEXTAREA)$/.test(o.nodeName)) kids(o, n);
    }
  });
  for (let i = neu.length; i < old.length; i++) old[i].remove();
}
export const money = n => n == null ? 'No deal' : n >= 1e9 ? '$' + trim(n / 1e9) + ' billion' : n >= 1e6 ? '$' + trim(n / 1e6) + ' million' : '$' + Math.round(n).toLocaleString('en-US');
const trim = x => (x >= 100 ? x.toFixed(0) : x.toFixed(1)).replace(/\.0$/, '');

// The clock runs locally from "this much is left", so phone and TV clocks don't have to agree.
export function clock(root, onTick) {
  let t = null, at = 0, lastS = null;
  const draw = () => {
    if (!root.isConnected && root.ownerDocument) { /* keep going: it may be re-attached */ }
    const left = t ? Math.max(0, t.paused ? t.left : t.left - (performance.now() - at)) : 0, s = Math.ceil(left / 1000);
    root.querySelectorAll('[data-secs]').forEach(e => { const x = t ? String(s) : ''; if (e.textContent !== x) e.textContent = x; });
    root.querySelectorAll('[data-bar]').forEach(e => { e.style.transform = `scaleX(${t ? left / t.total : 0})`; });
    if (t && s !== lastS) { lastS = s; onTick?.(s, t); }
  };
  setInterval(draw, 150);
  return { set(x) { if (x?.id !== t?.id) lastS = null; t = x; at = performance.now(); draw(); } };
}
export const blankify = (text, cards = null) => { let i = 0; return h`${text.split(/_{3,}/).map((s, j) => { const tail = j ? s.match(/^[^\s\w]+/)?.[0] ?? '' : ''; return h`${j ? h`<span class="nb">${cards?.[i] != null ? h`<mark>${strip(cards[i++])}</mark>` : raw('<i class="blank" role="img" aria-label="blank"></i>')}${tail}</span>` : ''}${s.slice(tail.length)}`; })}`; };
const strip = s => s.replace(/[.]$/, '');

