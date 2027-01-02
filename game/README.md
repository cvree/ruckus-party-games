# RuckUs, the playable game

For adults: cartoon gore, bad language and dark jokes. **Gore** on the title screen swaps the blood for stuffing, and the choice is remembered on that device. The language stays.

## Play it on a TV, no laptop

Open **https://cvree.github.io/ruckus-party-games/** on an iPhone.

1. Tap **Put it on the TV**. Swipe down from the top right corner, tap Screen Mirroring and pick the TV. Come back and turn the phone sideways.
2. Friends scan the code on the TV with their own phones, or open the same address and type the four letters.
3. Tap **Start the shift**. Two to twelve people, and the arenas grow or shrink to fit. Alone, you get two bots; with friends, none. The **Bots** row on the menu or on any phone changes how many, and a tap on a bot makes it easy or medium.

Somebody's phone died, or they left? The party carries on and their seat, character and points are kept. Opening the page again puts them back, on the same phone or another one: tap your character on the join screen. People who arrive late start with the next game. If the phone on the TV reloads, tap **Carry on the shift**.

The phone on the TV is also a controller: tilt it or use your thumbs, depending on the game. Everything on its screen is on the TV, so it never gets a secret role when friends are playing. If it is a spare phone, tap "Playing on this phone" to make it just the screen.

