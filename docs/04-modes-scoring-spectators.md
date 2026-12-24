# 04. Modes, scoring, predictions and the crowd

> **Changed on 24 December 2026, after the owner first played it.** Betting and predictions are out, and the couch votes only where the vote is the game. Points come only from how well you play and where you finish. Games are built around moving the phone: tilting, steering, leaning and pointing. The six games that exist are listed in [`game/README.md`](../game/README.md). Where the text below disagrees, this note wins.

## 1. Modes: ship three, not nine

A mode is a promise that somebody has to test. Several ideas in the brief are better as *moments* inside one great mode.

| Idea | Verdict | Why |
|---|---|---|
| **Party Championship** | **Ship. It is the product.** Called **The Ruckus** | One night, one story, one crown |
| **Quick Play** | **Ship** | One tap, one compatible game. Also how the game is demonstrated |
| **Custom Party** | **Ship as a short settings sheet**, not a mode | Length, intensity, exclusions. Five switches at most |
| Duel Mode | Fold into The Ruckus, plus a "Just duels" length option | Duels need contrast. Ten in a row tires the crowd |
| Everyone Plays | Fold in as a round type | Same reason |
| Revenge Mode | **Turn into a mechanic: the Grudge** | Revenge is a feeling caused by events. A menu entry kills it |
| King of the Couch | Later, as an endless mode for quiet moments | Great for drop-in crowds, weak as a night's arc |
| Team Battle | Later | Doubles balancing work. Several games already have teams inside them |
| Boss Battle | **Postpone.** Return as a seasonal finale | The most expensive content with the least rivalry |

**New modes worth a test**

- **Pass-Through.** An always-on party screen. Nobody is "in a game", and every few minutes Val picks a fight between two people who are near the TV. For parties where people are cooking and chatting, which is most parties.
- **Neighbourhood Rules.** The room writes one house rule at the start, and it applies to every game all night. Cheap, personal, and easily remembered.
- **Long Grudge.** The same group's rivalries carry over between nights, stored on the host. It is a feature of The Ruckus and the strongest reason to come back.

Removed for good: online matchmaking, solo campaign, daily challenges, and any board to walk around.

## 2. The Ruckus: shape of a night

Eight players, about 35 to 45 minutes (an estimate to check in testing).

| Act | Rounds | Purpose |
|---|---|---|
| Cold open | One 30-second everyone-game, **before** names and settings | Laughter within three minutes |
| 1. Warm-up | Everyone, duel, duel | Learn that calls matter |
| 2. Trouble | Everyone, duel, duel | Grudges, deals, first Petty Court |
| 3. Showdown | Everyone, then **The Last Cushion** | One champion |
| Curtain | Awards, replay, "Again?" | Everyone leaves with a title |

**Everybody gets on stage exactly once** in the four duels. Nobody is forgotten, and the best player cannot hog the light. With odd numbers, the last duel has three people or the crowd elects someone to return.

**Reveal order for a duel:** the *game* first, then one fighter, then that fighter picks a rival or the crowd nominates one. Party Duels does this for teams, and it turns selection into an argument.

**Shy players.** Anyone can tap "Not me" privately, once, with no announcement. Val simply draws somebody else.

## 3. Calls: predictions without gambling

A prediction is a **Call**. You are *backing a friend*, not placing a bet. No coins, chips, odds, stakes or pools.

