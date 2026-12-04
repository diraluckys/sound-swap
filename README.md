# sound-swap

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/diraluckys/sound-swap/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/diraluckys/sound-swap/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Sound Swap: a complete, original word game that plays offline in a desktop browser from its own files. A familiar saying had the first sounds of two words swapped — "ciece of pake" — and you type the two correct first letters to swap them back and recover the saying ("piece of cake"). Each round gives you a mixed-up saying and a clue to what it means; 10 rounds, 30 seconds each, 3 lives, streaks that pay up to +125 a round, a hint that reveals the first letter for 50 points, and synthesized WebAudio sound. 46 hand-checked sayings across four difficulty tiers, every one a clean single-letter swap so every answer is exactly checkable. Built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
python3 -m http.server 8080 --directory out/game
```

Then open http://localhost:8080 — type the two letters (or tap them on the on-screen alphabet) and press SWAP! or Enter; H reveals a hint. Screenshots of the how-to, play, solved and game-over screens are in screenshots/.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xdgvaeje&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
