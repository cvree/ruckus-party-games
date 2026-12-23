# 11. Technical architecture

**In one paragraph.** Everything is a web app in TypeScript. The laptop on the TV runs the game and makes every decision. Phones are thin: they show one control and send small messages. A tiny cloud relay introduces them to each other and passes messages on. Room Cam runs the pose model on the volunteered phone and sends joints, never pictures. Minigames are plug-ins that see people, inputs and signals, and never see devices.

## 1. Recommended stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript everywhere, strict | One language, shared message types, and AI tools handle it well |
| TV rendering | **PixiJS** | We need cut-out puppets bent by body joints, big type and particles. Our own runtime already has scenes and rules |
| Phone UI | **React** (or Preact, if size matters) | Buttons, sliders, drawings. No game engine on phones |
| Relay | **Cloudflare Durable Objects through PartyServer** | One small object per party, close to players, sleeps when idle |
| Direct link | WebRTC data channel for Room Cam, relay as backup | Shortest path for the one stream that needs it |
| Tracking | MediaPipe Pose Landmarker against MoveNet MultiPose, behind one interface | Decide by test, see [02](02-hardware-and-room-cam.md) |
| Audio | Web Audio with a small wrapper such as Howler | Layered music needs exact timing |
| Checks | Vitest, Playwright, message validation with Zod | |
| Storage | Browser storage on the host | No accounts, no database |

### What I compared

