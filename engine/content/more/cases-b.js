// Bad Alibi, second batch. Same shape as ../cases.js: one line is drawn from each group of facts.
// heat 1 is spicy, heat 2 is raunchy, no heat field means anyone can play it.
const F = (options, ...questions) => ({ options, questions });
export const CASES_B = [
{ title: 'In Loving Memory of Chad', place: 'A high school reunion, in the old gym', crime: 'Someone put the prom king\'s dating profile in the memorial slideshow.', heat: 1,
  beats: ['Everyone in this gym is forty now, and the floor is murder on the knees.', 'At nine, the lights went down to honor the classmates we\'ve lost.', 'Slide four was Chad: alive, shirtless, and "open to anything but camping."'],
  parts: ['The Prom Queen', 'The One Who Got Hot', 'Chad\'s First Wife', 'The Class President', 'The Gym Teacher', 'The Band Geek With Money', 'The Slideshow Volunteer', 'The Townie Bartender', 'The Exchange Student', 'The Bored Plus-One'],
  facts: [
    F(['Chad\'s profile photo was him holding somebody else\'s baby.', 'Chad\'s profile said he was "basically a doctor."', 'Chad\'s profile listed his mother as a reference.'], 'What was the worst part of Chad\'s profile?', 'Based on that profile, would you go out with Chad?'),
    F(['The name tags had our old nicknames on them. The mean ones.', 'The name tags listed how much money everybody makes.', 'The name tags were left over from a dental convention.'], 'What did you think of the name tags?', 'Why did some people take their name tags off?'),
    F(['The lunch lady showed up in a limousine.', 'The principal showed up with an ankle monitor.', 'The mascot showed up. Same guy, same suit, never washed.'], 'Which surprise guest got everybody talking?', 'Who did you try not to get stuck with?'),
    F(['The first award was Most Divorced, and it was a tie.', 'The first award was Best Hair, and nobody qualified.', 'The first award went to a guy asleep in his car.'], 'What did you think of the awards?', 'Which award should you have won?'),
    F(['A couple was going at it under the bleachers. Married, to each other.', 'The chess team was running a cash bar under the bleachers.', 'A man had been living under the bleachers since graduation.'], 'What was going on under the bleachers?', 'Did you go behind the bleachers? For how long?'),
    F(['The cheer squad did the pyramid again. It lasted one second.', 'The football team ran one play, straight into the trophy case.', 'Somebody climbed the gym rope and couldn\'t get back down.'], 'How did it go when people tried to relive the glory days?', 'What was everybody filming before the slideshow?')] },

{ title: 'Four Tons of Nothing', place: 'Opening night at the Golden Elbow Casino', crime: 'Someone stole the casino\'s vault. They left the money.',
  beats: ['The Golden Elbow opened at six with eleven million dollars in the vault.', 'By nine, the money was sitting on the floor in a neat little pile.', 'The vault was gone. It weighs four tons, and nobody saw it leave.'],
  parts: ['The Unlucky Gambler', 'The Blackjack Dealer', 'The Owner\'s Nephew', 'The Cocktail Server', 'The Valet', 'The Retired Safecracker', 'The Slot Machine Grandma', 'The Fake Billionaire', 'The Forklift Enthusiast', 'The Casino\'s Architect'],
  facts: [
    F(['The ribbon wouldn\'t cut, so they drove a limo through it.', 'The ribbon was tied to the chandelier, and down it came.', 'The ribbon was cut by the owner\'s barber, who kept going.'], 'How did the ribbon cutting go?', 'Were you close enough to the ribbon to get hurt?'),
    F(['The slot machines were paying out in buttons.', 'Every slot machine hit the jackpot at 6:15.', 'The slot machines only took wedding rings.'], 'What was going on with the slot machines?', 'Did you sit down at the slots, or walk away?'),
    F(['The carpet had the owner\'s face on it every three feet.', 'The carpet glue was still wet.', 'The carpet pattern made people walk in circles.'], 'What did you think of the carpet?', 'Why was everybody walking funny?'),
    F(['The headliner was a ventriloquist who\'d fallen out with the dummy.', 'The headliner was a ninety-year-old acrobat, and she nailed it.', 'The headliner had forgotten every word but "baby."'], 'What did you think of the headliner?', 'Would you buy a ticket to see that act again?'),
    F(['They ran out of poker chips and switched to crackers.', 'The poker chips were chocolate, and the room was warm.', 'The poker chips had another casino\'s name on them.'], 'What was the problem with the poker chips?', 'What did you have in your pockets when you left?'),
    F(['The big winner was only looking for the bathroom.', 'The big winner had left a full bus running outside.', 'The big winner was wearing a hospital gown.'], 'Who won big that night?', 'Did you say anything to the big winner?')] },

{ title: 'Everybody Squeeze In', place: 'A family reunion at Lake Wannamuck', crime: 'Someone pulled the plug on the pontoon during the family photo.',
  beats: ['Thirty-one relatives came to the lake in matching yellow shirts.', 'Everybody squeezed onto Uncle Merle\'s pontoon for the family photo.', 'It\'s a good photo. You can still see most of the heads.'],
  parts: ['The Cousin Who Sells Candles', 'The New Boyfriend', 'The Aunt With the Binder', 'The Family Historian', 'Merle\'s Fishing Rival', 'The Vegan Niece', 'The Brother Who Owes Everybody', 'The Step-Grandma', 'The Uncle Nobody Claims', 'The Swim Coach'],
  facts: [
    F(['The shirts spelled the family name wrong.', 'The shirts only came in one size, and it was tiny.', 'The shirts had the will printed on the back.'], 'What was the matter with the shirts?', 'Will you ever wear that shirt again?'),
    F(['The three-legged race ended two marriages.', 'The tug-of-war was Merle\'s kids against Merle\'s other kids.', 'The cornhole game is the same one they started in 2011.'], 'How did the family games go?', 'Why were people not speaking to each other?'),
    F(['Somebody\'s fishing line came up with a wedding ring.', 'Somebody\'s fishing line came up with Merle\'s old dentures.', 'Somebody\'s fishing line came up with a locked briefcase.'], 'What came up out of the lake that morning?', 'Would you have thrown it back?'),
    F(['Grandpa announced he has a wife in Portugal.', 'Grandma announced that she\'s going pro at arm wrestling.', 'A blood test came back, and Merle isn\'t related to anyone.'], 'What did you learn about the family that day?', 'How did you take the news?'),
    F(['The cabin\'s owners were still in it, trying to eat dinner.', 'The cabin was one room, and people slept in shifts.', 'The cabin had bats, and Grandma had named them.'], 'How was the cabin?', 'How much sleep did you get?'),
    F(['Another family was having a better reunion on the next dock.', 'A man on a jet ski circled all day, shouting advice.', 'A wedding was going on across the water, and we\'re in the pictures.'], 'Who else was out at the lake?', 'Did you wave back?')] },

{ title: 'Let Go at Two Hundred Feet', place: 'A tourist submarine, way down there', crime: 'Someone put the tour guide in the torpedo tube and fired him.',
  beats: ['The Salty Duchess dives twice a day. There are no refunds underwater.', 'Lyle, the tour guide, had been explaining the torpedo tube for an hour.', 'There was a loud whoosh. Then it was quiet, and honestly kind of nice.'],
  parts: ['The Retired Admiral', 'The Claustrophobic Tourist', 'The Gift Shop Manager', 'Lyle\'s Understudy', 'The Submarine Nerd', 'The Marine Biologist', 'The Treasure Hunter', 'The Safety Inspector', 'The Professional Mermaid', 'The Button Pusher'],
  facts: [
    F(['Out the window, there was a sunken minivan with its lights on.', 'Out the window, one big eye was looking back.', 'Out the window, a scuba diver held up an ad for a mattress store.'], 'What could you see out the window?', 'Did you wish you\'d brought a camera?'),
    F(['There was a leak, and the crew was fixing it with gum.', 'There was a leak, and it was warm.', 'There was a leak, and the bucket under it was named Susan.'], 'What was the story with the leak?', 'When did you first start to worry?'),
    F(['Lunch was sardines, still in the can. No opener.', 'Lunch was one raw onion, passed around.', 'Lunch was a fish that somebody recognized.'], 'What did they serve you on board?', 'Did you finish your lunch?'),
    F(['The sonar was picking up a heartbeat.', 'The sonar was picking up another submarine, right behind us.', 'The sonar was picking up somebody snoring.'], 'What was on the sonar?', 'Why did everybody suddenly go quiet?'),
    F(['Lyle did the whole tour in a bad French accent.', 'Lyle admitted he\'d started on Tuesday.', 'Lyle was reading from a brochure for a zoo.'], 'What kind of tour guide was Lyle?', 'How many stars would you give Lyle\'s tour?'),
    F(['The safety drill was a song with hand motions.', 'The safety drill was one life jacket and a footrace.', 'The safety drill was everybody holding hands and apologizing.'], 'What did you do in the safety drill?', 'Did you feel ready for an emergency?')] },

{ title: 'Hung at Dawn', place: 'The set of an erotic western, 112 degrees', crime: 'Someone stole the leading man\'s stunt penis. It has its own trailer.', heat: 2,
  beats: ['"Saddle Sore 4" is nine days behind schedule and full of sand.', 'Its star, Brock Ransom, has a famous body double. It\'s made of silicone.', 'At dawn, the trailer was open and the little velvet case was empty.'],
  parts: ['The Director', 'The Leading Lady', 'The Intimacy Coordinator', 'The Horse Wrangler', 'The Prop Master', 'Brock\'s Acting Coach', 'The Underwhelming Understudy', 'The Nervous Investor', 'The Boom Operator', 'The Lonely Prospector'],
  facts: [
    F(['The stunt penis was insured for more than Brock.', 'The stunt penis ran on batteries, and it was fully charged.', 'The stunt penis had been signed by the whole crew.'], 'What was so special about the missing prop?', 'Tell us about the last time you saw it.'),
    F(['The big love scene was in a canoe. There was no water.', 'The big love scene was in a cactus patch. There were tweezers.', 'The big love scene was during a bank robbery. Nobody stopped robbing.'], 'How was the big love scene staged?', 'What went wrong during the love scene?'),
    F(['The body oil had attracted every bee in the county.', 'The spray tan had turned everybody green.', 'The body glitter had gotten into places it will never leave.'], 'What was happening to people\'s skin?', 'What did it take to get clean that night?'),
    F(['Brock\'s only line was "Howdy," and it took sixty takes.', 'The script was one page, and it was all moaning.', 'The script had been rewritten by the investor\'s mother.'], 'What did you think of the script?', 'Why did the shoot run so late?'),
    F(['A bus of birdwatchers pulled over and stayed all day.', 'Some Civil War reenactors charged through the middle of a take.', 'A retired couple mistook the set for a hotel and checked in.'], 'Who wandered onto the set?', 'Did you mind having an audience?'),
    F(['Wardrobe had shrunk all the chaps.', 'Wardrobe had lost everything but the hats.', 'Wardrobe had made the thongs out of burlap.'], 'What was the situation with wardrobe?', 'Who was the least comfortable person on set, and why?')] },

{ title: 'No Stops Until Morning', place: 'The Silver Pheasant, a luxury night train', crime: 'Someone smothered the Countess with a complimentary pillow.',
  beats: ['The Silver Pheasant leaves at nine. A ticket costs more than your car.', 'Countess Olga sent back the soup, the wine and one of the violinists.', 'At 2 a.m. the porter brought her a second pillow. The first was on her face.'],
  parts: ['The Sleeping Car Porter', 'The Jewel Thief', 'The Demoted Conductor', 'The Countess\'s Biographer', 'The Rival Duchess', 'The Insulted Violinist', 'The Pastry Chef', 'The Countess\'s Fifth Husband', 'The Pillow Salesman', 'The Passenger in Dark Glasses'],
  facts: [
    F(['The train had been going backward since ten.', 'The train had stopped for two hours to let a parade cross.', 'The train was pushing a smaller train.'], 'Why was the train running late?', 'What did you notice when you looked outside?'),
    F(['Dinner was nineteen forks and one pea.', 'Dinner was going fine until the soup met the curve.', 'Dinner was flambé, and so was the waiter.'], 'What do you remember about dinner?', 'Did you make it to dessert?'),
    F(['The Countess had brought her own bathtub on board.', 'The Countess had brought a stuffed bear, and it had its own ticket.', 'The Countess had brought fifty hatboxes and no hats.'], 'What did the Countess bring with her?', 'Did you help the Countess with her luggage?'),
    F(['The beds folded into the wall whenever they felt like it.', 'The cabin walls were so thin you could hear people blinking.', 'Every cabin key opened every cabin.'], 'How was your cabin?', 'What made you nervous about going to bed?'),
    F(['The card game in the lounge car was being played for houses.', 'The lounge car had a mime, and he had a heckler.', 'The lounge car was holding a séance, and somebody answered.'], 'What was going on in the lounge car?', 'Did you get involved, or just watch?'),
    F(['The Countess was calling everybody "luggage."', 'The Countess was ranking the passengers by nose.', 'The Countess was firing people who didn\'t work for her.'], 'What was the Countess like that night?', 'What did the Countess say to you?')] },

{ title: 'The Town Pants', place: 'Camp Breezy, a clothing-free campground', crime: 'Someone stole the Town Pants. They were the only pair in camp.', heat: 2,
  beats: ['Nobody at Camp Breezy has worn a stitch since May.', 'There\'s one shared pair of pants, on a hook, for trips into town.', 'This morning: an empty hook, no coffee, and a very long walk to the store.'],
  parts: ['The Camp Director', 'The First-Timer', 'The Volleyball Captain', 'The Fearless Grill Cook', 'The Retired Tailor', 'The Sunburned Accountant', 'The Life Drawing Teacher', 'The Neighbor With Binoculars', 'The Camper With Tan Lines', 'The Careless Beekeeper'],
  facts: [
    F(['Dinner was fried bacon, and nobody had an apron.', 'Dinner was fondue, and the pot tipped.', 'Dinner was lobster, and the lobsters weren\'t cooked yet.'], 'What was for dinner?', 'Who got hurt at dinner, and where?'),
    F(['The volleyball game was called off because of the slapping sounds.', 'The limbo contest cleared the whole front row.', 'The sack race ended in a photo finish, and people want copies.'], 'How did the camp games go?', 'Where were you standing for the games, and do you regret it?'),
    F(['It was so cold, the men kept apologizing.', 'It was so windy, everything was swinging.', 'It was so hot, people were stuck to the benches.'], 'What was the weather doing to people?', 'What were you self-conscious about that day?'),
    F(['The lifeguard\'s tattoo was an arrow and the word "Caution."', 'The lifeguard\'s tattoo was a map of Ohio, and you had to see all of it.', 'The lifeguard\'s tattoo was a face, and it changed when he sat down.'], 'What did you think of the lifeguard\'s tattoo?', 'How long did you spend looking at the lifeguard?'),
    F(['The Town Pants were leather, and nobody had ever washed them.', 'The Town Pants were chaps. It never really solved the problem.', 'The Town Pants had a broken zipper, stuck at the bottom.'], 'What were the Town Pants like?', 'How did it feel when it was your turn to wear them?'),
    F(['A campfire spark landed somewhere unforgivable.', 'A tent collapsed with five people in it. It sleeps two.', 'A lost pizza driver stayed for the sing-along, and joined.'], 'What was the big excitement after dark?', 'What did you hear from your tent that night?')] },

{ title: 'A Very Unusual Poodle', place: 'The Tri-County Dog Show, finals night', crime: 'Someone swapped the champion poodle for a raccoon. The raccoon won.',
  beats: ['Duchess the poodle arrived with a hairdresser and a list of demands.', 'The judges called her final lap "bold" and "strangely good with her hands."', 'Then the winner took off the bow, bit the mayor and left through a vent.'],
  parts: ['The Poodle\'s Handler', 'The Dog Psychologist', 'The Judge With Allergies', 'The Bulldog\'s Owner', 'The Banned Groomer', 'The Cat Person', 'The Kibble Sponsor', 'The Raccoon Rescuer', 'The Eternal Second Place', 'The Ring Announcer'],
  facts: [
    F(['The agility course had been built for horses.', 'Four dogs went into the agility tunnel, and none came out.', 'The agility record was broken by a man chasing his hat.'], 'What happened on the agility course?', 'Did you think the agility course was fair?'),
    F(['The groomers ran out of shampoo and used ranch dressing.', 'The groomers\' hair dryers had knocked out the power.', 'The groomers had dyed nine dogs pink by mistake.'], 'What was going on in the grooming tent?', 'How were the dogs looking by the finals?'),
    F(['A beagle howled through the whole anthem, on key.', 'A Great Dane sat on a judge and wouldn\'t get up.', 'A bloodhound kept leading security to the snack bar.'], 'Which dog got everybody\'s attention before the finals?', 'Which dog would you have taken home?'),
    F(['They\'d added a swimsuit round.', 'They\'d added a prize for the dog most like its owner. It got ugly.', 'They\'d added a prize for Best Apology.'], 'What did you think of the new category?', 'Who should have won the new category?'),
    F(['The floor had just been waxed, so nobody could stop.', 'The floor was fake grass, and every dog had the same idea.', 'The show was next door to a squeaky toy factory.'], 'What was the problem with the show ring?', 'Why were the dogs so hard to control?'),
    F(['The trophy was carved out of ham.', 'The trophy was a fire hydrant, and it had been used.', 'The trophy was bigger than most of the dogs.'], 'What did you think of the trophy?', 'Why did they put a guard on the trophy?')] },

{ title: 'One Small Step Outside', place: 'The first hotel on the Moon, press day', crime: 'Someone locked the founder outside. Outside is the Moon.',
  beats: ['Trip Vandermeer built a hotel on the Moon and flew the press up to see it.', 'He stepped out to plant a flag with his own face on it. The door went click.', 'He has six hours of air left. He\'s using it to make gestures.'],
  parts: ['The Publicist', 'The Astronaut Who Got Cut', 'The Hotel Critic', 'The Unpaid Cofounder', 'The Door Engineer', 'The Moon Landing Skeptic', 'The Space Chef', 'The Contest Winner', 'The Space Lawyer', 'The Lonely Robot Mechanic'],
  facts: [
    F(['The gravity kept switching on and off.', 'The gravity was too high, and everybody had jowls.', 'The gravity only worked in the bathroom.'], 'How was the gravity?', 'How did you get from one side of the room to the other?'),
    F(['The space suits were rentals, and they smelled like bowling.', 'The space suits were covered in ads for a personal injury lawyer.', 'The space suits came in two halves, and none of them matched.'], 'What did you think of the space suits?', 'Did you feel good about what you had on?'),
    F(['The hotel computer wouldn\'t stop crying.', 'The hotel computer was flirting with everybody.', 'The hotel computer answered every question with a coupon.'], 'How was the hotel computer acting?', 'What did the computer say to you?'),
    F(['The champagne was one big ball, and it was chasing people.', 'The snacks came out of a caulking gun.', 'They\'d flown up one shrimp, and we each got to look at it.'], 'What did they serve at the reception?', 'Did you go back for seconds?'),
    F(['Mission Control had gone to lunch.', 'Mission Control was one guy, and his mom was on the line.', 'Mission Control was ten seconds behind, and laughing at old jokes.'], 'What was Mission Control up to?', 'Was anybody on Earth any help?'),
    F(['They\'d found a footprint out there, and it was a flip-flop.', 'They\'d found a parking ticket on the rover.', 'They\'d found a doorbell on a rock. It works.'], 'What did they find outside that morning?', 'Do you think we\'re the only ones up there?')] },

{ title: 'Cheese With the Immortal One', place: 'A cult\'s annual open house', crime: 'Someone murdered the Immortal One. Immortality was the whole pitch.', heat: 1,
  beats: ['Once a year, the Order of the Warm Hand opens its gates to the public.', 'There were tours, a cheese tray and a surprisingly long waiver.', 'The Immortal One, real name Doug, came out to say hello. That was it for Doug.'],
  parts: ['The Recruiter', 'The Seventh Wife', 'The Undercover Reporter', 'The Robe Seamstress', 'The Backup Immortal', 'Doug\'s Mother', 'The Cult\'s Bookkeeper', 'The Zoning Inspector', 'The Realtor', 'The Guest Here for Cheese'],
  facts: [
    F(['The robes were see-through in the sun.', 'The robes had no backs, like at the hospital.', 'The robes were built for two people at a time.'], 'What did you think of the robes?', 'Did you try on a robe? How did it go?'),
    F(['The official greeting was a forty-second hug. No patting.', 'The official greeting was a slow sniff of the neck.', 'The official greeting was describing your best kiss to a stranger.'], 'How did they greet you at the gate?', 'How soon did you feel uncomfortable?'),
    F(['The tour went through the group bedroom, and nobody had made the bed.', 'The tour skipped one door, and the door was humming.', 'The tour ended in a locked room with a timeshare salesman.'], 'What stood out to you on the tour?', 'What did you want to ask the tour guide, but didn\'t?'),
    F(['Doug\'s miracle was levitating. You could see the forklift.', 'Doug\'s miracle was turning wine into slightly less wine.', 'Doug\'s miracle was guessing everybody\'s weight. Out loud.'], 'What was the big miracle?', 'Did the miracle win you over?'),
    F(['Members have to marry whoever sits next to them at lunch.', 'Members aren\'t allowed to say "Wednesday."', 'Members have to give up shoes, salt and their last names.'], 'Which rule stuck with you?', 'Could you live there?'),
    F(['The chant was a pizza place\'s phone number.', 'The chant was mostly moaning, and it went on too long.', 'The chant was a list of everybody Doug has dated.'], 'What were they chanting?', 'Did you join in with the chant?')] },

{ title: 'The Undercarriage Special', place: 'A food truck festival in a mall parking lot', crime: 'Someone drove the best taco truck in town through a car wash, windows open.',
  beats: ['Forty trucks came to compete for the Golden Spatula.', 'Bianca\'s Tacos had a sign up that called the other trucks "snacks."', 'At 1:15, her truck went through the car wash. It got the deluxe, with wax.'],
  parts: ['The Other Taco Truck', 'The Grilled Cheese Queen', 'The Car Wash Attendant', 'Bianca\'s Ex-Partner', 'The Hungry Judge', 'The Free Sample Bandit', 'The Kombucha Bro', 'The Parking Cop', 'The Food Blogger', 'The Truck Mechanic'],
  facts: [
    F(['Two strangers in the taco line had gotten engaged.', 'The taco line had merged with the line for the bank.', 'People were selling their spots in the taco line for cash.'], 'What was going on in the taco line?', 'Did you ever make it to the front of the line?'),
    F(['One truck sold nothing but hot water, by the scoop.', 'One truck wouldn\'t serve you unless you beat him at chess.', 'One truck was selling birdseed, and people were loving it.'], 'What was the strangest truck there?', 'Did you order anything from the strange truck?'),
    F(['The seagulls had taken over every single table.', 'The pavement was so hot that shoes were melting.', 'There was one picnic table, and a man was guarding it with a rake.'], 'What made it hard to sit down and eat?', 'How did you end up eating your lunch?'),
    F(['The eating contest was won by a woman who didn\'t know she was in it.', 'The eating contest was a tie, and they\'re both still chewing.', 'The eating contest was stopped when a man started on the tablecloth.'], 'How did the eating contest turn out?', 'Did you enter the eating contest, or just watch?'),
    F(['The ice cream truck was playing a funeral march.', 'The mall speakers kept paging a man named Carl.', 'The generators were so loud that people ordered by charades.'], 'What could you hear all day?', 'What sound is still stuck in your head?'),
    F(['The corn dog truck had rolled away by itself, very slowly.', 'The crepe truck had tipped on its side, and it was still open.', 'Two trucks were stuck together and had to share a menu.'], 'What happened with the other trucks that morning?', 'Who was already having a bad day before Bianca was?')] },

{ title: 'Sixty Minutes or More', place: 'An escape room in a strip mall, hour five', crime: 'Someone swallowed the key. It wasn\'t a clue. It was the real key.',
  beats: ['The sign says you have sixty minutes to escape the Mad Baron\'s Study.', 'That was five hours ago. The staff went home. They think you left, too.', 'The real key was on the desk. The lights flickered. Everybody heard a gulp.'],
  parts: ['The Escape Room Champion', 'The One Who Hates Puzzles', 'The Team-Building Manager', 'The Blind Date', 'The Off-Duty Locksmith', 'The Nervous Bladder', 'The Competitive Eater', 'The Trainee Game Master', 'The Couple\'s Third Wheel', 'The Magnet Collector'],
  facts: [
    F(['The first clue was in a language the owner made up.', 'The first clue was a math problem, and the answer key was wrong.', 'The first clue was still in its box, with the receipt.'], 'What was wrong with the first clue?', 'How long did you spend on the first clue?'),
    F(['The skeleton faced a different way every time we looked.', 'The skeleton had a name tag and a real watch.', 'The skeleton was full of candy.'], 'What did you notice about the skeleton?', 'Did you touch the skeleton?'),
    F(['The hint speaker was playing a cooking show.', 'The hint speaker was just somebody sighing.', 'The hint speaker was picking up a trucker named Earl.'], 'What was coming out of the hint speaker?', 'Did you get any hints you could use?'),
    F(['All we had to eat was one cough drop, passed around.', 'All we had to eat was a prop candle. It was vanilla.', 'It turned out somebody had a whole lasagna in their bag.'], 'What did you eat in there?', 'Was the food shared fairly?'),
    F(['The secret door led right back into the same room.', 'The secret door led to a closet with last week\'s group in it.', 'The secret door led to a tanning salon, and that was locked too.'], 'Where did the secret door go?', 'How did you feel when the secret door finally opened?'),
    F(['By hour four, we\'d split the room into two countries.', 'By hour four, we\'d put somebody on trial for touching things.', 'By hour four, we\'d held an election, and a lamp won.'], 'How was the group getting along by hour four?', 'Whose side were you on in there?')] },

{ title: 'The Eyes Are So Lifelike', place: 'A wax museum, adults-only late night', crime: 'Someone dipped the owner in wax and put him on display.', heat: 1,
  beats: ['Once a year, the wax museum stays open late, with wine and no kids.', 'At ten, Mr. Fennimore, the owner, went downstairs to check on the vat.', 'By midnight there was a new figure by the exit. It was getting good reviews.'],
  parts: ['The Night Guard', 'The Jealous Sculptor', 'The Tipsy Donor', 'The Candle Heiress', 'The Living Statue', 'The Ghost Tour Host', 'The Fourth Date', 'The Rival Museum Owner', 'The Furnace Inspector', 'The Model Who Wasn\'t Paid'],
  facts: [
    F(['The heat was up, and the Vikings were drooping. Everywhere.', 'The gladiators were anatomically correct, and then some.', 'The royal court had its heads on the wrong bodies.'], 'What was going on with the wax figures?', 'Which figure couldn\'t you look at, and why?'),
    F(['The wine came in the same buckets as the wax.', 'The wine came in paper cones, so nobody could put it down.', 'The wine came with a wick in it.'], 'How was the wine?', 'How many did you have, and why did you stop?'),
    F(['The audio guide was for an aquarium.', 'The audio guide kept saying your date could do better.', 'The audio guide was just Mr. Fennimore, breathing.'], 'What did you think of the audio guide?', 'What did you learn from the headphones?'),
    F(['A couple got caught making out in the guillotine.', 'A man had spent an hour hitting on a statue.', 'Somebody was asleep in the royal bed with nothing on.'], 'What was the gossip at the coat check?', 'Who embarrassed themselves before midnight?'),
    F(['The new exhibit was Great Kisses of History, and you could practice.', 'The new exhibit was all six of Mr. Fennimore\'s ex-wives.', 'The new exhibit was forty hands. No arms. Just hands.'], 'What was the new exhibit?', 'How long did you stay in the new exhibit?'),
    F(['The lights were on a motion sensor, so everybody had to keep waving.', 'The lights were red, and the whole place looked like a brothel.', 'The lights were candles. In a wax museum.'], 'What did you think of the lighting?', 'Did you bump into anybody in there?')] },

{ title: 'Happy Ending, With Bear', place: 'A couples\' massage retreat in the woods', crime: 'Someone swapped the massage oil for bacon grease. Then the bear came.', heat: 2,
  beats: ['Twelve couples came to the woods to reconnect, mostly with their hands.', 'The yurt was warm, the flutes were playing, and everyone was very shiny.', 'Then something big came in, sniffing. It wasn\'t on the schedule.'],
  parts: ['The Tantra Instructor', 'The Spouse Who Got Dragged', 'The Divorce Lawyer on Vacation', 'The Oil Supplier', 'The Flute Player', 'The Breakfast Cook', 'The Handsome Park Ranger', 'The Guest Who Came Alone', 'The Ex in Yurt Two', 'The Masseur With Cold Hands'],
  facts: [
    F(['The exercise was an hour of eye contact, and somebody finished.', 'The exercise was drawing your partner\'s best part, then passing it around.', 'The exercise was giving your favorite body part a name, out loud.'], 'What was the group exercise?', 'What do you know about the other guests now that you wish you didn\'t?'),
    F(['The next yurt was counting out loud, and they got to ninety.', 'The next yurt kept yelling "Thank you, Janet!"', 'The next yurt was moaning, then fighting about a dishwasher.'], 'What could you hear from the next yurt?', 'Were you jealous of the next yurt?'),
    F(['The massage tables vibrated, and they were stuck on high.', 'The face holes in the tables were big enough to fall through.', 'The massage tables were doubles, and they folded without warning.'], 'What was the trouble with the massage tables?', 'How did you stay on the table?'),
    F(['The towels were washcloths. One each.', 'The towels were edible, and people had been snacking.', 'The towels were one long towel, and everybody shared it.'], 'What was the situation with the towels?', 'How covered up did you feel?'),
    F(['The welcome basket had handcuffs in it, and no key.', 'The welcome basket had one enormous cucumber, and no knife.', 'The welcome basket had a blindfold and a map.'], 'What was in your welcome basket?', 'Did you use what was in the basket?'),
    F(['The host demonstrated everything on a pumpkin.', 'The host demonstrated everything on bread dough, and we ate it later.', 'The host demonstrated with sock puppets, and they got carried away.'], 'How did the host show you the techniques?', 'What did you learn from the demonstration?')] },

{ title: 'The Evidence Was Delicious', place: 'The sheriff\'s retirement party', crime: 'Someone baked the evidence room into the brownies. The mayor had four.', heat: 1,
  beats: ['Sheriff Boyd is retiring after thirty years and eleven arrests.', 'There were ribs, a few speeches and a tray of brownies "from a friend."', 'By eight, the whole department was on the floor, naming the ceiling tiles.'],
  parts: ['The Ambitious Deputy', 'The Town\'s Only Criminal', 'The Evidence Clerk', 'The Mayor\'s Opponent', 'The Sheriff\'s Other Girlfriend', 'The Bail Bondsman', 'The Bake Sale Champion', 'The Judge He Arrested', 'The Police Dog\'s Trainer', 'The 911 Operator'],
  facts: [
    F(['The retirement gift was a jail cell door, gift-wrapped.', 'The retirement gift was a hot tub, and it was already occupied.', 'The retirement gift was a boat with a parking boot on it.'], 'What did they give the sheriff?', 'Did you chip in for the gift, and was it worth it?'),
    F(['The hired stripper dressed as a cop, and somebody gave him a shift.', 'The hired stripper turned out to be the sheriff\'s dentist.', 'The hired stripper only took off his hat.'], 'How was the hired stripper?', 'Where were you looking during the big dance?'),
    F(['The toast was every complaint ever filed about him. It took an hour.', 'The toast was by a man he\'d locked up, calling collect.', 'The toast was by both his ex-wives, in harmony.'], 'What did you think of the toast?', 'How did the sheriff take the toast?'),
    F(['The party game was a police lineup, and everybody got picked.', 'The party game was strip trivia, all traffic laws.', 'The party game was a handcuff race, and two people are still attached.'], 'What was the party game?', 'How did you do at the party game?'),
    F(['The police radio kept asking for backup, and nobody got up.', 'The police radio was picking up a very personal phone call.', 'The police radio was playing love songs from dispatch.'], 'What was coming over the police radio?', 'Did anybody do anything about the radio?'),
    F(['After the brownies, the mayor deputized the potted plant.', 'After the brownies, the mayor confessed to something in Reno.', 'After the brownies, the mayor married two folding chairs.'], 'What did the mayor do after the brownies?', 'When did you know something was wrong with the mayor?')] },

{ title: 'Sold, As Is', place: 'A storage unit auction out by the airport', crime: 'Someone auctioned off the weatherman\'s secret unit with him inside.', heat: 1,
  beats: ['Unit 12 was three months behind on rent, so it went up for auction.', 'The gavel came down, the lock came off, and the door rolled up.', 'There stood Cliff Haze, Channel 6 Weather, in a very short robe.'],
  parts: ['The Professional Picker', 'Cliff\'s Wife', 'The Tenant in Unit 13', 'The Sports Anchor', 'The Auctioneer\'s Ex', 'The Storage Manager', 'The Antique Faker', 'The Accidental Bidder', 'The Robe\'s Real Owner', 'The Backup Weatherman'],
  facts: [
    F(['Unit 12 had a waterbed in it, and a rain machine.', 'Unit 12 was a dungeon, but a tidy one, with labels.', 'Unit 12 was a tiny nightclub, with a rope and a list.'], 'What did you see when the door rolled up?', 'What do you think Cliff was doing in there?'),
    F(['The winning bid was six dollars and a sandwich.', 'The winning bid was a man sneezing.', 'The winning bid was from two sisters, against each other.'], 'How did the bidding go?', 'Were you ever tempted to put your hand up?'),
    F(['The first unit they sold was full of left shoes.', 'The first unit they sold had a smaller storage unit inside.', 'The first unit they sold was two dozen mannequins in lingerie.'], 'What was in the unit they sold first?', 'Did you want anything from the first unit?'),
    F(['The auctioneer had lost his voice and was using a kazoo.', 'The auctioneer talked so slowly that people sat down.', 'The auctioneer kept bidding on things himself.'], 'What did you think of the auctioneer?', 'How long did the auctioneer hold your attention?'),
    F(['When he saw us, Cliff held still and pretended to be furniture.', 'When he saw us, Cliff gave the seven-day forecast.', 'When he saw us, Cliff offered everybody a membership.'], 'What did Cliff do when he saw everybody?', 'If you were Cliff, would you have handled it that way?'),
    F(['It was hailing. Cliff had promised sun.', 'Planes were coming in so low that everybody had to duck.', 'The parking lot was fresh tar, and people were sinking.'], 'What was it like standing around out there?', 'What did you do to protect yourself?')] },
];
