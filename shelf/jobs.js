import { lines } from '../engine/content/util.js';
// Lowball. Job | fine print at $100k | at $10k | at $1k | at $100
export const JOBS = lines(`
Eat a gas station egg salad sandwich | It expired on Tuesday | The clerk begs you not to | It's warm | It was already open
Sleep one night in a haunted house | The ghost is a talker | You share a bed | The ghost sleeps in the nude | You have to tuck it in
Get a tattoo of a stranger's choosing | It's on your forehead | The artist is six years old | The artist has hiccups | It's spelled wrong
Be handcuffed to your boss for a week | Including weekends | You split one phone | Your boss brought a recorder | Shared bathtub
Shave your head | With a butter knife | Your mom does it, crying | It's picture day | It never grows back in front
Give a speech to ten thousand people | The topic is your browser history | There's a slideshow | Your ex runs the slideshow | You're in a swimsuit
Live in a mall for a month | It's December | You're one of the elves | Same costume, never washed | The kids are all biters
Drink a gallon of pickle juice | In one hour | Through a crazy straw | On a boat | The jar had a toe in it
Never use your phone again | Neither can your family | You have to use a pager | The pager only plays one sound | It's a goose
Be a human scarecrow for a summer | The crows are organized | They know your name | They've met your family | They're winning
Let a stranger pick your outfits for a year | They're a clown | They're a sad clown | One outfit per month | The shoes honk
Wrestle an alligator | It's well rested | It has a manager | It gets a chair | You're covered in ham
Swim across a lake at night | The lake has a legend | The legend was seen today | You're wearing jeans | The legend likes jeans
Name your firstborn after a sandwich | First, middle and last | It has to be a foot-long | You also get called it | At work, on your badge
Spend a day in a dunk tank | The water is gravy | It's yesterday's gravy | The line is all your exes | They all played softball
Eat one bug | It's a big one | It's looking at you | You have to name it first | It has a family
Sing karaoke sober at every wedding you attend | Only sad songs | During the vows | You bring your own machine | Fog machine too
Work the night shift at a clown hospital | You're the only doctor | You're not a doctor | Forty clowns, one car | They're all in labor
Give up cheese forever | And bread | And looking at cheese | You have to work in a cheese shop | They pay in cheese
Get launched out of a cannon | It's homemade | It's never worked before | It's worked a little too well once | The net is a painting of a net
Be the test dummy for a mattress in a store window | You have to snore | Strangers may get in | One is already in | He's the big spoon
Let your grandma run your dating life | She writes the messages | She comes to dinner | She orders for you | She's holding your hand
Clean a stadium bathroom after the big game | With a toothbrush | It's your toothbrush | It was chili night | You leave through the vent
Live with twelve cats | In a studio apartment | They all have podcasts | They wake up at 4 | One of them owns the building
Spend a week on a deserted island | With a mime | He's an angry mime | He ate the flare | He talks in his sleep, and it's about you
Star in a commercial for foot fungus | You play the fungus | It airs during the championship | It's a musical | It gets a sequel
Take a cross-country bus | Middle seat | The bathroom is a rumor | A man is peeling eggs | He's out of eggs. He's still peeling
Wear a wedding dress to work for a month | With the train | A flower girl follows you | You throw a bouquet at every meeting | HR caught it
Babysit nine toddlers | They've had espresso | You have one crayon | They have a leader | The leader has demands
Let a magician saw you in half | He's in a hurry | He lost the book | He's mad at his assistant | You are the new assistant
Be buried up to your neck at the beach | Until the tide says otherwise | Seagulls are allowed | Someone put fries on your head | It's a kite festival
Eat only orange food for a year | Traffic cones count | Your sweat turns orange | You glow a bit | Moths have noticed
*Read your old texts to an ex out loud, in person | In front of their new partner | With voices | The new partner has questions | They want an encore
*Officiate your ex's wedding | You wrote the vows | You're also the DJ | They want the song that was your song | You have to catch the garter
*Let your mother read your DMs | Out loud | At Thanksgiving | She does a voice for you | She's replying to some
*Work one shift as a bouncer | At a day care | For clowns | Your opponent is named Tiny | Tiny isn't tiny
*Get your stomach pumped for no reason | It's a demonstration | For a class of third graders | They get to keep something | There's a gift shop
*Confess to a crime you didn't do | It's a weird crime | There's a documentary | They cast someone uglier as you | He's great in it
*Do a lap around the block in your underwear | It's January | It's not your block | There's a parade | You're the float
*Drink whatever's in the bar mat | It's ladies' night | It's got a chunk | The bartender is crying | The chunk moved
**Pose for a life-drawing class | Your in-laws signed up | It's a two-hour pose | They're allowed to use clay | It's for the living room
**Let the group chat see your last ten photos | Including deleted | On the TV | Your grandma's in the chat | She's zooming in
**Read erotic fiction at an open mic | You wrote it | It's about the audience | Your dentist is in the front row | He recognizes chapter two
**Get waxed. Everywhere. | By a trainee | It's his first day | He's sneezing | He's live streaming
**Be the nude model for a wedding cake topper | It's life-size | It's chocolate | They're serving it | Your dad gets the first slice
**Spend a night in a motel that charges by the hour | You booked twelve | The bed has a coin slot | It takes your coins | It's warm and nobody's been in
`).map(j => { const [title, ...fine] = j.text.split('|').map(s => s.trim()); return { heat: j.heat, text: title, fine }; });
