// The prompts about the people in the room. Reads engine/content/more/night-*.txt, writes engine/content/night.js.
// A line is "deck | key | text", stars in front for heat. acts carry their kind, lowball a second version for the person it's about.
import fs from 'node:fs'; const dir = new URL('../engine/content/more/', import.meta.url), D = {}, seen = new Set();
for (const f of fs.readdirSync(dir).filter(f => /^night-.*\.txt$/.test(f)).sort()) for (const raw of fs.readFileSync(new URL(f, dir), 'utf8').split('\n')) {
  const l = raw.trim(); if (!l) continue; const heat = l.match(/^\**/)[0].length, [deck, key, ...rest] = l.slice(heat).split(' | ').map(s => s.trim()), id = deck + key + rest.join('|'); if (!rest[0]) throw new Error(`${f}: ${l}`); if (seen.has(id)) throw new Error(`twice: ${l}`); seen.add(id);
  const o = { heat, key }; if (deck === 'acts') [o.kind, o.text] = rest; else if (deck === 'lowball') [o.text, o.own] = rest; else if (deck === 'ask') [o.text, o.eg] = rest; else o.text = rest[0];
  if (/[\u2013\u2014]/.test(l)) throw new Error(`dash: ${l}`); (D[deck] ??= []).push(o);
}
fs.writeFileSync(new URL('../engine/content/night.js', import.meta.url), `// Made by tools/night.mjs from engine/content/more/night-*.txt. Edit the text files, not this.\nexport const NIGHT = {\n${Object.entries(D).map(([k, v]) => `${k}: [\n${v.map(o => ' ' + JSON.stringify(o)).join(',\n')}\n]`).join(',\n')}\n};\n`);
console.log(Object.entries(D).map(([k, v]) => `${k} ${v.length}`).join(', '));
