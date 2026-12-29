// The prompt deck from the original Neon Blanks page: 8 topics x 4 heat levels x 12.
// ____ marks a blank. Heat: 0 Tame, 1 Spicy, 2 Raunchy, 3 Unhinged.
import { BLANKS } from './extra.js';
const T = (name, color, ...levels) => ({ name, color, levels: levels.map((s, i) => [...s.trim().split('\n').map(x => x.trim()).filter(Boolean), ...(BLANKS[`${name} | ${i}`] ?? [])]) });
export const TOPICS = [
T('The Grind', '#ffd23c', `
The new office perk nobody asked for: ____.
My out-of-office reply just says "____."
This meeting could have been ____.
HR has scheduled a mandatory training on ____.
What's in the break room fridge with a passive-aggressive note on it?
My five-year plan is mostly ____.
The team-building retreat was ruined by ____.
I listed ____ under "special skills" on my résumé.
What's the company's new mission statement?
Per my last email: ____.
Casual Friday has gone too far. Kevin showed up wearing ____.
The quarterly goals: more ____, less ____.`, `
I called in sick because of ____.
What did I expense as a "business lunch"?
The CEO's memoir is called "____: How I Did It."
My side hustle is technically ____.
I got promoted thanks to ____ and absolutely nothing else.
The real reason for the layoffs: ____.
What's in my browser history at work?
Our startup is like Uber, but for ____.
I blew my whole bonus on ____.
What did the intern see?
My two weeks' notice was just a photo of ____.
The motivational poster in the lobby says "____."`, `
The holiday party ended with ____ on the copier.
I accidentally shared my screen and everyone saw ____.
What's the real reason the supply closet is locked?
My boss slid into my DMs with ____.
The "Reply All" disaster of the year: ____.
I'm not saying I slept my way to the top, but ____ was involved.
What got me a meeting with HR and a lawyer?
My after-hours subscriber page is just ____.
Sales tip: always open with ____ and close with ____.
What happened in the conference room after hours?
The work trip hotel bill included a charge for ____.
Secret Santa went badly when Brenda unwrapped ____.`, `
My retirement plan is ____ and an unmarked grave.
In the exit interview I finally told them about ____.
The company's dark secret is buried under ____.
I sold my soul for ____ and dental.
What's actually on the "culture fit" test?
Late-stage capitalism presents: ____ as a monthly subscription.
The pyramid scheme collapsed and left me with a garage full of ____.
I laundered the money through ____.
The severance package: two weeks' pay and ____.
What will my LinkedIn post say after the indictment?
The whistleblower had photos of the board of directors and ____.
I faked my own death to get out of ____.`),
T('Love & Lust', '#ff3ea5', `
The perfect first date: dinner, a movie, and ____.
What's my love language?
I knew they were the one when they showed me ____.
My dating profile just says "Must love ____."
Roses are red, violets are blue, ____.
What's the secret to a long marriage?
Our couple's costume this year: ____ and ____.
The proposal was going great until ____.
What did I get for our anniversary?
My type? ____.
We met cute. I dropped my ____ and they picked it up.
Our song is basically three minutes of ____.`, `
The biggest red flag on a first date: ____.
I swiped right because of ____.
What ruined the honeymoon?
My ex still has my hoodie and ____.
We're not fighting. We're discussing ____ loudly.
What's my walk-of-shame accessory?
I got ghosted right after I mentioned ____.
The wedding toast took a turn when the best man brought up ____.
Couples therapy uncovered ____.
"It's not you. It's ____."
I'm not jealous. I just have questions about ____.
The prenup has a whole clause about ____.`, `
What's my safe word?
The bedroom was getting stale, so we introduced ____.
Foreplay? You mean ____?
I'll never forget my first time. It involved ____.
What's in the nightstand drawer?
Everything was going great until they whispered "____."
Tonight's role-play: ____ meets ____.
What do I think about to last longer?
The neighbours filed a noise complaint about ____.
My kink is ____. Don't make it weird.
Nothing kills the mood like ____.
The dirty talk went off the rails at "____."`, `
I faked it using ____.
What's the weirdest thing I've cried about in bed?
The swingers' party had a strict policy on ____.
My body count includes ____.
Hottest new position: the Reverse ____.
I can only finish if I'm thinking about ____.
The sex tape was mostly ____.
What did the ER doctor have to remove?
We spiced things up with ____ and now we're banned from IKEA.
What's my deathbed confession to my spouse?
The orgy was ruined by ____.
For our anniversary we tried ____ in the ____.`),
T('Family Drama', '#ff8a2a', `
Grandma's secret ingredient: ____.
What's Dad doing in the garage?
Thanksgiving tradition: turkey, football, and ____.
Mom always said, "Never leave the house without ____."
What did the dog eat this time?
Road trip rule number one: no ____ in the car.
This year's Christmas letter brags about ____.
What's in the junk drawer?
My childhood imaginary friend was ____.
Santa left ____ under the tree.
Dad's favourite joke is the one about ____.
The family reunion T-shirts say "____."`, `
What did Uncle Gary bring up at dinner?
The family group chat is blowing up over ____.
I was grounded for a month because of ____.
What did the ancestry test reveal?
Mom's new boyfriend is basically ____.
The gender reveal went wrong when ____ exploded.
What's the family curse?
Grandpa's war stories are mostly about ____.
I'm the favourite child because of ____.
The baby's first word was "____."
My parents' divorce came down to ____.
What's Mom really putting in her "special lemonade"?`, `
What did I find in my parents' closet?
Dad gave me "the talk" using ____ as a visual aid.
Grandma's bingo night is actually a front for ____.
I came home early and found my parents with ____.
Mom's book club is really just wine and ____.
The retirement home has a serious outbreak of ____.
What's on Grandpa's iPad?
My cousin's wedding had an open bar and ____.
Aunt Linda had three margaritas and told everyone about ____.
I was conceived thanks to ____ and a broken ____.
What's my stepdad's "hobby"?
My in-laws walked in on ____.`, `
What's really in the urn?
The will was read, and everything went to ____.
Family secret: we do not talk about ____.
The Elf on the Shelf saw ____ and has not been the same.
Dad didn't go out for cigarettes. He went out for ____.
What did we bury in the backyard?
The séance went fine until Grandma brought up ____.
My inheritance: crippling debt and ____.
At the funeral, the priest accidentally mentioned ____.
Why aren't we allowed back at the theme park?
Grandpa's last words were "Tell them about ____."
The family portrait was ruined by ____ in the background.`),
T('Screen Time', '#28dcff', `
Coming this fall: "____: The Musical."
The new superhero's only power is ____.
What's trending right now?
My screen time report says nine hours of ____.
The latest viral challenge: ____.
"Hey speaker, order more ____."
The reboot nobody asked for: ____.
What's my Wi-Fi password?
This podcast is brought to you by ____.
The next reality show: "America's Next Top ____."
The app update added ____ and removed everything I liked.
The cooking show's mystery ingredient is ____.`, `
I got cancelled for ____.
The influencer's apology video was about ____.
The algorithm thinks I'm into ____.
What's the next billionaire wasting money on?
Breaking: celebrity couple splits over ____.
AI will never replace ____.
The true crime doc reveals it was ____ all along.
My most embarrassing search: "Is it normal to have ____?"
What got me banned from the group chat?
The halftime show featured ____.
The unboxing video ended when she pulled out ____.
My podcast is two guys talking about ____ for three hours.`, `
What's in my incognito tabs?
The dating show finale: he chose ____ over love.
My dating app bio: "Looking for ____."
The streamer forgot the camera was on during ____.
The fan fiction pairs ____ with ____.
What was I doing when the video call camera switched on?
Rule of the internet: if it exists, there's ____ of it.
The newest category on the adult site: ____.
The dating show twist: contestants must share ____.
My vibrator's companion app keeps sending notifications about ____.
The thirst trap was just a photo of ____.
The late-night infomercial was selling ____ for your ____.`, `
The AI became self-aware and immediately demanded ____.
What's on the dark web's bestseller list?
The metaverse is just ____ with legs.
My smart fridge is blackmailing me with ____.
The series finale reveals it was all ____.
What will the last post in internet history say?
The cult documentary: "____: Inside the Compound."
What did the robots keep after wiping out humanity?
The deepfake of me is better at ____ than I am.
The simulation glitched and now everything is ____.
The livestream got 40 million views thanks to ____.
My search history will be read aloud at my trial, starting with ____.`),
T('Nerd Stuff', '#b6ff3c', `
Scientists just discovered a planet made entirely of ____.
What killed the dinosaurs?
The eighth wonder of the world: ____.
What's inside the pyramids?
My science fair project: "The Effects of ____ on ____."
The founding fathers forgot to mention ____.
The newest element on the periodic table: ____.
NASA's next mission: put ____ on the moon.
The museum's new exhibit: "____ Through the Ages."
What did the time traveller bring back?
The field trip was cancelled because of ____.
In 100 years, textbooks will call this the Age of ____.`, `
The real cause of the fall of Rome: ____.
Nine out of ten doctors recommend ____.
What is Area 51 actually hiding?
The lost amendment guarantees the right to ____.
Darwin's unpublished theory was about ____.
What did the Vikings actually come for?
The Mona Lisa is smiling because of ____.
The moon landing was faked to cover up ____.
The cure for the common cold turned out to be ____.
What did cavemen do for fun?
The substitute teacher spent the whole class on ____.
Archaeologists opened the tomb and found ____.`, `
What was really in Cleopatra's bath?
Freud says it all comes back to ____.
The lost chapter of the ancient love manual: ____.
The anthropologists were shocked by the ritual of ____.
Medieval birth control was mostly ____.
What did the Romans do between courses at an orgy?
The sex ed teacher swapped the banana for ____.
Pirates didn't bury treasure. They buried ____.
Victorian doctors prescribed ____ for hysteria.
A new study links ____ to better orgasms.
The cave paintings turned out to be 30,000-year-old drawings of ____.
The chemistry teacher's side business: ____.`, `
The particle collider accidentally created ____.
What's the first thing aliens will probe?
History will remember us for ____.
The time capsule held a note that just said "____."
Evolution's biggest design mistake: ____.
The lab leak was actually ____.
What ends the world?
Human trials were halted when the subjects started ____.
The ancient scrolls were just fourteen pages about ____.
After the apocalypse, the new currency is ____.
The cloning experiment produced ____ with the head of ____.
The mad scientist's final creation: ____.`),
T('Body & Buffet', '#ff5252', `
The secret menu item: ____.
Now with 30% more ____!
What's the soup of the day?
My new diet is nothing but ____.
The chef's special: ____ on a bed of ____.
What's that in my teeth?
The new energy drink flavour: ____.
Breakfast of champions: ____.
My gym routine is mostly ____.
Pairs well with ____.
The food truck only sells ____.
My smoothie has kale, ginger, and ____.`, `
I woke up hungover next to ____.
The health inspector shut it down after finding ____.
What's in the mystery meat?
My doctor told me to cut back on ____.
The diet pill's side effects include ____.
I'm not drunk. I'm just ____.
What's the hangover cure?
The wellness guru swears by ____.
The all-you-can-eat buffet banned me for ____.
Brunch isn't brunch without ____.
What's the bartender's "special ingredient"?
The juice cleanse had me hallucinating ____.`, `
What's that rash from?
The edible kicked in right around ____.
Whipped cream, chocolate sauce, and ____.
The doctor snapped on a glove and said, "Let's talk about ____."
What did the colonoscopy find?
Aphrodisiac of the year: ____.
I can't go back to that burrito place after ____.
The spa's "happy ending" turned out to be ____.
Tequila turns me into ____.
The urologist gasped and said, "Is that ____?"
My body is a temple, and tonight the temple is open to ____.
The yoga class got awkward during ____.`, `
What's the secret ingredient in the sausage?
The cleanse ended with ____ coming out of me.
The autopsy revealed ____.
I've been clinically diagnosed with ____.
Last meal request: ____ with a side of ____.
What did I black out and eat?
I'm donating my body to ____.
The plane went down in the mountains and we survived on ____.
The gas station sushi gave me ____.
What's growing in there?
The surgeon left ____ inside me.
The tapeworm has a name now. It's ____.`),
T('Bad Decisions', '#c77dff', `
Why was I late?
Airport security found ____ in my carry-on.
The road trip playlist is 90% ____.
I got a tattoo of ____.
The rental listing forgot to mention ____.
What did I win at the county fair?
The souvenir I brought back: ____.
My New Year's resolution: less ____, more ____.
Local man arrested for ____.
What's the plan? ____.
I maxed out my credit card on ____.
The camping trip went sideways because of ____.`, `
What happened in Vegas?
I woke up in a different state with ____.
The mugshot shows me holding ____.
The bachelor party hit a snag when ____ showed up.
I got kicked off the cruise for ____.
"Officer, I can explain. It's just ____."
What did I text at 3 a.m.?
My alibi is ____.
Spring break taught me about ____.
The bouncer wouldn't let me in with ____.
I bet the house on ____.
The dare was simple: ____ in front of ____.`, `
I joined the mile-high club with ____.
What's the stripper's stage name?
The bachelorette party hired ____ by mistake.
What did I leave at the motel?
The hot tub was full of ____.
Customs flagged my suitcase because of ____.
The lap dance came with ____.
Nude beach etiquette: no ____.
The massage parlour raid turned up ____.
I paid $200 for ____ and I'd do it again.
The hostel bunk bed came with ____.
What's the tramp stamp say?`, `
What's in the trunk?
The heist would've worked if not for ____.
Famous last words: "Hold my beer and watch this ____."
The police report lists the weapon as ____.
I'm wanted in three countries for ____.
The cartel pays me in ____.
Why can't I go back to Canada?
The plea deal requires me to give up ____.
The hostage negotiator finally offered ____.
Prison isn't so bad once you get used to ____.
I woke up in a bathtub of ice missing my ____.
The getaway vehicle was ____.`),
T('Fever Dreams', '#3cffc5', `
What's that sound?
A genie gave me ____ and ____. I wasted the third wish.
My spirit animal is ____.
What's under the bed?
The fortune cookie said: "____."
I'd like to thank the Academy and ____.
My superhero name is Captain ____.
What's at the end of the rainbow?
In a world without ____, one hero rises: ____.
The magician pulled ____ out of his hat.
My horoscope says to avoid ____ this week.
The treasure map leads straight to ____.`, `
My villain origin story starts with ____.
What's my toxic trait?
The psychic took one look at my palm and saw ____.
Heaven has an endless supply of ____.
What haunts this house?
The new cult worships ____.
My therapist quit after hearing about ____.
Bigfoot's been hiding because of ____.
I'd sell my soul for ____.
What's the universe trying to tell me?
The wizard's curse turned me into ____.
I keep having that dream about ____ again.`, `
The genie misheard and gave me ____.
What's the ghost doing in my bedroom?
The aliens abducted me just for ____.
The mermaid has a secret: ____.
Hell's hottest nightclub features ____.
What do clowns do after the show?
The werewolf only transforms during ____.
Santa's naughty list is mostly people into ____.
The vampire doesn't want blood. He wants ____.
The Tooth Fairy has started leaving ____ under pillows.
The love potion was 10% rose petals and 90% ____.
The centaur's dating profile leads with ____.`, `
What's on the other side of the glory hole?
I stared into the void and the void showed me ____.
The last thing I'll see before I die: ____.
What's Satan's guilty pleasure?
Reincarnation's a scam. I came back as ____.
The ritual calls for a goat, three candles, and ____.
What do the voices want?
The spirit board spelled out "____."
The meaning of life is ____, and frankly I'm disappointed.
At the pearly gates, the only question is about ____.
The demon possessing me mostly just wants ____.
In the afterlife, everyone gets ____ and nobody gets ____.`),
];
