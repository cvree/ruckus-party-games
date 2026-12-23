# 03. Intelligent game availability

The rule is simple: **the shelf never lies and never nags.** Every game shows its state at once, says one thing that would unlock it, and lights up the moment that thing happens.

## 1. How it works

```mermaid
flowchart LR
  D[Devices and permissions] --> F[Room facts]
  Q[Calibration] --> F
  S[Host settings] --> F
  F --> E{Evaluator}
  M[Game manifests] --> E
  E --> R[Ready]
  E --> V[Ready as another version]
  E --> A[One step away]
  E --> N[Not tonight]
```

Games never look at devices. They declare needs. The evaluator compares needs with the room and returns an answer *with a reason and a fix*.

## 2. Room facts

```ts
interface RoomFacts {
  players: { id: PlayerId; connected: boolean; device: DeviceId | null;
             motion: "granted" | "declined" | "unasked" | "unsupported";
             mic: "granted" | "declined" | "unasked";
             needs: AccessNeed[] }[];
  roomCam: { source: "phone" | "laptop" | "usb" | null; ownerId?: PlayerId;
             state: "off" | "starting" | "ok" | "shaky" | "lost";
             reliableBodies: 0 | 1 | 2 | 3 | 4;      // proven in calibration, not promised by the device
             outline: boolean; feetVisible: boolean };
  space: { standing: boolean; widthOk: boolean };    // from calibration or the host
  host: { mic: boolean; keyboardSeat: boolean };
  link: { worstDelayMs: number; bodyDelayMs: number | null };
  settings: { intensity: "sofa" | "lively" | "wild"; quietHours: boolean;
              contactOk: boolean; writtenContent: "family" | "adult" };
}
```

`reliableBodies` is measured by calibration. A room that tracks one person well gets one-body games and no shame about it.

## 3. The manifest

```ts
interface GameManifest {
  id: string;
  title: string;
  verb: string;                      // the one instruction: "HOLD IT"
  duration: { min: number; max: number };   // seconds
  variants: Variant[];               // best first; the evaluator takes the first that fits
}
interface Variant {
  id: string;
  label?: string;                    // "Touch version"
  players: { min: number; max: number; ideal: number[] };
  stage: number;                     // how many people perform
  screens: "none" | "one-shared" | "crowd" | "everyone" | "everyone-private";
  bodies: 0 | 1 | 2;
  outline?: boolean;
  motion?: "required" | "per-player-fallback";
  mic?: "host" | "phones";
  posture: "seated-ok" | "standing";
  space: "none" | "rug" | "wide";
  feet?: boolean;
  contact?: boolean;
  loud?: boolean;
  maxBodyDelayMs?: number;
  senses?: ("hearing" | "sight" | "speech")[];   // what a player must be able to use
  onDrop: "continue" | "substitute" | "pause" | "void";
}
```

Example:

```ts
export const oneMoreThing: GameManifest = {
  id: "one-more-thing", title: "One More Thing", verb: "HOLD IT",
  duration: { min: 45, max: 90 },
  variants: [{
    id: "duel", players: { min: 3, max: 8, ideal: [6, 7, 8] }, stage: 2,
    screens: "crowd", bodies: 2, posture: "standing", space: "rug",
    maxBodyDelayMs: 400, onDrop: "substitute"
  }]
};
```

The evaluator returns:

```ts
type Availability =
  | { state: "ready"; variant: string }
  | { state: "ready-alt"; variant: string; label: string; upgrade: Fix }
  | { state: "one-step"; reason: Reason; fix: Fix }     // fixable right now
  | { state: "not-tonight"; reason: Reason };           // two or more blockers, or a chosen setting
```

`Reason` and `Fix` are fixed codes with one line of copy each. That keeps the voice consistent and makes translation possible.

## 4. What players see

| State | Look | Copy example | Tap does |
|---|---|---|---|
| Ready | Full colour, character breathing | "HOLD IT" | Plays |
| Alternate | Full colour with a small swap badge | "Touch version. Wake up tilt for the full thing" | Plays the alternate |
| One step | Covered by a grey felt sheet with the shape poking through; the character peers out | "Connect Room Cam" / "Need one more body" / "Dana, tap Allow tilt" | Runs the fix |
| Not tonight | Lower shelf, asleep, gently snoring | "Standing games are off" | Shows the setting |

Copy rules: name the person if one person can fix it, and never write more than eight words. Never show an error code.

**Unlock moment.** The sheet whips off, the character blinks and strikes a pose, and one note plays. If several unlock together, the notes form the RuckUs tune. Total under two seconds, skippable, once per game per night.

## 5. Capability matrix

Computed by applying the rules above to the top 20 games in [06-top-20.md](06-top-20.md).

