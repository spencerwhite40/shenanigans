import { lines } from '../engine/content/util.js';
// Bad Alibi. The crime, the ways evidence turns up on {x}, and the word the lawyer insists on.
export const CRIMES = lines(`
Somebody stole the mayor's hot tub. The mayor was in it.
The town's only traffic light was replaced with a disco ball.
Someone released four hundred ducks into the courthouse.
The world's largest ball of yarn has been unraveled.
Every left shoe in the bowling alley is missing.
The statue downtown now has a mustache, and it's real hair.
Somebody returned a horse to a store that doesn't sell horses.
The church bake sale was robbed. Only the brownies were taken.
A parade float was last seen on the interstate.
The museum's mummy was found at a bus stop with exact change.
Someone filled the bank vault with pudding. It was already full.
The high school mascot has been sold twice.
All the garden gnomes in town are facing the same house.
Somebody ate the evidence from a completely different crime.
The zoo is short one flamingo and up one llama.
A wedding cake was replaced with a very convincing drum.
The weatherman was kidnapped, returned, and politely declined.
Someone signed the whole town up for clown college.
The county fair's prize pig now has a driver's license.
A submarine has been parked in a handicapped spot.
The library's books were all shelved by smell.
Somebody bet the fire truck in a card game and lost.
The ice cream truck has been playing the same song since Thursday, and there is no driver.
The town's water tower is full of soup.
A man was found glued to a carousel. He says he's fine.
The election was won by a write-in raccoon.
*The strip club's fog machine was used to hide a getaway.
*Someone crashed a funeral, gave the best eulogy, and took the ham.
*A judge's entire wine cellar was replaced with grape juice.
*Somebody sold the same haunted mattress to nine people.
*The bachelorette party's limo was found in a lake, still running.
*A psychic was robbed and says she did not see it coming.
*Someone has been living in the sheriff's attic since spring.
*The casino's lucky slot machine was married in a legal ceremony.
**The nudist colony's laundry was stolen. They're calling it a hate crime.
**The adult store's display window was rearranged into a nativity scene.
**Somebody swapped the wedding slideshow. Grandma has left the country.
**The massage chair at the mall has filed a complaint.
`);
export const EVIDENCE = lines(`
The cops searched {x}'s car and found ____.
A witness saw {x} running away with ____.
The security footage shows {x} arguing with ____.
{x}'s search history includes ____.
Under {x}'s bed, detectives found ____.
{x}'s fingerprints were all over ____.
A neighbor heard {x} yelling about ____.
{x}'s bank statement shows $400 spent on ____.
{x} texted a stranger: "Meet me at midnight. Bring ____."
The dog led police straight to {x} and ____.
{x} was wearing nothing at the scene but ____.
A torn note in {x}'s pocket reads ____.
{x}'s storage unit is full of ____.
Dental records match {x} to ____.
{x}'s own mother told the police about ____.
At the airport, {x} tried to check ____ as luggage.
{x}'s phone has two hundred photos of ____.
{x} paid a teenager twenty bucks to hide ____.
A receipt proves {x} rented ____ for the weekend.
{x}'s diary mentions the plan, and also ____.
The getaway car had {x}'s jacket in it, and ____.
{x} left a five-star review for ____ that same night.
`);
// If somebody never types anything, the police find something anyway.
export const SPARE_EVIDENCE = `a wig that still had a head shape in it
eleven unpaid parking tickets and a trumpet
a live goose with a name tag
one very sticky glove
a map with the word "crimes" on it
six pounds of loose glitter
someone else's wedding album
a waffle iron, still warm
a fake mustache and a real mustache
blueprints drawn in crayon`.split('\n');
export const LAWYER_WORDS = `spatula grandma allergic lasagna trampoline technically Canada moustache coupon harmonica emotional karate yogurt legally raccoon jacuzzi vibes orthodontist casserole ferret kazoo burrito meditation helicopter turtleneck probation mayonnaise gluten ventriloquist pontoon sponsor unicycle beige wizard thermostat bagpipes podcast invoice llama cologne tambourine Tuesday sobbing knees margarita Delaware glockenspiel suspenders pudding hypnotized escrow parsley`.split(' ');
