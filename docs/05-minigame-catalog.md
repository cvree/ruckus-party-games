# 05. Minigame catalog: 78 concepts

> **Changed on 24 December 2026, after the owner first played it.** Betting and predictions are out, and the couch votes only where the vote is the game. Points come only from how well you play and where you finish. Simple games are played by moving the phone: tilting, steering, leaning and pointing. Later that day the owner cut Main Character, asked for a joystick wherever a game wants more than one thing at a time, and turned Unqualified Champions into one prompt with one winner. On 25 December Finders Keepers (motion game 5 in the research, but on a joystick) took its place. The same day the owner cut Don't Drop Gerald, Top Heavy, Panic Room, One Pie Each and Lights Out. The nine games that exist are listed in [`game/README.md`](../game/README.md). Where the text below disagrees, this note wins.

Every concept has its own central mechanic. The ideas were scored, ranked, and then cut hard. The full data is in [`data/minigames.json`](../data/minigames.json) and [`data/minigame-scores.csv`](../data/minigame-scores.csv).

**How to read the scores.** They are my design judgement before anyone has played anything. They are useful for ordering prototypes and useless as proof of fun. Replace them with playtest numbers as soon as you have some (see [13-playtesting.md](13-playtesting.md)).

**Weighting (out of 100).** Fun x2.0, memorable moments x1.5, spectator excitement x1.5, feasibility x1.0, ease of understanding x1.0, replay x1.0, originality x0.8, physical comedy x0.5, accessibility x0.4, competitive depth x0.3. Fun, spectators and memories carry half the total because that is what brings people back. Depth is weighted low on purpose: rivalry comes from the people in the room more than from the rules.

**On originality.** A few mechanics have a known parent, and the weakness column says so. A familiar root is not a problem if the twist changes who is laughing. A clone is a problem, and those were cut.

## Full ranking

