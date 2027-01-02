// Getting a picture off the phone in one piece.
export const dataBytes = d => { const s = atob(String(d).split(',')[1] ?? ''), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
export const blobBytes = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(new Uint8Array(r.result)); r.onerror = () => no(r.error ?? new Error('read')); r.readAsArrayBuffer(b); });
export const isPicture = b => b?.length > 100 && (b[0] === 0xff && b[1] === 0xd8 || b[0] === 0x89 && b[1] === 0x50);
export const dataURL = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return `data:image/${b[0] === 0x89 ? 'png' : 'jpeg'};base64,${btoa(s)}`; };
// send(body, type) does one try. Plain bytes first, and if the phone or the game chokes on those, the same picture again as text.
export async function deliver(pic, send) {
  const b = pic instanceof Uint8Array ? pic : pic.raw instanceof Uint8Array ? pic.raw : await blobBytes(pic).catch(() => null), t = Date.now(); if (!isPicture(b)) return send(pic, 'image/jpeg');
  try { return await send(b, b[0] === 0x89 ? 'image/png' : 'image/jpeg'); } catch (x) { if (!(x?.status === 415 || !x?.status && Date.now() - t < 8000)) throw x; note('resend', x); return send(dataURL(b), 'text/plain'); }
}
// What went wrong, in a few words, so it can be fixed: the step and the error, never a name or a picture.
let notes = 0; export function note(step, x) { if (++notes > 12 || typeof fetch === 'undefined') return; fetch('/oops', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: `${step}: ${x?.name ?? ''} ${x?.status ?? ''} ${x?.message ?? x}`.slice(0, 160) }).catch(() => {}); }
