# 15. Sound

What RuckUs sounds like, who decides what is heard, and what every game does with it. Everything measured here comes from simulated games in a headless browser. **Nobody has listened to this mix on a TV, a phone or through AirPlay yet.**

## The idea

A 1989 birthday arcade inside a rusty factory. Every input is heard at once, what it did is heard separately, and now and then something takes over the whole room. One joke runs through all of it: a spring lets go, the room holds its breath, it misses, metal, a bolt rolls away, the shelves laugh, and one machine is late.

## Where to change it

| What | Where |
|---|---|
| How loud each family is | `FAMILY` in `game/public/js/core/cues.js`, the `v` numbers (dB) |
| How often the shelves react | `MIX.every` in the same file, in seconds |
| How often something falls over in the lobby | `MIX.joke` (35 to 70 seconds) |
| How far the music steps back | `MIX.duck` (0 is not at all) |
| How many sounds at once | `MIX.voices` (8, of which 2 are kept for urgent ones) |
| What the quieter mix does | `MIX.calm` |
| Which character has a voice | `VOICE`. Only Lefty, the battery and the sock (owner, 2026-12-28). Lefty's is in the pack, the other two are `snd/voices.mp3`, made by `tools/voices.py`. Nobody borrows them |
| How often anybody talks | `TALK`. Extremely rarely (owner, 2026-12-28): only the winner, one win in four, and then nobody for ten minutes. Hits, falls, greetings, gloating, losing and muttering are silent |

Players have a volume slider and, behind **Mix** on the title screen, sliders for music, effects and crowd and a quieter mix. All are remembered. On a phone, the lobby has "Clicks: on", which also covers the buzzing. Phones set to less motion do not buzz.

## How it works

- `core/audio.js` makes the sounds. `core/director.js` decides whether each is heard, from where, and what gives way. Games call `S.A.play(name, speed, place)`, `S.room(reaction, wait)`, `S.breath(seconds)` and `S.voice(player, what)`.
- Five ranks: urgent (countdown, GO, alarms, the clock, the horn), outcome, signature, touch, detail. When all places are taken the lowest goes. Urgent ones can always get in.
- The same sound twice within a few hundredths of a second is one sound. The shelves have one reaction at a time and then rest. A win may talk over them, once.
- Takes come out of a shuffled bag, never the same one twice running. The strangest take of a family turns up in every other bag.
- Anything planned for a scene is dropped when the scene ends, and anything more than a quarter of a second late is not played.
- 58 takes are in `public/snd/pack1.mp3` (961 KB, TV only). Phones load `public/snd/touch.mp3` (29 KB), thirteen short clicks. `tools/pack.py` makes both. The originals and the previews are not in this repository.

## Coverage

Most repeated is what a player hears most. "New" is what this update added; the older sounds are still there.

