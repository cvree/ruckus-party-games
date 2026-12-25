# RuckUs Party Games

TV party game with phones as controllers and a volunteered phone as a body-tracking camera (Room Cam). The design is in `docs/`, the playable game is in `game/`.

- Decisions live in `docs/00-executive-summary.md`. Architecture rules live in `docs/11-technical-architecture.md`.
- Always write the name as **RuckUs**. It is provisional and has not been legally cleared.
- Label claims as sourced, judgement or untested. Never invent performance figures.
- Never store or send camera images. Joints only.
- `docs/05-minigame-catalog.md` mirrors `data/minigames.json`. Change both together.
- Ten great games beat a hundred mediocre ones. Cut freely.

## The game (`game/`)

- Three.js in the browser, plain ES modules, no build step. Run `npm install && npm start` in `game/`, open http://localhost:4321.
- `public/js/show.js` runs the party (players, scoring, voting, scene order). Each game is one file in `public/js/games/` with `play()`, `update(dt)`, `act()` and `dispose()`.
- Main way to play: a phone is the console (`js/start.js`, `js/touch.js`, `core/device.js`), AirPlayed to a TV. Never run the game in the TV's own browser. That phone's screen is public, so never show it a secret when friends are playing.
- Live site: GitHub Pages serves the `gh-pages` branch; `game/publish.sh` copies the committed `game/public` there. Keep every path relative. No server: `core/net.js` joins phones over WebRTC with Trystero, `core/relay.js` is the backup through public MQTT brokers; `server.mjs` is the offline laptop option.
- Shared parts: `js/pads.js` (cards, drawing, color hunt, passing a phone on; `Pad` lays the same screens over the shared screen), `js/picker.js` (the menu and why a game is locked), `core/set.js` (one-line scenery), `core/run.js` (running about, dash, jump), `ui.pin` (labels in the world). Pictures for the menu are `public/img/g-<id>.webp`.
- Cut by the owner on 2026-12-25: Don't Drop Gerald, Top Heavy and Panic Room by name, One Pie Each and Lights Out as numbers 11 and 12 in the menu order of the time.
- Robots play only when exactly one person does (owner, 2026-12-24). Every game must work with 2 or 3 people and nobody else.
- `js/seats.js` keeps the seat, character and points of anyone who drops out, and `core/night.js` the whole party if the console reloads. `S.players` is who is in this game, `S.everyone` also counts saved seats. A game may have `gone(p)`, called when somebody in it has been away for six seconds.
- Unqualified Champions is played like skribbl.io (owner, 2026-12-25): one draws, the rest type, faster is worth more. Words are in `core/words.js`, one safe, one rude and one gory per pick; `S.gore === false` drops the gory ones. Its own points (500 down to 100) only decide the placing. A close guess is never shown on the TV, and `s_guess` in `js/pads.js` shows dots on the shared screen.
- `core/judge.js` heckles there and guesses for the robots: a tiny classifier in `public/data/judge.*`, run on the device, trained on Quick, Draw! (CC BY 4.0, keep the credit in `game/README.md`). No API keys in this repo, ever: it is public.
- `core/lite.js` is the phone's graphics tier. The laptop picture does not go through it.
- Quick starts (2026-12-25): no rehearsals, no rounds of talking. The host speaks over the countdown with `S.val_`, not before it with `S.line`. One rule per game, no extras that need explaining. People can move while the numbers count (`warm`), but nothing scores until `on`. Nobody who is out just watches: give them a toy that bothers the others (pies, houses, pianos, heckling).
- No betting or predictions (owner, 2026-12-24). The couch votes only where the vote is the game (`S.vote`: Fetch!) and never for itself. Points come from `S.place` (placement) and `S.give` (performance) only.
- Controls (owner, 2026-12-24): tilt only in simple games where it is the one thing you do (Sole Survivors, the pies in The Last Cushion). Anything with more going on uses `S.screen(p, { k: 'stick', btn, go })`, left thumb runs and right thumb acts; `abs` makes it an aiming pad, `lanes` three places to tap. One or two mechanics per game, no more.
- Motion: `core/motion.js` (tilt, lean, wheel, point), asked for with `S.screen(p, { k: 'move', m, btn, go })`. Keep it gentle. A thumb must always work too. No swinging or shaking. Never score a reaction against the TV picture, because the AirPlay delay is unmeasured. Don't Flinch compares the players with each other, on synced phone clocks, and moves the console phone's time to the middle of the others (`S.flOff`), because its owner sees the picture before AirPlay delivers it.
- All waiting goes through `S.wait` / `S.until` / `S.after`, which follow game time. Do not use `setTimeout` for game logic.
- `public/js/phone.js` is the controller. The TV sends each phone one small `screen` object; both sides always send their whole state, so a reload just works.
- `core/tracker.js` turns camera frames into joints on the device that sees them and drops the frame; `js/roomcam.js` applies them. A spare phone can be the camera and its owner keeps their seat.
- Fetch! sends one coarse color, never a frame. Drawings travel as bounded strokes and are checked again in `champs.js`.
- Characters are sculpted in code (`core/heroes.js`, `core/sdf.js`) and nothing is borrowed. Keep it that way.
- Sound (`core/audio.js`): an industrial band (`SONGS`: kick, clap, metal and bass as step patterns, bass through the `dirt` overdrive) and mechanical effects (`gib`, `squish`, `press`, `horn`, `steam`, `grind`, `clang`). Synthesised, with the owner's own recorded sounds (2026-12-25) layered on top from `public/snd/bank.mp3`, cut by `tools/sounds.py`. Call `S.A.play(name)`; `SCENES` swaps a sound for a better one in a particular game. Every sound must still work without the file. Big hits `pump` the music down. Every character has a note (`NOTES` in `core/meta.js`), used by their phone's taps and their landing.
- Look and tone (Kurbo, 2026-12-25): a grungy factory, early PlayStation style, for adults. Low-poly, rust, flickering strip lights, heavy machinery, uncanny stop-motion characters. Deadpan, darkly funny, lightly sweary, never cruel about real groups of people. Look at screenshots before calling something done.
- `core/grunge.js` holds the look: picture height, poses a second, palette (`C`) and the shader pieces. `mat()` dirties every color by itself (`mute` 0 to 1, `tx` texels per unit), so pass normal colors. Anything drawn on a canvas is not dirtied: use `C`. `S.E.pure = 1` gives near-true colors (Fetch! needs it). Characters keep brighter colors than the scenery so people can find themselves.
- Gore: `S.splat(p)` bursts somebody (hidden until `S.put` or `root.visible = true`), `S.splat(p, { burst: false })` is a wound, `y` is the height of the ground or null for none, `S.fx.gore(x, y, z, n)` only sprays. Never draw blood any other way: with the switch off (`S.gore === false`, button on the menu) these throw stuffing instead. Cartoon only: no real bodies, no suffering that lasts.
- `tools/pictures.mjs` retakes every hero portrait, menu card and icon from the running game.
