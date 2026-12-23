# 07. Five prototype specifications

## Why these five

| Game | Rank | What it proves |
|---|---|---|
| One More Thing | 1 | The crowd can direct a body, and it is hilarious |
| One Pie Each | 2 | One irreversible action makes a spectator care |
| Prove It | 3 | Ceremony makes a trivial feat unbearable |
| Slow-Mo Rumble | 4 | Two bodies on one camera, in a game no controller could do |
| Who's Tilting? | 7 | A full party with no camera at all |

The first four are the four highest scores. For the fifth I **deliberately skipped** Definitely Dave (5) and Police Sketch (6). They are camera games, and five camera games out of five would leave us with nothing if Room Cam fails.

All numbers are **starting values to tune**, not findings.

**Shared rules**

- One verb on screen. A live eight-second rehearsal instead of instructions.
- Scoring from [04-modes-scoring-spectators.md](04-modes-scoring-spectators.md).
- Every spec ends with a **kill test**. Fail it twice after honest tuning and the game goes.

---

## A. One More Thing

**Players:** 2 on stage, 1 to 6 in the crowd. **Needs:** two tracked bodies, crowd phones. **Length:** 45 to 90 seconds.

### Beat by beat

| Time | TV | Crowd phones | Stage |
|---|---|---|---|
| 0:00 | Two characters in spotlights. **HOLD IT** | "Look up" | Stand neutral |
| 0:03 | Rehearsal: "Arms out!" | Practice vote | Copy it; outlines turn solid when matched |
| 0:11 | Drum. Instruction 1 | Vote opens for instruction 2 | Hold |
| +6s | Winning card slaps onto the wall with a voter's face on it | Two new cards | Add it, keep the rest |
| about 0:35 | Music drops to a bass and a creak | "Cruellest yet" returns | Shaking |
| Fall | Freeze, tilt, slow topple | "Look up" | Laughing |

### Rules

- Every instruction is one **constraint** on one body part. Contradictions are removed from the deck as the pose builds.
- Each constraint has a match value from 0 to 1. A duelist's **stability meter** drains when any constraint is under 0.6 and refills slowly when all are above it.
- Grace of 1.5 seconds after each new instruction.
- Meter empty means out. If both empty within half a second, it is a draw, and they fall into each other's arms.
- From 60 seconds, meters drain gently for everyone, so it always ends.

### Deck (first 20)

Arms out. Left hand up. Right hand up. Hands on ears. Hands on knees. Lean left. Lean right. Crouch a little. Left knee up. Right knee up. Elbows high. One hand on hip. Hands together overhead. Point at your rival. Point at the ceiling. Big and wide. Small and narrow. Freeze completely. Swap your arms. Look proud (unscored, and the best card in the deck).

**No-balance deck:** the same without knees and crouching. Either duelist can choose it, and it then applies to both without saying who asked.

### Edge cases

- Body part hidden: that constraint is not judged until it is visible for half a second.
- Only one voter: they choose from three cards, and feel powerful.
- Tied vote: both cards go up.

### Tuning knobs

Tolerance, vote interval, grace, meter size, drain start.

### Kill test

In three sessions of six or more people: does the crowd laugh at *choosing*, as well as at the fall? Do at least half of the duelists argue about the result in a friendly way? If the crowd stops looking at the TV to vote, the vote is too complicated.

---

## B. One Pie Each

**Players:** 2 dodgers, 2 to 6 throwers. **Needs:** two tracked bodies, thrower phones. **Length:** 45 to 70 seconds.

### Beat by beat

| Time | TV | Thrower phones | Stage |
|---|---|---|---|
| 0:00 | Two characters behind a low wall. Six cream pies on a shelf, each with a name. **DODGE** | Your pie, wobbling | Stand in zones |
| 0:03 | Rehearsal: Val throws two soft ones | "Look up" | Lean, then duck |
| 0:12 | "They get one each. Choose wisely" | Drag to aim, flick to throw | Watch the *people* |
| Any time | Pie leaves the hand, shadow falls on the target, 1.2 seconds of flight | Empty plate, then crowd toys | Dodge |
| Last pie | Lights dim. The name appears in huge letters | That person's screen glows | Pleading |
| 1:10 | Unthrown pie goes off in its owner's hand | | |

### Rules

- Aim picks a dodger and one of five places: high left, high right, chest, low left, low right.
- The target place shows as a shadow **1.2 seconds** before impact. That covers human reaction plus the delay budget.
- A hit happens if the matching body area overlaps the pie at impact. Hitboxes shrink by 15% in the dodger's favour.
- Leaning puts the body back to centre quickly. Camping outside the centre for more than two seconds makes the floor tip you back.
- Fewest hits wins. If tied, a sudden-death pie, thrown by the person who called it wrong most often tonight.
- With two or three throwers, two pies each.

### Crowd drama

- The TV always lists who is still holding.
- Faking is legal. A half-drag makes your character wind up on the TV, once per five seconds.
- Hits are credited: **PRIYA. RIGHT IN THE CHEST.**

### Edge cases

- Simultaneous throws at one dodger: impacts are spaced at least 0.6 seconds apart.
- Tracking lost: pies hang in the air, spinning, until it returns.
- Thrower disconnects: Val inherits the pie and throws it badly.

### Kill test

Does the room go quiet at the last pie, without being told to? If players fire at once in most rounds, first add a bonus for late hits, then test again. If silence never comes, cut it.

---

## C. Prove It

**Players:** 2 on stage, any crowd. **Needs:** one body at a time, or one phone for pocket feats. **Length:** 60 to 100 seconds.

### Beat by beat