| Where | Most repeated | Skill | Funny mistake | Reversal | Payoff |
|---|---|---|---|---|---|
| **Lobby** `show.js`, `gag.js` | Token when somebody joins | Second player lights the menu, cabinet starts | After a long quiet: spring, sneeze or steam pipe | First player to land wakes the building | Full shift: the band wakes with the lights, once a night |
| **Game wall and demo** `picker.js`, `show.js` | Tick, latch | Relays and lamps on the chosen game | Locked game: dull refusal, a shake and the reason | Lucky dip clicks to a stop | Cabinet start |
| **Transitions** `ui.js`, `show.js` | Whoosh | | | Last shift: one horn | Cabinet start as the reel stops |
| **Plate walk (results)** `core/track.js` | Stamps as you walk | Big climb: cheer | Last place: aww | New leader: the big cheer | A ticket strip timed to the hop, torn off on landing |
| **Finders Keepers** `finders.js` | Coin, rising a little with each one | Banking a big load prints tickets | Vacuumed: grind, then the spring spits you out, laugh | Lefty yelps when hit, the room gasps | Safe with a full bag: steam |
| **Trust Issues** `trust.js` | Latch as each case is chosen | Alone at the case: creak, clang, tickets, cheer | Everybody chose the same: fuse, silence, blast, one cough, laugh | The silence between fuse and blast | Paid out in tickets |
| **Don't Flinch** `flinch.js` | Thumb down, thumb up | The latch of a clean release | False start: a cough, then a laugh | Glove on a spring: boing, slam | Final knockout, laugh |
| **Public Enemy** `enemy.js` | Dashes and the giant's smash | The tire comes back off a fence: spring | It misses everybody: clang, bolt, laugh | Somebody under it: aww, slow motion | Last one standing |
| **Fetch!** `fetch.js` | Shutter | A great match: cheer | An empty box: steam | The last lid: silence, creak | The present opens: spring, laugh |
| **Unqualified Champions** `champs.js` | A wrong guess: small refusal | A right guess: their reward | Nobody got it: silence, one cough, aww | A close guess: creak, no words | Everybody got it: cheer |
| **Property Damage** `damage.js` | Hammer and tiles | Somebody dropped by you: reward, laugh | You dropped yourself: aww | Floor about to go: creak, breath | Round won: cheer. Lefty falls in Lefty's own voice |
| **Sole Survivors** `slope.js` | Steering bumps | Ramp: spring, breath, soft landing with steam | Splat: laugh | Big jump: the music goes behind a door | The line, then the win |
| **Face Value** `face.js` | Squish | A good grade: cheer | An F: it bursts, laugh | Before the grades: grind, silence | Round won. Nobody touched it: one cough |
| **The Last Cushion** `cushion.js` | Shoves and landings | A pie that hits: laugh | Falling: gasp, Lefty's own fall | The trap under a cushion: spring. After the vacuum: steam | Last one on it |
| **Fragile** `fragile.js` | The sniper's shot | The right box: somebody bursts, gasp | Hit nothing: a bolt rolls away | An empty box: crash, silence, one cough, laugh | Home, and the reward |
| **Free Hugs** `hugs.js` | Dash | Caught a robot: latch, then a throw | The robot misses: clang, laugh | It leaps: spring and a held breath | Thrown robot: clang. Wriggled free: steam |
| **Off the Menu** `menu.js` | Hops and bumps | Still on the right tile: steam | In the soup: splat, laugh | Tiles rattle: creak and silence | Last one dry |
| **Cereal Killer** `cereal.js` | The ping you send | Getting away from the harvester: steam | Into the harvester: grind, a spring, laugh | It comes near you: creak | Further than the record, and the reward |
| **Claw Enforcement** `claw.js` | Claw moves: tick | In the bin: crash, grind, cheer | A miss: clang | Letting go: steam and silence | Nobody wins it: a big aww |
| **Sick Leave** `sick.js` | Squish when it is passed on, a sneeze no closer than 2.6 s | Getting rid of it: the reward | It bursts: blast, squish, gasp | It ticks faster and faster as it swells | Two left: the music speeds up, gasp |
| **Some Assembly Required** `build.js` | A latch for each part, rising | Aimed: clang | Wrong part: refusal, on the phone too | Jammed: grind | Somebody comes apart: bits, a bolt, a laugh |
| **Loaded Question** `loaded.js` | Latch | Survived your own shot: cheer | A dud: click, then a very small official horn | Trigger: drum and a held breath | Live: blast, gasp |
| **End of a game** `show.js` | | | | A moment of nothing first | Fanfare, their reward, Lefty's voice if it is Lefty, then the shelves |
| **End of the night** `show.js` | | | | | The same, with the longest cheer, which is kept for this and for new leaders |

What I ranked as the quietest gaps before starting: results had no tally, a refused choice was silent, waiting in the lobby had nothing in it, near misses sounded like hits, and nothing marked the moment before a reveal. All five are filled.

## Tests

`node test/sound.mjs` plays all games and measures them. `node test/party.mjs` puts the director under pressure. `public/sounds.html` plays every take by number through the real director, with a repeatable panic and a list of what was played, merged or left out. It is not linked from the game.

Results on 2026-12-28, all simulated:

| Check | Result |
|---|---|
| All 18 games, start to finish | No errors. Loudness from -21.2 LUFS (Unqualified Champions, mostly thinking) to -14.9 (The Last Cushion) |
| Highest peak | -1.9 dBTP. The last limiter works hard for at most 1.7% of a game |
| Sounds in front at once | 0 to 2 most of the time, 1 to 5 in the busiest twentieth of a game, never more than 6 in a game |
| A whole full shift with a finale | 613 seconds, seven games, nothing played late |
| Eight simulated people | Sole Survivors, Property Damage and Cereal Killer: at most 6 at once, peak -2.3 dBTP |
| 34 small events a second with music | All 12 important sounds heard in the frame they were asked for, at most 7 at once, peak -2.3 dBTP. The same evening twice gives the same decisions |
| Ten presses a second for 30 seconds | At most 6 at once |
| The same win sent four times | One fanfare, one cheer |
| A scene that ends, and a plan that comes back late | Nothing old is played |
| Ten rematches | Nothing piles up: fewer channels left after the last game than after the first |
| Mono | Under 0.1 dB quieter than stereo |
| Every phone screen in `test/phones.mjs` that changed | Nothing cut off on 19 pretend phones |

Found and fixed while testing: the band's big entrance was swallowed when somebody started within three seconds, robots in Free Hugs asked for the same ping thirty times a second, coughs in Sick Leave came every three seconds, and the floor in Property Damage creaked all the time.

## What is still weak

- Everything was matched by measuring, not by ear. The first real evening will find takes that are too loud, too long or wrong.
- Most of the energy is below 200 Hz, because the band is all bass. A small TV loudspeaker will lose that part and sound thinner than these numbers suggest.
- In the fastest song the springs, the laughs and the swings are only just as loud as the music in the band a TV plays best. I raised them, but this is the first thing to check by ear.
- Only Lefty, the battery and the sock have a voice, by the owner's choice. The others get their tune and nothing else.
- Phones: iPhones cannot buzz from a web page, so there the click is all there is. The delay of AirPlay is unmeasured, so a phone's click will come before the TV.
- Some of the older effects are still synthesised, for example the countdown and the hammer.