| # | Game | Category | Fun | Orig | Depth | Spect | Access | Phys | Replay | Feas | Ease | Memo | Raw | Weighted | Fate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | One More Thing | Body duel | 10 | 8 | 6 | 10 | 8 | 10 | 9 | 8 | 10 | 10 | 89 | 93.4 | **Prototype** |
| 2 | One Pie Each | Body duel | 10 | 8 | 7 | 10 | 9 | 10 | 9 | 7 | 10 | 10 | 90 | 93.1 | **Prototype** |
| 3 | Prove It | Bluff | 10 | 7 | 8 | 10 | 9 | 9 | 9 | 9 | 9 | 10 | 90 | 93.1 | **Prototype** |
| 4 | Slow-Mo Rumble | Body duel | 10 | 9 | 8 | 10 | 8 | 10 | 9 | 7 | 8 | 10 | 89 | 91.8 | **Prototype** |
| 5 | Definitely Dave | Social deduction | 9 | 9 | 6 | 9 | 10 | 8 | 8 | 9 | 9 | 10 | 87 | 89.5 | Top 20 |
| 6 | Police Sketch | Communication | 10 | 8 | 6 | 9 | 9 | 10 | 8 | 8 | 9 | 9 | 86 | 88.8 | Top 20 |
| 7 | Who's Tilting? | Betrayal | 10 | 9 | 7 | 9 | 9 | 5 | 9 | 8 | 9 | 9 | 84 | 88.4 | **Prototype** |
| 8 | Good Human | Communication | 9 | 7 | 4 | 10 | 9 | 9 | 8 | 10 | 9 | 9 | 84 | 88.4 | Top 20 |
| 9 | Small Talk | Physical comedy | 9 | 8 | 5 | 9 | 9 | 10 | 8 | 9 | 9 | 9 | 85 | 87.5 | Top 20 |
| 10 | Petty Court | Comedy | 9 | 9 | 4 | 9 | 8 | 6 | 9 | 9 | 8 | 10 | 81 | 87.1 | Top 20 |
| 11 | Loose Lips | Communication | 9 | 7 | 5 | 9 | 8 | 8 | 9 | 10 | 10 | 8 | 83 | 86.8 | Top 20 |
| 12 | Backseat | Communication | 10 | 7 | 7 | 9 | 8 | 5 | 9 | 8 | 8 | 9 | 80 | 85.4 | Top 20 |
| 13 | Footage Not Found | Creative | 9 | 8 | 4 | 9 | 8 | 9 | 9 | 8 | 8 | 9 | 81 | 85.3 | Top 20 |
| 14 | Sausage Dog | Teamwork | 9 | 8 | 4 | 8 | 8 | 7 | 7 | 10 | 10 | 9 | 80 | 84.8 | Top 20 |
| 15 | Do Not Move | Body duel | 9 | 5 | 5 | 9 | 10 | 7 | 8 | 9 | 10 | 8 | 80 | 83.5 | Top 20 |
| 16 | Keep It Together | Bluff | 9 | 7 | 5 | 8 | 10 | 6 | 7 | 10 | 10 | 8 | 80 | 83.1 | Top 20 |
| 17 | Butter | Communication | 9 | 6 | 3 | 8 | 8 | 7 | 8 | 10 | 10 | 8 | 77 | 82.4 | Top 20 |
| 18 | Warmer | Cooperative | 8 | 8 | 4 | 9 | 9 | 8 | 7 | 8 | 9 | 8 | 78 | 80.7 | Top 20 |
| 19 | The Forger | Social deduction | 9 | 8 | 7 | 8 | 8 | 4 | 8 | 9 | 8 | 8 | 77 | 80.7 | Top 20 |
| 20 | Who's Driving? | Social deduction | 8 | 8 | 7 | 9 | 8 | 8 | 8 | 7 | 8 | 8 | 79 | 80.2 | Top 20 |
| 21 | Fits You | Body duel | 8 | 6 | 8 | 8 | 8 | 9 | 8 | 8 | 9 | 8 | 80 | 79.9 | Bench |
| 22 | Loose Thread | Risk | 8 | 6 | 5 | 8 | 10 | 3 | 8 | 10 | 10 | 8 | 76 | 79.8 | Bench |
| 23 | House Rules | Strategy | 8 | 8 | 8 | 8 | 8 | 4 | 10 | 7 | 8 | 8 | 77 | 79.0 | Bench |
| 24 | Duck Duck Where | Hybrid | 8 | 8 | 5 | 8 | 7 | 8 | 7 | 8 | 9 | 8 | 76 | 78.7 | Bench |
| 25 | Emotional Weather | Improv | 8 | 6 | 3 | 8 | 7 | 8 | 8 | 10 | 8 | 8 | 74 | 78.5 | Bench |
| 26 | Thought Bubble | Creative | 8 | 7 | 3 | 9 | 7 | 5 | 8 | 9 | 8 | 8 | 72 | 78.3 | Bench |
| 27 | Shadow Theatre | Creative | 8 | 7 | 2 | 8 | 7 | 9 | 8 | 6 | 9 | 9 | 73 | 78.0 | Bench |
| 28 | Stand-In | Improv | 8 | 5 | 4 | 8 | 7 | 6 | 8 | 10 | 9 | 8 | 73 | 78.0 | Bench |
| 29 | Big Shape | Cooperative | 8 | 7 | 4 | 8 | 6 | 10 | 7 | 6 | 9 | 9 | 74 | 77.7 | Bench |
| 30 | Split Sketch | Drawing | 8 | 7 | 6 | 8 | 8 | 4 | 8 | 9 | 8 | 8 | 74 | 77.6 | Bench |
| 31 | Slowest Race on Earth | Precision | 8 | 7 | 6 | 8 | 9 | 3 | 6 | 10 | 9 | 8 | 74 | 77.5 | Bench |
| 32 | Add One | Memory | 8 | 7 | 7 | 8 | 8 | 8 | 8 | 5 | 8 | 9 | 76 | 77.4 | Bench |
| 33 | Big Small | Reflexes | 8 | 5 | 4 | 8 | 10 | 9 | 6 | 9 | 10 | 7 | 76 | 77.2 | Bench |
| 34 | Paparazzi | Psychological | 8 | 7 | 7 | 8 | 8 | 8 | 7 | 7 | 8 | 8 | 76 | 76.9 | Cut |
| 35 | Unknown Caller | Betrayal | 8 | 5 | 6 | 8 | 9 | 3 | 8 | 9 | 9 | 8 | 73 | 76.9 | Cut |
| 36 | Simon Lies | Bluff | 8 | 7 | 8 | 8 | 8 | 6 | 8 | 8 | 8 | 7 | 76 | 76.7 | Cut |
| 37 | Body Swap | Body duel | 8 | 8 | 8 | 8 | 7 | 8 | 8 | 7 | 6 | 8 | 76 | 76.6 | Cut |
| 38 | Dibs | Betrayal | 8 | 6 | 7 | 7 | 9 | 4 | 8 | 10 | 9 | 7 | 75 | 76.5 | Cut |
| 39 | Pause Button | Psychology | 8 | 8 | 7 | 8 | 8 | 4 | 8 | 8 | 8 | 7 | 74 | 76.2 | Cut |
| 40 | Maestro | Hybrid | 8 | 8 | 7 | 8 | 7 | 7 | 8 | 5 | 7 | 8 | 73 | 74.8 | Cut |
| 41 | Shared Custody | Cooperative | 8 | 8 | 6 | 8 | 7 | 9 | 7 | 5 | 7 | 8 | 73 | 74.5 | Cut |
| 42 | Lookout | Hybrid | 8 | 4 | 6 | 8 | 9 | 8 | 7 | 7 | 9 | 7 | 73 | 74.1 | Cut |
| 43 | Committee of Destruction | Physics | 8 | 7 | 6 | 8 | 8 | 3 | 8 | 7 | 7 | 8 | 70 | 74.1 | Cut |
| 44 | Whose Noise Is That? | Memory | 8 | 7 | 4 | 7 | 7 | 4 | 7 | 8 | 9 | 8 | 69 | 74.1 | Cut |
| 45 | Volatile | Phone motion | 8 | 5 | 6 | 7 | 9 | 7 | 7 | 8 | 9 | 7 | 73 | 73.9 | Cut |
| 46 | Fake Applause | Psychology | 7 | 7 | 3 | 8 | 5 | 8 | 7 | 9 | 7 | 8 | 69 | 73.5 | Cut |
| 47 | Hive Mind | Cooperative | 8 | 4 | 4 | 7 | 10 | 2 | 7 | 10 | 10 | 7 | 69 | 73.4 | Cut |
| 48 | Direct Me | Improv | 7 | 4 | 3 | 8 | 5 | 8 | 8 | 9 | 8 | 8 | 68 | 73.1 | Cut |
| 49 | Piano Movers | Cooperative | 8 | 6 | 5 | 8 | 8 | 8 | 6 | 7 | 8 | 7 | 71 | 73.0 | Cut |
| 50 | Handshake Protocol | Creative | 8 | 6 | 4 | 7 | 8 | 8 | 7 | 5 | 9 | 8 | 70 | 72.7 | Cut |
| 51 | Inside Voice | Teamwork | 8 | 6 | 4 | 8 | 8 | 6 | 6 | 6 | 10 | 7 | 69 | 72.7 | Cut |
| 52 | About Yea Big | Precision | 7 | 7 | 4 | 7 | 10 | 7 | 7 | 6 | 10 | 7 | 72 | 72.3 | Cut |
| 53 | Seesaw | Strategy | 7 | 7 | 7 | 7 | 9 | 3 | 8 | 9 | 9 | 6 | 72 | 72.3 | Cut |
| 54 | Something's Different | Memory | 7 | 5 | 5 | 7 | 8 | 7 | 7 | 10 | 8 | 7 | 71 | 72.2 | Cut |
| 55 | Mimic Octopus | Asymmetric | 8 | 3 | 7 | 8 | 8 | 3 | 8 | 7 | 8 | 7 | 67 | 70.7 | Cut |
| 56 | Bribe the Judge | Negotiation | 7 | 5 | 7 | 7 | 7 | 3 | 8 | 10 | 7 | 7 | 68 | 70.4 | Cut |
| 57 | Ground Crew | Communication | 7 | 7 | 6 | 7 | 7 | 8 | 7 | 7 | 7 | 7 | 70 | 70.2 | Cut |
| 58 | You Cut, They Choose | Strategy | 7 | 6 | 7 | 6 | 9 | 2 | 7 | 10 | 9 | 6 | 69 | 69.5 | Cut |
| 59 | Bodyguard | Cooperative | 8 | 5 | 6 | 8 | 7 | 8 | 7 | 2 | 9 | 7 | 67 | 69.1 | Cut |
| 60 | The Great Inhale | Boss | 8 | 6 | 5 | 7 | 9 | 7 | 6 | 4 | 7 | 8 | 67 | 68.9 | Cut |
| 61 | Broken Record | Rhythm | 7 | 6 | 5 | 6 | 8 | 3 | 7 | 9 | 8 | 7 | 66 | 68.5 | Cut |
| 62 | Quiet Please | Asymmetric | 7 | 7 | 6 | 7 | 6 | 5 | 7 | 7 | 7 | 7 | 66 | 68.3 | Cut |
| 63 | Puppet Regime | Betrayal | 7 | 8 | 6 | 8 | 6 | 8 | 7 | 5 | 5 | 7 | 67 | 68.1 | Cut |
| 64 | After You | Physics | 7 | 4 | 6 | 7 | 9 | 3 | 7 | 7 | 9 | 7 | 66 | 68.1 | Cut |
| 65 | Tray Service | Phone motion | 7 | 5 | 5 | 7 | 7 | 8 | 6 | 7 | 9 | 6 | 67 | 67.8 | Cut |
| 66 | Split the Room | Psychology | 8 | 5 | 5 | 7 | 7 | 7 | 6 | 3 | 10 | 7 | 65 | 67.8 | Cut |
| 67 | Insider | Negotiation | 7 | 5 | 7 | 7 | 7 | 2 | 7 | 9 | 6 | 7 | 64 | 66.9 | Cut |
| 68 | Same Page | Bluff | 7 | 5 | 7 | 6 | 7 | 2 | 8 | 10 | 7 | 6 | 65 | 66.9 | Cut |
| 69 | Blind Taste Tilt | Hybrid | 7 | 5 | 5 | 8 | 7 | 5 | 6 | 7 | 8 | 6 | 64 | 66.8 | Cut |
| 70 | Last Word | Reflexes | 7 | 6 | 5 | 7 | 6 | 4 | 7 | 7 | 7 | 7 | 63 | 66.7 | Cut |
| 71 | Chain Reaction | Physics | 7 | 6 | 6 | 8 | 7 | 3 | 7 | 5 | 7 | 7 | 63 | 66.4 | Cut |
| 72 | Stand By It | Truth | 7 | 4 | 3 | 7 | 6 | 5 | 7 | 6 | 9 | 7 | 61 | 66.0 | Cut |
| 73 | Phone Booth | Physical comedy | 7 | 4 | 4 | 7 | 5 | 9 | 5 | 6 | 9 | 7 | 63 | 65.9 | Cut |
| 74 | Tug of Couch | Teamwork | 7 | 5 | 5 | 7 | 8 | 7 | 6 | 5 | 8 | 6 | 64 | 64.7 | Cut |
| 75 | Past Self | Strategy | 7 | 6 | 8 | 6 | 7 | 2 | 8 | 7 | 6 | 6 | 63 | 64.0 | Cut |
| 76 | Grandfather Clock | Cooperative | 6 | 7 | 5 | 6 | 6 | 7 | 5 | 7 | 7 | 6 | 62 | 62.0 | Cut |
| 77 | Going Down | Strategy | 6 | 6 | 7 | 5 | 8 | 2 | 7 | 9 | 6 | 5 | 61 | 60.1 | Cut |
| 78 | Human Fader | Precision | 6 | 5 | 4 | 5 | 10 | 4 | 5 | 8 | 10 | 4 | 61 | 59.7 | Cut |

**Bench** means keep the notes and revisit if a top-20 game dies in testing. **Cut** means stop thinking about it.

## Body duels and body games

### 1. One More Thing

*Two players hold a pose while the crowd keeps adding one more limb instruction until somebody topples.*

- **Players:** 3-8 (2 on stage). **Duration:** 60-90s. **Hardware:** Room Cam with 2 bodies, phones for the crowd.
- **Controls:** Stand in your zone and hold the pose. The crowd votes between two additions on their phones ("left knee up" or "hands on ears").
- **Objective:** Hold every instruction at once. **Win condition:** Last player whose pose stays inside tolerance.
- **Tension:** You can feel your own leg giving out while a friend picks the cruelest option. **Laughter:** Two adults shaped like broken umbrellas, begging for mercy.
- **Spectators:** The crowd writes the torture, one vote every 6 seconds. **Replayability:** Pose stacks differ every time and grudges steer the votes.
- **Weakness:** Flexible players win a lot; needs a balance-friendly variant. **Technical difficulty:** Medium. **Rank:** 1 of 78 (93.4).

### 2. One Pie Each

*Every spectator gets exactly one pie to throw at two dodging duelists, and must choose the moment.*

- **Players:** 4-8 (2 on stage). **Duration:** 45-70s. **Hardware:** Room Cam with 2 bodies, phones for the crowd.
- **Controls:** Duelists lean, duck and sidestep inside a zone. Each spectator drags to aim, then flicks a finger to throw once.
- **Objective:** Stay clean while the crowd's pies run out. **Win condition:** Fewest hits when the last pie lands.
- **Tension:** Silence while one unthrown pie remains and everybody knows who has it. **Laughter:** People flinching at pies that nobody has thrown.
- **Spectators:** Each spectator owns one irreversible, personal act of violence. **Replayability:** The psychology of when to throw changes with the group.
- **Weakness:** Weak with fewer than two throwers; dodge windows must hide latency. **Technical difficulty:** Medium. **Rank:** 2 of 78 (93.1).