A Roku needs AirPlay: Settings, Apple AirPlay and HomeKit, AirPlay on, same Wi-Fi as the phone. [Roku lists the models that have it](https://support.roku.com/article/360057488733). Android phones can use the phone's own cast or Smart View button instead.

Adding the page to the iPhone's Home Screen hides Safari's bars, so the picture is bigger.

## How friends connect

There is no RuckUs server. The website is plain files on GitHub Pages. Phones find each other through public [nostr](https://github.com/dmotz/trystero) relays, using messages encrypted with the party code, then talk directly to the console phone (WebRTC). If a network will not let two phones talk directly, the same messages go through two public MQTT brokers (EMQX and HiveMQ) instead, which feels a little slower.

Only names, characters and button presses travel. They are encrypted with a key made from the four letters, which keeps out passers-by but not somebody determined. These relays are free public services with no promises, so a serious release should run its own.

## Run it from a laptop

Needs [Node.js](https://nodejs.org) 18 or newer. Run `npm install` and `npm start` in this folder, then open http://localhost:4321 in Chrome or Edge. This also works without internet, because the laptop passes the messages itself. If phones cannot connect, allow Node.js through the laptop's firewall. `PORT` changes the port and `PUBLIC_URL` the address in the code.

## The twenty-four games

"Pick a game" shows them all on the TV and on every phone, what the room can play right now, and exactly what is missing when it cannot. Anybody can pick.

| Game | On the phone | What happens | Keyboard |
|---|---|---|---|
| Hubert Hates You | Joystick and DASH | Hubert throws spikes, fridges, saws and a laser into the arena. One touch and you are dead. Last one alive wins. Out? Mash to pelt him until he is dizzy. | WASD or mouse, space |
| Live Wire | One big button: tap or hold | An electric skipping rope. A tap hops the blue one, holding clears the pink one. Out? Mash to speed it up. | space |
| The Last Drop | Joystick and SHOVE | A drone carries the last leaking bathtub. Stand under it and the plant on your head grows. Biggest plant wins. | WASD or mouse, space |
| Tug of Gore | The whole phone is the button | Two teams mash a rope over a shredder. Hands off while Hubert looks. Best of three. | space |
| Eye on the Ball | Joystick and KICK | Table football, and you are the one on the pole. First to five. | W S or mouse, space |
| Head Count | +1 and −1, on your own screen | Hubert's plugs run past. Count the right ones. Closest wins, three rounds. | space, E |
| Finders Keepers | Joystick, nothing else | Grab loot and carry it home on your head. The best things are farthest out, more loot makes you slower, and the vacuum comes four times. | WASD or mouse |
| Fragile | Joystick only. The guard slides to aim and presses FIRE | Go home in a cardboard box. Standing still, you are post. Moving, you have legs, and a friend has a gun. | WASD or mouse, space |
| Free Hugs | Joystick and DASH, which turns into THROW | A cuddle robot leaps on people and squeezes. Dodge it, pick it up while it is dizzy, throw it at somebody. Out? Point it at people. | WASD or mouse, space |
| Off the Menu | Joystick and SHOVE | The floor is lunch. Val shouts a dish and everything else falls in the soup. Fewer safe tiles every time. Out? Drop hams. | WASD or mouse, space |
| Cereal Killer | Joystick and PING | Run at the camera through a hidden minefield with a combine harvester behind you. PING shows the mines for a moment. The field never ends and the harvester gets faster: whoever gets furthest in two runs wins. Harvested people plant more. | WASD, space |
| Claw Enforcement | One lever each. The prize gets a joystick | Friends share the controls of a claw machine and try to drop you in the bin. Swing the cage and smash their booths. | WASD, space |
| Sick Leave | Joystick and DASH | Hot potato with a virus. Touch somebody to pass it on. It swells, and whoever holds it when it bursts is dead. Last one alive wins. Two or three go round when there are many people. | WASD or mouse, space |
| Some Assembly Required | Tap the part that matches, then tap a face | Build a flat-pack gun, shoot a friend, build another. Out? Jam somebody's gun. | 1 to 4, click |
| Loaded Question | Hold a card to load it, tap a face to shoot | Everybody secretly loads a live shell or a dud. The shell shows who loaded it, and you choose who it points at. A dud on yourself wins a heart. | click |
| Trust Issues | Sealed cards, held down to lock | Everyone grabs a prize in secret. Same pick as somebody else and nobody gets it. Three rounds, the last one doubles. | click |
| Don't Flinch | Hold the button, then let go | Everybody holds on while a theatre lies to them. Go too soon or go last and your own button punches you. Out? Heckle. Last one standing wins. | hold and let go of space |
| Public Enemy | Villain: slide to aim, hold and let go. Runner: joystick and DASH | One friend is a giant with a wrecking ball, then a tire, then a duck. Squashed people drop houses to hide the others. | mouse, space |
| Fetch! | Point the camera at something that color | Color hunt in the real room, then show and tell. | color mixer |
| Unqualified Champions | Draw, or type what it is | One person draws, everyone else guesses. A faster guess is worth more, and the artist earns from every right answer. | mouse, letters |
| Property Damage | Joystick and SMASH | Smash the floor out from under each other. One fall and you are out. Last one standing wins the floor, best of three. Fell? Drop pianos through theirs. | WASD, space |
| Face Value | Drag eight points on a face | A staff photo of somebody badly stretched. Pull your copy into the same shape in 25 seconds, twice. Marked out of 100. | mouse |
| Sole Survivors | Phone sideways, turn it like a steering wheel, tap HOP | A downhill race in slippers. | A D, space |
| The Last Cushion | Joystick and SHOVE | Shove everyone off a sinking couch. The fallen drop pies. Double points. | WASD or mouse, space |

Two ways to play. "Play" picks a varied night from the list, with the scores between games and a finale. "Pick a game" lets the room choose, again and again: every game still pays points, and "Finish the night" crowns the winner.

Before every game a short demo plays beside its three rules and its controls. It starts when everybody is ready, or after 26 seconds. "Practice first" plays the real game without points. The demos are made from the game itself with `tools/demos.mjs`.

**Scoring.** First to last is worth 10, 8, 6, 5, 4, 3, 2, 1, and The Last Cushion is worth double. Public Enemy pays the villain for hearts taken and the runners for time survived. There is no betting and no predicting. The couch votes only where the vote is the game (Fetch!), and nobody can vote for themselves. Unqualified Champions keeps its own score while it runs: a right guess is worth 500 straight away and slides to 100 at the bell, the artist gets half of what the room earned on average, and the final order pays the usual 10, 8, 6.

**What leaves a phone.** Fetch! looks at a small patch in the middle of the camera picture on the phone itself and sends three rounded numbers, a color. Drawings travel as lines, not pictures.

**Drawing and guessing.** The artist picks one of three words: a safe one, a rude one and a gory one (no gory one when the gore is switched off). The words are in `public/js/core/words.js`. Two or three people draw twice each, bigger groups once. Whoever plays on the TV phone picks their word on a borrowed phone, and sees dots instead of letters when they type, because the whole room can see that screen.

**The judge.** Unqualified Champions has an AI that looks at the drawing and shouts wrong guesses. When somebody plays alone it also decides when the robots get it, for the words it knows; for the others they get lucky after a while. It is a small image classifier that runs inside the page on the phone that shows the game. There is no key, no server and no cost, and a drawing is never sent anywhere to be judged. It knows 141 things and compares each drawing with the word. On drawings from its own dataset that it had not seen, its first guess was right 74% of the time. It has not been tried on real players' drawings yet.

**Motion.** Tilting is for the simple games, where it is the only thing to do. Games that also need a button use a joystick under the left thumb and a button under the right. An iPhone asks once for permission to read how it is being moved. Saying no is fine: every game also works by dragging a thumb, and "Joystick instead" switches at any time. "Re-centre" makes the way you hold the phone now the new middle. Nothing asks you to swing or shake the phone.

**Face Value marks.** Both the photo and every copy are bent by the same eight points, so they can be compared exactly. 60% of the mark is how far apart the two faces are where people look, with the eyes and the mouth counting most. 40% is how far each point is from where it should be. Small slips cost little and the mark falls off gently, but an untouched face is always 0. The face can be any of the nine characters, never the same one twice running, and the first one is never somebody a person is playing. The sums are in `public/js/core/warp.js`.

## Room Cam

Press Room Cam under the list of games and allow the camera. It says so on the screen if the browser refuses or there is no camera. One person then plays with their body: lean, duck, and raise a hand to press the button. It was built around One Pie Each, which has been cut, so it now does most in Public Enemy, where the villain can play this way. Frames are read inside the page, turned into joints and thrown away. Nothing is recorded or sent. MediaPipe's own usage logger is switched off in the bundled copy.

A spare phone can do it too: join, tap "Use this phone as the Room Cam" and stand it under the TV. It turns what it sees into joints itself and sends only those. Whoever gave up their phone keeps their seat and borrows a friend's when there is something secret to choose.

## What has and has not been tested

Tested: whole parties with robots, simulated phones that send real tilt readings, joining with no server, reload, late joining, a sleeping phone, and Room Cam with a prepared video clip. The nine games were played to the end with two and with three simulated people and no robots, and whole parties by one person with robots. Simulated phones dropped out, came back, moved to another phone, stepped out and joined late in the middle of a party, everybody dropped at once, and the TV phone reloaded. `.github/workflows/live-check.yml` plays the live site in Chrome's and Safari's engines after each release.
`node test/phones.mjs` puts every phone screen on nineteen sizes of phone and tablet, upright and sideways, and lists every button that is cut off, covered or too small. It runs in Chrome's and in Safari's engine. The sizes are estimates of what the browser's bars leave, not measurements.
Not tested: a phone as the Room Cam with a real person in view, the motion sensors of a real phone, a real Roku or AirPlay, delay between phone and TV, frame rate on real graphics hardware, or real people.

## Third-party code

The judge in `public/data/` was trained for this game on [Google's Quick, Draw! dataset](https://github.com/googlecreativelab/quickdraw-dataset), made available by Google under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The drawings themselves are not included.

The battery's and the sock's voices were made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). The model is not included, only the sounds. See `tools/voices.py`.

three.js (MIT), MediaPipe Tasks Vision and its pose model (Apache 2.0), Trystero (MIT), qrcode-generator (MIT), Saira Stencil One and Rubik fonts (SIL OFL), Special Elite font (Apache 2.0). Licences for three.js and MediaPipe are next to the code in `public/vendor/`, and for the fonts in `public/fonts/`.
