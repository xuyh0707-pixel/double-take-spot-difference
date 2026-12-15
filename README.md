# Double Take — a spot-the-difference game

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xuyh0707-pixel/double-take-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xuyh0707-pixel/double-take-spot-difference/reward.svg)

Entered in the make.fun bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

An original spot-the-difference game built for the make.fun free bounty
($100 in USDC, 50 places paid, opens 2026-12-15 12:00 CST,
closes 2026-12-16 12:00 CST).

## How to play

Open `game/index.html` in desktop Chrome. It plays offline from its own
files — no network requests, no build step, no image assets: every scene
is one cozy picture-book illustration drawn on canvas in code — warm
brown outlines, soft pastel fills, contact shadows and paper grain, so
nothing looks pasted on.

- Two pictures side by side: **Original** and **Changed**. Click a
  difference on **either** picture to mark it on both.
- **5 cozy picture-book scenes**, each with a cute character — a big-eyed bow-wearing
  café cat, a snowman and penguin, a crab and seagull, a bunny and duck,
  an owl and a sleeping library cat — **7 differences each, 35 in total**.
- A big **“still hiding” counter** with pips always shows how many
  differences remain; found spots pop in with a mint ring, dashed pink inner ring, star badge
  and sparkle burst on both pictures.
- Score for every find, with a **🔥 streak bonus** for consecutive finds
  and floating +points. A wrong click flashes a red ✘, shakes the
  board, costs **+5 seconds and −25 points** and breaks the streak.
- **3 hints** per game (button or **H**): a golden pulse rings the spot
  on both pictures and names the region, for −50 points.
- The scenes are alive: heart-shaped tea steam, falling snow, chimney smoke,
  drifting clouds, rolling waves, butterflies and floating “z”s —
  animated in sync on both
  boards so the only differences are the seven deliberate ones.
- Title/start screen, timer, mistake counter, progress bar and scene
  dots in the HUD; finishing a scene pays a time-and-hints bonus with
  confetti and a ★ rating. Clear all five scenes for a final rank up
  to **Eagle Eye**.
- **R** restarts the scene, **M** mutes; sounds are synthesised with
  WebAudio (find chimes, wrong buzz, hint, win fanfare). Mouse or touch.

## Layout

| Path | What it is |
| --- | --- |
| `main.ts` | The hand-in program: copies `game/` + `screenshots/` to the output dir and writes `dossier.json` (Node 22, standard library only) |
| `vendor/makefun-game.ts` | The make.fun kit's dossier library, copied unchanged |
| `game/index.html` | The playable game page |
| `game/style.css` | Page styles |
| `game/src/main.js` | All game code (5 canvas scenes, 35 differences, scoring, hints, sounds) |
| `screenshots/` | 4 real renders of the game's own code |
| `TRANSCRIPTS.md` | Notes on the AI coding session that built it |

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Play-test locally

```sh
node serve.ts            # serves game/ on http://localhost:8080
# or: python3 -m http.server 8080 --directory game
```

MIT — see `LICENSE`. All art, sound and names are original.
