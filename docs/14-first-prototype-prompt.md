# 14. Claude Code prompt for the first technical prototype

Copy everything inside the box into Claude Code, in this repository. It covers roadmap Phases 1 and 2: the two risky experiments and the Living Room Test.

It is split into milestones with a stop after each one, because several of them need a human with a phone in a real room.

````text
You are building the first technical prototype of RuckUs Party Games in this
repository. Read these first and treat them as the design authority:
  docs/02-hardware-and-room-cam.md
  docs/03-game-availability.md       (manifest types only)
  docs/04-modes-scoring-spectators.md (calls, One Believer)
  docs/07-prototype-specs.md         (section A, One More Thing)
  docs/11-technical-architecture.md
  docs/12-roadmap.md                 (Phases 1 and 2)
If something here conflicts with a doc, follow this prompt and tell me.

GOAL
Answer two questions with the least code possible:
  1. Can a browser track two people well enough, on a webcam and on a phone?
  2. Does a room laugh when a crowd controls two people's poses?
This is a prototype. Prefer deleting to generalising.

EXPERIENCE TO DELIVER
A laptop on a TV shows a QR code. Up to 8 phones join in the browser with a
name, no app and no account. Two players stand in front of the laptop's webcam.
Everyone else secretly backs one of them. They play Do Not Move, then One More
Thing. A curtain lifts to show who backed whom. If exactly one person backed the
winner, the TV shows ONE BELIEVER with only that person's character in a huge
empty stand. Points appear. "Again?" starts another round within 5 seconds.

STACK
TypeScript strict, pnpm workspaces, Vite. Host rendering: PixiJS. Phone UI:
React. Relay: Cloudflare Durable Objects via PartyServer, runnable locally.
Validation: Zod. Tests: Vitest and Playwright. Look up the current docs and
versions of each library before using it; do not rely on memory. If a choice is
unworkable, stop and propose an alternative rather than silently switching.

STRUCTURE
apps/host  apps/phone  apps/relay
packages/protocol  packages/runtime  packages/body  packages/testkit
games/do-not-move  games/one-more-thing  traces/
Create a folder only when a milestone needs it.

RULES THAT MUST HOLD
- The host decides everything. The relay forwards messages and knows no rules.
- Player and device are separate things. A player survives losing a device.
- Phones receive a complete screen description, never a partial update.
- Game rules are pure and run without a screen, at a fixed 30 steps a second,
  with seeded randomness. Drawing reads state and never changes it.
- Games report facts. Scoring and moments are separate pure functions.
- BodySource returns joints, confidence and time stamps. No code path anywhere
  may return, store or send an image. The camera starts only after a
  deliberate click, and a visible indicator shows while it is on.
- Never award a point because tracking was lost. Hold 0.3 s, freeze to 1.5 s,
  then pause.
- Do not name an unmeasured performance figure in code, comments or docs.

MILESTONE 1: EIGHT PHONES HONK
- Host creates a party with a 4-letter code (no ambiguous letters) and a QR code.
- Phone: name, join, a big button. Pressing it squashes locally at once and
  honks that player's shape on the TV.
- Rejoin with a stored token after refresh, screen lock or network change, as
  the same player.
- Host refresh restores the party.
- Phone uses the wake lock where available.
- testkit: a script that joins 8 fake phones and randomly drops them.
- On-screen debug panel (key D): round-trip time per phone, message rate.
Accept: Playwright shows 8 fake phones joining, 3 dropping and returning with
the same identity; the relay contains no game terms.
STOP. Tell me how to open it on real phones over HTTPS, and what to look for.

MILESTONE 2: TWO STICK FIGURES
- BodySource interface with a laptop-webcam implementation.
- Two model adapters behind it: MediaPipe Pose Landmarker (numPoses 2) and
  MoveNet MultiPose. Switch with a key. Run in a worker where the library
  allows it. Check each model's licence and record it in docs/licences.md.
- Assign bodies to a left and a right zone; keep identity while they stay there.
- Smooth joints: strong when still, light when moving.
- Signals per player: trust, motion energy, lean, height relative to standing,
  wrist positions scaled to arm length, pose match for a list of constraints.
