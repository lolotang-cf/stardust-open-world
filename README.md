# Stardust Vale — An Open-World Quest to Relight the Sky

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lolotang-cf/stardust-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lolotang-cf/stardust-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Entry for make.fun's "Make the best open world game"
($175, entries open 24–27 December 2026).

![Stardust Vale title vista over Emberwick village](screenshots/1-start.jpg)

## The game

The stars fell in the night, and the vale went dim. You are a traveller with a
lantern, and Elder Mira of Emberwick village needs your help: gather fallen
stardust from Sunmeadow, relight Gullwatch Lighthouse, climb snowbound
Frostpeak for frost shards, and carry the forged Star Heart north through the
pinewood to the Moonshrine.

Stardust Vale is a complete top-down open world in one browser page — no build
step, no downloads, no network. Everything is drawn in code on a canvas:
terrain, houses, the lighthouse, neighbours, sheep, weather of light.

- **A world to cross on foot** — 3840×2560 units of coast, meadow, pinewood,
  snowfield, desert, lake and stream, with dirt roads linking **11 landmarks**:
  Emberwick Village, Gullwatch Lighthouse, Wheatwind Mill, the Moonshrine,
  Frostpeak, Hermit Camp, Mirror Lake and its dock, Suncup Oasis, the Sunken
  Ruins and Sunmeadow.
- **A six-quest chain** with dialogue, a quest tracker, distance readout,
  edge-of-screen objective arrow, and a gold star on the minimap and big map.
- **Day and night** — dawn, noon, dusk and starlit dark roll over the vale;
  windows and lamps glow, fireflies rise, and the relit beacon sweeps the sea.
- **Things to find** — 36 hidden stardust, landmark discovery banners, seven
  neighbours with something to say, sheep, rabbits, butterflies and birds.
- **Feel** — smooth acceleration, sprint with stamina, click-to-walk, touch
  joystick, particles, floating counters, synthesized pad music, birdsong,
  crickets and quest chimes (WebAudio, no audio files).

![Exploring Sunmeadow mid-quest, minimap and tracker up](screenshots/2-explore.jpg)
![Dusk at Gullwatch Lighthouse as the beacon relights](screenshots/3-landmark.jpg)
![The Star Heart restored at the Moonshrine](screenshots/4-win.jpg)

## How to play

Serve the `game/` folder with any static server, or use the bundled one:

```sh
node serve.ts
# open http://localhost:8080
```

| Keys | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| Shift | Sprint (watch stamina) |
| E / Space / click | Talk and continue dialogue |
| Click the world | Walk there |
| M / Tab | Big map |
| N | Sound on / off |
| P / Esc | Pause |

Touch screens get a virtual joystick where your thumb lands. Follow the gold
star; the roads will take you everywhere the story needs.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config`, `random`, `terrain`, `landmarks`, `vegetation`, `characters`,
  `quests`, `world`, `input`, `audio`, `render`, `hud`, `shots`, `main`.
- `main.ts` — the make.fun hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `serve.ts` — a tiny static server for local play.
- `screenshots/` — the four entry screenshots, staged by `?shot=` scenes
  (`start`, `explore`, `landmark`, `win`; see `shots.json`).

## License

MIT — see [LICENSE](LICENSE).