### 3. Slow-Mo Rumble

*A fist fight at one-tenth speed: move faster than the limit and your punch does not count.*

- **Players:** 2-8 (2 on stage). **Duration:** 60-90s. **Hardware:** Room Cam with 2 bodies.
- **Controls:** Reach a hand toward your rival's on-screen target spots, slowly. Lean slowly to protect yours. Players stand two metres apart and never touch.
- **Objective:** Land three slow hits. **Win condition:** First to three hits; speeding forfeits the hit and stuns you.
- **Tension:** You see the punch coming for four whole seconds and cannot rush your escape. **Laughter:** Friends performing a dramatic film fight with full slow-motion faces.
- **Spectators:** The crowd calls the winner and supplies the slow-motion sound effects. **Replayability:** Feints, posture reads and personal fighting styles.
- **Weakness:** Speed measurement gets noisy at low frame rates. **Technical difficulty:** Medium. **Rank:** 4 of 78 (91.8).

### 4. Do Not Move

*A tug of war powered by stillness while the crowd tries to make you twitch.*

- **Players:** 3-8 (2 on stage). **Duration:** 45-60s. **Hardware:** Room Cam with 2 bodies; phone-in-palm fallback.
- **Controls:** Stand still. Spectators each hold two distraction cards: sounds, on-screen nonsense, or permission to tell one joke.
- **Objective:** Move less than your rival. **Win condition:** The rope crosses your side when your movement total is lower.
- **Tension:** The meter shows a twitch you hoped nobody noticed. **Laughter:** Trying not to laugh is the oldest joke there is.
- **Spectators:** Spectators are the weapon. **Replayability:** Depends on the crowd, which is good.
- **Weakness:** Trained poker faces dominate; close to staring contests. **Technical difficulty:** Low. **Rank:** 15 of 78 (83.5).

### 5. Fits You

*Your rival's pose becomes the hole in the wall you must fit through, and then yours becomes theirs.*

- **Players:** 2-8 (2 on stage). **Duration:** 75-100s. **Hardware:** Room Cam with 1-2 bodies.
- **Controls:** Strike a pose to cut a hole. Rival has five seconds to match it. You must be able to match your own hole too.
- **Objective:** Cut a hole that only you can fit. **Win condition:** First to three failed fits by the rival.
- **Tension:** You realise your own pose is not repeatable. **Laughter:** Regret, in the shape of a wall.
- **Spectators:** Crowd votes one hole per match "illegal" and it gets re-cut. **Replayability:** Players invent signature shapes.
- **Weakness:** Flexibility gap; the wall idea is familiar from television. **Technical difficulty:** Medium. **Rank:** 21 of 78 (79.9).

### 6. Small Talk

*Hold a ridiculous balance pose while making polite conversation with the crowd.*

- **Players:** 3-8 (1-2 on stage). **Duration:** 60-90s. **Hardware:** Room Cam with 2 bodies, phones.
- **Controls:** Hold the pose and answer questions out loud. The crowd picks questions and buzzes hesitation.
- **Objective:** Keep both the pose and the conversation alive. **Win condition:** Last player without three strikes (wobble or three-second silence).
- **Tension:** A simple question arrives as your ankle fails. **Laughter:** "What do you do for work?" asked to a trembling flamingo.
- **Spectators:** The crowd conducts the interview. **Replayability:** Questions are about real people in the room.
- **Weakness:** Needs a majority buzz rule to stop unfair calls. **Technical difficulty:** Low. **Rank:** 9 of 78 (87.5).

### 7. Body Swap

*Your body controls your rival's character, and theirs controls yours.*

- **Players:** 2-8 (2 on stage). **Duration:** 45-60s. **Hardware:** Room Cam with 2 bodies.
- **Controls:** Lean and duck. Your movement drives the other character. Slow hazards cross the stage.
- **Objective:** Get your rival's character hit without helping your own. **Win condition:** Your character survives longest.
- **Tension:** Ducking to save yourself saves the enemy. **Laughter:** Two people furious at their own instincts.
- **Spectators:** Crowd shouts advice that is wrong half the time. **Replayability:** Mind games deepen as people adapt.
- **Weakness:** Needs one practice pass to understand. **Technical difficulty:** Medium. **Rank:** 37 of 78 (76.6).

### 8. Add One

*Take turns adding a dance move that the crowd names; the TV shows only the names.*

- **Players:** 3-8 (2 on stage). **Duration:** 90-120s. **Hardware:** Room Cam with 1-2 bodies, phones.
- **Controls:** Repeat the whole chain, then add a move. The crowd votes on the new move's name.
- **Objective:** Remember a dance made of nonsense. **Win condition:** Rival misses a move.
- **Tension:** Move seven is "The Toaster" and you have gone blank. **Laughter:** A dance made of moves called The Toaster and Tax Season.
- **Spectators:** Naming is a crowd sport. **Replayability:** New vocabulary each night, reused later as in-jokes.
- **Weakness:** Matching arbitrary moves is the hard part. **Technical difficulty:** High. **Rank:** 32 of 78 (77.4).

### 9. Big Small

*Be as big as possible, then as small as possible, on a cue that lies.*

- **Players:** 2-8 (2 on stage). **Duration:** 30-45s. **Hardware:** Room Cam with 1-2 silhouettes.
- **Controls:** Spread out or curl up when the TV says so. Fake cues appear.
- **Objective:** Match the cue with your outline. **Win condition:** Best of seven cues.
- **Tension:** The cue says BIG, then BIG, then "biscuit". **Laughter:** Six foot of friend trying to be a pebble.
- **Spectators:** Crowd secretly triggers one fake cue each. **Replayability:** Quick palate cleanser.
- **Weakness:** Shallow after a few goes; floor space. **Technical difficulty:** Low. **Rank:** 33 of 78 (77.2).

### 10. About Yea Big

*Show with your hands exactly how big something is.*

- **Players:** 2-8 (2 on stage). **Duration:** 45-60s. **Hardware:** Room Cam with 1-2 bodies; pinch on phone as fallback.
- **Controls:** Hold your hands apart and freeze. The TV overlays the real object.
- **Objective:** Closest to the true size. **Win condition:** Best of five objects.
- **Tension:** The object slides in and your hands are revealed as liars. **Laughter:** Fishing stories, disproved.
- **Spectators:** Spectators estimate at the same time on phones. **Replayability:** Hundreds of objects.
- **Weakness:** Absolute scale from one camera is unreliable; needs relative prompts. **Technical difficulty:** Medium. **Rank:** 52 of 78 (72.3).

### 11. Phone Booth

*Squeeze as much of your team as possible into a shrinking booth.*

- **Players:** 4-8 in teams. **Duration:** 60s. **Hardware:** Room Cam with group silhouette.
- **Controls:** Crowd into a marked zone and freeze.
- **Objective:** Keep everyone inside the lines. **Win condition:** Smallest booth survived.
- **Tension:** The walls close another ten centimetres. **Laughter:** Friendship measured in centimetres.
- **Spectators:** Rivals choose when it shrinks. **Replayability:** Limited.
- **Weakness:** Contact, falls and consent. **Technical difficulty:** Medium. **Rank:** 73 of 78 (65.9).

### 12. Slowest Race on Earth

*The last one over the line wins, but stopping disqualifies you.*

- **Players:** 2-8. **Duration:** 45-60s. **Hardware:** Phones.
- **Controls:** Hold a finger on a slider and creep forward.
- **Objective:** Finish last without ever stopping. **Win condition:** Last across the line.
- **Tension:** A photo finish at the speed of cheese. **Laughter:** Breathless commentary about nothing happening.
- **Spectators:** Eliminated players blow on the track. **Replayability:** Track quirks.
- **Weakness:** One joke; watch replay value. **Technical difficulty:** Low. **Rank:** 31 of 78 (77.5).

### 13. Something's Different

*The detective studies the room, turns round, and must find who changed something.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Secret phones tell two people to change one thing. The detective gets one look.
- **Objective:** Find the changers. **Win condition:** Fewest wrong accusations.
- **Tension:** Everybody suddenly acts natural. **Laughter:** Someone is wearing two hats.
- **Spectators:** Everyone can be a decoy. **Replayability:** Real room, real props.
- **Weakness:** An old parlour game with a digital dealer. **Technical difficulty:** Low. **Rank:** 54 of 78 (72.2).

### 14. Human Fader

*Raise your arm to an exact height while the TV hides the scale.*

