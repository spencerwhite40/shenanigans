import { lines } from './util.js';
import { TALENT } from './extra.js';
// No Talent Required. Song titles and artists only: no lyrics are shown and nothing is played. The room plays the song itself.
export const TYPES = [
  { id: 'karaoke', name: 'Karaoke', color: '#ff3ea5', kinds: ['Karaoke', 'Musical'] },
  { id: 'dance', name: 'Interpretive dance', color: '#28dcff', kinds: ['Interpretive dance', 'Slow dance'] },
  { id: 'lipsync', name: 'Lip sync', color: '#c77dff', kinds: ['Lip sync', 'Music video', 'Air band'] },
  { id: 'standup', name: 'Stand-up', color: '#ffd23c', kinds: ['Stand-up'] },
  { id: 'acting', name: 'Acting', color: '#ff5252', kinds: ['Acting', 'Scene'] },
  { id: 'improv', name: 'Improv', color: '#b6ff3c', kinds: ['Improv'] },
  { id: 'sell', name: 'Sales pitch', color: '#ff8a2a', kinds: ['Sell it'] },
  { id: 'speech', name: 'Speech', color: '#3cffc5', kinds: ['Speech', 'Confess'] },
];
// "KIND | text". Kinds that belong to no type only turn up under Surprise me.
const acts = (src, duo) => lines('', src).map(x => { const [kind, text] = x.text.split(' | '); return { heat: x.heat, kind, text, duo, type: TYPES.find(t => t.kinds.includes(kind))?.id ?? 'other' }; });
export const ACTS = [...acts(TALENT.solo, false), ...acts(TALENT.duo, true)];
export const IMPRESSIONS = acts(TALENT.impressions, false);
export const TWISTS = lines('', TALENT.twists);
// Family songs stay out of a filthy room.
const KID = /^(Baby Shark|Let It Go|A Whole New World|Can You Feel the Love Tonight|Under the Sea|You've Got a Friend in Me|The Lion Sleeps Tonight|MMMBop|\.\.\.Baby One More Time|Yellow Submarine|Who Let the Dogs Out|How Far I'll Go|Hakuna Matata|Happy Birthday to You|The Wheels on the Bus)/;
export const SONGS = lines('', TALENT.songs).map(x => { const [title, artist] = x.text.split(' | '); return { heat: x.heat, text: `${title} by ${artist}`, title, artist, kids: KID.test(title) }; });
// What somebody else reads out to bring them on.
export const INTROS = lines('', TALENT.intros);
