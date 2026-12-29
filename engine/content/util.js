// One item per line. A leading * marks Spicy (heat 1+), ** Raunchy (heat 2+), *** Unhinged (heat 3).
export function lines(src, more = []) {
  return [...src.trim().split('\n'), ...more].map(s => s.trim()).filter(Boolean).map(s => {
    const heat = s.match(/^\**/)[0].length;
    return { heat, text: s.slice(heat).trim() };
  });
}
export const upTo = (list, heat) => list.filter(x => x.heat <= heat);