- **Players:** 2-8 (2 on stage). **Duration:** 45s. **Hardware:** Room Cam with 1-2 bodies.
- **Controls:** Lift an arm and freeze.
- **Objective:** Stop at the called number. **Win condition:** Closest of five.
- **Tension:** "Seventy-three". **Laughter:** Millimetre arguments.
- **Spectators:** Crowd guesses. **Replayability:** Low.
- **Weakness:** Dry. **Technical difficulty:** Low. **Rank:** 78 of 78 (59.7).

### 15. Last Word

*A ticking debate where you must interrupt, but only on a full stop.*

- **Players:** 2-8 (2 on stage). **Duration:** 45s. **Hardware:** Phones.
- **Controls:** Talk nonsense on a topic. Tap to steal the floor when rival pauses.
- **Objective:** Hold the floor at the bell. **Win condition:** Speaker at the hidden bell.
- **Tension:** The bell could be now. **Laughter:** Refusing to breathe.
- **Spectators:** Crowd picks topic. **Replayability:** Topics.
- **Weakness:** Hard to judge pauses fairly. **Technical difficulty:** Medium. **Rank:** 70 of 78 (66.7).

### 16. Whose Noise Is That?

*The noises you all made when you joined come back stacked, reversed and pitched up.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Phones with microphone, sound.
- **Controls:** Listen, then tap the faces in the order you heard them.
- **Objective:** Recognise your friends by their worst sound. **Win condition:** Most correct over four clips.
- **Tension:** Four noises at once and one is yours. **Laughter:** Hearing yourself as a haunted seal.
- **Spectators:** Everyone plays. **Replayability:** Built from this room, tonight.
- **Weakness:** Needs microphone permission from most players. **Technical difficulty:** Low. **Rank:** 44 of 78 (74.1).

## Bluffing, deduction and betrayal

### 17. Prove It

*Bid on how well you can do a silly physical feat until your rival says "prove it".*

- **Players:** 2-8 (2 on stage). **Duration:** 60-100s. **Hardware:** Room Cam or webcam; phone-only feats exist.
- **Controls:** Say or tap a higher bid, or press PROVE IT. Then do the feat: hold a squat, stand on one leg, keep still, hold a note.
- **Objective:** Bid high enough to scare them, low enough to survive. **Win condition:** Make your bid when challenged, or catch a rival who cannot.
- **Tension:** The second after someone says "forty seconds" and the room goes quiet. **Laughter:** Confidence collapsing at second eleven.
- **Spectators:** Everyone re-votes on whether they will make it, live, while they shake. **Replayability:** Any measurable feat is a new round.
- **Weakness:** Bids must have sensible caps for safety. **Technical difficulty:** Low. **Rank:** 3 of 78 (93.1).

### 18. Who's Driving?

*Two players move in perfect sync, and the room must work out which one is secretly leading.*

- **Players:** 4-8 (2 on stage). **Duration:** 45s plus vote. **Hardware:** Room Cam with 2 bodies, phones.
- **Controls:** Both see their characters side by side. One phone said LEAD, the other FOLLOW. Move slowly and stay matched.
- **Objective:** Hide who leads while staying in sync. **Win condition:** The pair scores if most of the room is wrong; the room scores if right; both fail if sync breaks.
- **Tension:** The follower commits to a bad idea half a second late. **Laughter:** Two people inventing one terrible dance.
- **Spectators:** Detective work: everyone watches elbows. **Replayability:** Pairs learn to swap tells.
- **Weakness:** Shy players may freeze, so prompts are needed. **Technical difficulty:** Medium. **Rank:** 20 of 78 (80.2).

### 19. Definitely Dave

*One person secretly strikes a pose while all eyes are shut; the room identifies them from the silhouette alone.*

- **Players:** 4-8. **Duration:** 40s per pose, 3 poses. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Everyone closes their eyes. One phone summons its owner to the stage for five seconds. Then everybody votes on the silhouette.
- **Objective:** Recognise your friend, or avoid being recognised. **Win condition:** Correct guesses score; the poser scores for each wrong guess.
- **Tension:** The gap between "definitely Dave" and the reveal. **Laughter:** Discovering that your whole personality is visible in your outline.
- **Spectators:** Everyone plays detective at once. **Replayability:** Gets better as the group gets smarter about disguise.
- **Weakness:** Peeking and footsteps; costumes and coats help the poser. **Technical difficulty:** Low. **Rank:** 5 of 78 (89.5).

### 20. Paparazzi

*Be mid-pose when the hidden photographer fires, but holding the pose drains you.*

- **Players:** 4-8 (2 on stage). **Duration:** 60s. **Hardware:** Room Cam with 2 bodies, one secret phone.
- **Controls:** Strike or drop the named pose. A secret spectator holds the shutter.
- **Objective:** Be posing at the flash. **Win condition:** Most good photos out of six.
- **Tension:** Reading the crowd for who has the camera. **Laughter:** The photo catches the face between two poses.
- **Spectators:** One spectator has secret power; others guess who. **Replayability:** The photographer changes everything.
- **Weakness:** Photos need consent if real pictures are used; use characters. **Technical difficulty:** Medium. **Rank:** 34 of 78 (76.9).

### 21. Simon Lies

*One player gives commands and may lie once; the other must decide which order to disobey.*

- **Players:** 2-8 (2 on stage). **Duration:** 60-75s. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Commander reads orders aloud and secretly swaps one. Mover obeys or refuses.
- **Objective:** Commander: get a lie obeyed. Mover: refuse only the lie. **Win condition:** First to three.
- **Tension:** A perfectly normal order delivered oddly. **Laughter:** Refusing to touch your own nose on principle.
- **Spectators:** Crowd sees the lie and must keep a straight face. **Replayability:** Reading a specific friend.
- **Weakness:** Crowd reactions leak the answer, which is also the fun. **Technical difficulty:** Low. **Rank:** 36 of 78 (76.7).

### 22. Puppet Regime

*Your limbs are strings held by four spectators, and one of them is paid to ruin you.*

- **Players:** 5-8 (1 on stage). **Duration:** 75s. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Four phones each pull one limb target. The performer follows the strings to act out a task.
- **Objective:** Finish the task; find the saboteur. **Win condition:** Group wins if the task ends or the traitor is named.
- **Tension:** Three strings agree and one does not. **Laughter:** A curtsy that turns into a kick.
- **Spectators:** Four puppeteers, everyone else deduces. **Replayability:** Traitor changes.
- **Weakness:** Complex to explain; one performer has little agency. **Technical difficulty:** High. **Rank:** 63 of 78 (68.1).

### 23. The Forger

*Everyone redraws a doodle from memory, except one person who can still see it and must hide that.*

- **Players:** 4-8. **Duration:** 90s. **Hardware:** Phones.
- **Controls:** See a doodle for five seconds, then draw it. The forger keeps the original on screen.
- **Objective:** Spot the drawing that is too good. **Win condition:** Room finds the forger, or the forger survives.
- **Tension:** Choosing exactly how badly to draw. **Laughter:** Seven terrible cats and one suspiciously decent cat.
- **Spectators:** Everyone draws and accuses. **Replayability:** Bluffing by drawing worse or better.
- **Weakness:** Weak below four players. **Technical difficulty:** Low. **Rank:** 19 of 78 (80.7).

### 24. Keep It Together

*Everyone looks at their phone at once; one person sees something ridiculous and must not react.*

- **Players:** 4-8. **Duration:** 30s per round, 3 rounds. **Hardware:** Phones.
- **Controls:** Look at your screen for ten seconds with a straight face. Then vote.
- **Objective:** Hide or spot the reaction. **Win condition:** Room names the target, or the target survives.
- **Tension:** Ten seconds of seven people studying each other's mouths. **Laughter:** Innocent people laugh first.
- **Spectators:** The whole room is both suspect and detective. **Replayability:** Needs a deep, funny content library.
- **Weakness:** Content burns out; must be refreshed. **Technical difficulty:** Low. **Rank:** 16 of 78 (83.1).

### 25. Who's Tilting?

*Everybody's phone tilts the same giant tray, and one of you is steering it wrong on purpose.*

- **Players:** 4-8. **Duration:** 75s plus vote. **Hardware:** Phones with motion; drag as fallback.
- **Controls:** Tilt your phone gently. The tray moves to the average. The traitor has a secret target.
- **Objective:** Deliver the marble; or, secretly, lose it. **Win condition:** Group wins on delivery, traitor on the drop, detectives score for the right name.
- **Tension:** Everyone swears they are pulling left. **Laughter:** Seven people accuse each other of physics.
- **Spectators:** The tilt replay shows what each person really did. **Replayability:** Traitor count and tray layouts vary.
- **Weakness:** Unwatched traitor could be obvious; tuning is everything. **Technical difficulty:** Medium. **Rank:** 7 of 78 (88.4).

### 26. Loose Thread

*Take turns pulling a thread out of a very nervous mitten; long pulls pay more, and somebody will finish him.*

