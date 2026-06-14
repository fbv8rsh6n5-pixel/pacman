# 🌌 Cosmic Pacman

A modern, space-themed Pacman game that runs in the browser and works on both
desktop and mobile. Built with plain **HTML + CSS + JavaScript** and a
Canvas-rendered game loop — no build step, no dependencies.

## ✨ Features

- **3 independent levels**
  - **Level 1** — Stars only, slowest ghosts.
  - **Level 2** — Stars + planets, power mode, medium ghosts.
  - **Level 3** — Stars + planets + swirling black-hole hazards, fastest ghosts.
- **Booster selection before every level** — pick exactly one:
  - ⚡ **Speed Boost** — Pacman moves faster the whole level.
  - 🛡️ **Shield** — absorbs one ghost hit, then is consumed.
  - 🧲 **Magnet** — auto-collects stars within 2 tiles.
  - ❄️ **Freeze** — press **Space** (or the on-screen button) to freeze ghosts
    for 3 seconds, once per level.
  - ✖️2 **Double Score** — doubles every point earned that level.
- **Power mode** — eat a planet to make ghosts vulnerable for 5 seconds and eat
  them for 200 points each.
- **Lives & scoring** reset to 3 lives / 0 score at the start of every level.
- **Desktop + mobile controls** — Arrow keys, WASD, or on-screen D-pad.
- Polished space visuals: glowing stars, ringed planets, animated black holes,
  distinct colored ghosts, and an animated Pacman.

## 🎮 Controls

| Action | Desktop | Mobile |
|---|---|---|
| Move | Arrow keys / WASD | On-screen D-pad |
| Freeze (if selected) | Spacebar | ❄️ button |

## 🕹️ Game Flow

```
Start Screen → Level Selection → Booster Selection → Gameplay → Result → Level Selection
```

The game never auto-advances. After completing or losing a level you always
return to the level selection screen.

## 🚀 Run Locally

Because the game is fully static, just open `index.html` in a browser, or serve
the folder with any static server:

```bash
# Option 1: open directly
open index.html

# Option 2: any static server (example with Python)
python3 -m http.server 8000
# then visit http://localhost:8000
```

> Tip: you can deep-link straight into a game with
> `index.html#play=<level>,<booster>` — e.g. `#play=3,freeze`.

## ☁️ Deploy to Vercel

This is a zero-config static site.

1. Push the project to GitHub.
2. In Vercel, **Add New Project** → import the repository.
3. Framework Preset: **Other** (no build command, output directory = root).
4. Deploy. That's it.

Or with the CLI:

```bash
npm i -g vercel
vercel
```

## 📁 Project Structure

```
pacman/
├── index.html
├── vercel.json
├── styles/
│   └── style.css
└── src/
    ├── config.js      # constants, level + booster definitions
    ├── maze.js        # maze layout, geometry, collectible generation
    ├── movement.js    # shared grid-based movement engine
    ├── input.js       # keyboard + mobile input
    ├── player.js      # Pacman entity
    ├── ghosts.js      # ghost AI (chase / frightened / eaten)
    ├── boosters.js    # per-level booster state
    ├── collisions.js  # collision + pickup helpers
    ├── ui.js          # screen switching + HUD
    ├── game.js        # game state, loop and rendering
    └── main.js        # app entry / screen flow wiring
```
