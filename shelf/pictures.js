import { lines } from '../engine/content/util.js';
// Tag Wall. Things to sneak onto the wall.
export const PICTURES = lines(`
A raccoon doing taxes
A ghost on a skateboard
A cactus getting a hug
A toaster in love
A snail with road rage
A shark at the dentist
A cat running for mayor
A UFO stealing a cow
A snowman at the beach
A dinosaur in high heels
A pigeon with a briefcase
A haunted sandwich
A crying onion
An octopus playing drums
A frog on a throne
A pizza with a parachute
A robot walking a dog
A mermaid stuck in traffic
A bear in a bathtub
A worm lifting weights
A volcano with hiccups
A banana in handcuffs
A wizard at a drive-thru
A chicken crossing a finish line
A fish with a mustache
A moon wearing sunglasses
A giraffe in a tiny car
A skeleton on a date
A whale in a swimming pool
A dog flying a plane
A hot dog lifeguard
A turtle with a rocket
An alien at a barbecue
A spider knitting a scarf
A penguin with a boombox
A sock with teeth
A cow on a trampoline
A house with legs
A bird in a top hat
A gorilla with a balloon
A clown stuck in a chimney
A tooth with wings
A cloud with a hangover
A king with no pants
A bee on vacation
A potato on trial
A lamp having an idea
A truck eating a burger
A pirate on a unicycle
A squirrel with a chainsaw
A sad birthday cake
A disco ball in jail
A mouse riding a cat
A vampire at breakfast
A phone with one percent battery
A duck in the rain with an umbrella
A baby driving a forklift
A two-headed goose
A lonely left shoe
A taco in a tuxedo
*A drunk unicorn
*A bachelor party for one
*A burrito's revenge
*A stolen garden gnome
*A walk of shame
*A goldfish on its fifth beer
*Your boss as a baby
*A regrettable tattoo
*A snake at a strip mall
*A bar fight between two hot dogs
*A mugshot
*A toilet with a warning sign
**A stripper pole in a church basement
**The worst haircut of your life
**A rubber duck that has seen too much
**A jealous vacuum cleaner
**Two pineapples on their honeymoon
**A very confident eggplant
`);
// Simple line doodles the practice players paint. Points are in a 200 x 200 box; c is a paint number.
export const DOODLES = {
  'A ghost on a skateboard': [[6, 'M50 140 L50 70 Q50 25 100 25 Q150 25 150 70 L150 140 L133 125 L117 140 L100 125 L83 140 L67 125 Z'], [0, 'M80 70 L82 76'], [0, 'M118 70 L120 76'], [3, 'M25 152 L40 160 L160 160 L175 152'], [1, 'M55 172 L56 176'], [1, 'M145 172 L146 176']],
  'A fish with a mustache': [[1, 'M30 100 Q80 45 140 100 Q80 155 30 100'], [1, 'M140 100 L180 65 L180 135 L140 100'], [6, 'M62 85 L64 88'], [3, 'M20 120 Q38 104 52 116 Q66 104 84 120']],
  'A moon wearing sunglasses': [[3, 'M120 20 Q40 40 50 110 Q60 180 135 175 Q85 145 85 100 Q85 50 120 20'], [4, 'M52 78 L78 78 L76 96 L56 96 Z'], [4, 'M78 82 L104 78 L104 96 L84 98'], [0, 'M62 130 Q74 140 86 132']],
  'A cactus getting a hug': [[2, 'M85 180 L85 40 Q100 20 115 40 L115 180'], [2, 'M85 110 Q50 112 52 70'], [2, 'M115 120 Q150 122 148 80'], [0, 'M94 70 L95 74'], [0, 'M106 70 L107 74'], [0, 'M92 88 Q100 96 108 88'], [5, 'M20 100 Q60 150 110 140'], [5, 'M14 84 Q24 64 34 84 Q24 104 14 84']],
  'A bird in a top hat': [[1, 'M60 120 Q60 80 100 80 Q150 80 150 125 Q120 165 80 155 Q60 145 60 120'], [3, 'M60 112 L35 120 L60 128'], [6, 'M84 104 L86 107'], [0, 'M72 78 L128 74 M84 76 L82 40 L116 38 L118 74'], [3, 'M95 158 L92 182'], [3, 'M112 158 L112 182']],
  'A sad birthday cake': [[5, 'M40 170 L40 110 L160 110 L160 170 Z'], [6, 'M40 125 Q55 140 70 125 Q85 140 100 125 Q115 140 130 125 Q145 140 160 125'], [3, 'M100 110 L100 75'], [4, 'M100 68 L103 58 L100 50'], [1, 'M80 146 L81 149'], [1, 'M120 146 L121 149'], [1, 'M88 164 Q100 154 112 164']],
  'A cloud with a hangover': [[6, 'M50 120 Q20 110 40 85 Q45 50 85 60 Q110 30 135 62 Q175 65 165 100 Q165 125 135 122 L50 120'], [0, 'M74 82 L86 94 M86 82 L74 94'], [0, 'M114 82 L126 94 M126 82 L114 94'], [2, 'M90 110 Q100 102 112 110'], [2, 'M98 112 L96 150']],
  'A house with legs': [[4, 'M50 130 L50 80 L100 35 L150 80 L150 130 Z'], [3, 'M88 130 L88 100 L112 100 L112 130'], [1, 'M62 88 L78 88 L78 104 L62 104 Z'], [0, 'M75 130 L70 175 L52 178'], [0, 'M125 130 L130 175 L148 178']],
  'A pizza with a parachute': [[5, 'M30 80 Q100 -10 170 80 Q150 68 135 80 Q118 68 100 80 Q82 68 65 80 Q50 68 30 80'], [6, 'M32 82 L88 130 M168 82 L112 130 M100 80 L100 122'], [3, 'M70 125 Q100 112 130 125 L100 185 Z'], [4, 'M92 138 L94 141'], [4, 'M106 146 L108 149'], [4, 'M98 162 L99 165']],
  'A taco in a tuxedo': [[3, 'M30 130 Q100 10 170 130 Z'], [2, 'M40 112 Q60 60 100 52 Q140 60 160 112'], [0, 'M85 100 L100 110 L115 100 L115 120 L100 110 L85 120 Z'], [6, 'M80 80 L82 83'], [6, 'M118 80 L120 83'], [6, 'M75 130 L72 165 M125 130 L128 165']],
};
