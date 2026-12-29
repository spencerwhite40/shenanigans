import { raw } from './dom.js';
// Neon tube signs, one per game. Stroke only, lit with a CSS glow.
const SIGNS = {
  lowball: '<path d="M22 58 L58 22 H94 Q98 22 98 26 V62 L62 98 Q58 102 54 98 L22 66 Q18 62 22 58Z"/><circle cx="82" cy="38" r="6"/><path d="M64 48 Q52 42 48 52 Q46 60 57 62 Q69 64 66 73 Q61 82 48 75 M60 40 L54 84"/>',
  blanks: '<rect x="14" y="26" width="62" height="78" rx="8" transform="rotate(-9 45 65)"/><rect x="46" y="18" width="62" height="78" rx="8" transform="rotate(8 77 57)"/><path d="M58 74 L96 79"/><path d="M62 40 L92 44 M61 52 L82 55"/>',
  alibi: '<path d="M20 60 Q60 14 100 60 Q60 106 20 60Z"/><circle cx="60" cy="60" r="17"/><path d="M60 51 V60 L67 65"/><path d="M26 100 L98 18"/>',
  plug: '<path d="M44 44 H76 V62 Q76 78 60 78 Q44 78 44 62Z"/><path d="M52 44 V26 M68 44 V26"/><path d="M60 78 V90 Q60 104 78 104 Q96 104 96 88 V70"/><path d="M20 40 L30 46 M16 60 H28 M20 80 L30 74"/>',
  photos: '<rect x="16" y="26" width="76" height="62" rx="8"/><path d="M22 80 L44 56 L58 70 L70 60 L88 78"/><circle cx="68" cy="44" r="7"/><path d="M36 100 H98 Q104 100 104 94 V46"/>',
  whosaid: '<path d="M12 24 H28 L40 76 H92 L104 38 H32"/><path d="M37 57 H98 M52 38 L56 76 M78 38 L76 76"/><circle cx="48" cy="94" r="7"/><circle cx="84" cy="94" r="7"/>',
};
export const sign = id => raw(`<svg class="sign" viewBox="0 0 120 120" aria-hidden="true">${SIGNS[id] ?? ''}</svg>`);

// Line-up portraits for Bad Alibi: a body, a head and one of ten hats or hairstyles.
const HATS = [
  '<path d="M38 44 H102 L94 38 Q92 16 70 16 Q48 16 46 38Z"/>', // fedora
  '<path d="M44 50 Q40 14 70 14 Q100 14 96 50 L104 92 L92 80 L90 46 Q70 34 50 46 L48 80 L36 92Z"/>', // long hair
  '<path d="M50 38 H90 V4 H50Z M36 38 H104 V46 H36Z"/>', // top hat
  '<path d="M46 44 Q46 22 70 22 Q94 22 94 44 L116 48 L94 50 H46Z"/>', // cap
  '<path d="M42 46 Q30 20 52 20 Q56 4 72 12 Q92 2 94 20 Q112 24 98 46 Q84 30 70 34 Q56 30 42 46Z"/>', // curls
  '<path d="M46 42 Q48 24 70 24 Q92 24 94 42Z M62 24 Q58 6 70 6 Q82 6 78 24Z"/>', // bun
  '<path d="M44 42 H96 L90 22 Q98 6 84 8 Q70 -2 56 8 Q42 6 50 22Z"/>', // chef
  '<path d="M46 44 L52 14 L62 32 L70 8 L78 32 L88 14 L94 44Z"/>', // crown or spikes
  '<path d="M26 42 Q70 24 114 42 Q108 50 70 44 Q32 50 26 42Z M50 38 Q52 14 70 20 Q88 14 90 38Z"/>', // cowboy
  '<path d="M46 40 Q48 18 74 18 Q104 14 100 34 Q84 28 46 40Z"/>', // quiff
];
export const mug = (color, i, jailed = false) => raw(`<svg class="mug" viewBox="0 0 140 190" aria-hidden="true"><g style="fill:${/^#[0-9a-f]{6}$/i.test(color) ? color : '#888'}"><path d="M8 190 Q8 118 52 110 L56 92 H84 L88 110 Q132 118 132 190Z" opacity=".82"/><path d="M58 94 H82 L88 112 L70 134 L52 112Z" fill="#0a060e" opacity=".5"/><ellipse cx="70" cy="62" rx="26" ry="33"/></g><g fill="#0a060e">${HATS[i % HATS.length]}<path d="M56 60 h9 M75 60 h9" stroke="#0a060e" stroke-width="5" stroke-linecap="round"/><path d="M61 80 Q70 ${76 + (i % 3) * 4} 79 80" fill="none" stroke="#0a060e" stroke-width="4" stroke-linecap="round"/></g>${jailed ? '<g stroke="#c9c2d6" stroke-width="7"><path d="M14 0V190M48 0V190M82 0V190M116 0V190"/><path d="M0 12H140M0 150H140"/></g>' : ''}</svg>`);
export const crown = raw('<svg class="crown" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 18 L1 5 L7 10 L12 1 L17 10 L23 5 L22 18Z"/></svg>');