| Option | Verdict | Plain reason |
|---|---|---|
| **Phaser** (4.2.1 at last check, with a [new WebGL renderer](https://github.com/phaserjs/phaser)) | Strong runner-up | Batteries included and friendly. Version 4 is recent, so many tutorials and AI suggestions will be for version 3. Pick it if you prefer a ready-made scene system |
| **PixiJS** | **Chosen** | Renderer only, small, fast 2D meshes. We write a little more ourselves |
| **Three.js** | Keep in reserve | Right if the couch world becomes true 3D. Costs more in lighting, models and laptop power |
| **Babylon.js** | No | A fuller 3D engine than we need |
| **Godot** | No for now | Excellent engine. Web export is a heavy download for phones, and browser cameras and pose models sit outside it. Possible later for a TV app |
| **Unity** | No for now | Same reasons, plus more weight. Best if this becomes a funded console product |
| **React for the TV** | No | Fine for shelves and scores, wrong for 60 frames of puppetry |
| **Plain WebSockets** | Used underneath | Reliable, works on every network |
| **Socket.IO** | Not needed | Reconnection helpers are nice, but rooms and replay of missed state are ours anyway |
| **Colyseus** ([0.18, August 2026](https://colyseus.io/blog/colyseus-018-is-here/)) | Best alternative to the relay | Superb for a *server* that runs the game, with prediction built in. Our laptop runs the game, so most of it would sit idle. Choose it if online play ever matters |
| **WebRTC for everything** | No | Eight peer connections multiply failure cases to save time we do not need on button presses |

### The biggest decision: the laptop is the boss

| | Laptop decides (chosen) | Cloud decides |
|---|---|---|
| Delay on the TV | None between rules and picture | One round trip |
| Cost | Tiny relay | Running game servers |
| If the internet drops | The party freezes, resumes when back | Same |
| Cheating | The laptop owner could cheat | Harder |
| Online play | Poor | Good |

Everyone is in one room, and cheating is visible from the couch. So the laptop decides. The one cost to accept is that secret roles pass through Ana's laptop. She will not open developer tools at a party. If she does, that is material for Petty Court.

## 2. System view

```mermaid
flowchart TB
  subgraph Home
    subgraph TV[Laptop on TV: the host]
      RT[Party runtime] --> GM[Minigame plug-in]
      RT --> SC[Scoring, calls, moments]
      RT --> AV[Availability]
      RT --> DR[Director: camera, sound, Val]
      WC[Webcam source, optional]
    end
    PH1[Phone controllers x8]
    EYE[Room Cam phone]
  end
  RL[(Relay: one small object per party)]
  PH1 <-- "WebSocket" --> RL
  RL <-- "WebSocket" --> RT
  EYE == "WebRTC data channel: joints" ==> RT
  EYE -. "backup path" .-> RL
  WC --> RT
```

```mermaid
sequenceDiagram
  participant H as Laptop
  participant R as Relay
  participant P as Phone
  H->>R: Create party
  R-->>H: Code FERN, host key
  P->>R: Join FERN with saved token or none
  R->>H: Someone is here
  H-->>P: You are Tom, seat 3, token
  H->>P: Show "call" screen (Dana or Marcus)
  P->>H: Hold Marcus, stamped 81250
  H-->>P: Locked. Look up
  Note over P,H: Phone sleeps, then wakes
  P->>R: Rejoin with token
  R->>H: Tom is back
  H-->>P: Full current screen for Tom
```

## 3. Messages

Three kinds, so each gets the care it needs.

| Kind | Examples | Delivery |
|---|---|---|
| **Facts** | Joined, voted, threw the pie | Must arrive once. Numbered, confirmed, repeated if needed |
| **Streams** | Tilt, drag, joints | Newest wins. Old ones are dropped |
| **Screens** | What a phone should show now | Always the *whole* screen, never a change to it. That makes reconnecting trivial |

- Phones receive a **screen description** ("two-choice, these faces, until 81900"), not code. About ten screen types cover all five prototypes: rest, choose, hold, drag, tilt, throw, draw, text, secret, toy.
- Streams run at about 20 to 30 messages a second at most, and only while a game wants them. Cloudflare recommends [batching small, frequent messages](https://developers.cloudflare.com/durable-objects/best-practices/websockets). Read the current price page for messages before launch, since tilt from eight phones adds up.
- Every message is validated. A malformed one is ignored and logged, never trusted.

## 4. Identity

`Player` is not `Device`. A player has a name, character, score and history. A device is something a player happens to hold.

```ts
type Seat = { playerId: string; name: string; character: string;
              devices: DeviceId[];         // zero, one or several
              role: "player" | "eye";      // the Eye keeps the seat
              token: string };             // stored in that phone's browser
```

This one split gives us the Passed Hat, shared phones, swapping camera owner, and rejoining. Build it on day one, because it is painful to add later.

## 5. Room state

The party is one explicit state machine, owned by the laptop:

```mermaid
stateDiagram-v2
  [*] --> Lobby
  Lobby --> ColdOpen
  ColdOpen --> Shelf
  Shelf --> Calibrate
  Calibrate --> Shelf
  Shelf --> Cast: game chosen
  Cast --> Call
  Cast --> Rehearse: everyone plays
  Call --> Rehearse
  Rehearse --> Play
  Play --> Finish
  Finish --> Results
  Results --> Shelf
  Results --> Finale
  Finale --> Awards
  Awards --> Lobby: again
```

- Changes happen only through named events, kept in a log. The log powers replays, Petty Court, rivalries, bug reports and tests. It is the cheapest feature in the project.
- A snapshot goes to browser storage after each round, so a refreshed laptop resumes.
- Pause can happen in any state and remembers where it was.

## 6. The minigame plug-in

```ts
export interface Minigame<S, R> {
  manifest: GameManifest;                                  // see 03
  setup(ctx: RoundContext): S;                             // players, seed, difficulty, settings
  onAction(state: S, a: PlayerAction, ctx: Ctx): void;     // facts from phones
  tick(state: S, dt: number, input: InputView, ctx: Ctx): void;   // fixed 30 steps a second
  screenFor(state: S, player: PlayerId): PhoneScreen;      // pure: what this phone shows
  outcome(state: S): R | null;                             // null while running
  toResult(r: R): RoundResult;                             // placings, winners, facts for moments
  view: SceneFactory<S>;                                   // TV drawing, reads state, never changes it
}
```

**Rules for plug-ins**

1. Rules and drawing are separate. Rules run without a screen, so they can be tested in milliseconds.
2. Randomness comes from `ctx.random` only. Same seed and same inputs give the same round.
3. A game never awards points. It reports who did what, and the scoring module turns that into Ruckus.
4. A game never talks to a device. It asks `InputView` for "lean of player 3".
5. A game never writes a joke. It reports facts such as `lastPie: Priya`, and the moments module chooses.
6. A new game is a new folder and one line in a list. If adding a game means editing the runtime, the runtime is wrong.

### Input view

```ts
interface InputView {
  body(p: PlayerId): { lean: number; height: number; reachL: Vec2; reachR: Vec2;
                       energy: number; pose(target: PoseSpec): number;
                       trust: number } | null;              // 0..1, null when lost
  axis(p: PlayerId): Vec2;                                  // tilt or drag, the game cannot tell which
  held(p: PlayerId): boolean;
  sinceMs(p: PlayerId): number;                             // how fresh this is
}
```

`axis` hides whether somebody is tilting or dragging. That is how the motion fallback works without any special case in the games.

## 7. Capability detection

1. Phone reports features it *has* (touch, motion events exist, camera exists).
2. Permissions are asked only when needed, and the answer is stored for this party.
3. Calibration reports what *works*, such as reliable bodies, feet visible, and energy floor.
4. Facts flow into the evaluator in [03](03-game-availability.md), which re-runs on every change.

## 8. Scoring and moments

`RoundResult` goes to **Scoring** (pure function to points), then **Rivalries** (pair counters), then **Moments** (rules sorted by rarity, picks one), then **Director** (camera, sound, Val). Each is a pure function from the event log, so each can be tested with invented evenings.

## 9. Reconnection

| Failure | What the player sees | How |
|---|---|---|
| Phone sleeps | Character naps, then wakes | Token rejoin and a full screen |
| Phone changes network | Same | Same |
| Relay hiccup | A short freeze | Laptop keeps the state, both ends retry with growing gaps |
| Direct camera link fails | Nothing, ideally | Falls back to relay, delay is re-measured |
| Laptop refresh | "Previously..." | Snapshot |
| Two tabs from one phone | Newest wins, older says "Moved" | Token owns one live connection |

**Networks that block devices from seeing each other** (guest Wi-Fi, offices, student halls) will break direct links. Hence the relay backup from the start. Phones on mobile data also work through the relay.

**Do not host on the laptop's local address.** Phones need HTTPS for the camera and motion, and Chrome is putting [permission prompts on local-network access](https://developer.chrome.com/blog/local-network-access), with [WebSockets included from version 147](https://groups.google.com/a/chromium.org/g/blink-dev/c/O6GMKt44Ups). Whether WebRTC gets the same prompt was planned but unclear in what I read. Test it.

## 10. Delay

- **Shared clock.** Each device estimates its offset from the laptop with repeated pings and keeps the quickest replies.
- **Judge by when it happened.** Actions carry the shared time. The laptop accepts slightly late ones, up to a limit of about 250 ms, so nobody loses because of their Wi-Fi.
- **Phones respond by themselves.** The button squashes locally. Only the result comes from the laptop.
- **No rollback, no prediction.** They solve problems for fast online action. We choose games that do not have those problems.
- **Smoothing is a trade.** Smooth joints strongly when still and lightly when moving. The One Euro filter is a good starting point.
- **Every game states its delay limit** in its manifest and is hidden above it.

## 11. Assets

- One small bundle for the runtime, one per game, loaded while the previous game is played.
- Characters are one shared cut-out rig with swapped textures, so every game can use every character.
- Phone app must feel instant on a poor connection. Set a size budget in the first week and make the build fail above it.
- Pose model files are served from our own domain and downloaded only for the Eye.

## 12. Privacy by construction

- `BodySource` returns joints. There is no function anywhere that returns an image, so a careless feature cannot leak one.
- The relay does not store or log message contents. Party codes expire.
- Names live on the laptop and the phones in the room.
- A visible light on the Eye whenever the camera is on. Closing the page kills it.
- Diagnostics are opt-in and separate, and are described in plain words.

## 13. Testing

| Layer | How |
|---|---|
| Rules | Thousands of automated rounds with invented players. Checks: always ends, no negative scores, no unfair seat |
| Tracking | **Recorded joint traces** from real people, replayed as input. The most valuable test asset we will own. Record with consent, joints only |
| Phones | Playwright runs eight fake phones and drops them at random |
| Networks | Added delay, loss and disconnects |
| Visual | Screenshots of each state at 1080p and 4K |
| Real devices | A shelf of four old phones and one weak laptop. Weekly |
| People | [13-playtesting.md](13-playtesting.md) |

## 14. Proposed repository

```text
ruckus-party-games/
  docs/                 this research
  data/                 minigame scores and content decks
  apps/
    host/               TV app: runtime, scenes, director
    phone/              controller, Room Cam page
    relay/              cloud relay
  packages/
    protocol/           message types and validation, shared by all
    runtime/            state machine, scoring, moments, availability
    body/               camera sources, models, smoothing, signals
    puppets/            characters and animation
    testkit/            fake phones, trace player
  games/
    one-more-thing/     manifest, rules, view, tests
    do-not-move/
    ...
  traces/               consented joint recordings, no video
```

## 15. Physical tests that cannot be skipped

Frame rate and heat on real phones, delay on real TVs, joining on eight phones at once on ordinary home Wi-Fi, permission prompts on current iOS and Android, and behaviour on guest networks. The list for Room Cam is in [02, section 9](02-hardware-and-room-cam.md). No performance number in these documents was measured by me. Where one appears, it is a cited source or a target.
