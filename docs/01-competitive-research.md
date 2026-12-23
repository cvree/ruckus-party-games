# 01. Competitive research

Research date: 23 December 2026. Store listings and prices change often, so re-check them before quoting.

**Evidence labels**

- **Verified**: read in a primary source or an independent review, with a link.
- **Claim**: the maker says so; nobody independent confirmed it.
- **Inference**: my conclusion from the evidence.
- **Judgement**: my design opinion.

**What I could not do.** I did not play these products, and I found no useful gameplay video, Reddit thread or developer interview for Party Duels or Wooshi. Both are very new. Anything below about how they *feel* is inference from listings, support pages and reviews. The cheapest fix is to buy one month of each and play them with four friends.

---

## 1. Party Duels: Epic Party Game

| Topic | Finding | Label |
|---|---|---|
| What it is | Two players duel in a real-life mini-game while everybody else predicts the winner, run from a phone | Verified: [App Store](https://apps.apple.com/us/app/party-duels-epic-party-game/id6828991945) |
| Library | 46 mini-games, of which 12 are named publicly: Catch It, The Snatch, The Cup Grab, Staring Contest, No Laughing, The Big Bluff, Math Wiz, Memory Glitch, Speed Wars, Coin Spin, Paper Planes, The Stopwatch | Verified (names), Claim (total) |
| Props | Mostly household items such as a coin, a glass or a shoe. Rounds last a minute or two | Claim |
| iPhone scoring | Duel winner gets 2, correct predictors get 1, wrong predictors lose 1, and three correct in a row earns a streak bonus. "Best Predictor" is a named award | Claim: App Store |
| Android scoring | Everyone starts with 12 coins and bets 1 to 3 per duel, with odds that move as bets arrive | Claim: [Google Play](https://play.google.com/store/apps/details?id=com.partyduels.app&hl=en_US) |
| Punishments | The group agrees a forfeit. At the end the lowest scorers draw, and worse finishes make a forfeit more likely | Claim |
| Team mode | Needs two teams of four or more. The mini-game is revealed first, so a team can send its best person | Claim |
| Party mode | No points. Back the loser and you sip. "Curses" add a house rule each round | Claim |
| Money | Fight Mode with 10 games is free with ads. Pro is a monthly subscription, listed at $2.99 on iPhone, for all games and modes | Verified on listing |
| Reception | 3.9 stars from 13 ratings and 5K+ downloads on Android. No rating summary yet on iPhone | Verified |
| Complaints | One reviewer objects that most of the game sits behind a subscription. Another, positive, asks for a one-time price | Verified |
| Rating | 18+ on both stores. Google adds a "Prominent Gambling Imagery" descriptor | Verified |

**Why it works (inference).** It is a referee and a scoreboard for something friends already enjoy: watching two people they know do something stupid. The phone does very little. The prediction gives everyone else a reason to care, and the forfeit gives losing a story.

**Where it is weak (inference).**

1. The app cannot see the duel. It relies on people to report the result, so there is no replay, no drama and no proof.
2. It has no shared big screen, so there is no show.
3. Its spectators make one choice and then wait.
4. A monthly subscription fits badly with something people use at six parties a year.
5. The betting look carries an 18+ rating and a gambling label. That rules out family gatherings.

**What we take.** Reveal the game *before* choosing the fighter (the best idea in the product), and keep a named award for the best reader of people. **What we leave.** Coins, odds, drinking, and any penalty for a wrong guess.

> There is also an unrelated-looking open-source project called [party-duels](https://github.com/Ap0llo-07/party-duels), with a hosted screen, QR join, WebRTC and "50 mini-games". I could not establish any link to the app above. It shows how quickly a phone-and-screen version can appear.

---

## 2. Wooshi - Active Play

This is the closest existing product to Room Cam, and it is moving fast.

| Topic | Finding | Label |
|---|---|---|
| Set-up | iPhone lies on its side under the TV with the **rear camera facing the room**, and the picture reaches the TV by AirPlay screen mirroring | Verified: [support page](https://wooshi.app/support) |
| Requirements | iOS 17 or later, an AirPlay TV or Apple TV, a rug-sized clear space, whole body in view, good light, no bright window behind players | Verified |
| Menus | Raise a hand, point at a game on the TV and hold still to choose | Claim: [App Store](https://apps.apple.com/us/app/wooshi-active-play/id6829259816) |
| Games (v1.8.0) | Sticker Sky, Meow a Tune, Meteor Blast, Tennis, Brickyard Bowling, Miss the X, Pan and Cakes, Paper Party, Smarty Pants, Magic Mirror | Verified on listing |
| Players | Most games are for one or two. Sticker Sky and Magic Mirror go to four. Bowling goes to six, taking turns | Claim |
| Tracking tech | The framework is not named. The [privacy policy](https://wooshi.app/privacy) mentions body and hand points and "a very small outline of where people are" | Verified wording |
| Data | Video is not recorded or sent. Anonymous movement numbers go to Google Firebase over Wi-Fi, are kept up to 90 days, and can be switched off | Claim |
| Price | Free download. Monthly plans listed at $5.99 and $9.99, yearly from $19.99 to $89.99 | Verified on listing |
| Reception | 4.0 from 9 ratings. The single visible review is one star: "It's not working!!" | Verified |

**Release history is the most useful thing here.** Version 1.0.0 shipped on 11 November 2026, and 1.8.0 was current about six weeks later. In that time the team:

- retired The Race, Face Race, Math Bubbles, Letter Bubbles and a costume closet;
- removed pinching from Smarty Pants;
- improved move detection and made games easier;
- added TV connection troubleshooting, and later a set-up guide that moves on by itself;
- replaced Chop Chop with Meteor Blast.

**Inference:** fine finger gestures and connection set-up were their early pain points, and large movements such as leaning, slicing and arm swings survived. That is a free lesson: no pinching, large poses, and heavy investment in set-up.

**Where it is weak (inference).** AirPlay mirroring excludes Android phones and many TVs. The audience is families with small children. There are no controllers for other people in the room, so a third person has nothing to do. That empty couch is our opening.

---

## 3. The uncomfortable headline: phones as controllers are now ordinary

Your brief treats "scan a QR code and use your phone" as a core part of the magic. In late 2026 it is the entry ticket.

- **Netflix** put five TV party games with QR-joined phone controllers into its app in November 2025: LEGO Party, Boggle Party, Pictionary, Tetris Time Warp and Party Crashers ([What's on Netflix](https://www.whats-on-netflix.com/news/netflix-games/party-games-launch-on-netflix/)).
- **AirConsole** ships in some BMW cars, joined by QR code ([GSMArena](https://www.gsmarena.com/bmw_i5_airconsole_gaming_review-news-61193.php)).
- **Play With TV** is free, open source, needs no app or account, and offers 20 games with motion control ([GitHub](https://github.com/leadupofficial/playwithtv)).
- Searches also turned up [PadlessBox](https://b4rtaz.itch.io/padlessbox/devlog/1362384/padlessbox-is-released-now), [Our Console](https://ourconsole.in/), Iron Thumbs, yooo.games, and an unnamed [eight-player phone-controller game "redesigned with Claude"](https://kblip.com/products/phone-controller-tv-party-game-for-up-to-8-players-UrzOG6a). I did not test them.

Body tracking is no longer rare either:

- **Nex Playground** has passed one million units, tracks up to four players and sells a $89-a-year pass with 60+ games ([DualShockers](https://www.dualshockers.com/gamescom-2026-nex-playground/)).
- **Just Dance 2026** lets a propped-up phone track the whole body, but **solo only** ([Ubisoft](https://www.ubisoft.com/en-us/game/just-dance/news-updates/2UBGhF4xWMLAVVFMmTCWwn/revolutionising-motion-gaming-the-camera-controller-feature)).

**Nobody I found combines the two well:** one or two bodies performing, *and* six people on phones with real power over what happens to them. That combination is RuckUs.

---

## 4. Comparison matrix: what works

Linked rows are backed by the source for their main factual claims. Everything else in the cells is judgement.

| Product | What is enjoyable | What creates laughter | Tension | Spectators |
|---|---|---|---|---|
| [Jackbox 11](https://www.thesixthaxis.com/?p=464995) | The room writes the comedy | Friends' answers in a deadpan voice | Votes arriving | Can vote; everyone is mostly a player |
| [Frantics](https://pushsquare.com/reviews/ps4/frantics) | Short physical slapstick with a trickster host | The Fox privately offers you a crown to throw a game | Crowns become lives in the finale | Little to do |
| [Knowledge Is Power](https://pushsquare.com/reviews/ps4/knowledge_is_power) | Slime and ice attacks on a rival's phone | Watching someone scrub their screen | Group gangs up on the leader | None |
| [That's You!](https://futurefive.co.nz/story/hands-review-ps4-playlinks-s-you-and-knowledge-power) | Guessing friends' personalities | Doodles over people you know | Mild | All play |
| [Everybody 1-2-Switch!](https://www.nintendolife.com/reviews/nintendo-switch/everybody-1-2-switch) | Hip Bump, UFOs and the phone-camera colour hunt | Silly motions done together | Last few seconds | Big groups only |
| [WarioWare](https://iwataasks.nintendo.com/interviews/wii/warioware_smooth_moves/0/2) | Instantly readable nonsense | Absurd subject plus panic | Speed increases | Designed so watchers want to grab the controller |
| [Wii Sports](https://iwataasks.nintendo.com/interviews/wii/wii_sports/0/1) | One gesture you already know | Your own face on a simple figure | Matchpoint | Easy to follow |
| [Switch Sports](https://www.thesixthaxis.com/2022/05/04/nintendo-switch-sports-review-wii-sports/) | Chambara and volleyball | Mistimed swings | Edge of the platform | Easy to follow |
| Wii Party | Games that leave the screen, such as hiding a Remote | Searching a real room | Countdown noises | Hiders gloat |
| [Mario Party Jamboree](https://gamesradar.com/games/puzzle/with-super-mario-party-jamboree-nintendos-finally-letting-you-cut-out-the-random-nonsense-thats-defined-its-multiplayer-games-for-decades) | Big swings and grudges | Theft at the worst moment | Bonus stars | Long gaps between turns |
| [Jamboree TV camera modes](https://wccftech.com/super-mario-party-jamboree-nintendo-switch-2-edition-jamboree-tv-hands-on/) | Seeing yourselves in the game | Shouting compliments at Bowser | Low | Watching is half the fun |
| [Nex Playground](https://www.spectrumunlocked.com/blog/nex-playground-review) | Nothing to hold, instant start | Flailing relatives | Score chase | Waiting your turn |
| [Kinect era: Dance Central](https://gamedeveloper.com/production/postmortem-harmonix-s-dance-central-2010-) | Feeling like a dancer | Seeing uncle dance | Score | Strong: a performance |
| [Happy Action Theater](https://www.gamesradar.com/happy-action-theater-review) | Six people, no fail state, room becomes lava | Your own living room, transformed | None | Walk in and join |
| [PlayStation Move: Start the Party](https://www.gamesradar.com/start-the-party-review) | Holding a virtual object convincingly | The prop in your hand | Low | Passes round |
| [Just Dance 2026](https://www.techradar.com/gaming/just-dance-2026-edition-review) | Freedom from holding anything | Everyone looks daft equally | Score | Excellent to watch |
| Heads Up! | One phone, no set-up | Friends' frantic clues, then the video | Clock | Clue-givers are the show |
| [Party Animals](https://www.gamesradar.com/au/party-animals-review/) | Throwing friends off a train | A duck in poison gas | Edge play | Readable chaos |
| [Gang Beasts](https://www.pcgamer.com/gang-beasts-review/) | Slapstick physics | Bodies in machinery | Dangling from a ledge | Great for ten minutes |
| [Pummel Party](https://gideonsgaming.com/pummel-party-review-my-kind-of-party) | Varied games, cruel items | Betrayal by item | Board swings | Waits between turns |
| [Ultimate Chicken Horse](https://gamedeveloper.com/design/road-to-the-igf-clever-endeavour-games-i-ultimate-chicken-horse-i-) | You build the trap that kills you | Self-inflicted deaths | Must be hard, but possible | Runs under about 20 seconds |
| [Move or Die](https://en.wikipedia.org/wiki/Move_or_Die) | Standing still kills you | Panic | Constant | Fast rotation |
| [Keep Talking and Nobody Explodes](https://gamedeveloper.com/design/finding-the-fun-in-bomb-defusal-with-i-keep-talking-and-nobody-explodes-i-) | The fun "lives between players" | Miscommunication | Bomb timer | Eavesdropping is entertaining |
| [Spaceteam](https://www.gamedeveloper.com/design/everybody-shake-the-making-of-spaceteam-chapter-1-of-3) | Your instruction is on another person's screen | Shouting nonsense words | Accelerating | Sounds hilarious from outside |
| [Nintendo Land](https://www.nintendolife.com/reviews/wiiu/nintendo_land) | One hidden player against the room | Silence, then shrieks | Rumble says he is near | Shouted sightings |
| [Johann Sebastian Joust](https://www.npr.org/sections/alltechconsidered/2014/05/09/310415823/joust-to-the-music-video-game-evolves-beyond-the-screen) | Playground game with a referee chip | Slow-motion shoving | Music speeds up | No screen, all bodies |
| [B.U.T.T.O.N.](https://gamestudies.org/1101/articles/wilson) | Rules the game cannot enforce | Inventive cheating | The dash | The community polices it |
| [Fingle](https://gamedeveloper.com/design/road-to-the-igf-game-oven-s-em-fingle-em-) | Unavoidable awkwardness | Accidental hand-holding | Social | Watching the awkwardness |
| [AirConsole](https://www.gsmarena.com/bmw_i5_airconsole_gaming_review-news-61193.php) | Works anywhere with a screen | Varies by game | Varies | None |
| [Netflix party games](https://www.whats-on-netflix.com/news/netflix-games/party-games-launch-on-netflix/) | Already on the TV | Familiar brands | Varies | All play |
| [Pictonico!](https://en.wikipedia.org/wiki/Pictonico!) | Your friends' photos inside WarioWare-style games | A friend's face in the wrong place | Speed | Looking over a shoulder |

## 5. Comparison matrix: what fails, and what we do about it

| Product | Gets repetitive | Frustrates | Principle to learn | Original RuckUs move |
|---|---|---|---|---|
| Jackbox | Prompts run dry | Slow typists; pressure to be witty | Let players supply the content | Bodies and match events supply it, so nobody has to be a writer |
| Frantics | Uneven games | Fast swipes are missed | Private information makes villains | Traitors get exposed by a replay of their real inputs |
| Knowledge Is Power | About 15 questions in twelve rounds, "too much waiting" | Leader gets piled on | Attacks need a face | Each spectator has *one* pie, and the TV names the thrower |
| That's You! | Dull once you know each other | Drawing on small screens | The players are the subject | Petty Court uses what you did tonight, not your profile |
| Everybody 1-2-Switch! | Fun for a round or two | Weak below four; motion games turned to [random flailing](https://www.videogameschronicle.com/features/everybody-1-2-switch-review/) | Phones shone where they did something only a phone can do | Reward slow and exact movement, never vigour |
| WarioWare | Memorised games | Failing without knowing why | One verb of instruction | One verb, plus a live rehearsal |
| Wii Sports | Few modes | Drift | Use gestures people own already | Poses everybody can already do: reach, lean, duck, balance |
| Switch Sports | No long-term goals | Shallow alone | Two excellent modes carry a package | Ship five games, not fifty |
| Wii Party | One-shot novelties | Set-up of props | The room is a play space | Sausage Dog, Loose Lips, Duck Duck Where |
| Mario Party | Long boards | Luck decides; Pro Rules exist because people wanted a way out | Announce the bonuses early | Awards are declared at the start of the night |
| Jamboree TV camera | Throwaway | Cuts off limbs, struggles with height differences and noise. Another reviewer had an [easy set-up](https://www.nintendolife.com/reviews/nintendo-switch-2/super-mario-party-jamboree-nintendo-switch-2-edition-plus-jamboree-tv) | Room conditions decide everything | Test the room, then hide games it cannot support |
| Nex Playground | Child-oriented library | No seated mode or accessibility options, per one review; needs hardware and a pass | Local processing is a selling point | No box to buy; adult humour; spectators play |
| Dance Central | Learning curve | Menus were the hardest part; tuning ran far over estimate | Treat bad tracking as a design constraint | Menus stay on phones. Bodies only play |
| Happy Action Theater | An hour or two | Body parts vanish | Skeletons were limited to two people, so it [used outlines for six](https://www.gamedeveloper.com/design/double-fine-and-the-kinect-melting-pot-of-ideas-) | Skeletons for duels, outlines for crowds |
| PlayStation Move party game | No depth | Obnoxious announcer | Tech demo is not a game | Announcer says little and is often wrong about himself |
| Just Dance 2026 | It is one activity | Phone falls over; solo only | A propped phone is good enough for one body | Stand design and a level check in set-up |
| Heads Up! | Word lists | One performer at a time | The recording is the souvenir | Character replays with no video |
| Party Animals | Similar objectives; levels fizzle out | Missed punches | End on a finish | Every game has a forced climax |
| Gang Beasts | Ten minutes | Clumsy controls | Funny is not enough | Comedy with a clear rule and a clear winner |
| Pummel Party | Items | Luck and extreme AI | Do not add currencies nobody needs | One score |
| Ultimate Chicken Horse | Level sets | Being out | Losers should shape the next round | House Rules (bench), crowd-written poses |
| Move or Die | Sensory overload | Unreadable to novices | No dead time | Crowd always holds a decision |
| Keep Talking | Manual learned by heart | Reading under stress | Split the information | Backseat adds a liar |
| Spaceteam | Same joke | Hearing and language barriers | Make people need each other's screens | Police Sketch: need each other's *bodies* |
| Nintendo Land | Needs the special pad | One GamePad | Asymmetry gives everyone a role | Any phone can be the special one |
| Joust | Specialist hardware | Shoving | Slowness is hilarious | Slow-Mo Rumble, with no contact |
| B.U.T.T.O.N. | One joke | Can turn sour with the wrong crowd | Leave gaps for people to misbehave | Petty Court legalises arguing |
| Fingle | Two players | Consent | Awkwardness is a resource | Awkwardness without touching |
| AirConsole / Netflix / open-source sets | Collections of known games | Phone used as a worse gamepad | Joining is solved | Phones carry secrets, votes and pies |
| Pictonico! | "WarioWare without Wario", said one critic | Paid volumes | Friends' faces are content | Friends' *movements* are content |

---

## 6. Beyond video games

| Source | What happens | Principle | RuckUs use |
|---|---|---|---|
| [Brain Wall / Hole in the Wall](https://en.wikipedia.org/wiki/Brain_Wall) (Japan) | Contestants fit through a moving cut-out. Made in 45+ countries | A shape needs no translation | Fits You: your rival cuts the hole |
| [Running Man](https://www.koreaherald.com/article/2361959) (Korea) | Celebrities chase each other to rip off name tags | One simple stake, endless personalities | Rivalries tracked all night |
| [The Genius](https://tvtropes.org/pmwiki/pmwiki.php/Series/TheGenius) (Korea) | Main match, then a death match that breaks up allies | Let safety be tradeable | Calls and deals before a duel |
| [Taskmaster](https://www.denofgeek.com/tv/taskmaster-alex-horne-on-series-5-casting-remakes-the-future/) | Open tasks; contestants see each other's attempts for the first time in the studio | The reveal is funnier than the task | Every deduction game ends with evidence |
| [Taskmaster VR](https://www.engadget.com/gaming/taskmaster-vr-doesnt-quite-deliver-on-the-promise-of-the-tv-show-130005486.html) | Loses the charm; fiddly hands | The people were the product | Never replace the room with simulation |
| [Game Changer](https://www.avclub.com/game-changer-sam-reich-interview-dropout) | Rules shift; the maker avoids "crunchy" mechanics that please players and confuse viewers | Must be fun to play *and* clear to watch | A stranger should understand any game in five seconds |
| [The Cube](https://en.wikipedia.org/wiki/The_Cube_(British_game_show)) | Trivial tasks made unbearable: nine lives, one practice, freeze-frames | Ceremony creates pressure | Prove It: walk-on, hush, heartbeat |
| [Minute to Win It](https://en.wikipedia.org/wiki/Minute_to_Win_It) | 60 seconds, household items, a "blueprint" first | Time box and one diagram | Eight-second rehearsals |
| [Crowd Pong, 1991](https://www.amygoodchild.com/blog/collaborative-control-games) | An audience steers one paddle with coloured cards and suddenly gets good | Crowds can share one control | Who's Tilting?, with a traitor inside |
| [Boda Borg](https://roomescapeartist.com/2016/03/15/boda-borg-boston-review) | No instructions. Fail, be ejected, retry | Failing fast is a tutorial | Tutorials are playable |
| [Activate](https://roomescapeartist.com/2024/06/18/activate-american-dream-new-jersey-review/) | Sensor rooms, short levels, instant continue | Instant retry; random-seeming points annoy | Points always explained by an animation |
| [Werewolf](https://beziergames.com/blogs/news/why-limited-player-elimination-is-a-good-thing) | Elimination raises stakes when limited | Never leave the dead idle | The eliminated become the crowd |
| [TikTok eye-to-eye](https://www.elitedaily.com/p/tiktoks-viral-eye-to-eye-challenge-is-a-wholesome-game-to-play-with-your-bffs-72489416) | Look up; if you meet somebody's eyes you are out | One look is a whole game | Keep It Together |
| [Carnival water race](https://www.skerbeckcarnival.com/business/water-race) | Everybody races side by side, one clear winner | Parallel progress bars are easy to cheer | Rope, rack and lane visuals |
| Improv clicker-training | A performer learns a task by applause | Encouragement is a controller | Good Human |
| Escape rooms | Bystanders get bored if puzzles are single-file | Give parallel work | No game leaves a player with nothing for more than ten seconds |
| [Twitch Predictions](https://blog.twitch.tv/en/2020/12/12/channel-points-predictions-let-your-viewers-guess-your-destiny) | Viewers stake free points and split the pool | A stake turns watching into rooting | Calls, without the pool or the odds |

**Casino psychology, used politely.** Near-misses raise the wish to keep playing, even though they are losses ([Clark et al., 2009](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2658737/)). Slot machines manufacture them. We should only *show* the real ones, in slow motion. Faking a close finish would be a lie, and friends would eventually notice.

**Why laughter comes from the room.** In Robert Provine's observations people laughed about 30 times more in company than alone, and only 10 to 15 percent of the remarks before a laugh were funny in themselves ([APA](https://www.apa.org/monitor/jun06/laughing)). So the design target is "give people reasons to react to each other", not "write good jokes".

---

## 7. Market opportunities

1. **The couch behind the player.** Motion products serve the person moving. Phone products serve people sitting. Nobody serves both at once.
2. **Adults.** Wooshi and Nex Playground lead with children. A grown-up party without drinking rules or gambling imagery is open.
3. **Two-body phone tracking.** Just Dance keeps its phone camera solo. Two-player duels on a phone camera would be a visible first, if the feasibility test passes.
4. **Any phone.** Wooshi needs an iPhone and AirPlay. A browser works on Android as well.
5. **Pay per party.** Reviews of Party Duels complain about the subscription. Try one host purchase, or a cheap party pass, where guests never pay.
6. **Memory between nights.** I found no competitor that remembers that Ana has beaten Tom four times. Rivalries that last are cheap to store and expensive to copy.

**Threats.** Wooshi could add phone controllers in weeks. Netflix has distribution. Open-source clones appear monthly. Speed, taste and a real identity matter more than technology here.
