// A short mark for a prompt, so phones can remember what bombed without carrying the words around.
export const mark = t => { let a = 0x811c9dc5, b = 0x9e3779b9; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; b ^= b >>> 13; } return a.toString(36) + (b >>> 0).toString(36).slice(0, 4); };