- **Players:** 2-8. **Duration:** 60-80s. **Hardware:** Phones.
- **Controls:** Drag slowly down and let go when you dare. One pass each.
- **Objective:** Bank the most thread without unravelling him. **Win condition:** Most thread; the unraveller loses the round.
- **Tension:** He looks at you while you pull. **Laughter:** The mitten's eye contact.
- **Spectators:** Room votes on whether you will go again. **Replayability:** Hidden length changes each time.
- **Weakness:** Mostly luck with a thin skill edge. **Technical difficulty:** Low. **Rank:** 22 of 78 (79.8).

### 27. Dibs

*Claim a seat on the couch; if two people pick the same one it collapses, and you may promise anything beforehand.*

- **Players:** 3-8. **Duration:** 60-75s. **Hardware:** Phones.
- **Controls:** Talk for ten seconds, then lock a seat in secret.
- **Objective:** Sit alone on a good seat. **Win condition:** Most comfort after five rounds.
- **Tension:** "I am taking the middle." Is she? **Laughter:** A couch collapsing under two liars.
- **Spectators:** Everyone plays. **Replayability:** Trust history carries over.
- **Weakness:** Can feel like guessing without table talk. **Technical difficulty:** Low. **Rank:** 38 of 78 (76.5).

### 28. Unknown Caller

*A phone rings in the middle of a game with an offer you should probably refuse.*

- **Players:** 4-8 (event). **Duration:** 15-25s. **Hardware:** Phones.
- **Controls:** Answer or ignore. The offer is private: gain now, and something happens to a friend.
- **Objective:** Decide whether friendship has a price. **Win condition:** Offer resolves later in public.
- **Tension:** Whose phone was that? **Laughter:** The guilty silence after a ringtone.
- **Spectators:** Everyone watches the answerer's face. **Replayability:** Many offers.
- **Weakness:** Frantics has done private side deals; use sparingly. **Technical difficulty:** Low. **Rank:** 35 of 78 (76.9).

### 29. Same Page

*Two players may or may not have the same secret word, and must find out without giving it away.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Take turns saying one related word. The room guesses same or different.
- **Objective:** Pair agrees correctly while the room is fooled. **Win condition:** Pair right and room wrong.
- **Tension:** A clue that fits both words. **Laughter:** Two people confidently discussing different things.
- **Spectators:** Room votes. **Replayability:** Word lists.
- **Weakness:** Close to existing word games. **Technical difficulty:** Low. **Rank:** 68 of 78 (66.9).

### 30. Split the Room

*Walk to one side of the room; the smaller crowd wins.*

- **Players:** 5-8. **Duration:** 60s. **Hardware:** Room Cam with many bodies.
- **Controls:** Physically pick a side before the buzzer.
- **Objective:** Be in the minority. **Win condition:** Last person standing.
- **Tension:** A late runner changes everything. **Laughter:** Stampedes over a rug.
- **Spectators:** All play. **Replayability:** Crowd reads.
- **Weakness:** Counting a crowded room reliably is unproven. **Technical difficulty:** High. **Rank:** 66 of 78 (67.8).

### 31. Stand By It

*Everyone sits; a private statement appears; stand if it is true of you.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Room Cam or phones.
- **Controls:** Stand or sit on the flash. Then the room asks about one person.
- **Objective:** Guess how many will stand. **Win condition:** Closest count.
- **Tension:** Who stood? **Laughter:** Learning something about Gary.
- **Spectators:** All play. **Replayability:** Statements.
- **Weakness:** Consent and embarrassment. **Technical difficulty:** Medium. **Rank:** 72 of 78 (66.0).

### 32. Fake Applause

*Clap for the best act, but one act was secretly told to be terrible on purpose.*

- **Players:** 4-8. **Duration:** 90s. **Hardware:** Phones.
- **Controls:** Each does five seconds of anything. One was told to flop.
- **Objective:** Spot the deliberate flop. **Win condition:** Votes.
- **Tension:** Was that bad or BAD? **Laughter:** Nobody can tell.
- **Spectators:** All judge. **Replayability:** Endless.
- **Weakness:** Can hurt feelings. **Technical difficulty:** Low. **Rank:** 46 of 78 (73.5).

### 33. Pause Button

*Everyone races, everyone owns one pause, and anyone caught mid-stride when the world freezes falls over.*

- **Players:** 3-8. **Duration:** 45-60s. **Hardware:** Phones.
- **Controls:** Hold to stride, release to plant your feet. Tap PAUSE once per race.
- **Objective:** Cross first without being caught in the air. **Win condition:** First across.
- **Tension:** The leader has not used their pause. **Laughter:** Seven characters toppling like chairs.
- **Spectators:** Eliminated players keep their pause. **Replayability:** Pure timing and spite.
- **Weakness:** Very low delay differences matter; decide on the server. **Technical difficulty:** Medium. **Rank:** 39 of 78 (76.2).

## Communication, teamwork and co-op

### 34. Police Sketch

*Teammates shout your body into a secret pose that only they can see.*

- **Players:** 4-8 in two teams. **Duration:** 75-100s. **Hardware:** Room Cam with 2 bodies, phones for teammates.
- **Controls:** The poser listens and moves. Teammates see the target pose on their phones and shout corrections.
- **Objective:** Match the hidden pose first. **Win condition:** First body to lock 90% of the pose for one second; best of five.
- **Tension:** Both teams shout "other left!" at the same time. **Laughter:** Total loss of the concept of left and right.
- **Spectators:** Everyone who is not posing is shouting. **Replayability:** New poses and new shouters every round.
- **Weakness:** Loud rooms favour loud people. **Technical difficulty:** Medium. **Rank:** 6 of 78 (88.8).

### 35. Warmer

*With eyes shut and feet planted, reach for an invisible object guided only by the room's clapping.*

- **Players:** 3-8. **Duration:** 30-45s each. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Reach slowly with one hand. Everyone else sees the target and claps faster when you get close.
- **Objective:** Touch the hidden object. **Win condition:** Fastest team, or beat the room's own record.
- **Tension:** The clapping peaks and you are one inch off. **Laughter:** A grown adult delicately milking the air.
- **Spectators:** The crowd is the controller. **Replayability:** Object size, moving targets, two hands.
- **Weakness:** Relies on honesty about closed eyes. **Technical difficulty:** Low. **Rank:** 18 of 78 (80.7).

### 36. Shared Custody

*Two players each supply one arm of the same character, who is trying to get dressed.*

- **Players:** 4-8 in pairs. **Duration:** 60-75s per pair. **Hardware:** Room Cam with 2 bodies.
- **Controls:** Player A is the left arm, player B the right. Lift, hold and place slowly.
- **Objective:** Finish the task faster than the other pair. **Win condition:** Fastest pair.
- **Tension:** A hat is one centimetre from a head. **Laughter:** "Your arm. YOUR arm. No, our arm.".
- **Spectators:** Rivals pick which garment comes next. **Replayability:** New tasks such as breakfast or a birthday cake.
- **Weakness:** Fine hand control is imprecise; needs huge targets. **Technical difficulty:** High. **Rank:** 41 of 78 (74.5).

### 37. Piano Movers

*Two players carry an invisible piano, and the room adds furniture on top.*

- **Players:** 4-8 (2 on stage). **Duration:** 60s. **Hardware:** Room Cam with 2 bodies, phones.
- **Controls:** Keep your hands level with your partner's while sidestepping together.
- **Objective:** Carry it across without a crash. **Win condition:** Furthest distance or most value delivered.
- **Tension:** The room adds a wardrobe. **Laughter:** Real couple-moving-house energy.
- **Spectators:** Crowd stacks objects and picks the stairs. **Replayability:** Different loads and routes.
- **Weakness:** Similar to other balance games. **Technical difficulty:** Medium. **Rank:** 49 of 78 (73.0).

### 38. Ground Crew

*One player guides a lost plane by arm signals alone while the pilot sees only fog.*

- **Players:** 4-8 in pairs. **Duration:** 75s. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Marshal invents arm signals. Pilot steers by touch on a phone and may not speak.
- **Objective:** Land first. **Win condition:** First pair to land; crash costs ten seconds.
- **Tension:** The pilot turns the wrong way with total confidence. **Laughter:** Signals that escalate into interpretive dance.
- **Spectators:** Rival crowd sees the fog map and gloats. **Replayability:** Pairs develop a language.
- **Weakness:** Marshal must see hazards the pilot cannot; staging is fiddly. **Technical difficulty:** Medium. **Rank:** 57 of 78 (70.2).

### 39. Big Shape

*The whole team uses their bodies to fill one giant shape with no gaps.*

