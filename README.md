# Lentera Pelabuhan Tua — point-and-click: 3 hotspots, dialogue, 2-item inventory, lantern-lighting win

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/breejosua09/point-and-click-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/breejosua09/point-and-click-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click game for the make.fun bounty
**best-point-and-click-game-20261206-2000**. Built for make.fun — referral `dt03mapj`.

## The game

Night falls on an old Indonesian harbour. The lighthouse lamp is dark, and
the fishing boats need its light to come home. You are **Nara**, the young
lighthouse keeper. Light the lantern — but the oil is gone, the oil box is
locked, and only the old fisherman **Pak Darma** knows where the key is.

**What is in the game**

- A painted night-harbour scene: starry sky, crescent moon, moonlit sea, a
  stone lighthouse, a wooden jetty and a fishing boat — all drawn in code,
  no borrowed art.
- **3 hotspots** that look usable (pulsing gold rings + labels): the
  lighthouse lantern, the old wooden chest, the fishing boat.
- **Dialogue**: one line always on screen. Pak Darma *remembers* what you
  did — his lines change after you find the key, after he hands you the oil,
  and after the lantern is lit.
- **Inventory strip with 2 objects**: Brass Key (from the chest) and Lantern
  Oil (from Pak Darma). Click an item to select it, then click the lantern
  to use it.
- **A real puzzle with a win**: chest → key → fisherman → oil → select oil
  → light the lantern. Wrong uses are answered in-story, never with a dead
  end. Win banner: *LENTERA MENYALA!*
- Synthesised WebAudio sounds (click, key chime, splash, lantern ignition,
  win arpeggio) — zero audio files, zero network requests.
- Mouse + keyboard: `1/2/3` activate hotspots, `Q/W` select inventory,
  `M` mute, `R` restart.

## Play it

Serve `game/` with any static server and open `game/index.html`, for
example `node serve.ts` if present, or `python3 -m http.server` inside
`game/`. It runs offline in desktop Chrome from its own files only.

Deterministic screenshot states (used for `screenshots/`):

- `?shot=start` — opening scene, intro line
- `?shot=dialog` — Pak Darma hands over the oil
- `?shot=inventory` — both items collected, oil selected
- `?shot=win` — the lantern lit, win banner

## Structure

| File | Job |
| --- | --- |
| `game/index.html` | Page shell, canvas 1280×720, script load order |
| `game/src/state.js` | Game state, fixed star field, reset |
| `game/src/audio.js` | WebAudio SFX, synthesised |
| `game/src/scene.js` | Painted scene: sky, sea, lighthouse, boat, jetty, chest |
| `game/src/characters.js` | Nara and Pak Darma, drawn by silhouette |
| `game/src/hotspots.js` | The 3 hotspots: hit-testing, rings, labels, hints |
| `game/src/dialogue.js` | Dialogue lines, NPC memory, puzzle logic, win |
| `game/src/inventory.js` | Inventory strip: 2 slots, select-to-use |
| `game/src/main.js` | Bootstrap, input, render loop, `?shot=` states |
| `main.ts` | Hand-in program: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | Kit library, unchanged |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
