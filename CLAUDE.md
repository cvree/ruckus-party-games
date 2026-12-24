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
- All waiting goes through `S.wait` / `S.until` / `S.after`, which follow game time. Do not use `setTimeout` for game logic.
- `public/js/phone.js` is the controller. The TV sends each phone one small `screen` object; both sides always send their whole state, so a reload just works.
- `public/js/roomcam.js` turns webcam frames into joints inside the page and drops the frame.
- Characters are sculpted in code (`core/heroes.js`, `core/sdf.js`) and all sound is synthesised (`core/audio.js`). Everything is original. Keep it that way.
- Look: Overwatch and Fortnite level of finish, chunky, saturated, exaggerated. The owner judges by eye, so look at screenshots before calling something done.
