/* movement.js — Shared grid-based movement used by Pacman and ghosts.
 *
 * Actors carry a pixel-center position {x,y} and an integer direction
 * {x,y}. Because speeds are integers and we sub-step by 1px, actors always
 * land exactly on tile centers (col*TILE + TILE/2), so turning decisions can
 * be made cleanly only when an actor is centered on a tile.
 */

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  none: { x: 0, y: 0 },
};

function isCentered(actor) {
  return (
    Math.abs(((actor.x - TILE / 2) % TILE + TILE) % TILE) < 0.001 &&
    Math.abs(((actor.y - TILE / 2) % TILE + TILE) % TILE) < 0.001
  );
}

function currentTile(actor) {
  return {
    col: Math.round((actor.x - TILE / 2) / TILE),
    row: Math.round((actor.y - TILE / 2) / TILE),
  };
}

function tileInDir(actor, dir) {
  const t = currentTile(actor);
  return { col: t.col + dir.x, row: t.row + dir.y };
}

function wrapTunnel(actor) {
  const w = MAZE_COLS * TILE;
  if (actor.x < 0) actor.x += w;
  else if (actor.x >= w) actor.x -= w;
}

/*
 * Advance an actor by `speed` pixels. `decide(actor)` is invoked whenever the
 * actor sits exactly on a tile center, and is responsible for setting
 * actor.dir (it may set it to DIRS.none to stop). Movement is blocked by walls.
 */
function stepActor(actor, speed, decide) {
  let remaining = speed;
  while (remaining > 0) {
    if (isCentered(actor)) {
      decide(actor);
      const next = tileInDir(actor, actor.dir);
      if ((actor.dir.x !== 0 || actor.dir.y !== 0) && isWall(next.col, next.row)) {
        actor.dir = DIRS.none;
      }
    }
    if (actor.dir.x === 0 && actor.dir.y === 0) return;
    const move = Math.min(1, remaining);
    actor.x += actor.dir.x * move;
    actor.y += actor.dir.y * move;
    wrapTunnel(actor);
    remaining -= move;
  }
}

function dirsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}