| Phase | TV | Phones | Stage |
|---|---|---|---|
| 1. The feat (4s) | An example by a character with no shame: "Stand on one leg" | Call for a player | "Oh no" |
| 2. The brag (up to 25s) | Two giant numbers, climbing | Bidders: +5, +10, PROVE IT | Talk rubbish out loud |
| 3. Prove it (2s) | Lights cut. Walk-on music stops | "Will they make it?" yes or no | Loser of nerve steps back |
| 4. The feat | Clock, heartbeat, live split of believers | May switch sides until halfway | Suffer |
| 5. Result | Bell, or a sad trombone made from a garden hose | | |

### Rules

- Bids must rise. Six seconds of silence counts as accepting the last bid.
- The proven player wins by lasting the *bid*, not longer.
- Bid caps by feat, for safety and pace. Example: squat 45 seconds, one leg 60, stillness 40, held note 25.
- Each player can veto one feat per night.
- Believers who are right get a Call of 2. The Underdog bonus applies at the moment of the final split.

### First feats

One leg. Half squat. Arms straight out. Perfect stillness. Held note (microphone). Hold the phone level on two palms. Slowest possible sit-down. Longest silence while friends talk to you.

Skip: planks, breath-holding, spinning, anything with a chair, anything with a drink.

### Measuring it

| Feat | Signal | Forgiveness |
|---|---|---|
| One leg | Ankle height difference | Two toe-touches |
| Half squat | Hip height as a share of standing | 0.7 second |
| Arms out | Wrists above elbow line | 0.7 second |
| Stillness | Motion energy | Adjusted to calibration |
| Note | Microphone pitch and loudness present | 0.4 second |
| Level phone | Tilt from flat | Gentle curve |

### Kill test

Watch the bidding. If people bid politely and quickly, there is no game. We want at least one "forty?!" per session, and at least one person who re-bids after being told not to.

---

## D. Slow-Mo Rumble

**Players:** 2 on stage. **Needs:** two tracked bodies, about two metres apart, never facing each other: **both face the TV**. **Length:** 60 to 90 seconds.

### Beat by beat

| Time | TV | Stage |
|---|---|---|
| 0:00 | A rain-soaked rooftop made from a wet towel. Two characters circle. **SLOWLY** | Stand in zones |
| 0:03 | Rehearsal: reach for a glowing ring. Too fast, and it pops with a rude noise | Learn the speed limit |
| 0:12 | Orchestra. Glowing spots appear on both characters | Reach out to hit, lean away to dodge |
| Hit | A single enormous slow ripple travels through the cheek | Act it out. They always do |
| Speeding | Whistle. **TOO FAST.** Frozen for two seconds | Protest |
| Final hit | Everything stops but the sweat drop | Fall over voluntarily |

### Rules

- Each character has three spots: cheek, chest and belly. They follow that player's body.
- Your on-screen fist sits at your real wrist position, scaled to your arm length and mirrored to face your rival.
- To hit, keep the fist on a spot for 0.4 seconds while below the speed limit.
- The limit is measured as wrist travel averaged over 0.3 seconds, in units of your own arm length per second. Start at 0.6.
- Dodge by leaning. Leaning too fast is also a foul.
- First to three. At 75 seconds the next hit wins.
- Blocking: put your other hand over your own spot.

### Things likely to go wrong

- Wrists hidden in front of the chest. Prefer outward reaches, and make spots generous.
- Shaky tracking read as speeding. Require three frames in a row above the limit.
- Players drifting forward. A painted line, and characters shrink if you leave the zone.
- People punching for real. Zones apart, both facing the TV, and a pause if a third body or an overlap appears.

### Kill test

Do players start *acting* within twenty seconds, without being asked? If they stand stiffly and optimise, it is a bad shooting gallery.

---

## E. Who's Tilting?

**Players:** 4 to 8, all playing. **Needs:** phones with tilt, or drag. No camera. **Length:** 75 seconds plus a 20-second vote.

### Beat by beat

| Phase | TV | Phones |
|---|---|---|
| Roles (5s) | "Look at your phone. Do not react." | HELP: get the marble to the nest. Or CHEAT: get it into the drain |
| Rehearsal (8s) | Everyone's arrow visible | Tilt gently |
| Play (60s) | One huge round tray, one marble, one nest, three drains. Arrows now hidden | Dark screen with a small level, so nobody can peek |
| Outcome | Nest or drain. If time runs out, helpers fail | |
| Argument (15s) | Everyone's character round a table | Talk |
| Vote (6s) | Curtain | Pick one |
| **Evidence** | The run replays at double speed **with every arrow visible** and names attached | "Look up" |

### Rules

- Tray tilt is the average of all players, each with equal weight and a limited maximum. One person can bend it, and nobody can wrench it.
- Smooth over about 0.25 seconds, so hand tremor does not shake the tray.
- Four or five players: one cheat. Six to eight: a random one or two, and the room is not told which.
- In one round out of six there is **no cheat**. Do not announce that such rounds exist until the first one happens.

| Result | Helpers | Cheat |
|---|---|---|
| Nest reached | 2 each | 0 |
| Drain or time out | 0 | 3 |
| Cheat correctly named by the majority | +1 to those who named them | 0, and a hat |
| Cheat not named | 0 | +2 |

### Why it should be good

Failure is ambiguous. Seven honest people tilting badly look exactly like one guilty person tilting well. The evidence replay settles it, and it exposes honest incompetence as well, which is funnier.

### Tuning

If helpers win more than about two in three, add a drain or shorten the time. If under one in three, enlarge the nest. Test drag against tilt: does one group become obviously different?

### Kill test

Is there an argument? If the table is quiet before the vote, or the cheat is found almost every time, change the information (hide the drain labels, or add a second marble) once. If still quiet, cut it.
