// The sentences for Fill Me In: 8 topics, 4 heat levels each. ____ marks a blank. Heat: 0 Family, 1 Spicy, 2 Raunchy, 3 Unhinged.
import { BLANKS } from './extra.js';
const COLOR = { 'The Grind': '#ffd23c', 'Love & Lust': '#ff3ea5', 'Family Drama': '#ff8a2a', 'Screen Time': '#28dcff', 'Nerd Stuff': '#b6ff3c', 'Body & Buffet': '#ff5252', 'Bad Decisions': '#c77dff', 'Fever Dreams': '#3cffc5' };
export const TOPICS = Object.entries(COLOR).map(([name, color]) => ({ name, color, levels: [0, 1, 2, 3].map(h => BLANKS[`${name} | ${h}`]) }));
