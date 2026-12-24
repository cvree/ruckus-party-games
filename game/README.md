# RuckUs, the playable game

## Play it on a TV, no laptop

Open **https://cvree.github.io/ruckus-party-games/** on an iPhone.

1. Tap **Put it on the TV**. Swipe down from the top right corner, tap Screen Mirroring and pick the TV. Come back and turn the phone sideways.
2. Friends scan the code on the TV with their own phones, or open the same address and type the four letters.
3. Tap **Start**. Robots fill the empty seats, so it also works alone.

The phone on the TV is also a controller: drag anywhere to move. Everything on its screen is on the TV, so it never gets a secret role when friends are playing. If it is a spare phone, tap "Playing on this phone" to make it just the screen.

A Roku needs AirPlay: Settings, Apple AirPlay and HomeKit, AirPlay on, same Wi-Fi as the phone. [Roku lists the models that have it](https://support.roku.com/article/360057488733). Android phones can use the phone's own cast or Smart View button instead.

Adding the page to the iPhone's Home Screen hides Safari's bars, so the picture is bigger.

## How friends connect

There is no RuckUs server. The website is plain files on GitHub Pages. Phones find each other through public [nostr](https://github.com/dmotz/trystero) relays, using messages encrypted with the party code, then talk directly to the console phone (WebRTC). If a network will not let two phones talk directly, the same messages go through two public MQTT brokers (EMQX and HiveMQ) instead, which feels a little slower.

Only names, characters and button presses travel. They are encrypted with a key made from the four letters, which keeps out passers-by but not somebody determined. These relays are free public services with no promises, so a serious release should run its own.

## Run it from a laptop

Needs [Node.js](https://nodejs.org) 18 or newer. Run `npm install` and `npm start` in this folder, then open http://localhost:4321 in Chrome or Edge. This also works without internet, because the laptop passes the messages itself. If phones cannot connect, allow Node.js through the laptop's firewall. `PORT` changes the port and `PUBLIC_URL` the address in the code.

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

Room Cam is only offered on a laptop for now: its webcam or a USB camera.

## What has and has not been tested

Tested: whole parties with robots, simulated phones joining with no server, reload, late joining, a sleeping phone, and Room Cam with a prepared video clip. `.github/workflows/live-check.yml` plays the live site in Chrome's and Safari's engines after each release.
Not tested: real phones, a real Roku or AirPlay, delay between phone and TV, frame rate on real graphics hardware, or real people.

## Third-party code

three.js (MIT), MediaPipe Tasks Vision and its pose model (Apache 2.0), Trystero (MIT), qrcode-generator (MIT), Bowlby One and Rubik fonts (SIL OFL). Licences for three.js and MediaPipe are next to the code in `public/vendor/`.
