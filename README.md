# skypost-flight-game

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/Winter075/skypost-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/Winter075/skypost-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Skypost is an original little courier-flight game. You fly a single-engine mail plane over a low-poly coastline, thread golden drop rings, then bring the aircraft back to a short runway. Throttle buys speed, pitch trades speed for height, and fuel and hull damage make each sortie a small set of decisions.

The game is plain static files under `game/` with no build step and no network requests. Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. Controls: W/S pitch, A/D roll, Q/E throttle, Enter start or serve again, M mute.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The four screenshots in `screenshots/` are real renders from playing the game in Chrome; the first by name is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?ref=winter-2&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
