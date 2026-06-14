/* movement.js — Shared grid-based movement used by Pacman and ghosts.
 *
 * Actors carry a pixel-center position {x,y} and an integer direction {x,y}.
 * Movement works for ANY speed (including fractional): an actor always advances
 * toward the next tile center and snaps exactly onto it on arrival, so turning
 * decisions can be made cleanly whenever an actor sits on a tile center.
 */

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  none: { x: 0, y: 0 },
};

const EPS = 1e-6;

// Distance of a coordinate past the previous tile center, in [0, TILE).
function localOffset(coord) {
  return (((coord - TILE / 2) % TILE) + TILE) % TILE;
}

function isCentered(actor) {
  return localOffset(actor.x) < EPS && localOffset(actor.y) < EPS;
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

// Pixels until the actor reaches the next tile center along its direction.
function distToNextCenter(actor) {
  const d = actor.dir;
  if (d.x > 0) { const l = localOffset(actor.x); return l < EPS ? TILE : TILE - l; }
  if (d.x < 0) { const l = localOffset(actor.x); return l < EPS ? TILE : l; }
  if (d.y > 0) { const l = localOffset(actor.y); return l < EPS ? TILE : TILE - l; }
  if (d.y < 0) { const l = localOffset(actor.y); return l < EPS ? TILE : l; }
  return 0;
}

// Snap the moving axis exactly onto the nearest tile center (kills float drift).
function snapToCenter(actor) {
  if (actor.dir.x !== 0) {
    actor.x = TILE / 2 + Math.round((actor.x - TILE / 2) / TILE) * TILE;
  } else if (actor.dir.y !== 0) {
    actor.y = TILE / 2 + Math.round((actor.y - TILE / 2) / TILE) * TILE;
  }
}

function wrapTunnel(actor) {
  const w = MAZE_COLS * TILE;
  if (actor.x < 0) actor.x += w;
  else if (actor.x >= w) actor.x -= w;
}

/*
 * Advance an actor by `speed` pixels. `decide(actor)` is invoked whenever the
 * actor sits on a tile center and is responsible for setting actor.dir (it may
 * set DIRS.none to stop). Movement is blocked by walls.
 */
function stepActor(actor, speed, decide) {
  let remaining = speed;
  let guard = 0;
  while (remaining > EPS && guard++ < 10000) {
    if (isCentered(actor)) {
      decide(actor);
      const next = tileInDir(actor, actor.dir);
      if ((actor.dir.x !== 0 || actor.dir.y !== 0) && isWall(next.col, next.row)) {
        actor.dir = DIRS.none;
      }
    }
    if (actor.dir.x === 0 && actor.dir.y === 0) return;

    const dist = distToNextCenter(actor);
    const step = Math.min(remaining, dist);
    actor.x += actor.dir.x * step;
    actor.y += actor.dir.y * step;
    remaining -= step;

    if (step >= dist - EPS) {
      snapToCenter(actor); // arrived at a tile center
      wrapTunnel(actor);
    } else {
      wrapTunnel(actor);
      break; // ran out of movement mid-tile
    }
  }
}

function dirsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}
