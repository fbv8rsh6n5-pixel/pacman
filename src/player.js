/* player.js — Pacman entity: movement + mouth animation state. */

class Player {
  constructor(speed) {
    const start = tileCenter(PACMAN_START.col, PACMAN_START.row);
    this.x = start.x;
    this.y = start.y;
    this.dir = DIRS.none;
    this.speed = speed;
    this.radius = TILE / 2 - 2;
    this.mouth = 0; // animation phase
    this.facing = DIRS.right;
  }

  reset() {
    const start = tileCenter(PACMAN_START.col, PACMAN_START.row);
    this.x = start.x;
    this.y = start.y;
    this.dir = DIRS.none;
    this.facing = DIRS.right;
  }

  update() {
    stepActor(this, this.speed, (actor) => {
      const req = Input.requestedDir;
      if (req) {
        const t = tileInDir(actor, req);
        if (!isWall(t.col, t.row)) {
          actor.dir = req;
        }
      }
    });

    if (this.dir.x !== 0 || this.dir.y !== 0) {
      this.facing = this.dir;
      this.mouth += 0.25;
    }
  }
}