- **Players:** 4-8 in teams. **Duration:** 45s per team. **Hardware:** Room Cam with group silhouette.
- **Controls:** Arrange yourselves so your combined outline covers a teapot.
- **Objective:** Cover the most of the shape and spill the least. **Win condition:** Higher coverage after 20 seconds.
- **Tension:** "We need a spout!" **Laughter:** A human teapot.
- **Spectators:** The other team scores style. **Replayability:** Endless shapes.
- **Weakness:** Close contact needs consent; accessibility; silhouette quality. **Technical difficulty:** Medium. **Rank:** 29 of 78 (77.7).

### 40. Grandfather Clock

*Two bodies become the hands of one clock and must tell the time.*

- **Players:** 4-8 in pairs. **Duration:** 60s. **Hardware:** Room Cam with 2 bodies.
- **Controls:** One player's arm is the hour, the other's the minute.
- **Objective:** Show the called time first. **Win condition:** First pair to seven times.
- **Tension:** "Quarter to" destroys everyone. **Laughter:** Two adults who cannot tell the time together.
- **Spectators:** Rival pair picks nasty times. **Replayability:** Modest.
- **Weakness:** Analogue clocks exclude some players; a bit educational. **Technical difficulty:** Medium. **Rank:** 76 of 78 (62.0).

### 41. Bodyguard

*One player shields another from tomatoes with their own body.*

- **Players:** 4-8 (2 on stage). **Duration:** 45s. **Hardware:** Room Cam with 2 bodies, phones.
- **Controls:** The guard moves in front of the VIP. The crowd throws.
- **Objective:** Keep the VIP clean. **Win condition:** Fewest hits in 45 seconds.
- **Tension:** Two tomatoes at once from both sides. **Laughter:** A heroic dive for a tomato.
- **Spectators:** Crowd throws. **Replayability:** Fine.
- **Weakness:** Players must overlap, which is exactly what tracking does worst. **Technical difficulty:** High. **Rank:** 59 of 78 (69.1).

### 42. Loose Lips

*Mouth a silent secret across the room to your partner while everybody else tries to steal it.*

- **Players:** 4-8. **Duration:** 45-60s. **Hardware:** Phones.
- **Controls:** The sender sees a phrase and mouths it. Partner and rivals race to type or pick the answer.
- **Objective:** Get it to your partner first. **Win condition:** Partner correct first scores the pair; a thief scores alone.
- **Tension:** Your partner nods and clearly has no idea. **Laughter:** Exaggerated mouthing of "damp accountant".
- **Spectators:** All spectators are thieves. **Replayability:** Endless phrases and faces.
- **Weakness:** Not suitable for some blind players; offer a gesture variant. **Technical difficulty:** Low. **Rank:** 11 of 78 (86.8).

### 43. Backseat

*One player drives, every passenger sees a different hazard, and one passenger is paid to crash the car.*

- **Players:** 4-8. **Duration:** 90s. **Hardware:** Phones.
- **Controls:** Driver steers by touch. Passengers shout what only they can see.
- **Objective:** Get home, or cause a crash without being caught. **Win condition:** Car arrives, or saboteur wins.
- **Tension:** Two people shout opposite directions. **Laughter:** The full family-holiday argument.
- **Spectators:** Everybody has a job and a voice. **Replayability:** Roles rotate and lies get smarter.
- **Weakness:** Loud; hard for some hearing-impaired players. **Technical difficulty:** Medium. **Rank:** 12 of 78 (85.4).

### 44. Butter

*Explain a whole situation using only the word "butter".*

- **Players:** 4-8. **Duration:** 40s each. **Hardware:** Phones.
- **Controls:** The performer sees a scene and may only say "butter". Others pick from choices or type.
- **Objective:** Be understood. **Win condition:** Fastest correct guess scores both.
- **Tension:** You are so close to being understood. **Laughter:** "Butter? Butter. BUTTER!"
- **Spectators:** Everyone guesses. **Replayability:** Every performer is different.
- **Weakness:** Shy players; close to charades. **Technical difficulty:** Low. **Rank:** 17 of 78 (82.4).

### 45. Quiet Please

*Crack a safe by ear while your rivals choose when to be loud.*

- **Players:** 3-8. **Duration:** 60s. **Hardware:** Phones, sound.
- **Controls:** Turn the phone slowly and listen for the click. Rivals each get three seconds of noise.
- **Objective:** Open the safe before time runs out. **Win condition:** Safe opens, or the room wins.
- **Tension:** Someone draws breath. **Laughter:** A cough used as artillery.
- **Spectators:** Everyone is a noise budget. **Replayability:** Good timing duels.
- **Weakness:** iPhones have no web vibration, so it must work by sound. **Technical difficulty:** Medium. **Rank:** 62 of 78 (68.3).

### 46. Hive Mind

*Count to twenty as a group, one tap each, with no talking and no two taps together.*

- **Players:** 4-8, or two teams. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Tap to say the next number. Any clash resets the count.
- **Objective:** Reach twenty. **Win condition:** Best count in 60 seconds.
- **Tension:** Nineteen. **Laughter:** The collective groan at nineteen.
- **Spectators:** Everyone plays. **Replayability:** Chasing the group's own record.
- **Weakness:** A known improv exercise. **Technical difficulty:** Low. **Rank:** 47 of 78 (73.4).

### 47. Inside Voice

*Shout together to hit an exact loudness, no more and no less.*

- **Players:** 4-8 in teams. **Duration:** 45s. **Hardware:** Host microphone.
- **Controls:** Yell one word at the TV until the needle sits in the band.
- **Objective:** Hold the needle in the band. **Win condition:** Longest hold.
- **Tension:** The band shrinks. **Laughter:** Six adults yelling "SOUP" at medium volume.
- **Spectators:** Other team conducts. **Replayability:** New words.
- **Weakness:** Neighbours; microphone auto-gain. **Technical difficulty:** Medium. **Rank:** 51 of 78 (72.7).

### 48. Tug of Couch

*Two teams lean to drag a couch, but leaning together only counts if you breathe together.*

- **Players:** 4-8 in teams. **Duration:** 60s. **Hardware:** Room Cam with 2 bodies plus phones.
- **Controls:** Captains lean on camera; the crew press in time with them.
- **Objective:** Drag it over. **Win condition:** First over the line.
- **Tension:** The rhythm breaks. **Laughter:** Rowing a sofa.
- **Spectators:** All play. **Replayability:** Modest.
- **Weakness:** Rhythm across devices is fragile. **Technical difficulty:** High. **Rank:** 74 of 78 (64.7).

### 49. Mimic Octopus

*One player is the real character on screen; everyone else is trying to act like the computer.*

- **Players:** 4-8. **Duration:** 75s. **Hardware:** Phones.
- **Controls:** Drag among a crowd of computer characters. A hunter gets three guesses.
- **Objective:** Blend in while doing errands. **Win condition:** Survive or tag.
- **Tension:** The hunter's cursor hovers over you. **Laughter:** Humans pretending to be bad at walking.
- **Spectators:** All play. **Replayability:** Crowd behaviours.
- **Weakness:** Hidden-in-crowd games exist. **Technical difficulty:** Medium. **Rank:** 55 of 78 (70.7).

### 50. The Great Inhale

*A colossal vacuum comes for the whole room, and everybody has a job to stop it.*

- **Players:** 3-8. **Duration:** 3-4 min. **Hardware:** Phones, Room Cam optional.
- **Controls:** Two anchors lean on camera. The rest hold, haul and pack the dust bag from phones.
- **Objective:** Clog the vacuum. **Win condition:** Everyone survives or nobody does.
- **Tension:** The cable is almost out of the wall. **Laughter:** Being eaten in order of confidence.
- **Spectators:** All play. **Replayability:** Phases reshuffle roles.
- **Weakness:** Expensive; wait until the core works. **Technical difficulty:** High. **Rank:** 60 of 78 (68.9).

### 51. Good Human

*Train a friend to do something absurd using nothing but cheering.*

- **Players:** 4-8 (1-2 on stage). **Duration:** 60-90s. **Hardware:** Phones; Room Cam optional for replays.
- **Controls:** The performer does not know the task. The crowd sees it on their phones and may only cheer when the performer gets warmer.
- **Objective:** Discover the trick the room wants. **Win condition:** First performer to do the full trick, for example "sit down and salute the lamp".
- **Tension:** They are one gesture away and wander off again. **Laughter:** A grown adult learning, by applause, to bow to a plant.
- **Spectators:** The crowd is the trainer, two rival crowds at once in a duel. **Replayability:** Hundreds of tricks, and every person learns differently.
- **Weakness:** Needs a confirm button and a majority to agree the trick was done. **Technical difficulty:** Low. **Rank:** 8 of 78 (88.4).

### 52. Sausage Dog

*Every phone shows one slice of a very long animal; put the phones side by side to build it, then stroke it to prove it.*

