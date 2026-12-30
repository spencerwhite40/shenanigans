// Bad Alibi cases.
const F = (options, ...questions) => ({ options, questions });
export const CASES_B = [
{ title: 'The Phone in the Casket', place: 'A funeral home, the two o\'clock service', crime: 'Someone left their phone in the casket, and it keeps ringing.',
  beats: ['Uncle Walt is laid out up front, and the room is full.', 'The pastor asks for a moment of silence.', 'A phone starts ringing. It is inside the casket, and nobody is moving.'],
  parts: ['The Widow', 'The Funeral Director', 'The Pastor', 'The Son Who Flew In', 'The Ex-Wife', 'The Golf Buddy', 'The Cousin Nobody Knows', 'The Organist', 'The Neighbor Who Brought a Date', 'The Oldest Grandkid'],
  facts: [
    F(['Walt was laid out in his Army uniform.', 'Walt was laid out in his good brown suit.', 'Walt was laid out in a golf shirt.'], 'What did they dress Walt in?', 'Is that how you picture him?'),
    F(['His brother gave the eulogy and could not finish.', 'His daughter gave the eulogy and got laughs.', 'His old boss gave the eulogy and ran long.'], 'Who gave the eulogy?', 'How did the eulogy go over?'),
    F(['The music was Amazing Grace on the organ.', 'The music was a Johnny Cash CD.', 'The music was his grandson on guitar.'], 'What music did they pick?', 'Did anybody sing along?'),
    F(['The biggest flowers came from the Elks lodge.', 'The biggest flowers came from his old job.', 'The biggest flowers came from his bowling league.'], 'Who sent the biggest flowers?', 'Where did Walt spend his free time?'),
    F(['It was pouring rain.', 'It was ninety degrees, and the air was out.', 'It was snowing, and half the family ran late.'], 'What was it like outside?', 'Why did you look a mess when you walked in?'),
    F(['Lunch after was ham sandwiches in the basement.', 'Lunch after was fried chicken at the VFW.', 'Lunch after was a potluck at the widow\'s house.'], 'Where was the lunch after?', 'What did you eat after the service?')] },

{ title: 'The Drink Cart', place: 'A late flight to Phoenix, somewhere over Kansas', crime: 'Someone drank every tiny bottle on the drink cart.', heat: 1,
  beats: ['It is a four hour flight, and the seat belt sign has been on for three.', 'The flight attendant finally rolls out the drink cart.', 'She opens the drawer. Every tiny bottle is empty, with the cap back on.'],
  parts: ['The Flight Attendant', 'The Pilot on Break', 'The Nervous Flyer', 'The Bachelor Party Guy', 'The Mom With a Lap Baby', 'The Businessman in 1A', 'The Woman in the Middle Seat', 'The Off-Duty Cop', 'The Guy Who Reclined', 'The Honeymooner'],
  facts: [
    F(['We sat at the gate two hours before takeoff.', 'We boarded, got off and boarded again.', 'We took off on time, then circled for an hour.'], 'How did this flight start?', 'When did you first get annoyed?'),
    F(['The man in 14C took his shoes and socks off.', 'The man in 14C ate a tuna sub.', 'The man in 14C clipped his nails.'], 'What did the man in 14C do?', 'What should somebody have said to 14C?'),
    F(['The pilot said to expect a bumpy one.', 'The pilot said it was his last flight before retiring.', 'The pilot never said a word the whole flight.'], 'What did we hear from the pilot?', 'How safe did you feel up there?'),
    F(['The snack was pretzels.', 'The snack was one cookie.', 'There was no snack, just water.'], 'What did they give us to eat?', 'Were you still hungry after?'),
    F(['A bachelor party in the back sang the whole way.', 'A baby in row twenty cried the whole way.', 'A man in a neck pillow snored the whole way.'], 'Who was the loudest on the plane?', 'Why couldn\'t you sleep?'),
    F(['We bounced twice on landing.', 'A few people clapped when we landed.', 'A man stood up for his bag while we were rolling.'], 'What do you remember about the landing?', 'What did you do when the wheels hit?')] },

{ title: 'Wet Dog', place: 'A gym, Monday at six in the evening', crime: 'Someone washed their dog in the gym showers.',
  beats: ['The gym is packed, and the locker room is the only quiet place left.', 'A man steps into the second shower and steps right back out.', 'There is a wet leash, a bottle of flea shampoo and paw prints to the sauna.'],
  parts: ['The Front Desk Kid', 'The Personal Trainer', 'The Guy Who Grunts', 'The Woman Training for a Marathon', 'The Old Man in the Sauna', 'The Yoga Teacher', 'The Spin Teacher', 'The Guy on a Free Trial', 'The Bodybuilder', 'The Guy Who Never Wipes the Bench'],
  facts: [
    F(['The gym was playing country.', 'The gym was playing classic rock.', 'The speakers were out, so it was dead quiet.'], 'What was playing over the speakers?', 'Did you keep your earbuds in?'),
    F(['The water fountain was out of order.', 'Two treadmills were out of order.', 'The door scanner was down, so anybody could walk in.'], 'What was broken that day?', 'What would you complain to the manager about?'),
    F(['A guy was lifting in jeans and work boots.', 'A guy took a phone call on the squat rack.', 'A guy was filming himself in the mirror.'], 'Which guy did everybody notice?', 'What did you want to tell him?'),
    F(['The six o\'clock class was spin.', 'The six o\'clock class was Zumba.', 'The six o\'clock class was water aerobics.'], 'What class was going at six?', 'Could you hear the class from the weights?'),
    F(['The kid at the front desk was on his phone.', 'The kid at the front desk was eating dinner.', 'The kid at the front desk was folding towels.'], 'What was the kid at the front desk doing?', 'Did anybody check your card?'),
    F(['The leash was red nylon.', 'The leash was a chain.', 'The leash was one of those long retractable ones.'], 'What did the leash look like?', 'How big a dog are we talking?')] },

{ title: 'Not Your Candles', place: 'A backyard birthday party for a six-year-old', crime: 'Someone blew out the candles before the birthday girl could.',
  beats: ['Josie is six today, and she has practiced blowing all week.', 'Everybody sang, and her mom set the cake down in front of her.', 'Somebody leaned in from the side and blew out all six. Josie has not blinked since.'],
  parts: ['The Mom', 'The Dad With the Camera', 'The Grandma', 'The Uncle Who Brought Nothing', 'The Magician', 'The Mom Who Stayed to Help', 'The Bounce House Guy', 'The Older Cousin', 'The Neighbor Watching Over the Fence', 'The Kid Whose Birthday Is Tomorrow'],
  facts: [
    F(['Josie wore a tiara all day.', 'Josie wore a cape all day.', 'Josie wore her swimsuit all day.'], 'What was Josie wearing?', 'Was she easy to pick out of the crowd?'),
    F(['The bounce house was a castle.', 'The bounce house had a slide.', 'The bounce house showed up two hours late.'], 'What do you remember about the bounce house?', 'Were you in it at any point?'),
    F(['The magician pulled a quarter out of Josie\'s ear.', 'The magician made balloon animals.', 'The magician had a real rabbit.'], 'What did the magician do?', 'Were the kids into it?'),
    F(['The big present was a bike.', 'The big present was a scooter.', 'The big present was a dollhouse.'], 'What was the big present?', 'How do you even wrap that?'),
    F(['It was a mermaid party.', 'It was a unicorn party.', 'It was a dinosaur party.'], 'What was the party theme?', 'What was on the plates and napkins?'),
    F(['A boy cried because he lost at musical chairs.', 'A boy cried because the pinata stick got him.', 'A boy cried because it was not his birthday.'], 'Why was that one boy crying?', 'Who calmed him down?')] },

{ title: 'Room 412', place: 'A hotel, the last morning of the sales conference', crime: 'Someone charged nine hours of porn to the boss\'s room.', heat: 2,
  beats: ['The whole sales team is at checkout with their bags.', 'The clerk prints the boss\'s bill, and it is two pages long.', 'Nine movies, all last night, and she reads every title out loud.'],
  parts: ['The Boss', 'The One Who Booked the Rooms', 'The Top Salesman', 'The Rookie on Her First Trip', 'The Guy From Legal', 'The Front Desk Clerk', 'The Hotel Bartender', 'The Regional Manager', 'The Housekeeper', 'The Keynote Speaker'],
  facts: [
    F(['Next door they had loud sex until two.', 'Next door they had a screaming fight until two.', 'Next door they had the TV blasting until two.'], 'What came through the wall last night?', 'How much sleep did you get?'),
    F(['Two people from accounting screwed in the hot tub.', 'Somebody threw up in the hot tub.', 'Six people got in the hot tub in their underwear.'], 'What went on in the hot tub?', 'Did you get in?'),
    F(['The top salesman took his pants off at the bar.', 'The boss did a body shot off the bartender.', 'The rookie made out with a client at the bar.'], 'What happened at the hotel bar?', 'Who can\'t you look in the eye now?'),
    F(['The regional manager got locked out naked.', 'The regional manager got locked out in a towel.', 'The regional manager got locked out in a robe.'], 'How did the regional manager end up in the hall?', 'Did you let him in?'),
    F(['The keynote speaker was still drunk.', 'The keynote speaker had a hickey.', 'The keynote speaker\'s fly was open the whole hour.'], 'What was off about the keynote speaker?', 'What did you learn from the keynote?'),
    F(['At breakfast the boss kept his sunglasses on.', 'At breakfast two coworkers wore last night\'s clothes.', 'At breakfast HR was pulling people aside.'], 'What was breakfast like this morning?', 'Who did you sit with?')] },

{ title: 'The Time Capsule', place: 'A twenty-year high school reunion in the old gym', crime: 'Someone opened the class time capsule early and taped every letter to the wall.', heat: 1,
  beats: ['Senior year, everybody wrote a letter to themselves and sealed it in a box.', 'The plan was to open it tonight, twenty years later, in the old gym.', 'When the doors opened the box was empty, and every letter was up on the wall.'],
  parts: ['The Class President', 'The Prom Queen', 'The Quarterback', 'The Guy Who Got Rich', 'The Gym Teacher Who Still Works Here', 'The Class Clown', 'The One Who Never Left Town', 'The Spouse Who Got Dragged Here', 'The Yearbook Editor', 'The Woman Nobody Remembers'],
  facts: [
    F(['The bar was cash only.', 'The bar was open for one hour.', 'There was no bar, so people drank in the parking lot.'], 'What was the drink situation?', 'How much did you have?'),
    F(['One guy kept talking about his boat.', 'One guy handed out business cards.', 'One guy showed everybody his abs.'], 'Who was showing off?', 'Did it work on anybody?'),
    F(['The quarterback\'s letter said he would go pro.', 'The quarterback\'s letter said he\'d marry the prom queen.', 'The quarterback\'s letter said he\'d be rich by thirty.'], 'What did the quarterback\'s letter say?', 'How did that work out for him?'),
    F(['The name tags had senior pictures on them.', 'The name tags were handwritten.', 'They ran out of name tags by seven.'], 'What were the name tags like?', 'How did people know who you were?'),
    F(['Two exes left together before ten.', 'Two exes slow danced all night.', 'Two exes had it out by the punch bowl.'], 'What happened with the two exes?', 'Does anybody\'s spouse know?'),
    F(['The old principal showed up.', 'The old lunch lady showed up.', 'The old shop teacher showed up.'], 'Which grown-up from back then showed up?', 'What do you say to them after twenty years?')] },

{ title: 'Lights On', place: 'A haunted house at the community center, Halloween night', crime: 'Someone turned on all the lights in the middle of the big scare.',
  beats: ['The volunteer haunted house has a line around the block.', 'Inside it is pitch dark, and a chainsaw is starting up.', 'Then every light comes on. It is eight dads in masks and a lot of duct tape.'],
  parts: ['The Guy With the Chainsaw', 'The Mom on the Fog Machine', 'The Teenager in the Coffin', 'The Ticket Taker', 'The Dad Who Screamed', 'The Kid Who Was Not Scared', 'The Dad Who Built the Maze', 'The Zombie on Break', 'The Teenager on a Date', 'The Little Brother'],
  facts: [
    F(['Under the chainsaw mask was the dentist.', 'Under the chainsaw mask was the mailman.', 'Under the chainsaw mask was the school principal.'], 'Who was under the chainsaw mask?', 'Can you ever look at him the same?'),
    F(['The scariest room was the clowns.', 'The scariest room was the old dolls.', 'The scariest room was the butcher shop.'], 'Which room was the scariest?', 'Where did you shut your eyes?'),
    F(['Tickets were five dollars.', 'Tickets were one canned good.', 'It was free, with a donation boot.'], 'What did it cost to get in?', 'What did you hand over at the door?'),
    F(['At the exit they handed out candy bars.', 'At the exit they handed out glow sticks.', 'At the exit they handed out cider and donuts.'], 'What was waiting at the exit?', 'Was it worth going through?'),
    F(['The fog machine set off the smoke alarm.', 'The fog was so thick people got lost.', 'The fog machine quit early.'], 'What happened with the fog?', 'Could you see where you were going?'),
    F(['A dad ran out the emergency door.', 'A mom hit a zombie with her purse.', 'A teenager cried and had to be walked out.'], 'Who took the scare the worst?', 'How brave were you in there?')] },

{ title: 'The Only Outlet', place: 'An emergency room waiting room, two in the morning', crime: 'Someone unplugged the vending machine to charge a kid\'s tablet.',
  beats: ['It is two in the morning, and the wait is four hours.', 'The vending machine is the only food in the building, and it has gone dark.', 'Behind it, a tablet is charging in the one outlet. Nobody is claiming it.'],
  parts: ['The Night Nurse', 'The Security Guard', 'The Man With a Hurt Thumb', 'The Worried Mom', 'The Dad Asleep Sitting Up', 'The Teenager With an Ice Pack', 'The Janitor With the Mop', 'The Woman Who Feels Fine Now', 'The Tired Doctor', 'The Grandpa With a Cough'],
  facts: [
    F(['The TV was on the weather channel.', 'The TV was on an infomercial.', 'The TV was on cartoons with no sound.'], 'What was on the TV in the corner?', 'Who was actually watching it?'),
    F(['A man came in with a fish hook in his hand.', 'A man came in with a nosebleed.', 'A man came in holding frozen peas on his eye.'], 'What was wrong with the man across from you?', 'How do you figure he did that?'),
    F(['At check-in they gave everybody a paper number.', 'At check-in they gave everybody a wristband.', 'At check-in they gave everybody a clipboard.'], 'What did they give you at check-in?', 'What have you been holding this whole time?'),
    F(['The chairs were hard plastic.', 'The chairs were bolted together in rows.', 'The chairs ran out, so people sat on the floor.'], 'What were the chairs like?', 'How did you get comfortable?'),
    F(['The coffee was free and burnt.', 'The coffee machine was out of cups.', 'The coffee was two dollars, exact change.'], 'How was the coffee?', 'What kept you awake?'),
    F(['A man was snoring.', 'A woman was on speakerphone with her sister.', 'A baby was screaming.'], 'What was the worst noise in there?', 'Did anybody speak up about it?')] },

{ title: 'Four Hours the Wrong Way', place: 'A minivan on a family road trip to the beach', crime: 'Someone changed the GPS, and the family drove four hours the wrong way.',
  beats: ['The family left for the beach at six, and Dad does whatever the GPS says.', 'Four hours in, there was snow on the ground.', 'Somebody in this van changed the address.'],
  parts: ['Dad at the Wheel', 'Mom in the Front Seat', 'The Teenager in Headphones', 'The Kid in the Middle Seat', 'Grandma', 'The Carsick Cousin', 'The Aunt Who Packed the Cooler', 'The Uncle in the Back Row', 'The Big Sister\'s Boyfriend', 'The Youngest'],
  facts: [
    F(['Dad played oldies the whole way.', 'Dad played talk radio the whole way.', 'Dad played an audiobook the whole way.'], 'What did we listen to in the van?', 'Whose headphones went in first?'),
    F(['The van smelled like feet.', 'The van smelled like egg sandwiches.', 'The van smelled like a wet towel.'], 'What did the van smell like?', 'Who cracked a window?'),
    F(['The air conditioning quit.', 'The back window was stuck down.', 'The sliding door would not stay shut.'], 'What was wrong with the van?', 'How was the ride back where you sat?'),
    F(['We got breakfast at McDonald\'s.', 'We got breakfast at a Waffle House.', 'Breakfast was gas station donuts.'], 'Where did breakfast come from?', 'What did you order?'),
    F(['The big fight was over the window seat.', 'The big fight was over the phone charger.', 'The big fight was over the music.'], 'What was the big fight about?', 'Who won?'),
    F(['We played I Spy.', 'We played the license plate game.', 'We played the quiet game.'], 'What car game did we play?', 'Who took the game too seriously?')] },

{ title: 'Page One', place: 'A small-town library, Saturday morning', crime: 'Someone wrote the ending on the first page of every mystery in the library.',
  beats: ['The mystery shelf is the busiest one in the library.', 'A woman opened a new one and gasped at the first page.', 'Somebody had written who did it, right at the top, in every book on the shelf.'],
  parts: ['The Head Librarian', 'The New Librarian', 'The Book Club President', 'The Man Who Reads the Paper', 'The Kid With Overdue Books', 'The Loud Whisperer', 'The Local Author', 'The Story Time Reader', 'The Teenager Using the Wifi', 'The Retired English Teacher'],
  facts: [
    F(['Somebody was eating chips.', 'Somebody had squeaky shoes.', 'Somebody was humming.'], 'What was breaking the silence?', 'Who needed to be shushed?'),
    F(['The endings were written in red pen.', 'The endings were written in blue pen.', 'The endings were written in black marker.'], 'What were the endings written in?', 'What have you got in your pocket right now?'),
    F(['A man at the computer was printing a huge stack.', 'A man at the computer was playing solitaire.', 'A man at the computer was asleep.'], 'What was the man at the computer up to?', 'How long did you wait for a turn?'),
    F(['Story time was a book about a bear.', 'Story time was a book about a truck.', 'Story time was a book about a duck.'], 'What was story time about?', 'Could you hear it from your chair?'),
    F(['There was a used book sale in the lobby.', 'There was a bake sale in the lobby.', 'There was a tax help table in the lobby.'], 'What was set up in the lobby?', 'Did you stop at the table?'),
    F(['The librarian at the desk had a bad cold.', 'The librarian at the desk was training a new hire.', 'The desk was empty, with a back-in-ten sign.'], 'Why was the front desk slow?', 'Did you ever get any help?')] },

{ title: 'The Upstairs Bath', place: 'An open house on a quiet street, Sunday at one', crime: 'Someone took a bubble bath at the open house.',
  beats: ['The agent baked cookies and put out a sign-in sheet.', 'Twelve strangers walked through the house in their socks.', 'At two she went upstairs. The tub was full, the mirror was fogged and a towel was gone.'],
  parts: ['The Real Estate Agent', 'The Seller', 'The Nosy Neighbor', 'The First-Time Buyer', 'The Couple Who Can\'t Agree', 'The Home Inspector', 'The Guy Just There for Cookies', 'The Buyer\'s Mom', 'The Other Agent', 'The Kid Who Opened Every Drawer'],
  facts: [
    F(['The cookies were chocolate chip.', 'The cookies were oatmeal raisin.', 'The cookies were store-bought sugar cookies.'], 'What kind of cookies were out?', 'How many did you take?'),
    F(['The upstairs tub was a claw-foot.', 'The upstairs tub was a big jetted one.', 'The upstairs tub was a plain one with a curtain.'], 'What kind of tub was it?', 'Would you fit in it?'),
    F(['The basement had a pool table.', 'The basement had a bar.', 'The basement had a treadmill.'], 'What was down in the basement?', 'Would you ever use it?'),
    F(['The neighbor mowed his lawn the whole time.', 'The neighbor\'s dog barked the whole time.', 'The neighbor watched from his porch the whole time.'], 'What was going on next door?', 'Could you live next to that?'),
    F(['They were asking two fifty for the house.', 'They were asking three ten for the house.', 'They were asking four hundred for the house.'], 'What were they asking for the house?', 'Is it worth that?'),
    F(['The owner sat on the couch the whole time.', 'The owner followed people from room to room.', 'The owner waited out in her car.'], 'Where was the owner during the open house?', 'Did she say anything to you?')] },

{ title: 'Every Chair by the Pool', place: 'A cruise ship, the one full day at sea', crime: 'Someone saved every chair at the pool with a towel and never came back.', heat: 1,
  beats: ['It is the one full day at sea, and the pool deck has two hundred chairs.', 'By six in the morning every one of them had a towel on it.', 'It is noon now. The chairs are still empty, and everybody is standing around with a drink.'],
  parts: ['The Cruise Director', 'The Captain', 'The Pool Bartender', 'The Lifeguard', 'The Couple Renewing Their Vows', 'The Retiree on Cruise Forty', 'The Lounge Singer', 'The Sunburned Dad', 'The Man Who Lives in the Casino', 'The Towel Attendant'],
  facts: [
    F(['The drink of the day was rum punch.', 'The drink of the day was a frozen margarita.', 'The drink of the day was a pina colada.'], 'What was the drink of the day?', 'How many had you had by noon?'),
    F(['Every towel had a paperback on it.', 'Every towel had one flip-flop on it.', 'Every towel was clipped on with a clothespin.'], 'What was holding the towels down?', 'What do you use to save a chair?'),
    F(['A grandpa won the belly flop contest.', 'A teenager won the belly flop contest.', 'One of the crew won the belly flop contest.'], 'Who won the belly flop contest?', 'Could you have beaten them?'),
    F(['Last night\'s show was a hypnotist.', 'Last night\'s show was a comedian.', 'Last night\'s show was a Motown revue.'], 'What was the show last night?', 'Did you stay to the end?'),
    F(['A man fell asleep in the sun and burned one side.', 'A man got cut off at the pool bar by eleven.', 'A man fell in the pool holding his drink.'], 'Who overdid it at the pool?', 'Did anybody help him?'),
    F(['Yesterday the ship stopped in Cozumel.', 'Yesterday the ship stopped in Nassau.', 'Yesterday the ship stopped in Key West.'], 'Where did the ship stop yesterday?', 'What did you buy there?')] },

{ title: 'The Key Bowl', place: 'A swingers party in the suburbs, Saturday night', crime: 'Someone stole the bowl of car keys at the swingers party.', heat: 2,
  beats: ['The Millers throw one party a year, and every husband drops his car keys in a bowl.', 'At midnight each wife picks a set and goes home with whoever owns it.', 'This year the bowl was gone. Twelve couples had to go home with each other.'],
  parts: ['The Host', 'The Hostess', 'The New Husband', 'The New Wife', 'The Guy Everybody Wanted', 'The Neighbor Who Thought It Was a Cookout', 'The Man Nobody Picks', 'The Wife With a Plan', 'The Guy Who Came Alone', 'The Hostess\'s Sister'],
  facts: [
    F(['The hosts answered the door in matching silk robes.', 'The hosts answered the door in black leather.', 'The hosts answered the door in khakis and a sundress.'], 'What were the hosts wearing at the door?', 'Did you feel overdressed?'),
    F(['The keys were in a salad bowl.', 'The keys were in a fish bowl.', 'The keys were in a crystal punch bowl.'], 'What kind of bowl were the keys in?', 'Would you eat out of it now?'),
    F(['The guest room had a sex swing.', 'The guest room had a mattress on the floor.', 'The guest room had mirrors on the ceiling.'], 'What was set up in the guest room?', 'How long were you in there?'),
    F(['The new couple thought it was a wine tasting.', 'The new couple brought a list of rules.', 'The new couple hid in the kitchen all night.'], 'How was the new couple doing?', 'What did you say to loosen them up?'),
    F(['Every wife wanted the fireman\'s keys.', 'Every wife wanted the contractor\'s keys.', 'Every wife wanted the tennis coach\'s keys.'], 'Whose keys did every wife want?', 'What has he got that you don\'t?'),
    F(['Two people started early in the laundry room.', 'Two people started early on the stairs.', 'Two people started early out in the backyard.'], 'Where did two people get started early?', 'What did you see that you can\'t unsee?')] },

{ title: 'The Coat Bed', place: 'A New Year\'s Eve party at Dana and Mike\'s', crime: 'Someone had sex on the bed where everybody put their coats.', heat: 2,
  beats: ['Dana and Mike had forty people over for New Year\'s Eve.', 'Everybody threw their coats on the bed in the master.', 'By half past midnight the coats were on the floor, the sheets were a wreck, and something was hanging off the lamp.'],
  parts: ['Mike', 'Dana', 'Mike\'s Mother', 'Dana\'s Best Friend', 'The Coworker Nobody Invited', 'The Friend With a New Man', 'The New Man', 'The Single Neighbor', 'The Guy Who Left Early', 'The Designated Driver'],
  facts: [
    F(['A red thong was hanging off the lamp.', 'A pair of tighty-whities was hanging off the lamp.', 'A black lace bra was hanging off the lamp.'], 'What was hanging off the lamp?', 'What are you wearing under that?'),
    F(['At midnight, everybody was out on the deck.', 'At midnight, everybody was around the TV.', 'Everybody missed midnight by five minutes.'], 'Where was everybody at midnight?', 'Who did you kiss at midnight?'),
    F(['The bedroom door was locked for five minutes.', 'The bedroom door was locked for twenty minutes.', 'The bedroom door was locked for an hour.'], 'How long was the bedroom door locked?', 'Is that long enough?'),
    F(['You could hear the bed frame from the kitchen.', 'You could hear moaning from the kitchen.', 'Nobody heard a thing over the music.'], 'What could you hear from the kitchen?', 'What did you tell yourself that noise was?'),
    F(['The stain was on a white wool coat.', 'The stain was on a suede jacket.', 'The stain was on Mike\'s mother\'s fur.'], 'Which coat got the worst of it?', 'What did you wear over here tonight?'),
    F(['Dana cried.', 'Dana laughed until she had to sit down.', 'Dana stripped the bed in front of everybody.'], 'How did Dana take it?', 'What do you even say to her?')] },

{ title: 'The Foot Spa', place: 'A family gift swap on Christmas Eve', crime: 'Someone wrapped up the foot spa Aunt Joyce gave last year and gave it back to her.',
  beats: ['Every Christmas Eve the family swaps gifts, and nobody signs the tags.', 'Aunt Joyce opened hers and went quiet.', 'It was the foot spa she brought last year, and nobody will say who went home with it.'],
  parts: ['Aunt Joyce', 'Aunt Joyce\'s Husband', 'Grandpa', 'The Cousin Home From College', 'The New Girlfriend', 'The Brother-in-Law', 'The Sister Who Hosts', 'The Nephew With a Job Now', 'The Uncle Who Shops at the Gas Station', 'The Kid Who Reads the Tags'],
  facts: [
    F(['The tree was real and dropping needles.', 'The tree was fake and came with the lights on it.', 'The tree was a little one on the end table.'], 'What was the tree like this year?', 'Where did the presents go?'),
    F(['The foot spa was wrapped in snowman paper.', 'The foot spa was wrapped in newspaper.', 'The foot spa was in a gift bag with tissue.'], 'How was the foot spa wrapped?', 'How do you wrap your presents?'),
    F(['The spending limit was ten dollars.', 'The spending limit was twenty dollars.', 'The spending limit was fifty dollars.'], 'What was the spending limit?', 'What did you spend on yours?'),
    F(['The gift everybody tried to steal was a blanket.', 'The gift everybody tried to steal was lottery tickets.', 'The gift everybody tried to steal was an air fryer.'], 'Which gift did everybody try to steal?', 'What did you end up going home with?'),
    F(['Aunt Joyce picked first.', 'Aunt Joyce picked last.', 'Aunt Joyce stole it from somebody else.'], 'How did Aunt Joyce end up with that gift?', 'When was your turn?'),
    F(['After that, Aunt Joyce laughed it off.', 'After that, Aunt Joyce went and sat in her car.', 'After that, Aunt Joyce read her own card out loud.'], 'What did Aunt Joyce do next?', 'Who gets the foot spa next year?')] },
];
