import { lines } from './util.js';
import { ACTS } from './extra.js';
// Pull the Plug. Titles and names only: no lyrics are shown and nothing is played.
// These songs wait until the heat goes up.
const HOT = {'Baby Got Back': 1, '"Pony"': 1, 'WAP': 2, 'Thong Song': 1, "Let's Get It On": 1, 'Push It': 1, "I'll Make Love to You": 1, 'Gin and Juice': 1, 'In da Club': 1, 'My Humps': 1, "Stacy's Mom": 1, "It Wasn't Me": 1, 'Hot in Herre': 1, 'You Shook Me All Night Long': 1, 'Save a Horse': 1, 'Genie in a Bottle': 1, 'Strawberry Wine': 1,
  'Like a Prayer': 1, 'Pour Some Sugar on Me': 1, '"Yeah!"': 1, 'Hollaback Girl': 1, 'Chandelier': 1, 'Juicy': 1, 'Redneck Woman': 1, 'You Oughta Know': 1, 'Basket Case': 1, 'Semi-Charmed Life': 1, 'Tubthumping': 1, '"Fancy"': 1, 'Goodbye Earl': 1, 'I Kissed a Girl': 1, 'Hot Stuff': 1, "I'm Too Sexy": 1, "Da Ya Think I'm Sexy?": 1, '"Low"': 1, 'Milkshake': 1, 'SexyBack': 1, 'TiK ToK': 1, "Don't Cha": 1, 'Tequila Makes Her Clothes Fall Off': 1, 'Afternoon Delight': 1, 'Country Girl (Shake It for Me)': 1, 'Red Red Wine': 1, 'Get Low': 2, 'Candy Shop': 2, 'The Bad Touch': 2, 'My Neck, My Back': 2, '"S&M"': 2, 'Lollipop': 2, 'I Touch Myself': 2, "Let's Talk About Sex": 2, 'Sexual Healing': 2, '"Closer"': 2};
const songs = src => src.trim().split('\n').map(text => ({ text, heat: Object.entries(HOT).find(([k]) => text.includes(k))?.[1] ?? 0 }));
export const SONGS = songs(`"Believe" by Cher
"I Will Always Love You" by Whitney Houston
"Bohemian Rhapsody" by Queen
"Baby Got Back" by Sir Mix-a-Lot
"My Heart Will Go On" by Celine Dion
"Livin' on a Prayer" by Bon Jovi
"Wrecking Ball" by Miley Cyrus
"Before He Cheats" by Carrie Underwood
"I Want It That Way" by the Backstreet Boys
"Toxic" by Britney Spears
"Total Eclipse of the Heart" by Bonnie Tyler
"Friends in Low Places" by Garth Brooks
"Man! I Feel Like a Woman!" by Shania Twain
"Lose Yourself" by Eminem
"Sweet Caroline" by Neil Diamond
"Pony" by Ginuwine
"Let It Go" from Frozen
"Mr. Brightside" by The Killers
"Don't Stop Believin'" by Journey
"Careless Whisper" by George Michael
"Dancing Queen" by ABBA
"Hello" by Adele
"Jolene" by Dolly Parton
"Barbie Girl" by Aqua
"All Star" by Smash Mouth
"Since U Been Gone" by Kelly Clarkson
the national anthem
"Happy Birthday"
"Take Me Home, Country Roads" by John Denver
"WAP" by Cardi B
"Hips Don't Lie" by Shakira
"Purple Rain" by Prince
"Zombie" by The Cranberries
"Thong Song" by Sisqó` + '\n' + ACTS.songs.join('\n'));
export const VOICES = lines(`as Arnold Schwarzenegger
as Yoda
as Christopher Walken
as a sheep
as Matthew McConaughey selling a truck
as Batman
as a very old British queen
as Shaggy from Scooby-Doo
as an auctioneer
as Elmo after three divorces
as a drive-thru speaker
as a sad cowboy
as Morgan Freeman narrating it
as a drill sergeant
as Kermit the Frog
as your own mother
*as Borat
as a flight attendant who has had enough
as Gollum
as a truck stop waitress on hour eleven of a double
as Owen Wilson
as a robot catching feelings
as Sean Connery
*as a preacher in the middle of an exorcism
as someone being chased by a goose
as someone trying not to wake a baby
as an opera singer with the hiccups
as a sports announcer at the final play
as Dracula
as Cookie Monster on a diet`, ACTS.voices);
export const STANDUP = lines(`
your last trip to the grocery store
the worst car you ever rode in
something everybody your age can do except you
airports
your family's group chat
the gym
why you can't be trusted with money
the DMV
roommates
weddings
the worst job you ever had
*dating in this town
your phone's battery
raccoons, and why they're right
the person sitting closest to you
*your worst hookup, names changed
*the drunkest you've ever been
*dating apps
*why your ex was right
*things you've done for free that you'd charge for now
**the human body and its many mistakes
**buying something embarrassing at a pharmacy
**the worst noise anybody's made in bed
`, ACTS.standup);
export const BITS = lines(`
Sell the room a used toothbrush like it's a luxury car
*Give the weather forecast for hell
Do a cooking show where the ingredient is whatever's closest to you
Give a halftime speech to a team that's losing 84 to 3
Perform a one-person soap opera. Every character is furious
Break up with a lamp
Give an expert lecture on submarines. You've never heard of submarines
Do a magic trick. You have no props and no training
Run for president of this room. Attack ads included
Call the day you were born like it's the final minute of a championship game
Be a flight attendant explaining that there's no pilot
Do a dramatic modern dance called "Where Did I Park"
Host a nature documentary about the person on your left
Give a toast at the wedding of two people you can't stand
Read a bedtime story to a mob boss
Teach a yoga class for people who are late for work
Do a home tour of the worst house in America
Be a hostage negotiator talking to a toddler
Perform the last scene of a movie that doesn't exist
Beatbox your entire morning routine
Do an infomercial for silence
Give a eulogy for a pizza
Be a wrestler hyping up a fight with a couch
Narrate yourself crossing the room like it's the moon landing
*Give a sexy commercial for a plunger
*Confess to a crime in the style of a love song
*Do the world's worst striptease. Shoes only
*Be a bartender cutting off your own mother
*Give a sex ed class to a room of confused aliens
*Leave a 3 a.m. voicemail for an ex
**Do a phone sex call, but you work for the gas company
**Direct an adult film where nobody can agree on lunch
**Give a wine tasting, but for lube
**Seduce a vending machine that owes you money
`, ACTS.bits);
// Thrown in halfway through an act.
export const TWISTS = lines('Now do it all in slow motion', ACTS.twists);
