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
- `core/lite.js` is the phone's graphics tier. The laptop picture does not go through it.
- No betting, predictions or voting (owner, 2026-12-24). Points come from `S.place` (placement) and `S.give` (performance) only.
- Motion controls: `core/motion.js` (tilt, lean, wheel, point). A game asks for one with `S.screen(p, { k: 'move', m, btn, go })`. A thumb must always work too. No swinging or shaking, and no reaction tests, because the AirPlay delay is unmeasured.
- All waiting goes through `S.wait` / `S.until` / `S.after`, which follow game time. Do not use `setTimeout` for game logic.
- `public/js/phone.js` is the controller. The TV sends each phone one small `screen` object; both sides always send their whole state, so a reload just works.
- `public/js/roomcam.js` turns webcam frames into joints inside the page and drops the frame.
- Characters are sculpted in code (`core/heroes.js`, `core/sdf.js`) and all sound is synthesised (`core/audio.js`). Everything is original. Keep it that way.
- Look: Overwatch and Fortnite level of finish, chunky, saturated, exaggerated. The owner judges by eye, so look at screenshots before calling something done.
