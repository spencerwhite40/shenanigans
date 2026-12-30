// Turns the writers' text files into one module the game loads. Run after editing anything in engine/content/more.
import fs from 'node:fs';
const D = new URL('../engine/content/more/', import.meta.url), rd = f => fs.readFileSync(new URL(f, D), 'utf8').trim().split('\n').map(s => s.trim()).filter(Boolean);
const sect = (...f) => { const o = {}; let k; for (const s of f.flatMap(rd)) if (s.startsWith('# ')) o[k = s.slice(2).trim()] = []; else o[k].push(s); return o; };
const out = { LOWBALL: rd('lowball.txt'), CARDS: [...rd('cards-clean.txt'), ...rd('cards-hot.txt')], PHRASES: rd('phrases.txt'), PHOTOS: rd('photos.txt'), WHOSAID: rd('whosaid.txt'), BLANKS: sect('blanks-a.txt', 'blanks-b.txt'),
  TALENT: Object.fromEntries(['solo', 'duo', 'songs', 'impressions', 'twists', 'intros'].map(k => [k, rd(`talent-${k}.txt`)])) };
fs.writeFileSync(new URL('../engine/content/extra.js', import.meta.url), '// Made by tools/content.mjs from engine/content/more. Edit the text files, not this.\n' + Object.entries(out).map(([k, v]) => `export const ${k} = ${JSON.stringify(v, null, 1)};\n`).join(''));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Array.isArray(v) ? v.length : Object.values(v).flat().length])));
