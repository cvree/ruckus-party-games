# 16. Ella

The first of the new cast (owner, 2026-12-28). She is a person, not a lost thing. Original: the owner asked for a homemaking queen who is in prison, so that is a type and not a portrait of anybody. She does not have a real person's name, face, history or voice, and nothing on her comes from another game.

## Who she is

**Ella Gance.** Inmate 0001. She asked for that number, and the man who had it moved.

**In one line:** the warmest hostess you will ever meet, and nobody has ever left her table early.

**What she did.** Over eleven years she broke into 212 houses and left every one of them cleaner. She ironed the curtains. She labelled the spices. She threw out what did not suit the room, which in the last house was the husband. The police found the front door locked, a pie cooling on the sill and a note about the grouting. The charge was breaking, entering and vacuuming.

**The trial.** She sent the judge's robe back twice. She was asked how she pleaded and said "in the drawing room". The jury was out for nine minutes and came back with the recipe.

**Prison.** She was given a bucket and a grey cell. Within a month there were curtains. Within a year there was a waiting list. She turned soap into pearls, a mop into a garland and the riot of cell block C into a buffet. The guards started knocking.

**The keys.** She wears the guards' keys as earrings. She has had them for years and could leave whenever she likes. She stays because the kitchen is finally how she wants it.

**The factory.** The building in RuckUs takes prisoners on day release. Hers was for one afternoon, to look at the canteen. That was a long time ago. Val has the form that sends her back and is too frightened to ask her to sign it.

## What she is like

| | |
|---|---|
| Wants | One evening that goes to plan |
| Fears | A ring on a wooden table |
| Winning | Was never in doubt. She thanks the kitchen |
| Losing | Forgives you, in a voice that means she has written it down |
| Hitting somebody | Tidying |
| Will not admit | That she likes the mess these people make |

**With the others.** Lefty is the only one she mends. She calls Keith cutlery. Queenie thinks they are equals and Ella lets her. Argyle has been washed four times without asking. She keeps Crisp away from the dip. Bunn is dust, and both of them know it.

## What she looks like, and why

| Piece | The joke |
|---|---|
| Hair rolled up like a cinnamon bun | Her outline: nobody else is this tall. A wooden spoon and a nail file are stuck through it. The file came in a cake, and she had notes on the cake |
| Striped uniform, aqua frilled apron | Prison and kitchen at a glance, from across a room |
| Number plate on the apron | 0001 |
| Pearls | Soap |
| Key earrings | See above |
| Handbag | The ball and chain, with a crocheted cover |
| Yellow rubber gloves, pink slippers | Hands and feet that read at 320 lines |
| Red winged glasses, red lipstick, good teeth | She is the only person in the building who flosses |

Her color is aqua `#35d3e6`, which nobody else has.

She has her own way of standing (one hand on her hip, the other receiving you), running (small quick steps, wrists out), waving and celebrating (a chef's kiss, then arms out for the applause). Everything else is the same as for everybody, so she has no advantage: same speed, same size to the game.

## Her voice

**Almost never heard (owner, 2026-12-28).** Only the win can play, one time in four and at most every ten minutes: `TALK` in `core/cues.js`. The other takes in the table are there and unused.

No words, in any language: long vowels, invented nouns and a small tut. 21 takes, three for each moment.

| Moment | When it is heard |
|---|---|
| hi | She lands in the lobby |
| mutter | The lobby has been quiet for a while |
| gloat | She knocks somebody out |
| hurt, fall | Hits and long drops |
| win | She wins, after the fanfare |
| lose | She comes last, after the winner has had their moment |

Nobody was recorded. `game/tools/ella.py` writes the sounds down and a free speech model running on the computer that makes them (Kokoro-82M, Apache 2.0) reads them in a mix of three of its stock voices, which is then pitched and bent. How loud and how often is in `VOICE` in `game/public/js/core/cues.js`. **Checked by measurement and by a speech recogniser, which guessed at a different English for every take and was sure of none of them. Nobody has listened to it on a TV yet.**

## Adding the next one

A character is an entry in `HEROES` in `core/heroes.js`, one in `core/meta.js` (and a note at the same place in `NOTES`), a line in `LOOKS` in `tools/pictures.mjs`, then `node tools/pictures.mjs <id>` and `faces`. Ella added these options, which anybody can use: `leg` (length), `foot` (size of the shoes), `stripes` (two colors for sleeves and legs), `pose` (their own version of any pose), and in `face`: `lip`, `brow`, `lids`. No more than four things may dangle, or the phone version runs out of room.
