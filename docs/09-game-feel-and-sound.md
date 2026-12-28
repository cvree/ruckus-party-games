# 09. Game feel, animation and sound

> **Changed 2026-12-25 (Kurbo).** Music is oppressive industrial and effects are mechanical. Timing rules below still hold, including 12 poses a second. Where this page asks for a warm house band, the game has moved on.

A survey of game-feel research splits the work into three jobs: **tuning** (does it behave predictably), **juicing** (does feedback show what matters) and **streamlining** (does the game act on what the player meant) ([Pichlmair and Johansen](https://arxiv.org/pdf/2011.09201)). Party games over-invest in the second. For RuckUs the third matters most, because the players are drunk on laughter and standing on one leg.

## 1. Principles

1. **React at once, decide later.** A small response to input comes on the next frame. The judgement can arrive a moment after.
2. **One hero at a time.** When something matters, everything else gets quieter, darker and slower.
3. **Anticipation is most of the joke.** Hold the pause a beat longer than is comfortable, then cut it short the next time.
4. **Weight.** Characters are small objects: a coin rings, a sock flops, a dust bunny barely lands.
5. **Handmade timing.** Characters animate at 12 poses a second and the camera moves at full rate. It gives a stop-motion look and saves effort. Anything a player directly controls runs at full rate, so it never feels late.
6. **The funniest frame is a still one.** Freeze faces.
7. **Never celebrate for longer than the room does.**

## 2. Timing guide (starting values)

| Event | Timing |
|---|---|
| Button press to visible squash | Next frame |
| Phone press to TV reaction | As soon as it arrives, aim under 100 ms |
| Hit freeze, small / big | 60 ms / 140 ms |
| Finish slow motion | Quarter speed for 0.8 s |
| Pause before a reveal | 0.7 s, and 1.4 s for the final one |
| Screen shake | Under 0.3 s, only for impacts, off in reduced motion |
| Any transition | Under 1 s |
| Win celebration | 3 s, skippable after 1 s |
| Results to next choice | Under 8 s |

## 3. The smallest interactions

**Someone joins.** A zip on the couch opens on the TV and a hand pushes the character out. They land with the sound of their object. Their name is sewn on a label in three quick stitches, and they immediately try to look as if they meant to arrive like that. The others shuffle up. On the phone, the character waves *up* towards the TV, which is the first lesson that the show is over there.

**Someone chooses a character.** On the phone, characters are found by rummaging: drag a finger through lint and they pop up. Choosing one makes the chosen one gasp and the rest pretend not to mind. If two people want Bob, there are two Bobs, and they hate each other.

**Someone locks in a Call.** Hold for half a second while a thread pulls tight, then *snip*. The phone goes calm and says "Look up". On the TV a figure darts behind the grandstand curtain. Nobody sees which side.

**Someone loses by one point.** The scores count up together. The winner's stops. The loser's reaches the same place, hesitates, wobbles as if there may be one more... and one button rolls out of the jar, off the table and away. Their character watches it go for a full second.

**Everyone bets against someone.** During the call the stand on one side creaks and tilts. When the curtain rises, the empty side has one folding chair and a tumbleweed of hair. The unloved character looks at it, then at us. If they win, see moment 2 in [04](04-modes-scoring-spectators.md).

**Someone wins three rounds in a row.** The music gains their personal instrument. A cape appears, sewn out of the losers' colours. The scoreboard label under their name changes to "SOMEBODY STOP THEM". The next rival is elected, and walks on to boxing-match music.

**Someone does nothing for a while.** Their character falls asleep on the neighbour, who puts up with it.

**The game waits for one player.** The other characters lean slowly to look at that player's character. No countdown is needed.

**Waiting for the last person to vote.** Val hums. He is a remote. It is awful.

**Something goes wrong.** Val says "Technical difficulties. Mine, emotionally." The cause appears in a small calm label.

## 4. Winning and losing

| | Rule |
|---|---|
| **Win** | One huge pose, one sound, one line. Big first and quick after |
| **Loss** | Funnier than the win, and never longer. The loser gets a *performance* |
| **Close finish** | The only time full slow motion is allowed. If everything is slow, nothing is close |
| **Blow-out** | Skip the ceremony and joke about the speed |
| **Last place** | Gets first choice of something small, always |

Real near-misses only. We never fake one.

## 5. Camera

- Locked wide shot in play, so that spectators can read it.
- Moves only between states: push in for a duel, tilt for doubt, whip-pan for betrayal.
- Never cut while somebody is controlling something with their body.
- Mirror body games like a mirror. Your left is the left of the screen.

## 6. Sound identity

**The band down there.** Kazoo, toy piano, double bass, brushed drums on a biscuit tin, rubber-band guitar, zips, coins. Then, only for a champion, a full real brass band, and the contrast does the work.

- **The motif:** five notes for *Ruck-us par-ty games*, simple enough to hum while washing up. It is used for joins (one note each), unlocks, wins and the logo.
- **Dynamic music:** four layers of a loop, bass, rhythm, tune and nonsense. Tension *removes* layers. By the last five seconds there is only a heartbeat and a creak.
- **The hush:** the most important effect. When one pie is left, or someone says "prove it", the music stops dead. The room tends to follow.
- **Each character has one instrument** and one non-verbal voice. No words, so there is nothing to translate and nothing to get tired of.
- **Val speaks real words**, in very short lines. Start with recorded text that is tested with friends, then hire an actor. A robotic voice would kill him.
- **Mix for a noisy room.** Important sounds sit in the middle frequencies, since TV speakers have no bass. No information by sound alone.
- **Phone sound:** off by default. Eight phones playing slightly out of time is a headache. It is used only when it is the point, as in Duck Duck Where.

## 7. Idle life and secrets

- Leave the menu alone and the characters start their own terrible tournament.
- Double-A naps when the camera phone's battery is low.
- Stroke a character on the phone and they lean towards your finger on the TV.
- Everybody hides whenever Ella mentions cleaning.
- Righty, the missing mitten, is hidden once in the background of every game. Nobody is told.
- On a group's tenth night, Righty walks on. Lefty does not recognise him.
- Loading is a stage: a character walks across carrying the letters of the next game's title, and phones can trip them up.

## 8. Reduced and accessible

Reduced motion (no shake, no zoom, no flash), no flashing above three times a second ever, captions for Val, high-contrast outlines, colour plus shape everywhere, larger type, single-switch input for all votes, seated decks for body games, and "Kind Val".

## 9. Polish checklist

Use it before any game is called finished.

**Comprehension**
- [ ] A person who walks in mid-round can tell who is winning in five seconds
- [ ] One verb on screen, readable from four metres
- [ ] Each player can find themselves in one second
- [ ] It still makes sense with the sound off

**Response**
- [ ] Every touch changes something on the next frame
- [ ] Early or slightly late inputs are accepted
- [ ] Lost tracking never costs a point
- [ ] Every hit has a sound, a pose, a pause and a name

**Drama**
- [ ] The music does something different in the last ten seconds
- [ ] There is a possible turnaround until the end
- [ ] The finishing moment has its own camera
- [ ] At least three moments from the list of 36 can trigger here

**Comedy**
- [ ] Losing is funnier than winning
- [ ] Characters react to each other, not only to the player
- [ ] One detail exists only to amuse whoever notices

**Flow**
- [ ] No dead second between press and response, or between rounds
- [ ] Every screen can be skipped after one second
- [ ] Crowd phones say "Look up" at the moments that matter
- [ ] Results explain every point through movement

**Robustness**
- [ ] Unplugging any phone in mid-round is survivable
- [ ] Runs without stutter on the weakest laptop we support
- [ ] Reduced motion, captions and seated versions checked
- [ ] No sentence on screen is longer than eight words
