# RuckUs, the playable game

Needs [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm start
```

1. Open http://localhost:4321 on the laptop that is plugged into the TV. Use Chrome or Edge, and press Full screen.
2. Phones on the same Wi-Fi scan the code on the TV. No app and no account.
3. Press Start. Robots fill the empty seats, so it also works with one person.

If phones cannot connect, the laptop's firewall is the usual reason: allow Node.js on private networks. `PORT=8080 npm start` changes the port. `PUBLIC_URL=https://...` changes the address in the code.

## The four games

| Game | What happens | Keyboard |
|---|---|---|
| Who's Tilting? | Everyone tilts one tray to roll Gerald the meatball into bells. One person is secretly sabotaging it. Vote, then see the evidence. | mouse or WASD |
| One Pie Each | Two people dodge. Everyone else picks a side, then throws. | A D S, or aim and click |
| Prove It | Boast about how much crockery you can balance until someone says prove it. | 1 2 space, then A D |
| The Last Cushion | Shove everyone off a sinking couch while a vacuum tries to eat you. The fallen choose what happens next. | WASD or mouse, space |

"Play now" runs all of them as one party of about five minutes, with a scoreboard, a finale and a title for everybody.

## Room Cam

Press Room Cam on the title screen and allow the camera. Your character copies you, and in One Pie Each you dodge with your body. Two people in view control both dodgers. Frames are read inside the page, turned into joints and thrown away. Nothing is recorded or sent. MediaPipe's own usage logger is switched off in the bundled copy.

Using a phone as the camera needs a secure (https) address, so for now Room Cam uses the laptop's webcam or a USB camera.

## What has and has not been tested

Tested: whole parties with robots, three simulated phones with reload and late joining, and Room Cam with a prepared video clip.
Not tested: real phones, a real TV, frame rate on real graphics hardware, or real people.

## Third-party code

three.js (MIT), MediaPipe Tasks Vision and its pose model (Apache 2.0), qrcode-generator (MIT), Bowlby One and Rubik fonts (SIL OFL). Licences for three.js and MediaPipe are next to the code in `public/vendor/`.