- **Players:** 4-8, or two teams. **Duration:** 45-60s. **Hardware:** Phones.
- **Controls:** Lay phones edge to edge on a table or the floor. When it looks right, one finger strokes across every screen in order.
- **Objective:** Assemble the animal, spotting the slice that belongs to something else. **Win condition:** First team whose stroke touches the slices in the right order.
- **Tension:** Two people are certain that they are the bottom. **Laughter:** A dachshund with a trout in the middle.
- **Spectators:** Everybody crowds round one table; the TV shows the finished beast walking away. **Replayability:** Animals, maps, sentences, very long faces.
- **Weakness:** Phones of different sizes; hands crowd the table. **Technical difficulty:** Low. **Rank:** 14 of 78 (84.8).

## Creative, comedy and improv

### 53. Footage Not Found

*Follow out-of-context stage directions, then the room writes what the footage is actually of.*

- **Players:** 4-8 (1 on stage). **Duration:** 100-120s. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Perform six prompts such as "pull, duck, apologise". The room writes captions over a costumed skeleton replay.
- **Objective:** Perform something captionable; write the best caption. **Win condition:** Most votes for a caption; performer picks a personal favourite.
- **Tension:** You perform not knowing what crime you are committing. **Laughter:** Your sincere mime becomes "goose returns a jumper".
- **Spectators:** Everyone writes and votes. **Replayability:** Infinite, driven by the group's humour.
- **Weakness:** Typing time; writing skill gap. **Technical difficulty:** Medium. **Rank:** 13 of 78 (85.3).

### 54. Handshake Protocol

*Invent a secret handshake in 15 seconds, then perform it twice identically.*

- **Players:** 4-8 in pairs. **Duration:** 60s per pair. **Hardware:** Room Cam (optional), phones.
- **Controls:** Make it up, repeat it, get scored by the room.
- **Objective:** Match your own handshake. **Win condition:** Room vote on accuracy plus style.
- **Tension:** "Was it elbow, then boop?". **Laughter:** Handshakes that take nine seconds.
- **Spectators:** Room is judge. **Replayability:** Becomes a real tradition.
- **Weakness:** Hands overlap so the camera cannot judge it; contact consent. **Technical difficulty:** High. **Rank:** 50 of 78 (72.7).

### 55. Split Sketch

*Two players draw one picture: one moves the pen left and right, the other up and down.*

- **Players:** 4-8 in pairs. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Each partner gets one slider. No speaking the word. The others guess.
- **Objective:** Get your drawing guessed. **Win condition:** Fastest guessed pair.
- **Tension:** The line is heading for the wrong eye. **Laughter:** A horse drawn by a committee of two.
- **Spectators:** Everyone guesses live. **Replayability:** Word list is endless.
- **Weakness:** Etch-a-sketch feel is familiar. **Technical difficulty:** Low. **Rank:** 30 of 78 (77.6).

### 56. Petty Court

*The game puts a player on trial using what they actually did tonight.*

- **Players:** 4-8. **Duration:** 75-90s. **Hardware:** Phones.
- **Controls:** The accused gets 20 seconds to plead. A prosecutor gets 20. The room votes and sentences.
- **Objective:** Win over the jury. **Win condition:** Verdict.
- **Tension:** The evidence is real. **Laughter:** "You bet against your own sister four times".
- **Spectators:** The room is the jury. **Replayability:** Evidence comes from the session itself.
- **Weakness:** Must never be cruel; evidence only from game events. **Technical difficulty:** Low. **Rank:** 10 of 78 (87.1).

### 57. Broken Record

*A short rhythm is passed by ear from phone to phone, and gets worse every time.*

- **Players:** 4-8. **Duration:** 75s. **Hardware:** Phones, sound.
- **Controls:** Listen, then tap it back. The next player hears only your version.
- **Objective:** Keep the beat intact. **Win condition:** Closest pass scores.
- **Tension:** Hearing what you have inherited. **Laughter:** The original against the wreckage.
- **Spectators:** Playback on the TV is the show. **Replayability:** Endless beats.
- **Weakness:** One player at a time. **Technical difficulty:** Low. **Rank:** 61 of 78 (68.5).

### 58. Direct Me

*Two actors perform a tiny scene while the crowd sends one-word directions.*

- **Players:** 4-8 (2 on stage). **Duration:** 75s. **Hardware:** Phones, optional Room Cam.
- **Controls:** Speak and act. Directions pop up on the TV.
- **Objective:** Obey directions and finish the scene. **Win condition:** Room vote.
- **Tension:** "Now as a horse". **Laughter:** People who cannot act, acting.
- **Spectators:** Crowd directs. **Replayability:** Endless.
- **Weakness:** Extroverts only. **Technical difficulty:** Low. **Rank:** 48 of 78 (73.1).

### 59. Shadow Theatre

*Build a creature with your team's shadow and give it a name.*

- **Players:** 4-8 in teams. **Duration:** 75s. **Hardware:** Room Cam with group silhouette.
- **Controls:** Pose together; the TV adds eyes and fur.
- **Objective:** Win the room. **Win condition:** Votes.
- **Tension:** Will it hold? **Laughter:** The TV gives your armpit eyes.
- **Spectators:** Rivals name it. **Replayability:** High.
- **Weakness:** Judging is soft. **Technical difficulty:** Medium. **Rank:** 27 of 78 (78.0).

### 60. Emotional Weather

*Act an emotion so precisely that the room can name its strength out of ten.*

- **Players:** 4-8 (1 on stage). **Duration:** 45s each. **Hardware:** Phones.
- **Controls:** Perform "smug, seven out of ten".
- **Objective:** Get the number read right. **Win condition:** Closest average.
- **Tension:** Was that a six? **Laughter:** Someone being mildly furious.
- **Spectators:** All vote. **Replayability:** Emotions by numbers.
- **Weakness:** Known "scale" parlour format. **Technical difficulty:** Low. **Rank:** 25 of 78 (78.5).

### 61. Thought Bubble

*Two people chat politely while the crowd decides what each of them is secretly thinking on the TV behind them.*

- **Players:** 4-8 (2 on stage). **Duration:** 75s. **Hardware:** Phones.
- **Controls:** The pair talk with their backs to the TV. The crowd picks or writes thoughts above their heads.
- **Objective:** Work out your own hidden thought from the laughter. **Win condition:** First to name the theme of their own bubble.
- **Tension:** The room laughs and you do not know why. **Laughter:** "I love your kitchen" / "I have been in the bins".
- **Spectators:** The crowd is the writer. **Replayability:** New pairs, new topics.
- **Weakness:** Writing speed; needs a content filter option. **Technical difficulty:** Low. **Rank:** 26 of 78 (78.3).

### 62. Stand-In

*Answer questions as somebody else in the room; everyone guesses who you are being.*

- **Players:** 4-8 (1 on stage). **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Your phone names a friend. Answer three questions as them.
- **Objective:** Be recognised without saying anything obvious. **Win condition:** Correct votes score the performer and the friend.
- **Tension:** The friend starts to realise. **Laughter:** Two people arguing over who is being impersonated.
- **Spectators:** All vote. **Replayability:** Personal to every group.
- **Weakness:** Can sting; friend can veto and scores for being a good sport. **Technical difficulty:** Low. **Rank:** 28 of 78 (78.0).

## Strategy, negotiation, physics and hybrids

### 63. Maestro

*One player conducts with their arms while everyone else plays along, and the conductor profits by losing half the orchestra.*

- **Players:** 4-8 (1 on stage). **Duration:** 60s. **Hardware:** Room Cam with 1 body, phones.
- **Controls:** Conductor beats time with an arm. Musicians tap on the beat they see.
- **Objective:** Conductor: throw off some players but not all. Musicians: stay on. **Win condition:** Conductor scores most when exactly half the room falls off.
- **Tension:** A pause held one beat too long. **Laughter:** A power-mad conductor and a collapsing song.
- **Spectators:** Everyone is in the orchestra. **Replayability:** Each conductor is a new boss.
- **Weakness:** Sensitive to delay; must score relative timing. **Technical difficulty:** High. **Rank:** 40 of 78 (74.8).

### 64. Lookout

*Creep across the room while the crowd secretly decides when the guard turns around.*

- **Players:** 4-8 (2 on stage). **Duration:** 45-60s. **Hardware:** Room Cam with 2 bodies, phones.
- **Controls:** Sidestep a marked path. Crowd holds phones to wind the guard up; when full, he turns.
- **Objective:** Reach the biscuit unseen. **Win condition:** First to touch the biscuit.
- **Tension:** Nobody knows who is winding. **Laughter:** Freezing with one leg in the air.
- **Spectators:** The crowd is the guard. **Replayability:** Crowd timing varies.
- **Weakness:** Close to red light, green light. **Technical difficulty:** Medium. **Rank:** 42 of 78 (74.1).

### 65. House Rules

*A pocket-size sumo duel where every loser adds a permanent rule to the arena for the rest of the night.*

