import { lines } from './util.js';
import { ACTS } from './extra.js';
// Pull the Plug. Titles and names only: no lyrics are shown and nothing is played.
// These songs wait until the heat goes up.
const HOT = {'Baby Got Back': 1, 'Pony': 1, 'WAP': 2, 'Thong Song': 1, "Let's Get It On": 1, 'Push It': 1, "I'll Make Love to You": 1, 'Gin and Juice': 1, 'In da Club': 1, 'My Humps': 1, "Stacy's Mom": 1, "It Wasn't Me": 1, 'Hot in Herre': 1, 'You Shook Me All Night Long': 1, 'Save a Horse': 1, 'Genie in a Bottle': 1, 'Strawberry Wine': 1};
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
"The National Anthem"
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
as Borat
as a flight attendant who has had enough
as Gollum
as a smoker of sixty years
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
being an adult who still doesn't know things
airports
your family's group chat
the gym
why you can't be trusted with money
the DMV
roommates
weddings
the worst job you ever had
dating in this town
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
Give a TED talk on a thing you know nothing about: submarines
Do a magic trick. You have no props and no training
Announce your run for president of this room
Reenact your birth from the doctor's point of view
Be a flight attendant explaining that there's no pilot
Do an interpretive dance about doing your taxes
Host a nature documentary about the person on your left
Give a toast at the wedding of two people you hate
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
