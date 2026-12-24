# RuckUs, the playable game

## Play it on a TV, no laptop

Open **https://cvree.github.io/ruckus-party-games/** on an iPhone.

1. Tap **Put it on the TV**. Swipe down from the top right corner, tap Screen Mirroring and pick the TV. Come back and turn the phone sideways.
2. Friends scan the code on the TV with their own phones, or open the same address and type the four letters.
3. Tap **Start the party**. Robots fill the empty seats, so it also works alone.

The phone on the TV is also a controller: tilt it, or drag anywhere. Everything on its screen is on the TV, so it never gets a secret role when friends are playing. If it is a spare phone, tap "Playing on this phone" to make it just the screen.

A Roku needs AirPlay: Settings, Apple AirPlay and HomeKit, AirPlay on, same Wi-Fi as the phone. [Roku lists the models that have it](https://support.roku.com/article/360057488733). Android phones can use the phone's own cast or Smart View button instead.

Adding the page to the iPhone's Home Screen hides Safari's bars, so the picture is bigger.

## How friends connect

There is no RuckUs server. The website is plain files on GitHub Pages. Phones find each other through public [nostr](https://github.com/dmotz/trystero) relays, using messages encrypted with the party code, then talk directly to the console phone (WebRTC). If a network will not let two phones talk directly, the same messages go through two public MQTT brokers (EMQX and HiveMQ) instead, which feels a little slower.

Only names, characters and button presses travel. They are encrypted with a key made from the four letters, which keeps out passers-by but not somebody determined. These relays are free public services with no promises, so a serious release should run its own.

## Run it from a laptop

Needs [Node.js](https://nodejs.org) 18 or newer. Run `npm install` and `npm start` in this folder, then open http://localhost:4321 in Chrome or Edge. This also works without internet, because the laptop passes the messages itself. If phones cannot connect, allow Node.js through the laptop's firewall. `PORT` changes the port and `PUBLIC_URL` the address in the code.

## The six games

| Game | On the phone | What happens | Keyboard |
|---|---|---|---|
| Don't Drop Gerald | Tilt it like a tray | Roll your own meatball into as many bells as you can. | mouse or WASD |
| Sole Survivors | Turn it like a steering wheel, tap HOP | A downhill race in slippers. | A D, space |
| One Pie Each | Point it at the TV and tap THROW, or lean to dodge | Two people dodge, everyone else throws. | aim and click, or A D S |
| Lights Out | Point it like a torch | Hold your light on a moth to catch it. Gold ones are worth three. | mouse |
| Top Heavy | Lean it left and right | Balance a growing pile on your head. Last one upright wins. | A D or mouse |
| The Last Cushion | Tilt to run, tap SHOVE | Shove everyone off a sinking couch. The fallen drop pies. Double points. | WASD or mouse, space |

"Play now" runs all six as one party of about six minutes, with the scores between games and a finale.

**Scoring.** First to last in each game is worth 10, 8, 6, 5, 4, 3, 2, 1, and The Last Cushion is worth double. In One Pie Each a hit is worth 3, and the dodgers get 8 and 4. There is no betting and no voting.

**Motion.** An iPhone asks once for permission to read how it is being moved. Saying no is fine: every game also works by dragging a thumb, and "Use my thumb" switches at any time. "Re-centre" makes the way you hold the phone now the new middle. Nothing asks you to swing or shake the phone.

## Room Cam

Press Room Cam on the title screen and allow the camera. Your character copies you, and in One Pie Each you dodge with your body. Two people in view control both dodgers. Frames are read inside the page, turned into joints and thrown away. Nothing is recorded or sent. MediaPipe's own usage logger is switched off in the bundled copy.

Room Cam is only offered on a laptop for now: its webcam or a USB camera.

## What has and has not been tested

Tested: whole parties with robots, simulated phones that send real tilt readings, joining with no server, reload, late joining, a sleeping phone, and Room Cam with a prepared video clip. `.github/workflows/live-check.yml` plays the live site in Chrome's and Safari's engines after each release.
Not tested: the motion sensors of a real phone, a real Roku or AirPlay, delay between phone and TV, frame rate on real graphics hardware, or real people.

## Third-party code

three.js (MIT), MediaPipe Tasks Vision and its pose model (Apache 2.0), Trystero (MIT), qrcode-generator (MIT), Bowlby One and Rubik fonts (SIL OFL). Licences for three.js and MediaPipe are next to the code in `public/vendor/`.