- **Players:** 2-8. **Duration:** 30-45s a bout. **Hardware:** Phones.
- **Controls:** Drag to push your character. After a loss, choose one of three new rules.
- **Objective:** Push rivals out. **Win condition:** Last one in.
- **Tension:** Your own rule comes back to ruin you. **Laughter:** By midnight the floor is ice and everybody is tiny.
- **Spectators:** Losers are lawmakers. **Replayability:** The arena becomes a history of the evening.
- **Weakness:** Rule combinations can break; needs testing. **Technical difficulty:** Medium. **Rank:** 23 of 78 (79.0).

### 66. Committee of Destruction

*Every player sets one dial of the same wrecking ball without seeing the others.*

- **Players:** 3-8. **Duration:** 45s per swing, 3 swings. **Hardware:** Phones.
- **Controls:** One sets angle, one power, one release, one ball. Everyone has a different secret target.
- **Objective:** Break your target, save your heirloom. **Win condition:** Points for your own secrets.
- **Tension:** The ball is released and nobody knows who is to blame. **Laughter:** A teapot dies for no reason.
- **Spectators:** Everyone reads the crash for blame. **Replayability:** New rooms and new dials.
- **Weakness:** Players may feel they had no control. **Technical difficulty:** Medium. **Rank:** 43 of 78 (74.1).

### 67. You Cut, They Choose

*One player slices a cake for eight, then everybody grabs at once.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Cutter drags slices. The rest choose simultaneously; clashes get crumbs.
- **Objective:** Cutter gets the last piece, so cut well. **Win condition:** Most cake after four cutters.
- **Tension:** Everyone wants the slice with the cherry. **Laughter:** Fairness, weaponised.
- **Spectators:** All choose together. **Replayability:** Cake shapes and toppings.
- **Weakness:** More clever than funny. **Technical difficulty:** Low. **Rank:** 58 of 78 (69.5).

### 68. Volatile

*Pass one unstable phone round the circle: it pays you while you hold it, and it hates being bumped.*

- **Players:** 2-8. **Duration:** 60s. **Hardware:** One phone with motion.
- **Controls:** Hold it steady with two hands, pass it gently, or keep it and get greedy.
- **Objective:** Hold it longest without setting it off. **Win condition:** Most seconds banked.
- **Tension:** It is your turn and it is already growling. **Laughter:** Grown adults handing over a phone like a newborn.
- **Spectators:** Room chants the count. **Replayability:** Sensitivity changes.
- **Weakness:** A dropped phone is somebody's real phone. **Technical difficulty:** Low. **Rank:** 45 of 78 (73.9).

### 69. Tray Service

*Carry your phone like a full tray while the room keeps ordering more.*

- **Players:** 2-8. **Duration:** 60s. **Hardware:** Phones with motion.
- **Controls:** Two hands, phone flat, slow steps to a real spot and back.
- **Objective:** Spill least. **Win condition:** Most drinks delivered.
- **Tension:** One more glass is added at the turn. **Laughter:** A sommelier's walk in socks.
- **Spectators:** Others add drinks. **Replayability:** Modest.
- **Weakness:** Trip risk and floor clutter. **Technical difficulty:** Medium. **Rank:** 65 of 78 (67.8).

### 70. Bribe the Judge

*One judge, one verdict, and a table full of promises that are not binding.*

- **Players:** 4-8. **Duration:** 75s. **Hardware:** Phones.
- **Controls:** Send offers or say them out loud. The judge picks one winner.
- **Objective:** Be chosen; be paid. **Win condition:** Judge keeps bribes that come true.
- **Tension:** Is the promise real? **Laughter:** Shameless grovelling.
- **Spectators:** Everyone is a lobbyist. **Replayability:** Reputation matters.
- **Weakness:** Needs talkers. **Technical difficulty:** Low. **Rank:** 56 of 78 (70.4).

### 71. Insider

*Eight boxes, one auction, and one person who knows which box is full of bees.*

- **Players:** 4-8. **Duration:** 90s. **Hardware:** Phones.
- **Controls:** Bid in the open. The insider gets paid when the wrong person buys the bees.
- **Objective:** Avoid the bees. **Win condition:** Best haul.
- **Tension:** The insider bids too eagerly. **Laughter:** Winning the bees.
- **Spectators:** All bid. **Replayability:** Insider bluffs.
- **Weakness:** Slower than the rest. **Technical difficulty:** Low. **Rank:** 67 of 78 (66.9).

### 72. After You

*Stack furniture, but you choose the piece for the next player.*

- **Players:** 3-8. **Duration:** 75s. **Hardware:** Phones.
- **Controls:** Drop your piece, then pick what the next person gets.
- **Objective:** Don't be the one who topples it. **Win condition:** Last safe placer.
- **Tension:** You are handed a grand piano. **Laughter:** Spiteful gifts.
- **Spectators:** Everyone is next. **Replayability:** Different pieces.
- **Weakness:** Stacking games are common. **Technical difficulty:** Medium. **Rank:** 64 of 78 (68.1).

### 73. Chain Reaction

*Everyone hides one gadget in a contraption, and you score if yours goes off last.*

- **Players:** 3-8. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Place one gadget. Watch.
- **Objective:** Be last without breaking the chain. **Win condition:** Last trigger wins.
- **Tension:** The chain almost stops. **Laughter:** A cat ends everything.
- **Spectators:** Everyone roots for a gadget. **Replayability:** Contraptions differ.
- **Weakness:** Physics tuning is expensive. **Technical difficulty:** High. **Rank:** 71 of 78 (66.4).

### 74. Past Self

*Every round your earlier runs come back as ghosts that can knock you over.*

- **Players:** 2-8. **Duration:** 75s. **Hardware:** Phones.
- **Controls:** Drag to move for eight seconds.
- **Objective:** Reach the prize through a crowd of yourselves. **Win condition:** Most prizes after four rounds.
- **Tension:** You are in your own way. **Laughter:** Death by your own earlier genius.
- **Spectators:** Crowd tracks the ghosts. **Replayability:** Emergent.
- **Weakness:** Crowded screen; time-loop idea exists. **Technical difficulty:** Medium. **Rank:** 75 of 78 (64.0).

### 75. Going Down

*Eight people in one lift, eight secret floors, and one button press each.*

- **Players:** 4-8. **Duration:** 60s. **Hardware:** Phones.
- **Controls:** Press once, whenever you like. The lift obeys the crowd in order.
- **Objective:** Get out at your floor. **Win condition:** Closest to your floor.
- **Tension:** Doors closing. **Laughter:** Somebody presses all of them.
- **Spectators:** Everyone plays. **Replayability:** Secret floors.
- **Weakness:** Too abstract to be loud. **Technical difficulty:** Low. **Rank:** 77 of 78 (60.1).

### 76. Blind Taste Tilt

*One player holds the picture in their head, another holds the phone, and neither can see the TV.*

- **Players:** 4-8 in pairs. **Duration:** 60s. **Hardware:** Phones with motion.
- **Controls:** Guide a partner's tilt by voice while both face away.
- **Objective:** Put the pea in the pod. **Win condition:** Fastest pair.
- **Tension:** Silence from the crowd that can see. **Laughter:** The crowd in agony.
- **Spectators:** Crowd sees everything and may not help. **Replayability:** Layouts.
- **Weakness:** Overlaps Warmer. **Technical difficulty:** Medium. **Rank:** 69 of 78 (66.8).

### 77. Seesaw

*Everyone sits on one enormous seesaw and secretly shuffles one seat at a time.*

- **Players:** 4-8. **Duration:** 60-75s. **Hardware:** Phones.
- **Controls:** Each turn, choose left, right or stay in secret. Everybody moves at once.
- **Objective:** Do not be on the end that hits the ground. **Win condition:** Last player still seated.
- **Tension:** You all moved to the same side. **Laughter:** The mass migration that kills everyone.
- **Spectators:** All play, all shout. **Replayability:** Reads and double reads.
- **Weakness:** More clever than loud. **Technical difficulty:** Low. **Rank:** 53 of 78 (72.3).

### 78. Duck Duck Where

*With eyes shut, point at whichever friend is holding the duck as it hops from phone to phone.*

- **Players:** 4-8 (1 in the middle). **Duration:** 45s. **Hardware:** Phones as speakers.
- **Controls:** Stand in a circle. A quack jumps between phones. The seeker points; holders can pass it with a silent swipe.
- **Objective:** Catch the duck by ear. **Win condition:** Fewest points missed in 45 seconds.
- **Tension:** The quacking stops. **Laughter:** A person confidently accusing a bookshelf.
- **Spectators:** The circle passes the duck and tries not to laugh. **Replayability:** Decoy ducks, two ducks.
- **Weakness:** Phone volume differs; silent-mode behaviour needs testing. **Technical difficulty:** Low. **Rank:** 24 of 78 (78.7).
