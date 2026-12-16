# spot-the-difference-reef

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/websitedesignidn-dot/spot-the-difference-reef/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/websitedesignidn-dot/spot-the-difference-reef/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Reef of Two Tides** — a spot-the-difference game set in a glowing coral
reef observatory. Two near-identical reef pictures sit side by side; eight
differences hide in each of three scenes (Coral Reef, Kelp Cathedral, The
Sunken Bell). Click a difference in either picture to ring it in gold.
Wrong clicks cost five seconds, hints paint a pulsing pink ring, combos
reward fast finds, and the tide clock never stops. Every creature — turtle,
octopus, jellyfish, seahorse — is drawn in code on a canvas; there are no
image files and the game makes no network requests.

Controls: mouse or touch to click · H hint · R restart · M sound ·
Esc pause · arrow keys + Space to play by keyboard · Tab swaps panel.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand in the entry (copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
