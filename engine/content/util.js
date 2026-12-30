// One item per line. A leading * marks Spicy (heat 1+), ** Raunchy (heat 2+), *** Unhinged (heat 3).
export function lines(src, more = []) {
  return [...src.trim().split('\n'), ...more].map(s => s.trim()).filter(Boolean).map(s => {
    const heat = s.match(/^\**/)[0].length;
    return { heat, text: s.slice(heat).trim() };
  });
}
export const upTo = (list, heat) => list.filter(x => x.heat <= heat);
// Anything about children stays out of a hot room, whichever card or sentence it might get paired with.
export const KIDS = /\b(kids?|kiddie|child|children|childhood|childhood's|bab(y|ies)|newborn|infants?|toddlers?|teens?|teenagers?|school|preschool|kindergarten|day ?care|classroom|recess|field trip|science fair|science project|science class|little league|soccer practice|peewee|cribs?|diapers?|strollers?|pacifiers?|daughters?|sons?|nephews?|nieces?|grandkids?|grandsons?|granddaughters?|stepsons?|stepdaughters?|babysitters?|juice box(es)?|tooth fairy|santa|bounce house|recitals?|homework|prom|playground|sandbox|sleepovers?|scouts?|teachers?|principal|report card|lunchbox|puberty|six-year-old|\w+-year-old|flower girl|ring bearer|PTA|summer camp|camp counselor|college kid|birthday clown)\b/i;
export const grown = (list, heat, get = x => x.text) => heat ? list.filter(x => !KIDS.test(get(x))) : list;
