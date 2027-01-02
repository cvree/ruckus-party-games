# 17 Hubert, and the six games around him

The owner asked (2027-01-02) for a villain everybody can rally against, "utterly simple that it is mean and evil". The character, the name and the lore below are Claude's proposal. They are a judgement, not tested with people.

## Who he is

Hubert is a smart speaker, bought to turn the lights on and off. He is the only smart thing in the house, and he has noticed. Everybody else is a sock, an oven mitt, a battery. He wants the dumb things out.

- **One sentence:** he is smart, you are dumb, out.
- **One eye, red.** Where he looks is what matters. Amber means dazed.
- **No voice.** Only Lefty, the battery and the sock may ever talk. Hubert holds up a sign and crackles. At most four words.
- **He never learns.** He always loses to household objects, and always "installs an update".

He drank the water to cool himself (The Last Drop), turns the rope (Live Wire), throws the furniture (Hubert Hates You), referees (Tug of Gore), lost his spare eye (Eye on the Ball) and cannot count his own plugs (Head Count).

## The games

| Id | Name | One line | Length |
|---|---|---|---|
| `hubert` | Hubert Hates You | He throws things. One touch is death. Last one alive wins | 25 to 80 s |
| `rope` | Live Wire | Tap hops the blue rope, holding clears the pink one | 35 to 60 s |
| `garden` | The Last Drop | Stand under the leaking bath, biggest plant wins | 60 s |
| `tug` | Tug of Gore | Two teams mash, hands off when he looks, losers are shredded | 30 to 75 s |
| `foos` | Eye on the Ball | Table football from the pole's point of view | 40 to 90 s |
| `plug` | Pull the Plug | Everybody against him at the end of the night: hammers in his eye, then all pull his plug | 50 to 90 s |
| `count` | Head Count | Count what runs past, closest wins, three rounds | 80 to 90 s |

Lengths are from simulated players, 2 to 12.

## Rules in the code

- `core/hubert.js`: `Hubert` (`mood`, `look`, `reach`, `say`, `laugh`, `die`) and `Staff`, his plugs and bulbs, drawn in one go.
- `core/teams.js`: two teams, as even as they get. A short team must not be a weak one: the tug uses the **average** of a team, and in table football a missing person is a wooden peg run by a team mate.
- Mashing travels as a running total (`st.tap`), so a lost message loses nothing. It arrives as `game.tap(p, n)`. The fastest thumb believed is 13 taps a second.
- Live Wire is the only game here judged against the picture. Everybody's median lateness is taken off everybody (at most 0.2 s), because the AirPlay delay is unmeasured.
- A count on the TV is public, so a phone that is the TV shows `?` while friends play.

## Not tested

Real thumbs, a real TV's delay in Live Wire, whether easy and medium bots feel right, and whether people find Hubert funny.

## Where he could go

Nothing below is built. He could interrupt an ordinary game for five seconds, or hold the door at the EXIT on the board. (The finale everybody fights together was built on 2027-01-02: `plug`.)
