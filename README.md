# solstice-table

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/banken07/solstice-table/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/banken07/solstice-table/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**SOLSTICE TABLE — Duel of the Four Seasons.** A bright, complete card game:
twelve months, one table, and Madame Equinox dealing the year against you.
Strike with the season in power (+2), guard against her face-up intent,
chain three cards of one season for a Harmony Bloom, and bring her to
0 health before February ends — or finish the year standing taller.

- 46-card deck: four seasons × ranks 1–10 (Guard / Strike / Grand with a
  season gift), 4 wild Solstice, 2 shield-shattering Eclipse
- Sunlight energy that grows each season, telegraphed enemy intent,
  three difficulties, seeded reproducible matches
- Keyboard + mouse, synthesized sound, seasonal particle sky, hand-drawn
  SVG portraits — no network, no assets, no libraries

## Run it

```sh
# play in a desktop browser (any static server, or open the file directly)
python3 -m http.server 8000 --directory game
# then visit http://localhost:8000

# or hand it in the make.fun way: copies game/ + screenshots/ and
# writes dossier.json into MAKEFUN_OUTPUT_DIR (default /output)
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

Keys: `1`–`8` select a card, `Enter` plays it, `E` ends the turn,
`H` help, `M` sound, `R` rematch. Add `?seed=your-word` for a
reproducible match.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
