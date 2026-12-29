// Who each character is: a first name and their rap sheet. To change one, change it here and nowhere else.
// `family` is what everybody reads while the room is on Family. Leave it out when the line is already clean.
export const SHEET = {
  raccoon: { name: 'Randy', line: "Banned from Arby's" },
  cat: { name: 'Denise', line: 'Faked her own death. Twice.' },
  possum: { name: 'Carol', line: 'Not dead. Just at work.' },
  pigeon: { name: 'Craig', line: 'Owes everybody money' },
  goose: { name: 'Linda', line: 'Wanted in Ohio' },
  rat: { name: 'Tony', line: 'Snitched immediately' },
  toad: { name: 'Doug', line: 'Got licked at Coachella', family: 'Banned from the pool' },
  bat: { name: 'Vanessa', line: "Works nights. Won't say where." },
  gator: { name: 'Donna', line: 'Bit a cop. Would again.' },
  roach: { name: 'Kevin', line: 'Pays no rent' },
  dragon: { name: 'Greg', line: "Burned down a Wendy's" },
  shroom: { name: 'Jerry', line: "You've been talking to him for six hours" },
  fox: { name: 'Chad', line: 'Sold your mom a timeshare' },
  troll: { name: 'Brenda', line: "From HR. It's about you." },
  yeti: { name: 'Uncle Ron', line: 'Shirtless since 2009' },
  axolotl: { name: 'Kaylee', line: 'Just got out of a cult' },
  owl: { name: 'Professor Phil', line: 'Not a professor' },
  robot: { name: 'Steve 2', line: "We don't discuss Steve 1" },
  ghost: { name: 'Carl', line: 'Died doing dumb shit', family: 'Died doing something dumb' },
  cactus: { name: 'Wade', line: 'Hugged a guy. Charges pending.' },
  slime: { name: 'Barb', line: 'Legally a soup' },
  octopus: { name: 'Captain Gary', line: 'Shoplifted eight things at once' },
  unicorn: { name: 'Tiffany', line: 'Uninvited from her own wedding' },
  golem: { name: 'Dennis', line: 'Sat on a Honda Civic' },
};
// Anything but a room that is clearly hotter gets the clean line.
export const alias = (kind, heat) => { const s = SHEET[kind]; return s ? { name: s.name, line: heat > 0 ? s.line : s.family ?? s.line } : null; };
