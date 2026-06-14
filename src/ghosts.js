/* ghosts.js — Ghost entities with chase / frightened / eaten behavior. */

function reverseDir(dir) {
  return { x: -dir.x, y: -dir.y };
}

class Ghost {
  constructor(index, spawnTile, color, speed) {
    this.index = index;
    this.spawnTile = spawnTile;
    this.color = color;
    this.baseSpeed = speed;
    this.state = "normal"; // normal | frightened | eaten
    this.reset();
  }

  reset() {
    const c = tileCenter(this.spawnTile.col, this.spawnTile.row);
    this.x = c.x;
    this.y = c.y;
    this.dir = DIRS.up;
    this.state = "normal";
  }

  respawn() {
    const c = tileCenter(this.spawnTile.col, this.spawnTile.row);
    this.x = c.x;
    this.y = c.y;
    this.dir = DIRS.up;
    this.state = "normal";
  }

  setFrightened(on) {
    if (this.state === "eaten") return; // eaten ghosts already going home
    this.state = on ? "frightened" : "normal";
  }

  get speed() {
    if (this.state === "frightened") return Math.max(1, this.baseSpeed - 1);
    return this.baseSpeed;
  }

  chooseDirection(playerTile) {
    const cur = currentTile(this);
    const back = reverseDir(this.dir);
    const candidates = [];
    for (const key of ["up", "down", "left", "right"]) {
      const dir = DIRS[key];
      if (dirsEqual(dir, back)) continue; // don't reverse
      const t = { col: cur.col + dir.x, row: cur.row + dir.y };
      if (!isWall(t.col, t.row)) candidates.push({ dir, t });
    }
    if (candidates.length === 0) {
      this.dir = back; // dead end: reverse
      return;
    }

    if (this.state === "frightened") {
      // Flee: pick the option that maximizes distance, with some randomness.
      candidates.sort((a, b) => dist(b.t, playerTile) - dist(a.t, playerTile));
      const pick = Math.random() < 0.5 ? candidates[0] : candidates[Math.floor(Math.random() * candidates.length)];
      this.dir = pick.dir;
    } else {
      // Chase: minimize distance to Pacman.
      candidates.sort((a, b) => dist(a.t, playerTile) - dist(b.t, playerTile));
      this.dir = candidates[0].dir;
    }
  }

  update(playerTile) {
    stepActor(this, this.speed, () => this.chooseDirection(playerTile));
  }
}

function dist(a, b) {
  return (a.col - b.col) ** 2 + (a.row - b.row) ** 2;
}

// Build the 4 ghosts for a level.
function createGhosts(levelConfig) {
  return GHOST_SPAWNS.map(
    (spawn, i) => new Ghost(i, spawn, GHOST_COLORS[i % GHOST_COLORS.length], levelConfig.ghostSpeed)
  );
}
