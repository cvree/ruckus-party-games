# 12. Development roadmap

## 1. The proposed order is backwards in one place

Your plan reaches a fun moment in Phase 4 and predictions in Phase 5. That means building a lobby, a camera, tracking and calibration **before knowing whether anybody laughs**. I would change four things.

1. **Add a paper party before any code.** Most top games can be played with a human referee tonight.
2. **Calls and one celebration come with the first game**, not after it. One Believer is the product. A duel without a crowd is a tech demo.
3. **Test the tracking on a laptop webcam first**, then on a phone. Same goal, far fewer unknowns at once.
4. **One finished-looking character and a voice arrive early.** Comedy cannot be judged with grey boxes. Full branding still waits.

| New | Your phase | Name |
|---|---|---|
| 0 | new | Paper party |
| 1 | 0, parts of 2-3 | Two risky experiments |
| 2 | 1, 4, 5 in miniature | **The Living Room Test** |
| 3 | 2, 3 | Room Cam for real |
| 4 | 5, 6 | Five games and a night |
| 5 | 7 | The couch comes alive |
| 6 | 8 | The complete Ruckus |
| 7 | 9, now continuous | Strangers' living rooms |
| 8 | 10 | Harden, launch small, expand |

Real-world testing is not a phase. It happens at the end of **every** one. Phase 7 is when the *testers* are strangers.

Complexity is relative: S, M, L, XL. I have not given dates, because they depend on hours a week you have not told me.

---

## Phase 0: Paper party (S)

- **Objective:** find out which ideas are funny without technology.
- **Need:** five or more friends, one evening, a timer, paper pies, someone shameless as Val.
- **Play:** Good Human, One More Thing (someone reads cards), Prove It, Do Not Move, Loose Lips, Butter, Definitely Dave (eyes shut, torch and a sheet for the outline).
- **Deliver:** notes on what people asked to repeat, and three phone clips with everybody's consent.
- **Risk:** politeness. Watch behaviour, not opinions.
- **Accept when:** two or more games were repeated without prompting.
- **Postpone:** everything else.

## Phase 1: Two risky experiments (M)

Throwaway code. Two separate questions.

| | A. Can we see two people? | B. Can eight phones join quickly? |
|---|---|---|
| Build | A page that draws two stick figures from a webcam, then from a phone sending joints | QR join, a colour per phone, one button that honks on the TV |
| Measure | Frames per second, dropouts, delay, heat, by phone and distance | Time from scan to honk, reconnect time |
| Accept | On at least three of four test phones, two people two metres apart hold poses for 20 minutes of stop-start use with rare dropouts | Seven of eight people join in under 30 seconds without help |
| If it fails | Try the other model, then one body at a time, then a native camera app | Simplify the page |

- **Depends on:** borrowed phones, and one mediocre TV.
- **Risk:** falling in love with the stick figures.
- **Test:** recorded joint traces are saved for later automated tests.
- **Postpone:** design, sound, scoring.

## Phase 2: The Living Room Test (M)

**The smallest prototype that can prove the fun.** One laptop, its webcam, phones, one night.

- **Contains:** join, two games (**Do Not Move**, then **One More Thing**), secret Calls, curtain reveal, **One Believer**, score, "Again?". One real character (Lefty), one voice (you, recorded).
- **Contains a cheat:** a **referee key** for the host to overrule the tracker. This separates "is it fun" from "is the tracking good".
- **Leaves out:** Room Cam phone, calibration polish, shelf, other games, settings.
- **Accept when:** in three different groups, people play again without being asked, and the crowd is louder than the players.
- **Risk:** a bad night teaches the wrong lesson. Run three before deciding.
- **Stop sign:** if three groups shrug after honest tuning, change the core idea *here*, while it is cheap.

The prompt for building Phases 1 and 2 is in [14](14-first-prototype-prompt.md).

## Phase 3: Room Cam for real (L)

- **Objective:** a stranger sets up a volunteered phone without help.
- **Deliver:** phone camera source with direct and backup links, Find Your Light, identity by zone, pause and recovery, the Eye role with Passed Hat, availability system with felt covers.
- **Depends on:** experiment A.
- **Risks:** iPhone permission quirks, heat, phones falling over, bad rooms.
- **Accept when:** eight of ten new people finish set-up in under 90 seconds, and bodies are lost in fewer than one round in ten.
- **Test:** ten different rooms. Yours does not count.
- **Postpone:** more than two bodies, outlines, native app unless forced.

## Phase 4: Five games and a night (L)

- **Objective:** a 30-minute session with variety.
- **Deliver:** One Pie Each, Prove It, Slow-Mo Rumble, Who's Tilting?, the plug-in system proven by five games, scoring, round choice, first 12 moments.
- **Depends on:** Phase 3. Who's Tilting? and Prove It pocket feats do not, so build them first if the camera is late.
- **Risks:** the fifth game forcing a rewrite of the runtime. Better now than at fifteen.
- **Accept when:** each game passes its kill test or is replaced from the top 20.
- **Test:** automated full nights, weekly human nights.
- **Postpone:** finale, awards, art for games that may die.

## Phase 5: The couch comes alive (L)

- **Objective:** it looks, sounds and moves like a franchise.
- **Deliver:** name cleared by a lawyer, logo, eight characters on one rig, Val's voice, music system, polish checklist passed on the best three games.
- **Depends on:** knowing which games survive.
- **Risks:** art eats everything. Consider paying an illustrator and a musician: this is where money shows the most.
- **Accept when:** strangers can sort characters by silhouette, and they quote Val the next day.
- **Postpone:** outfits, seasonal looks.

## Phase 6: The complete Ruckus (M)

- **Deliver:** cold open, acts, Last Cushion, awards, Petty Court, Grudges, replays, newspaper, rematch. Then games six to ten.
- **Accept when:** groups of eight finish a night in 35 to 50 minutes, and most say it felt short.
- **Risk:** sagging in the middle. Cut a round before adding a gimmick.
- **Postpone:** team mode, boss, King of the Couch.

## Phase 7: Strangers' living rooms (M, ongoing)

- **Deliver:** ten parties hosted by people you do not know, without you present, using the plan in [13](13-playtesting.md).
- **Accept when:** half of the hosts run it a second time by choice.
- **Risk:** feedback from fans. Recruit through friends of friends.

## Phase 8: Harden, launch small, expand (L)

- **Deliver:** weak-laptop performance, accessibility pass, privacy and legal review, payment, ten excellent games. Launch in the browser.
- **Then, in order:** more top-20 games, Android TV, outline games for crowds, native camera app, Apple TV, boss finale, other languages.
- **Accept when:** the crash and abandoned-party rates stay low at several times the tester numbers.

---

## 2. Money

- Guests never pay, never see an advert, never make an account.
- Try **one purchase for the host** against a **weekend pass**. Avoid a monthly subscription for something used monthly.
- Free forever: the cold open, two games and all of Room Cam set-up. The best advert is a party.

## 3. Working with AI coding tools

- One milestone per session, with acceptance tests written first.
- Keep `CLAUDE.md` short: the architecture rules and what is out of scope.
- Give the tool recorded traces and fake phones, since it cannot see your living room.
- Have one assistant review the other's changes to `protocol` and `runtime`. Those two packages can hurt everything.
- Never accept "should work on iPhone". Hold the iPhone.
- Commit after each playable change, and tag the build used at each party.
