# Twinlight Harbor — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/y08092369-ux/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/y08092369-ux/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two near-identical pictures, side by side. Nine sneaky changes hide in
each pair — a moon that fills in, a cat that wanders off, a golden apple
that turns red. Tap a change on **either** picture to ring it in green on
both, and clear all three hand-painted scenes: a lantern-lit harbor at
dusk, a fireworks night market, and a morning garden with tea and ducks.

![Lantern Harbor mid-game: four differences ringed, five left to find](screenshots/1-harbor.jpg)

## How to play

| Action | Input |
| --- | --- |
| Ring a difference | Click / tap it on either picture |
| Hint (3 per scene) | 💡 button or `H` — a pulsing ring circles one hiding change |
| Keyboard play | Arrow keys move the crosshair, `Tab` switches picture, `Enter` marks |
| Restart scene | ↻ button or `R` |
| Scene list | ☰ button or `Esc` |
| Mute | 🔊 button or `M` |

- The big counter up top always says how many differences **remain**.
- A find scores 100 points, more in a combo streak. A wrong tap costs
  30 points and adds 5 seconds to the clock; a hint costs 50.
- Finish a scene to unlock the next and earn up to ★★★ for speed,
  accuracy and few hints. Stars and unlocks are saved between visits.

## How it's built

Every scene is painted twice from the same canvas code in
`game/src/scenes.js`: the left picture with no variants, the right with
each difference switched on — objects removed, recoloured, added or
changed. A difference's hit-test circle is exactly where its painter
draws the changing element, so what you see is what you tap. There are
no image files, fonts or network requests; all art is procedural canvas
drawing and all sound is synthesized WebAudio.

- `game/src/scenes.js` — the three scenes and their 27 differences
- `game/src/game.js` — rules: finds, score, mistakes, hints, stars
- `game/src/render.js` — the paired pictures, rings, HUD and screens
- `game/src/audio.js` — chimes, buzzes and the win fanfare
- `game/src/main.js` — boot, pointer/keyboard input, the frame loop
- `game/src/shots.js` — the `?shot=harbor|festival|garden|win` scenes
  behind `screenshots/`

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```
