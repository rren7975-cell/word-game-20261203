# Word Fusion — fuse two words into one

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rren7975-cell/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rren7975-cell/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

## The game

**Word Fusion** is a 90-second word game with one twist: you don't spell words
from letters — you **fuse two whole words into one real compound word**.
Click two tiles on the tray; if they make a real word, they fuse and you score.
`SUN + FLOWER = SUNFLOWER`, `KEY + BOARD = KEYBOARD`, `RAIN + BOW = RAINBOW`.

The catch is that **order matters**: `SUN + FLOWER` works, `FLOWER + SUN` does
not. Chain fusions without a miss for bonus points, and spend your 3 hints and
3 shuffles wisely when the tray looks dead. The tray always holds at least one
valid fusion, and every fused word drops two fresh tiles in.

## How to play

- **Mouse:** click two word tiles to try fusing them. Click a selected tile again to unselect it.
- **Keys:** `1–8` pick a tile, `H` hint, `S` shuffle, `R` restart, `Enter` start / play again, `Esc` back to how-to-play.
- **Scoring:** 10 points per letter of the fused word, plus 10 bonus points per step of your current chain.

## Run it

No install, no network — plain static files. Serve `game/` and open it:

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots live in `screenshots/` (how-to-play, mid-round, a fusion landing,
and the end of a round). `main.ts` hands the game in by copying `game/` and
`screenshots/` to `/output` and writing `/output/dossier.json`.

## License

MIT — see `LICENSE`.