This is taste and also strategy. Party Duels carries an 18+ rating with a "Prominent Gambling Imagery" label on [Google Play](https://play.google.com/store/apps/details?id=com.partyduels.app&hl=en_US). A family party game cannot afford either.

**Flow (8 seconds, on phones):** two faces appear. Hold one to back them, and your character waddles towards that side of the grandstand *behind a curtain*. Release to lock. The curtain rises once the duel starts, so everyone sees who was loyal and who was not.

Secret first and public later is the best of both. Secret prevents copying. Public creates the drama.

| Idea | Verdict |
|---|---|
| Secret call, public reveal | Core |
| Underdog bonus | Core, in the scoring below |
| Mid-duel re-call | Core in Prove It only |
| Confidence levels | Cut. It is a stake with another name, and it slows the vote |
| Double or nothing | Cut. It rewards the losing player for recklessness and drags the finale |
| Team loyalty | Awards only: "Backed Ana five times out of five" |
| Sabotage | Built into specific games, where it can be balanced |
| Cosmetic crowd effects | Yes: wave a sock, throw confetti, start a chant |

## 4. Scoring

One number per person, called **Ruckus**, shown as buttons in a jar. Small numbers, so a six-year-old can follow it.

| Event (8 players) | Ruckus |
|---|---|
| Everyone-game, by finishing place | 5, 4, 3, 3, 2, 2, 1, 1 |
| Win a duel | 4 |
| Lose a duel | 1 |
| Correct Call | 2 |
| Correct Call when fewer than half agreed | 3 |
| **One Believer** (only you were right) | 5 |
| Wrong Call | 0. Never a loss |

**Principles**

1. You always gain something. Losing points in public feels awful and makes people play safe.
2. Watching pays about half as well as performing, so a poor athlete with good judgement stays in it.
3. The comeback help is announced and earned. A small study of racing-game balance found that players disliked help that felt forced or punished good play ([CHI 2024, 16 participants](https://techandpeople.github.io/downloads/2024_chi_balancing.pdf)).
4. The game never secretly helps anybody.

### The Last Cushion (finale)

Everyone climbs onto one tall pile of cushions. Your Ruckus decides how many you start with:

- **Top three: 3 cushions. Everyone else: 2.**

Then come rapid eight-second micro-rounds, taken from games played that night. The bottom half of each micro-round loses a cushion. When you fall, you join the crowd and pick one of two next micro-rounds, so the fallen decide what the living must face. Last one standing is champion.

### Does it work? A quick simulation

I simulated 3,000 nights per case for several cushion rules. Players had an overall ability plus a separate ability for each game type. **This is a model with invented ability spreads, not evidence from people.** It is only useful for comparing rules.

| Place before the finale | Mixed group: chance to win the crown | One very strong player in most games |
|---|---|---|
| 1st | about 32% | about 47% |
| 2nd | 24% | 26% |
| 3rd | 20% | 16% |
| 4th to 5th | 7% each | 4% to 5% each |
| 6th to 8th | 2% to 5% each | under 2% each |

What I learned from it:

- **Eliminating only the worst third each time gave a finale of 14 to 16 micro-rounds.** That is too long. Cutting the bottom half brings it to 7 or 8, about two to three minutes with banter.
- **Giving the leader a fourth cushion raised the leader's chances to 41 to 55%** and added little drama. Three is enough.
- **In a very uneven group, the strongest player still wins about two nights in three.** Points cannot fix that. Variety of games, group roles and awards must.
- **One Believer came up about once every three nights.** Rare enough to be a legend.

### Awards: everyone leaves as something

Announced *at the start*, so people can chase them. Mario Party's Pro Rules do the same with their bonus goal, and [one reviewer welcomed it](https://gamesradar.com/games/puzzle/with-super-mario-party-jamboree-nintendos-finally-letting-you-cut-out-the-random-nonsense-thats-defined-its-multiplayer-games-for-decades). Three are announced and the rest are surprises. They give a title and no points:

Best Judge of Character, Most Backed and Least Deserving, The Oak (stillest), Pie Sniper, Worst Liar, Best Liar, Loudest Wrong Opinion, Friend of the Underdog, The Eye, Most Improved by Losing.

## 5. Rivalry: the Grudge

The host quietly tracks pairs: duels, pies thrown, calls against, traitor accusations.

- When a pair reaches three hostile events, a **Grudge** is declared and a frayed thread connects their characters on the scoreboard.
- The loser may cash in a Grudge **once**: "I want Tom, now, at this." It replaces a normal duel, and the winner snips the thread.
- Next party: "Previously, on the couch..." with last night's champion, one unsettled Grudge and one replay.

Storage is local to the host laptop, with an optional code to move it. No accounts.

## 6. Crowd rules

1. **Ten-second rule.** Nobody goes more than ten seconds without something to do, decide or shout.
2. **One big thing beats many small ones.** One pie is better than unlimited tomatoes.
3. **Names, always.** "Priya's pie." Never "a spectator".
4. **Crowd powers are fair.** Both duelists face the same kinds and number of attacks. The *target* is a human choice.
5. **Hands free to clap.** At least a third of the time phones say "Look up".
6. **The late arrival gets a pie.** A new guest can affect the game within a minute.

## 7. Thirty-six moments

Each needs a trigger the game can detect. One moment per result, with the rarest first. No line is repeated in a night.

| # | Trigger | What happens |
|---|---|---|
| 1 | Only one person backed the winner | The camera rushes past the winner to one tiny character in an enormous empty stand. **ONE BELIEVER.** Their face stays on screen until they stop celebrating |
| 2 | Nobody backed the winner | The winner bows to an empty stand. A single cough. **NOT ONE OF YOU.** |
| 3 | Everybody backed the winner | Val, bored: "Shocking scenes." Confetti falls, one piece |
| 4 | Everybody backed the loser | The packed stand sinks slowly into the floor |
| 5 | You backed against your partner or housemate and were right | Split screen. **THE DRIVE HOME WILL BE QUIET.** |
| 6 | Decided in the last half second | Freeze, tilt, slow replay from the winner's side, then again from the loser's |
| 7 | A tie | A tape measure comes out. Then a second, smaller tape measure |
| 8 | Loser was ahead for 90% of the round | The lead is shown as a loaf, and then the crumbs |
| 9 | Three wins in a row | Character gets a cape made from the losers' colours. **SOMEBODY STOP THEM.** The next rival is chosen by popular vote |
| 10 | A streak is broken | The cape is folded respectfully, flag-style, and handed to the loser |
| 11 | Four losses in a row | A tiny violin made from a safety pin. The next win gets double confetti |
| 12 | First win of the night after losing streak | The house lights come up. The whole cast weeps |
| 13 | Last pie decides the duel | Pie-cam flight, thrower's name in lights, **THAT WAS PERSONAL.** |
| 14 | A pie misses everybody | The pie lands on Val |
| 15 | All pies thrown in the first five seconds | "No patience. None of you." |
| 16 | Someone saves a pie and never throws it | They are handed the pie at the final awards. It has a candle |
| 17 | Two duelists fall in the same second | They fall into each other's arms on screen. A saxophone |
| 18 | A bid of twice the previous bid in Prove It | Record scratch. Everyone's character turns to look |
| 19 | Fails a brag by one second | The clock grows until it fills the TV |
| 20 | Beats their own brag by a lot | Val stops commentating and simply watches |
| 21 | The traitor gets no votes at all | Lights drop. Slow clap. The tilt replay plays with criminal-mastermind music |
| 22 | An innocent gets every vote | Everyone's phone shows an apology card to sign |
| 23 | You voted for yourself | "We respect the honesty." |
| 24 | Two players accuse each other and both are innocent | Wedding bells |
| 25 | Grudge pair meets | Walk-on music for each, weather between them |
| 26 | Grudge settled | The thread is snipped, and the scoreboard sags with relief |
| 27 | Someone who joined late wins | "They have been here for nine minutes." |
| 28 | The camera owner wins on stage | Their character salutes the phone. The phone salutes back |
| 29 | Tracking fails at a dramatic moment | "Our eye blinked. Nobody saw anything. Again!" |
| 30 | A player disconnects while winning | Their character falls asleep mid-victory and is carried out |
| 31 | Same two people finish last together twice | They are given matching hats for the rest of the night |
| 32 | Best Judge has called five in a row | Their stand gets a velvet chair |
| 33 | Someone calls wrong five times | Their stand is moved slightly further from the action each time |
| 34 | Whole room succeeds at Good Human in under 15 seconds | "You trained them. What does that say about you?" |
| 35 | Champion decided on the last cushion with one cushion each | Sound drops to a heartbeat. The room's own replays from tonight flash past |
| 36 | The night's winner was last at half time | Newspaper front page, printed on a sock label: **NOBODY SAW THIS. WE CHECKED.** (with the half-time table to prove it) |

**Tone guardrails.** Tease choices, never bodies, voices, intelligence or skill at reading. No joke uses somebody's appearance. A losing streak gets affection. A "Kind Val" setting drops the sarcasm.

## 8. Replays

Rebuild replays from character movement, not video. It is cheap, private, funnier and works on any laptop. Keep the last eight seconds always, re-run at a quarter speed with a new camera, and never show more than six seconds. Save the best three for the final awards.