- Large mirrored stick figures on the host. Nothing else.
- Measurement panel: model frames per second, inference time, dropout count and
  longest dropout, percentage of time both bodies were trusted. Export as JSON
  with device and browser name.
- Record joint traces to a file (joints only, after a consent click) and play
  them back as a BodySource.
Accept: a played-back trace gives identical signals on every run. Unit tests use
synthetic traces you generate, labelled as synthetic.
STOP. Give me a one-page test sheet for distances of 2 to 3.5 m in evening light.

MILESTONE 3: ROOM CAM SPIKE
- A phone page that becomes a BodySource: rear camera, landscape, visible
  preview kept on screen, glowing border, "Open the eye" and "Rest" buttons.
- Sends joints over a WebRTC data channel, falling back to the relay
  automatically. Show which path is in use.
- Host shows framing help, because the owner cannot see the phone's screen.
- Extend the measurement panel with end-to-end age of the newest joints, using a
  shared clock, and warn that camera and TV delay are not included.
- A 20-minute soak mode alternating 90 s on and 60 s off, logging results.
Accept: pulling the direct link in a test falls back without ending the round.
STOP. Tell me which phones to try, and how to report the numbers.

MILESTONE 4: DO NOT MOVE
- Party flow: lobby, pick two, secret call, 8 s rehearsal, play, finish, reveal,
  points, again.
- Tug of war driven by motion energy, minus each player's own noise floor from a
  2-second hold-still at the start. 45 s, then the scale magnifies.
- Each spectator has two distractions from a set of six harmless sounds and
  silly on-screen events, usable once each.
- Referee keys on the host: 1 and 2 give the round to a player, P pauses,
  R replays the round, N skips. Log every override.
- Works from webcam, phone camera or a trace, with no change to the game.
Accept: 1,000 simulated rounds end, neither side wins over 55% with equal
players, and pausing never changes the result.
STOP. I will play it with people.

MILESTONE 5: ONE MORE THING, AND ONE BELIEVER
- Implement section A of docs/07-prototype-specs.md with the first 20 cards and
  the no-balance deck. Remove contradictory cards from the vote.
- Show each duelist which body part is failing using a colour and a shape.
- Scoring from docs/04: duel 4 and 1, call 2, 3 or 5.
- Moments, one per result, rarest first: One Believer, Not One Of You, decided in
  the last half second, everyone backed the loser, streak of three.
- One Believer gets real care: rush past the winner, near-silence, one tiny
  character in an enormous empty stand, name in huge type, held for 3 seconds.
- One drawn character, Lefty the mitten, tinted per player, with idle, strain,
  joy (inflates) and ruin (unravels). Everything else may be flat shapes.
- Text lines for Val with a slot for my recorded audio.
Accept: automated tests cover each moment's trigger; phones show "Look up" when
the TV matters; a joining player reaches a crowd role within one round.
STOP. Produce the session sheet from docs/13, pre-filled with the build tag.

LOOK AND FEEL
Flat colours from docs/08: #F2B01E #E5432D #12372A #FFF4DC #2B4BD8 #FF8FB1.
Huge type. One verb on screen. No gradients, no neon, no stock icons.
Identity is colour plus shape plus name.
React to every press on the next frame. Music drops out before a fall.

DO NOT BUILD
Accounts, database, analytics, payments, settings screens, a game library
screen, more games, outline tracking, more than two bodies, face or hand
tracking, smart TV support, a native app, localisation, matchmaking.

HOW TO WORK
- Before each milestone, give me a short plan and the tests you will write.
- Commit in small steps with clear messages. Never commit video, pictures of
  people or secrets.
- Run type checks and tests before saying a milestone is finished, and show the
  output. If something is untested on real hardware, say "untested on hardware".
- Keep a file docs/findings.md: what we learned, including failures.
- If the evidence says an idea in the docs is wrong, say so plainly.
Start with Milestone 1.
````

## After the prototype

Bring back three things: the measurement files from at least four phones, notes from three groups of people, and a list of every time you pressed a referee key. Those decide whether Phase 3 is "build Room Cam" or "rethink it".
