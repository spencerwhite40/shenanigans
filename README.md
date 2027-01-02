# Shenanigans

A party game for one shared screen and everybody's phones. Open `/tv` on the TV or laptop, and guests join at `/` with the four-letter code or the QR code. No accounts.

| Game | What happens |
| --- | --- |
| Code Weird | Everyone gets a secret phrase for the day. Slip it in unnoticed, or catch somebody else's. |
| Lowball | Name the least you'd do something awful for. Lowest number nobody else picked wins, and the highest and lowest bidder debate it. A recap reveals who's cheapest. |
| Fill Me In | Answer cards are dealt to phones. Finish the sentence. A different judge each round reads them out and picks. |
| Bad Alibi | One of you did it and has to fake it. Everyone else knows what happened that night. |
| No Talent Required | Pick karaoke, interpretive dance, stand-up, acting or another kind of act and do it, unless more than half the room pulls the plug. |
| Cursed Camera Roll | Answer the prompt with a picture from your phone, then vote. |
| Sounds Like You | Everybody answers, the room guesses who wrote it, and right guesses move ahead. |

A game already going can move to another screen: close the first one, then type the code at `/tv`.

Three to fifteen players. Past eight, No Talent Required goes on in pairs; past ten, Bad Alibi has eight suspects and a jury. The host sets the heat first: Family, Spicy, Raunchy or Unhinged. It applies to every game and every secret phrase.

Between games everybody walks the board. Land on somebody and you duel, and the loser goes back two. Win two games in a row and you swap places with whoever is right ahead. When the night's over, the awards show hands out prizes for what really happened, and each phone gets a picture to keep. Phones ask a few quick questions along the way, all skippable, and the answers turn up in the games. A prompt that bombs gets the flop button.

Play as an animal, or take a selfie and wear one of 26 costumes.

## Run it

```
npm install
npm start
```

Then open http://localhost:3000/tv. Phones on the same Wi-Fi use the address it prints.

## How it fits together

- `engine/` is the rules. It knows nothing about networks or screens. `engine/content/` is the writing. After editing a text file in `engine/content/more`, run `npm run content`, then `npm run check` for counts and duplicates.
- `server.js` serves the pages, holds rooms in memory and talks to phones over WebSocket.
- `public/app/` is the TV and the phone.
- Rooms live in memory. Every phone and the TV also keep a sealed copy of the room, so a restarted server picks the round up again. `SECRET` seals those copies: keep it the same between deploys.
- Photos stay in memory, lose their location data, and are deleted when the game ends. A photo that wins a round can be shown once more at the awards, unless its owner said no, and is deleted right after.
- Faces: people can play as themselves. The face is found, cut out and evened out on their own phone and never reshaped. The server keeps the finished picture in memory only, never in a save or a log, and drops it when they leave or the room closes. If the finder misses, people line their own face up by hand. The face finder is Google's MediaPipe (Apache 2.0), served from here with its usage reports switched off.
- Flops: `flop` lines in the log hold a prompt's own words and how many people tapped. No names.

## Running the night

- The host's phone (or a mouse, keyboard or remote on the TV) can pause, skip, start over, switch games, end a game, change heat and length between games, hand over the host job and remove people. If the host's phone is gone for 20 seconds, somebody else becomes host.
- TV keys: arrows and Enter walk through the buttons, left and right pick a game on the menu, `M` mutes, `F` is full screen, `P` pauses.
- Tap your own face on the phone to rename yourself, change character, add a second or third player on the same phone, or leave.

`npm test` plays every game start to finish with pretend phones, including dropouts and a server that dies mid-game.