| Game | 8 players, 7 phones, Room Cam | 4 players, 4 phones, laptop webcam | 8 players, 8 phones, no camera | 2 players, 1 phone, no camera | 2 players, 1 phone, laptop webcam | 8 players, 8 phones, seated only | 8 players, 8 phones, tracks one body only |
|---|---|---|---|---|---|---|---|
| One More Thing | Yes | Yes | No: needs Room Cam | No: needs 3 players | No: needs 3 players | No: standing game | No: needs 2 tracked bodies |
| One Pie Each | Yes | Yes | No: needs Room Cam | No: needs 4 players | No: needs 4 players | No: standing game | No: needs 2 tracked bodies |
| Prove It | Yes | Yes | Alternate version | Alternate version | Yes | Alternate version | Alternate version |
| Slow-Mo Rumble | Yes | Yes | No: needs Room Cam | No: needs Room Cam | Yes | No: standing game | No: needs 2 tracked bodies |
| Definitely Dave | Yes | Yes | No: needs Room Cam | No: needs 4 players | No: needs 4 players | No: standing game | Yes |
| Police Sketch | Yes | Yes | No: needs Room Cam | No: needs 4 players | No: needs 4 players | No: standing game | No: needs 2 tracked bodies |
| Who's Tilting? | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Good Human | Yes | Yes | Yes | No: needs 4 players | No: needs 4 players | No: standing game | Yes |
| Small Talk | Yes | Yes | No: needs Room Cam | No: needs 3 players | No: needs 3 players | No: standing game | Alternate version |
| Petty Court | Yes | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Loose Lips | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Backseat | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Footage Not Found | Yes | Yes | No: needs Room Cam | No: needs 4 players | No: needs 4 players | No: standing game | Yes |
| Sausage Dog | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | No: standing game | Yes |
| Do Not Move | Yes | Yes | Alternate version | No: needs 3 players | No: needs 3 players | Alternate version | Alternate version |
| Keep It Together | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Butter | Yes | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Warmer | Yes | Yes | No: needs Room Cam | No: needs 3 players | No: needs 3 players | No: standing game | Yes |
| The Forger | Yes, after a phone swap | Yes | Yes | No: needs 4 players | No: needs 4 players | Yes | Yes |
| Who's Driving? | Yes | Yes | No: needs Room Cam | No: needs 4 players | No: needs 4 players | No: standing game | No: needs 2 tracked bodies |
| **Playable** | **20 of 20** | **20 of 20** | **11 of 20** | **1 of 20** | **2 of 20** | **9 of 20** | **15 of 20** |

"After a phone swap" means the Room Cam phone comes back as a controller, because that game needs a private screen in every hand.

### What this matrix tells us

1. **The full set-up supports everything.** Eight friends with one volunteered phone can play all 20.
2. **No camera still leaves a good party of 11.** Room Cam is an upgrade, not a gate. The box should say so.
3. **A room that only tracks one body still gets 15.** The feature survives if two-body tracking disappoints.
4. **Two players is a poor fit.** This is a crowd game. Do not sell it for couples. The bench holds Volatile, Loose Thread, House Rules and Fits You for a later "Just Us Two" shelf.
5. **Seated play has nine games.** That is enough for grandparents, small flats and tired people. Protect that number.

## 6. Situations from the brief

| Situation | What happens |
|---|---|
| Eight players, seven controllers, one Room Cam | Everything available. The Eye calls with the Passed Hat. Private-screen games are grouped, so there is one swap |
| Four players and a laptop webcam | Everything available, with a crowd of two. Crowd powers double: two pies each, two votes each |
| Eight players and no camera | Phone shelf of 11, and one line: "Got an old phone? Wake up nine more games" |
| Two players with one phone | Prove It pocket feats, passing the phone. Say plainly "Better with four" |
| Someone disconnects mid-round | See below |
| Tracking fails for a moment | Hold, then freeze, then pause. After two pauses in one round, Val declares a draw and both duelists score as winners |
| Motion permission declined | That player drags instead, in the same game. Nobody is told who declined |

### Disconnection rules (`onDrop`)

| Value | Meaning | Used by |
|---|---|---|
| `continue` | Round carries on. The player's character naps | Crowd roles |
| `substitute` | A spectator steps in and inherits half the points | Duelists who leave the room |
| `pause` | Wait up to eight seconds, then substitute | Anyone with a unique role, such as the driver |
| `void` | Replay later, no points | Secret-role games, once the traitor has gone |

A phone that locks or changes network rejoins by itself with the same character. The rest of the room should see only a brief nap.

## 7. Choosing the next game

Quick Play picks only from `ready` and `ready-alt`, then scores the options:

- plus for a type not played recently (body, talk, secret, hands);
- plus for putting on stage whoever has performed least;
- plus for matching the ideal player count;
- plus for keeping Room Cam and phone-only games in blocks, which saves swaps and cools the camera phone;
- minus for the same posture three times running, so people get a sit-down;
- never the same game twice in a night unless somebody asks.

The host sees two suggestions and a "Something else" button. Two choices is a decision. Twenty is a meeting.
