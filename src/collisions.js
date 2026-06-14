/* collisions.js — Distance helpers for collectible pickup and ghost contact. */

function pixelDistance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// Two actors are "touching" when their centers are within ~0.7 of a tile.
function actorsCollide(a, b) {
  return pixelDistance(a.x, a.y, b.x, b.y) < TILE * 0.7;
}

// Tile key helpers.
function tileKey(col, row) {
  return col + "," + row;
}

// Returns the key of the tile an actor currently occupies.
function occupiedKey(actor) {
  const t = currentTile(actor);
  return tileKey(t.col, t.row);
}
