# Tom's Great Escape — Turkey Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/iwanr94/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/iwanr94/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Tom the turkey has 1,800 metres between him and Thanksgiving dinner — and a very determined farmer behind him. Run the farmyard, slip through the barn (hold ↓ by a hay bale to hide), survive the kitchen's glowing oven and the swinging carving knife, grab corn for points, and make it to the woods, free.

## How to play

- **SPACE / ↑ / click** — jump (over fences, pumpkins and ovens)
- **↓** — slide, and hide behind hay bales while the farmer loses ground
- **P** — pause, **R** — run again after being caught or escaping

Stumbles cost a life and let the farmer close in; corn pushes him back. Three lives, one finish line.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`game/` is plain static files (HTML + ES modules, no library, no network) that open in desktop Chrome. `main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
