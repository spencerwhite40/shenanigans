import { lines } from '../engine/content/util.js';
// Bad Alibi. Each case: a story in beats, ten parts to play, and how it really went down.
// {v} is the victim. {k} is the guilty part, {how} the method.
const C = (title, place, victim, beats, parts, places, hows) => ({ title, place, victim, beats, parts, places, hows });
export const CASES = [
C('Last Call at the Starlite Motel', 'A motel off the interstate, storm outside', 'Dutch Malone, motel owner',
  ['The storm took the power out at 11:40.', 'When the lights came back, Dutch Malone was face down in the ice machine.', 'The road is flooded. Nobody has left. Whoever did it is in this room.'],
  ['The Night Clerk', 'The Honeymooner', 'The Traveling Knife Salesman', 'The Ex-Wife', 'The Pool Guy', 'The Psychic in Room 9', 'The Trucker', 'The Runaway Heiress', 'The Health Inspector', 'The Elvis Impersonator'],
  ['the laundry room', 'Room 6', 'the empty pool', 'the vending machines', 'the front office'],
  ['with a frozen ham', 'with the good lamp', 'with a bag of ice and a grudge', 'by swapping the pool chemicals']),
C('The Wedding of the Century', 'A vineyard, two hundred guests, one open bar', 'The best man, Chad Vanderhoof',
  ['The toast was supposed to be five minutes.', 'At minute forty, the lights cut out. Somebody cheered.', 'Chad was found inside the cake. It was a big cake.'],
  ['The Other Bridesmaid', 'The Caterer', 'The Bride\'s First Husband', 'The DJ', 'The Drunk Aunt', 'The Priest', 'The Photographer', 'The Groom\'s Business Partner', 'The Uninvited Guest', 'The Flower Supplier'],
  ['the coat closet', 'the wine cellar', 'the photo booth', 'the parking lot', 'the bridal suite'],
  ['with a cake knife', 'with a poisoned crab puff', 'with the microphone cord', 'with a champagne cork to the temple']),
C('Death on the Lucky Duchess', 'A budget cruise ship, three days from land', 'Captain Ron Biscayne',
  ['The buffet closed early. That was the first sign something was wrong.', 'The captain missed the limbo contest. He never misses the limbo contest.', 'They found him in the shuffleboard locker with a lei around his neck, tied tight.'],
  ['The Lounge Singer', 'The Card Shark', 'The Ship\'s Doctor', 'The Retired Spy', 'The Buffet Chef', 'The Cruise Director', 'The Widow (Twice)', 'The Stowaway', 'The Magician', 'The Insurance Man'],
  ['the engine room', 'the casino', 'the lido deck', 'the walk-in freezer', 'Cabin 12'],
  ['with a shuffleboard stick', 'with a lei', 'with bad shrimp, on purpose', 'with a karaoke trophy']),
C('The Will of Aunt Philippa', 'A mansion on a hill, thunder on schedule', 'Aunt Philippa Crumb, worth ninety million',
  ['Aunt Philippa invited everybody she hated to dinner.', 'Over soup, she announced she\'d changed her will. Over fish, she stopped talking.', 'The new will is missing. So is one of the candlesticks.'],
  ['The Butler', 'The Nephew', 'The Nurse', 'The Art Dealer', 'The Much Younger Boyfriend', 'The Lawyer', 'The Gardener', 'The Estranged Twin', 'The Dog\'s Accountant', 'The Taxidermist'],
  ['the greenhouse', 'the library', 'the servants\' stairs', 'the trophy room', 'the attic'],
  ['with something in the soup', 'with a candlestick', 'with a stuffed marlin', 'with a pillow embroidered "Home"']),
C('Murder at the County Fair', 'The fairgrounds, last night of the season', 'Big Dale Huckaby, reigning pie champion',
  ['Big Dale had won nine years in a row.', 'At 8:15 the ferris wheel stopped. At 8:20 it started again, one passenger heavier.', 'Big Dale had a blue ribbon in his mouth and a very surprised look.'],
  ['The Carny', 'The Runner-Up', 'The Pig Farmer', 'The Fortune Teller', 'The Beauty Queen', 'The Funnel Cake Baron', 'The Rodeo Clown', 'The Sheriff\'s Brother', 'The Balloon Artist', 'The Pie Judge'],
  ['the livestock barn', 'the hall of mirrors', 'behind the tilt-a-whirl', 'the beer tent', 'the prize trailer'],
  ['with a poisoned pie', 'with a rolling pin', 'with a prize-winning gourd', 'with a corn dog, sharpened']),
C('The Last Episode', 'A TV studio, live in front of an audience', 'Game show host Skip Dazzle',
  ['"Behind door number three," said Skip Dazzle, and then he said nothing else, ever.', 'The cameras were rolling. All six of them missed it.', 'The audience is still clapping. The sign says to.'],
  ['The Co-Host', 'The Contestant', 'The Stunt Double', 'The Producer', 'The Makeup Artist', 'The Rival Host', 'The Sponsor', 'The Intern', 'The Superfan', 'The Announcer'],
  ['the green room', 'the prop closet', 'the catwalk', 'the control booth', 'the loading dock'],
  ['with door number three', 'with a giant foam check', 'with a stage light, loosened', 'with poisoned hairspray']),
C('Trouble at the Velvet Clam', 'A gentlemen\'s club with a decent brunch', 'Vinnie "Two Forks" Marconi, owner',
  ['Brunch was busy. The omelets were average.', 'The fog machine ran for eleven straight minutes. Nobody turned it on.', 'When it cleared, Vinnie was in the champagne room with both of his forks.'],
  ['The Headliner', 'The Bouncer', 'The Bachelor', 'The Omelet Guy', 'The Silent Partner', 'The Undercover Cop', 'The Bartender', 'The Regular', 'The Costume Designer', 'The Bachelor\'s Father-in-Law'],
  ['the dressing room', 'the walk-in cooler', 'the DJ booth', 'the alley', 'the VIP lounge'],
  ['with a third fork', 'with a stiletto. The shoe', 'with a magnum of champagne', 'with a feather boa']),
C('Silent Retreat, Loud Ending', 'A wellness retreat in the desert, no talking allowed', 'Guru Moonbeam (born Gary Pruitt)',
  ['Day four of silence. Everyone was fine. Everyone was extremely fine.', 'At sunrise the gong rang, and it was not gong time.', 'Guru Moonbeam was found in the sweat lodge, finally at peace.'],
  ['The Yoga Teacher', 'The Tech Billionaire', 'The Juice Chef', 'The Skeptical Husband', 'The Crystal Dealer', 'The Former Cult Member', 'The Influencer', 'The Goat Handler', 'The Massage Therapist', 'The Reporter'],
  ['the cold plunge', 'the goat pen', 'the juice bar', 'the meditation yurt', 'the parking lot, on the phone'],
  ['with the gong mallet', 'with a wheatgrass shot', 'with a rose quartz the size of a head', 'with a very tight yoga strap']),
];
// Everybody is hiding something. Innocent people read out badly when they get arrested by mistake.
export const SECRETS = lines(`
You were eating stolen food in {p}, alone, with your hands.
You were in {p}, crying to a song from middle school.
You were in {p}, practicing your apology to a dog.
You were hiding in {p} because you owe three people here money.
You were in {p}, stealing towels. You have eleven.
You were in {p} on the phone, pretending to be your own assistant.
You were asleep in {p}. You've been asleep for most of this.
You were in {p}, going through somebody's bag. Just looking.
You were in {p}, trying on a wig.
You were in {p}, stuck. You don't want to talk about how.
You were in {p}, betting on how long this would take.
You were in {p}, writing a bad review of this place.
You were in {p}, rehearsing a dance nobody asked for.
You were in {p}, hiding a goose.
You were in {p}, lying to your mother about your job.
You were in {p}, forging a signature. It's going badly.
You were in {p}, talking to your reflection. You were losing.
You were in {p}, burying a phone that wouldn't stop ringing.
*You were in {p} with somebody else's spouse.
*You were in {p}, naked, for reasons that made sense at the time.
*You were in {p}, drunk, telling a mop your secrets.
*You were in {p}, selling fake pills. They're breath mints.
*You were in {p}, making out with a statue on a dare from yourself.
*You were in {p}, wearing the victim's robe. It's a nice robe.
**You were in {p}, taking photos you'd never want the jury to see.
**You were in {p} having extremely loud phone sex.
**You were in {p}, stuck in a harness. The other person left.
**You were in {p}, getting spanked by a stranger with a ping pong paddle.
`);
export const MOTIVES = lines(`
{v} knew what you did in Tampa.
{v} was going to sell the only thing you ever loved: the boat.
{v} laughed at your screenplay.
{v} owed you nine hundred dollars and called it "a vibe."
{v} was your father. Probably.
{v} stole your chili recipe and won with it.
{v} was about to tell everyone your real age.
{v} called you by the wrong name for eleven years.
{v} found the second set of books.
{v} ran over your bike in 1998 and you never forgot.
*{v} had the only copy of the video.
*{v} was sleeping with all of your exes, alphabetically.
**{v} threatened to post the tape. You looked terrible in the tape.
`);
// Traits: what the police find, what a snoop sees on a match, and what they see when it's clean.
export const TRAITS = [
  { id: 'mud', clue: 'Muddy footprints lead away from the scene.', yes: 'has mud all over their shoes', no: 'has spotless shoes', you: 'Your shoes are covered in mud.', notyou: 'Your shoes are clean.' },
  { id: 'smoke', clue: 'The room still smells like cigar smoke.', yes: 'reeks of cigars', no: 'smells like soap', you: 'You reek of cigars.', notyou: 'You smell like soap.' },
  { id: 'left', clue: 'The killer was left-handed. The angle proves it.', yes: 'signed the bar tab left-handed', no: 'signed the bar tab right-handed', you: 'You\'re left-handed.', notyou: 'You\'re right-handed.' },
  { id: 'glitter', clue: 'There\'s glitter on the victim\'s collar.', yes: 'is wearing glitter, a lot of it', no: 'has no glitter anywhere', you: 'You\'re covered in glitter.', notyou: 'You have no glitter on you.' },
  { id: 'limp', clue: 'A witness saw somebody limping away in the dark.', yes: 'is hiding a limp', no: 'walks just fine', you: 'You\'ve got a limp.', notyou: 'You walk just fine.' },
  { id: 'garlic', clue: 'A half-eaten garlic knot was dropped at the scene.', yes: 'has garlic breath that could stop a clock', no: 'has minty breath', you: 'Your breath is pure garlic.', notyou: 'Your breath is minty.' },
  { id: 'button', clue: 'A brass button was torn off in the struggle.', yes: 'is missing a brass button', no: 'has every button', you: 'You\'re missing a brass button.', notyou: 'All your buttons are there.' },
  { id: 'dog', clue: 'The victim was covered in dog hair. The victim hated dogs.', yes: 'is covered in dog hair', no: 'doesn\'t have a hair out of place', you: 'You\'re covered in dog hair.', notyou: 'There\'s no dog hair on you.' },
  { id: 'lipstick', clue: 'There\'s red lipstick on the victim\'s glass.', yes: 'has the same shade of lipstick in their pocket', no: 'only carries lip balm', you: 'You\'ve got red lipstick in your pocket.', notyou: 'You only carry lip balm.' },
  { id: 'debt', clue: 'An IOU for ten grand was stuffed in the victim\'s shoe.', yes: 'owes somebody ten grand', no: 'has no debts at all', you: 'You owe somebody ten grand.', notyou: 'You\'re debt free.' },
  { id: 'scratch', clue: 'The victim scratched somebody on the way down.', yes: 'has fresh scratches on one arm', no: 'has no scratches', you: 'You\'ve got fresh scratches on your arm.', notyou: 'You haven\'t got a scratch on you.' },
  { id: 'wet', clue: 'There are wet handprints on the wall. It hasn\'t rained in here.', yes: 'has soaking wet sleeves', no: 'is bone dry', you: 'Your sleeves are soaking wet.', notyou: 'You\'re bone dry.' },
];
