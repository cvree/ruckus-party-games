# 00. Executive recommendation

> **Changed on 24 December 2026, after the owner first played it.** Betting and predictions are out, and the couch votes only where the vote is the game. Points come only from how well you play and where you finish. Games are built around moving the phone: tilting, steering, leaning and pointing. The six games that exist are listed in [`game/README.md`](../game/README.md). Where the text below disagrees, this note wins.

## The verdict

**Build it, but sell the crowd and not the controllers.** Joining a TV game by scanning a QR code is no longer special. Netflix, AirConsole and free open-source projects all do it. A phone camera that tracks bodies is not unique either: Wooshi does it for families and Just Dance does it for one dancer.

What I could not find anywhere is the two together: **two people making fools of themselves in front of a camera, while everybody else has real, personal power over what happens to them.** That is RuckUs.

> **The one-line pitch:** Two of you are on stage. The rest of you are dangerous.

## Ten decisions I recommend

1. **The unit of fun is a duel with a crowd.** Every game must give the couch a job.
2. **Room Cam stays the headline.** Version 1 promises two bodies, not four.
3. **Slow beats fast.** Holding, leaning and balancing survive camera delay. Punching and swinging do not. Slowness is also funnier.
4. **Predictions are loyalty, not betting.** No coins, odds or stakes. Wrong guesses cost nothing.
5. **One mode: The Ruckus.** Three acts and a finale, plus Quick Play. Most other modes become moments.
6. **Ten great games.** 78 were designed, 20 developed, five go to prototype.
7. **The world is Down the Back of the Couch**, where lost things compete to be found.
8. **A web app in TypeScript**, where the laptop decides everything and phones stay simple.
9. **Paper party first, then a webcam, then the volunteered phone.** Prove the laugh before the technology.
10. **Treat the name as provisional.** Ruckus Games is a funded studio in the same industry.

## The first five prototypes

| Game | One line |
|---|---|
| **One More Thing** | Hold a pose while your friends keep adding instructions |
| **One Pie Each** | Every spectator gets exactly one pie |
| **Prove It** | Brag until somebody makes you do it |
| **Slow-Mo Rumble** | A fist fight where speeding is a foul |
| **Who's Tilting?** | Everybody steers one tray, and one of you is lying. No camera needed |

## Where I disagree with the brief

| You said | I say |
|---|---|
| Phones as controllers are part of the magic | They are the entry ticket. Use them for secrets, votes and pies |
| Investigate three- and four-player tracking | Do not plan on it. Use outlines for groups, later |
| Haptics | iPhones cannot vibrate from a web page. Never rely on it |
| Nine modes | Three |
| Revenge Mode | Revenge is a feeling, so make it a mechanic |
| Double or nothing | It rewards recklessness and brings gambling labels |
| Predictions in Phase 5 | They belong in the first playable build |
| "Do not begin coding yet" | Agreed, and do not begin with coding *next* either. Begin with paper |
| Suitable for any party size | Best from four to eight. Weak for two |

## Greatest risks and weaknesses

| Risk | How bad | What to do |
|---|---|---|
| Phone browsers cannot track two people reliably for a whole party | Could sink the headline feature | Test first. Fallbacks: other model, one body, native camera app. 15 of the top 20 still work with one body and 11 with no camera |
| Living rooms are small, dark and full of furniture | High | Honest calibration, no-camera shelf |
| Camera set-up kills the mood | High | It must feel like a game and take under 90 seconds, or move it to the act break |
| It is only funny once | High | People-made content, grudges, cut weak games |
| The name | High | Lawyer before logo |
| Wooshi or somebody else adds phone controllers | Medium | Move quickly, own the voice and the world |
| Uneven groups: in my model the strongest player still wins about two nights in three when one player dominates | Medium | Variety, group roles, awards |
| One person building art, sound, code and design | High | Reuse one rig, pay for illustration and music |
| Someone is hurt or humiliated | Low chance, severe | No swinging, no contact, private opt-outs, a kind voice |
| Body data and children's privacy law | Medium | Joints only, legal review before launch |

## Eliminate completely

Four-body games at launch. Phone swinging. Haptic-only cues. Coins, odds and stakes. Losing points for wrong calls. Double or nothing. Accounts. Adverts. Monthly subscription. A board to walk round. Online matchmaking. Smart TV browsers at launch. Alcohol rules. Trivia. Tapping races. Random items. Selfies and stored video. Recorded instructions longer than one verb.

## What nobody else appears to do well

1. Giving spectators **one irreversible, named action**.
2. **Celebrating the prediction** as much as the win.
3. **Evidence.** Showing what the liar's hand really did.
4. Turning tonight's real events into content (**Petty Court**).
5. Making the **camera volunteer** the guest of honour.
6. Saying honestly **why** a game is locked, and who can fix it.
7. **Slowness** as spectacle.
8. **Rivalries that survive** until next time.

"Appear" matters. This comes from public information, not from playing every product.

## What is known and what is not

- **Known, with sources:** competitor features and prices, browser limits, published model limits.
- **My judgement:** every game score, the brand choice, the timings.
- **Modelled:** the scoring comparison, using invented ability spreads.
- **Unknown until tested:** two-body tracking on ordinary phones, total delay, heat, and whether anybody laughs.

## Do this next

1. Invite five friends. Play the paper versions of One More Thing, Prove It and Good Human. No code.
2. Ask a trademark lawyer about the name.
3. Run the first milestone in [14-first-prototype-prompt.md](14-first-prototype-prompt.md).
