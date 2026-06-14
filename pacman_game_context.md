# Pacman Web Game - Project Context

## Project Overview

Build a modern web-based Pacman-style game.

The game must run in the browser and should be playable on both desktop and mobile devices.  
The main character is Pacman. The game uses a space-themed collectible system with stars, planets, ghosts, boosters, and black holes.

The game should be implemented as a clean, maintainable web project suitable for development in VS Code with Claude Code.

---

## Core Gameplay Requirements

### Player Controls

Pacman must be controllable with:

- Arrow keys
- WASD keys
- Mobile on-screen directional buttons

The game should work properly on desktop and mobile screens.

---

## Lives System

- The player has 3 lives.
- Lives reset to 3 every time a level starts.
- Lives are independent per play session.
- When Pacman collides with a normal ghost, he loses 1 life unless protected by Shield.
- When Pacman collides with a black hole in Level 3, he loses 1 life.
- If lives reach 0, the level ends and the player returns to the level selection screen.

---

## Level Selection System

The player must be able to choose which level to play.

Available levels:

- Level 1
- Level 2
- Level 3

Each level is independent.

Important rules:

- Do not automatically continue to the next level.
- After completing or losing a level, return to the level selection screen.
- The player can replay the same level or choose another level.
- Each level has its own separate score.
- Score resets to 0 when the selected level starts.

---

## Required Game Flow

The game flow must be:

```text
Start Screen → Level Selection → Booster Selection → Start Selected Level
```

Booster selection must appear every time the player starts a level.

---

# Levels

## Level 1

### Theme

Beginner level.

### Collectibles

- Stars only

### Scoring

- Star = 10 points

### Enemies

- 4 ghosts chase Pacman.
- Ghosts are the slowest in this level.

### Exclusions

Level 1 must NOT include:

- Planets
- Black holes
- Power mode

---

## Level 2

### Theme

Intermediate level.

### Collectibles

- Stars
- Planets

### Scoring

- Star = 10 points
- Planet = 50 points
- Eating vulnerable ghost = 200 points

### Power Mode

When Pacman collects a planet:

- Power mode activates for 5 seconds.
- During power mode, ghosts become vulnerable.
- Pacman can eat vulnerable ghosts.
- Each eaten ghost gives 200 points.
- After power mode ends, ghosts return to normal behavior.

### Enemies

- 4 ghosts chase Pacman.
- Ghosts are faster than Level 1.

### Exclusions

Level 2 must NOT include:

- Black holes

---

## Level 3

### Theme

Advanced level.

### Collectibles and Hazards

- Stars
- Planets
- Black holes

### Scoring

- Star = 10 points
- Planet = 50 points
- Eating vulnerable ghost = 200 points

### Power Mode

Same as Level 2:

- Planets activate power mode for 5 seconds.
- Ghosts become vulnerable during power mode.
- Pacman can eat vulnerable ghosts for 200 points each.

### Black Holes

Black holes are hazards.

Rules:

- Touching a black hole makes Pacman lose 1 life.
- Black holes must have a swirling vortex animation.
- Black holes should be visually dangerous and clearly different from planets and stars.

### Enemies

- 4 ghosts chase Pacman.
- Ghosts are the fastest in this level.

---

# Booster Selection

Before gameplay begins, the player must choose exactly one booster.

Booster selection must be shown every time a level starts.

## Available Boosters

### 1. Speed Boost

Effect:

- Increases Pacman speed for the whole level.

Implementation expectation:

- Pacman moves faster than default speed.
- Should not make the game uncontrollable.

---

### 2. Shield

Effect:

- Absorbs one ghost hit per level.

Rules:

- If Pacman touches a normal ghost while Shield is active, Pacman does not lose a life.
- Shield is then consumed.
- Shield only protects against one ghost hit.
- Shield does not need to protect against black holes unless explicitly implemented as an optional improvement.

---

### 3. Magnet

Effect:

- Automatically collects nearby stars within 2 tiles.

Rules:

- If a star is within 2 tiles of Pacman, it should be collected automatically.
- The player receives the normal star score.
- Magnet should affect stars only unless otherwise needed.
- Magnet should work throughout the selected level.

---

### 4. Freeze

Effect:

- Player can press Spacebar to freeze ghosts for 3 seconds.
- Can be used once per level.

Rules:

- Freeze is activated by pressing Spacebar.
- Ghosts stop moving for 3 seconds.
- After 3 seconds, ghosts continue chasing Pacman.
- Freeze can only be used once in the level.
- If the player presses Spacebar again after using it once, nothing should happen.

Mobile-friendly improvement:

- Add a mobile Freeze button when this booster is selected.

---

### 5. Double Score

Effect:

- Doubles all points earned in that level.

Rules:

- Star becomes 20 points instead of 10.
- Planet becomes 100 points instead of 50.
- Eating a vulnerable ghost becomes 400 points instead of 200.
- The score multiplier applies only to the current selected level.

---

# Scoring Rules

Each level has its own score.

When a level starts:

- Current score resets to 0.
- Lives reset to 3.
- Selected booster is applied.
- The game starts from the beginning of that level.

Expected base scores:

| Action | Base Points |
|---|---:|
| Collect star | 10 |
| Collect planet | 50 |
| Eat vulnerable ghost | 200 |

If Double Score is selected, all points are multiplied by 2.

---

# Level Completion

A level is completed when all required collectibles are collected.

Suggested completion logic:

- Level 1: complete when all stars are collected.
- Level 2: complete when all stars and planets are collected.
- Level 3: complete when all stars and planets are collected.

Black holes are hazards and should not be required for completion.

After level completion:

- Show a short result screen or message.
- Display the selected level and final score.
- Return to the level selection screen.
- Do not automatically start the next level.

---

# Ghost Behavior

Each level has 4 ghosts.

Ghosts should chase Pacman.

Speed should depend on level:

- Level 1: slowest
- Level 2: medium speed
- Level 3: fastest

During power mode:

- Ghosts become vulnerable.
- Vulnerable ghosts should look visually different.
- Pacman can eat vulnerable ghosts.
- Eaten ghosts should respawn or return to their start position.

During Freeze booster:

- Ghosts stop moving for 3 seconds.
- Freeze should pause ghost movement but not the entire game.

---

# UI Requirements

## Start Screen

Must include:

- Game title
- Start button

## Level Selection Screen

Must include:

- Level 1 button
- Level 2 button
- Level 3 button

Each button should clearly show what the level contains.

Example:

- Level 1: Stars Only
- Level 2: Stars + Planets
- Level 3: Stars + Planets + Black Holes

## Booster Selection Screen

Must show all boosters:

- Speed Boost
- Shield
- Magnet
- Freeze
- Double Score

Each booster should have:

- Name
- Short description
- Select button

After selecting a booster, the selected level should start.

## In-Game UI

Must show:

- Current level
- Current score
- Lives remaining
- Selected booster
- Power mode status if active
- Freeze availability if Freeze booster is selected
- Mobile control buttons

## Result Screen

After completing or losing a level, show:

- Level completed or game over message
- Final score
- Button to return to level selection

---

# Visual Style

The game should look like a modern, polished, space-themed Pacman game.

Suggested visual direction:

- Dark space background
- Stars as glowing collectibles
- Planets as larger colorful collectibles
- Black holes as animated swirling vortex hazards
- Ghosts with distinct colors
- Pacman should be clearly visible
- Smooth animations and clean UI

---

# Technical Expectations

Use a simple, maintainable browser-based architecture.

Preferred stack:

- HTML
- CSS
- JavaScript

Acceptable alternatives:

- Vite + JavaScript
- React, only if it does not overcomplicate the project
- Canvas-based rendering is preferred for gameplay

The project should include:

- Clear file structure
- Clean game state management
- Separate logic for:
  - Screens
  - Levels
  - Player movement
  - Ghost movement
  - Collision detection
  - Collectibles
  - Boosters
  - Scoring
  - Lives
  - Mobile controls

---

# Suggested File Structure

```text
pacman-space-game/
├── index.html
├── src/
│   ├── main.js
│   ├── game.js
│   ├── levels.js
│   ├── player.js
│   ├── ghosts.js
│   ├── boosters.js
│   ├── collisions.js
│   ├── ui.js
│   └── input.js
├── styles/
│   └── style.css
└── README.md
```

A simpler structure is also acceptable if the code remains clean and understandable.

---

# Important Implementation Rules

Do not ignore these:

1. The player must choose a level manually.
2. The game must not automatically advance to the next level.
3. Booster selection must appear every time a level starts.
4. Lives must reset to 3 at the start of every level.
5. Score must reset to 0 at the start of every selected level.
6. Each level must follow its own rules.
7. Level 1 must not contain planets or black holes.
8. Level 2 must not contain black holes.
9. Level 3 must contain black holes with swirling vortex animation.
10. The Freeze booster must be usable once per level.
11. The Shield booster must absorb one ghost hit.
12. The Magnet booster must collect nearby stars within 2 tiles.
13. Double Score must double all points for the selected level.
14. After completing or losing a level, return to the level selection screen.

---

# Development Request for Claude Code

Please build this game step by step.

First, create the project structure and implement the complete playable core loop:

```text
Start Screen → Level Selection → Booster Selection → Gameplay → Result Screen → Level Selection
```

Then implement the levels, boosters, scoring, lives, ghost behavior, power mode, black holes, mobile controls, and polished styling.

Prioritize a working playable version first, then improve visuals and animations.
