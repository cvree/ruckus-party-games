# 02. Hardware and RuckUs Room Cam

**Bottom line.** Room Cam is the right bet and the riskiest part. Design version 1 for **two tracked bodies standing apart**, treat four bodies as a bonus, and never let a game depend on fast, precise movement. Nothing here has been tested on a device yet. Section 9 lists what must be.

## 1. The set-up

```mermaid
flowchart LR
  subgraph Room
    P1[Two players on stage]
    C[Crowd on the couch]
  end
  RC[Room Cam phone under the TV<br/>rear camera, runs pose model] -- numbers only --> TV[Host: laptop on the TV]
  C -- votes, pies, secrets --> TV
  TV -- picture and sound --> Room
  P1 -. seen by .-> RC
```

| Role | Launch | Later |
|---|---|---|
| Host screen | Laptop, Chrome or Edge, HDMI | Desktop app, then Android TV app, then Apple TV |
| Controllers | Any recent phone browser, by QR | Unchanged |
| Room Cam | A volunteered phone in the browser; laptop or USB webcam as the alternative | Small native camera app, only if tests show the browser is not enough |

### Smart TVs and casting

- TV browsers lag. LG's 2022 sets run Chromium 87 and its 2026 sets run 132 ([LG](https://webostv.developer.lge.com/develop/specifications/web-api-and-web-engine)). Samsung's go from Chromium 85 (2022) to 130 (2026) ([Samsung](https://developer.samsung.com/tv/develop/specifications/web-engine-specifications)). TV processors are also far slower than laptops.
- **Recommendation:** do not support TV browsers at launch. Show a friendly "plug in a laptop" page instead. An Android TV wrapper is the first sensible expansion.
- **Casting** (AirPlay, Chromecast tab casting) adds delay that differs by set-up. Allow it, warn once, and add a delay test. Never recommend it for body games.
- **TV picture processing also adds delay.** Ask people to switch the TV to Game Mode, and measure it (section 7).

## 2. What a phone browser can really do

| Capability | iPhone (Safari) | Android (Chrome) | Use it for | Fallback |
|---|---|---|---|---|
| Touch, drag, draw, multitouch | Yes | Yes | Everything | None needed |
| Tilt and motion | Yes, but a [tap must trigger a permission prompt](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) on a secure page | Yes, usually with no prompt | Gentle tilt, stillness | Drag |
| Vibration | **No.** [Safari has no vibration support](https://swmansion.com/blog/haptic-feedback-on-the-web-why-the-web-deliberately-refuses-to-be-as-tactile-as-native-apps) | [Yes, quality varies by phone](https://www.mintlify.com/lochie/web-haptics/advanced/browser-support) | Garnish on Android | Sound plus a full-screen flash |
| Microphone | Permission each time or per site setting | Permission | Loudness, join noises | Host laptop microphone |
| Camera | Permission; developers report [repeat prompts](https://developer.apple.com/forums/thread/788518) | Permission | Room Cam only | Webcam |
| Keep screen awake | [Since iOS 16.4](https://caniuse.com/wake-lock) | Yes | Controllers and Room Cam | Low-motion video trick, plus a reminder |
| Fast graphics compute (WebGPU) | [Safari 26 on iOS 26](https://web.dev/blog/webgpu-supported-major-browsers) | Chrome 121+ on Android 12+ with common GPUs | Optional speed-up | WebGL, then CPU |

**Rules that follow**

1. **Haptics can never carry meaning.** Half the room may not feel them. Your brief asks for vibration, and I would design as if it did not exist.
2. **Ask for motion permission at the moment a game needs it**, on a big "Wake up my tilt" button, never at join.
3. **No swinging and no throwing.** Nintendo ran a replacement programme for about 2 million Wii straps after cords broke, with three minor injuries reported ([CPSC](https://www.cpsc.gov/Recalls/2007/Nintendo-of-America-Initiates-Replacement-Program-for-Wrist-Straps-Used-with-Controllers-for-the-Wii-Video-Game-System)). A guest's phone has no strap. All motion mechanics reward slowness, and the game pauses with "easy, tiger" when a phone moves violently.
4. **HTTPS is mandatory** for the camera, motion and wake lock. That rules out a naive `http://192.168.x.x` host.

## 3. Choosing the tracking technology

| Option | People | Licence | For | Against |
|---|---|---|---|---|
| **MediaPipe Pose Landmarker** | `numPoses` can be raised above its default of 1 ([docs](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker?tab=Web)) | Apache 2.0 | 33 points, web, iOS and Android from one vendor, segmentation masks available | Built around one person. Quality [falls off in crowds](https://www.forasoft.com/learn/ai-for-video-engineering/articles-ai/openpose-mediapipe-rtmpose-pose-tracking). No stable identity |
| **MoveNet MultiPose Lightning** | Up to 6 ([model card](https://storage.googleapis.com/movenet/MoveNet.MultiPose%20Model%20Card.pdf)) | Check the model page before shipping | One pass for everyone, so cost barely grows with people | 17 points. Card says it is best at about 3 to 6 feet from a webcam, which is closer than our stage |
| RTMPose family | Many, one crop each | Apache 2.0 | Strong accuracy per person, good phone results reported natively | Extra detector; browser path is do-it-yourself |
| YOLO pose models | Many | AGPL-3.0 or paid | One stage, quick | Licence is wrong for a closed commercial game unless paid |
| OpenPose | Many | Non-commercial | Historic | Ruled out |
| **Apple Vision** (native) | Several | Platform | Fast, no model to ship | iOS app only. Apple lists [overlap, screen edges, bending over and flowing clothes](https://developer.apple.com/videos/play/wwdc2020/10653/?time=615) as weak spots |

**Published speeds are for single-person models and older phones.** Google measured MoveNet Lightning at 51 frames per second on an iPhone 12 and 34 on a Pixel 5 ([TensorFlow blog](https://blog.tensorflow.org/2021/05/next-generation-pose-detection-with-movenet-and-tensorflowjs.html?hl=de)). BlazePose Lite ran at 34 on an iPhone 11 and up to 32 on a Pixel 5, and is described as working up to 4 metres ([TensorFlow blog](https://blog.tensorflow.org/2021/05/high-fidelity-pose-tracking-with-mediapipe-blazepose-and-tfjs.html)). I found no trustworthy published figure for *two people, phone browser, living-room distance, twenty minutes*. That is precisely what we need, so we must measure it.

**Recommendation.** Hide the model behind one interface and race two candidates in Phase 0:

1. MediaPipe Pose Landmarker, Lite and Full, `numPoses: 2`.
2. MoveNet MultiPose.

If both fail in the browser on typical phones, build a tiny native camera app that speaks the same protocol. The rest of the game would not change.

**Watch out for bugs in the plumbing.** Phone-browser machine learning is fragile. Two examples: an iOS 27 beta [crashed Safari's graphics process](https://bugs.webkit.org/show_bug.cgi?id=321693) in a page that used Pose Landmarker with a hidden camera video, and MediaPipe's segmenter has returned [scrambled labels on an iPhone 12 Pro with GPU mode](https://github.com/google-ai-edge/mediapipe/issues/6142). So: pin versions, keep the camera preview on screen instead of `display:none`, and keep a CPU path.

## 4. Two trackers, not one

Double Fine hit this wall with Kinect. Skeletons were limited to two people, so *Happy Action Theater* used outlines and supported six, with people walking in and out ([interview](https://www.gamedeveloper.com/design/double-fine-and-the-kinect-melting-pot-of-ideas-)). Copy that thinking.

| Tracker | Gives | People | Used by |
|---|---|---|---|
| **Skeleton** | Joints with confidence | 1-2 at launch | One More Thing, Slow-Mo Rumble, Police Sketch |
| **Outline** | A small black-and-white mask of "people here" | A crowd, unverified | Big Shape, Shadow Theatre, calibration confetti |
| **Motion energy** | How much each zone is moving | 1-2 zones | Do Not Move, start-of-round hush |

Motion energy is nearly free, which makes Do Not Move the ideal first test of the whole chain.

## 5. How feasible is each body signal?

This is a planning estimate, not a measurement.

| Signal | Confidence | Notes |
|---|---|---|
| Hands up, arms out, reach left or right | High | Our main vocabulary |
| Lean, sidestep, body height | High | Use hips and shoulders, scaled to the player's own height |
| Duck and squat | High to medium | Ankles vanish behind coffee tables, so use head height |
| Stillness | High | Use average joint movement, with a noise floor from calibration |
| Holding a pose | High | Judge over a second, so noise averages out |
| One leg up | Medium | Needs feet in frame |
| Jump | Medium | Noisy and hard on neighbours. Avoid |
| Slow speed limit | Medium | Needs smoothing over about a third of a second |
| Head turn, eyes shut | Low | Do not judge it. Use honour and crowd witnesses |
| Fingers, wrist twist | Low | Never. Wooshi dropped pinching too |
| Punch speed, sword angle | Low | Never |
| Two people touching or crossing | Very low | Keep stage zones apart |

## 6. Processing pipeline

```mermaid
flowchart TB
  A[Camera frame] --> B[Shrink and time-stamp]
  B --> C[Pose model in a worker]
  C --> D[Assign bodies to zones]
  D --> E[Smooth: light when fast, heavy when still]
  E --> F[Scale to each player's own body]
  F --> G[Signals: lean, reach, height, stillness, pose match]
  G --> H[Send to host about 15-30 times a second]
  H --> I[Game rules with forgiving windows]
  C -. low confidence .-> J[Freeze, hint, or pause]
```

**Player identity without face recognition.** Identity comes from *where you stand and when you were called*. The TV says "Ana left, Tom right", both raise a hand in their coloured zone, and those bodies keep those names until the round ends. If bodies cross or one disappears for more than a second, the game pauses and re-confirms with a raised hand. Clothing colour can help as a hint within a single round and is thrown away afterwards. No face features are computed or stored.

**Spectators in shot.** Ignore any body outside the two zones or much smaller than the players. If a third body keeps entering, Val says "Somebody's auntie is on the pitch" and the game waits.

**Every game forgives.** If confidence drops: under 0.3 seconds, hold the last value. Up to 1.5 seconds, freeze that player's character and show a small "?" cloud. Beyond that, pause for both players and restore the clock. Never award a point caused by lost tracking.

## 7. Delay: design around it

The chain is camera, model, network, game, then TV. Each link adds some, and the total depends on hardware we have not measured.

What research says helps set targets. In a Kinect desktop exercise game, reaction time and the feeling of flow got worse along an S-curve with a tipping point near 400 ms, and the authors advise staying under 300 ms in total ([WPI study](https://web.cs.wpi.edu/~claypool/papers/spaz-22/paper-preprint.pdf)). In full-body VR people noticed their avatar lagging above roughly 116 ms ([Caserman et al.](https://www.kom.tu-darmstadt.de/papers/CMG19.pdf)). VR is a stricter case than a TV three metres away.

**Targets to test:** under 200 ms feels good, 300 ms is the limit, and body games are hidden beyond that.

**Design rules:**

- Judge *held states*, not instants. Every top-ranked body game does.
- Telegraph every hazard at least a second early.
- Judge using the time the camera saw it, not the time the message arrived.
- Give the character an instant small reaction (a wobble or sound) even before the pose is certain.
- Never compare the two duelists' reaction times to within a few frames.

**Built-in delay test.** The TV flashes white, Room Cam sees the glow or the picture change, and the host measures the loop. This works only if the camera can see light from the screen, so a clap-and-watch test is the backup.

## 8. The physical realities

| Problem | Answer |
|---|---|
| **Space.** Kinect owners found the coffee table sat in the ideal spot, and two-player games were the first to fail ([Joystiq's survey](https://www.engadget.com/2010/11/04/kinect-vs-our-living-rooms-a-survey/)) | Calibration measures the usable area and offers one-body versions. First instruction: "Move the coffee table. Yes, that one" |
| **Phone falls over.** A Just Dance reviewer needed books or a stand | Suggest a mug or a folded card stand. Detect a tilt or knock and pause |
| **Phone cannot show its owner anything**, since the screen faces the wall | All framing feedback is on the TV, live, as outlines |
| **Which lens?** Browsers [do not reliably let you choose](https://developer.apple.com/forums/thread/776460) wide or ultra-wide, and phones may switch by themselves | Lock when possible, detect a sudden zoom change, recalibrate in two seconds |
| **Dim rooms** | Test brightness. Ask for one lamp facing the players. TV sends bright scenes during body games |
| **Window behind players** | Detect a bright background and say "You are both very beautiful shadows. Close the curtain" |
| **Heat and battery** | Run the model only during calibration and body games. Aim for no more than about 90 seconds in a stretch. Suggest a charger. Drop the frame rate before dropping the feature. Swap camera owner between acts |
| **Someone steps on it** | "Do not sit in front of the TV" is a rule of the house |

## 9. What must be physically tested

1. Two bodies at 2, 2.5, 3 and 3.5 metres on at least four phones: a recent iPhone, an iPhone about four years old, a mid-range Samsung and a cheap Android.
2. Frame rate and dropouts over a full 20-minute stop-start session, with phone temperature warnings noted.
3. Evening lamp light, daylight window, and TV as the only light.
4. Skirts, baggy hoodies, dark clothes on a dark sofa, a wide range of skin tones and body types, wheelchair users and children. Google's own card shows accuracy varying by gender and age, with thin data for some skin tones, so this is a fairness test as well.
5. Two players of very different height.
6. A dog.
7. End-to-end delay with Game Mode on and off, filmed with a slow-motion camera.
8. Permission prompts and reconnection after the owner gets a phone call.

## 10. Calibration: the first minigame, "Find Your Light"

Target: about 25 seconds for a first set-up, five for later ones. No numbers and no settings screen.

| Step | TV | Players | What is secretly happening |
|---|---|---|---|
| 1. Wake the eye | A dark stage. A sleepy eyelid opens. Val: "There's a camera in here. Your friend put it there. It sees sticks, not faces" | Owner props the phone sideways under the TV and taps **Open the eye** | Permission, level check, brightness |
| 2. Two spotlights | An orange and a blue pool of light on a floor that matches the room | Two players step in | Bodies found, distance judged |
| 3. You're alive | Two knitted characters rise and copy every move at once | They always start dancing. Let them, for four seconds | Body proportions, noise floor |
| 4. Reach for it | Buttons dangle from threads at the edges | Reach left, right, up, then duck under a swinging sock | Movement range and safe area |
| 5. Hold still | Drum roll. A moth lands on each character's nose | Freeze for two seconds | Stillness baseline |
| 6. Hands up | Both raise a hand | The hall lights slam on | Identity locked |
| 7. The unlock | The game shelf slides in, and grey felt covers fly off the unlocked games one by one, each with its own note, forming a tune | Everyone cheers | Capabilities published |

**If it fails**, the TV says one thing to do, never a list: "Step back a bit", "One more lamp", "Move the coffee table". After two failures it offers single-body games and moves on. Nobody should spend a party debugging.

**Fake difficulty is banned.** If the room is bad, say so, and show the phone-only shelf proudly.

## 11. Laptop and USB cameras

A webcam is a real alternative, and it should be the **first thing built**, because it removes the network, the heat and the permission dance from the experiment. That is a build order, not a change in priority: the volunteered phone stays the headline feature.

All three sources implement one contract:

```ts
interface BodySource {
  kind: "phone-rear" | "laptop-webcam" | "usb-webcam";
  start(consent: ConsentToken): Promise<void>;  // cannot start without a deliberate tap
  stop(): void;                                  // also stops the camera light
  frames: AsyncIterable<BodyFrame>;              // never pixels
  health: { fps: number; confidence: number; warm: boolean; level: boolean };
}
interface BodyFrame {
  t: number;                                     // when the camera saw it
  bodies: { zone: "left" | "right" | "extra"; joints: Joint[]; energy: number }[];
}
```

| | Volunteered phone | Laptop webcam | USB webcam |
|---|---|---|---|
| Lens | Best | Usually worst | Good |
| Position | Ideal, low and central under the TV | Wherever the laptop is, often off to one side | Flexible |
| Cost to the group | One controller | None | Someone must own one |
| Compute | Phone, heats up | Laptop, shares with the game | Laptop, shares with the game |

## 12. The camera owner

They gave the most, so they should get the nicest treatment. We call them **the Eye**.

| Situation | Solution |
|---|---|
| Secret call before a duel | **The Passed Hat.** A neighbour's phone shows a "Hat for Dana" button. Hold it, pass it across, Dana chooses, and it flips back by itself. Neighbour's screen shows nothing afterwards |
| Quick public call | Stand in the left or right pool of light before the duel. Room Cam reads it. Public, and rather stylish |
| Motion games | They play normally. The camera does not care whose phone it is. They go on stage in the first duel by default |
| Games where everybody needs a private screen | **Quick Change.** The game shelf groups these together, so the phone comes back once, as a controller, and returns once. Nine seconds on screen, set to music |
| Host keys | The laptop keyboard can vote for one player, for the lazy and the injured |
| Identity and score | Belong to the player, never to the device. The browser remembers them |
| Handing over | At each act break Val asks "Anyone else want to be the Eye?" A new phone scans one code, and the old one becomes a controller |
| Reward | A small knitted eyepatch for the night, first pick of character, and a credit in the final awards. **No points**, because paying for it would make other people resent it |

Two phones in one home? An old, unused handset makes the perfect Eye. The set-up screen should suggest that first.

## 13. Privacy

- The camera starts only from a deliberate tap on that phone, with a visible glowing edge while it is live and a cover-the-lens "Rest" button.
- Pictures never leave the phone and are never saved. Only joint numbers and small masks travel.
- Joint streams are dropped at the end of a round. Replays keep a few seconds of character animation and are erased when the party ends, unless somebody saves one.
- Do not promise "we collect nothing" while using analytics. Say exactly what is sent. Wooshi's policy is a useful model of plain wording, although it does upload movement numbers.
- Body measurements may fall under biometric or children's privacy laws in some places. **Get legal advice before launch**, particularly for Illinois, the EU and children under 13.
