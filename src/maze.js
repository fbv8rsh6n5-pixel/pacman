/* maze.js — Maze layout, geometry helpers and collectible generation. */

// '#' = wall, '.' = path. Every row must be exactly the same width.
const MAZE_LAYOUT = [
  "###################",
  "#........#........#",
  "#.###.##.#.##.###.#",
  "#.................#",
  "#.###.#.###.#.###.#",
  "#.....#..#..#.....#",
  "#####.##.#.##.#####",
  "#####.#.....#.#####",
  "#####.#.###.#.#####",
  "#.....#.#.#.#.....#",
  "#.###.#.#.#.#.###.#",
  "#...........#.....#",
  "#.###.#.###.#.###.#",
  "#.....#.....#.....#",
  "#.###.#.###.#.###.#",
  "#.................#",
  "#.###.##.#.##.###.#",
  "#...#.........#...#",
  "###.#.#.###.#.#.###",
  "#.................#",
  "###################",
];

const MAZE_COLS = MAZE_LAYOUT[0].length;
const MAZE_ROWS = MAZE_LAYOUT.length;

// Sanity check: all rows equal length.
(function validateMaze() {
  for (let r = 0; r < MAZE_ROWS; r++) {
    if (MAZE_LAYOUT[r].length !== MAZE_COLS) {
      console.error(`Maze row ${r} has length ${MAZE_LAYOUT[r].length}, expected ${MAZE_COLS}`);
    }
  }
})();

function isWall(col, row) {
  if (row < 0 || row >= MAZE_ROWS) return true;
  // Horizontal wrap-around tunnels: out-of-bounds columns are not walls.
  if (col < 0 || col >= MAZE_COLS) return false;
  return MAZE_LAYOUT[row][col] === "#";
}

function isPath(col, row) {
  return col >= 0 && col < MAZE_COLS && row >= 0 && row < MAZE_ROWS &&
    MAZE_LAYOUT[row][col] === ".";
}

// Tile (col,row) -> pixel center.
function tileCenter(col, row) {
  return { x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 };
}

// Pixel position -> tile coordinates.
function pixelToTile(x, y) {
  return { col: Math.floor(x / TILE), row: Math.floor(y / TILE) };
}

// All path tiles in the maze.
function allPathTiles() {
  const tiles = [];
  for (let row = 0; row < MAZE_ROWS; row++) {
    for (let col = 0; col < MAZE_COLS; col++) {
      if (isPath(col, row)) tiles.push({ col, row });
    }
  }
  return tiles;
}

// Find the nearest path tile to a target coordinate (used to spread items out).
function nearestPathTile(targetCol, targetRow, taken) {
  let best = null;
  let bestDist = Infinity;
  for (const t of allPathTiles()) {
    const key = t.col + "," + t.row;
    if (taken && taken.has(key)) continue;
    const d = (t.col - targetCol) ** 2 + (t.row - targetRow) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }
  return best;
}

// Reference tiles used by the game for spawning.
const PACMAN_START = { col: 9, row: 17 };
const GHOST_SPAWNS = [
  { col: 8, row: 7 },
  { col: 9, row: 7 },
  { col: 10, row: 7 },
  { col: 9, row: 11 },
];

/*
 * Build the collectible/hazard set for a level.
 * Returns { stars:Set<key>, planets:Set<key>, blackHoles:Set<key>, tiles:Map }
 * where key is "col,row".
 */
function buildCollectibles(levelConfig) {
  const reserved = new Set();
  reserved.add(PACMAN_START.col + "," + PACMAN_START.row);
  for (const g of GHOST_SPAWNS) reserved.add(g.col + "," + g.row);

  const stars = new Set();
  const planets = new Set();
  const blackHoles = new Set();

  // Stars on every non-reserved path tile.
  for (const t of allPathTiles()) {
    const key = t.col + "," + t.row;
    if (reserved.has(key)) continue;
    stars.add(key);
  }

  const taken = new Set(reserved);

  // Planets: spread toward corners + center-top/bottom.
  if (levelConfig.hasPlanets && levelConfig.planetCount > 0) {
    const targets = [
      { c: 1, r: 1 },
      { c: MAZE_COLS - 2, r: 1 },
      { c: 1, r: MAZE_ROWS - 2 },
      { c: MAZE_COLS - 2, r: MAZE_ROWS - 2 },
      { c: 9, r: 3 },
    ];
    for (let i = 0; i < levelConfig.planetCount && i < targets.length; i++) {
      const tile = nearestPathTile(targets[i].c, targets[i].r, taken);
      if (!tile) continue;
      const key = tile.col + "," + tile.row;
      stars.delete(key); // a planet replaces the star on that tile
      planets.add(key);
      taken.add(key);
    }
  }

  // Black holes: interior hazard tiles.
  if (levelConfig.hasBlackHoles && levelConfig.blackHoleCount > 0) {
    const targets = [
      { c: 5, r: 5 },
      { c: 13, r: 5 },
      { c: 5, r: 13 },
      { c: 13, r: 13 },
      { c: 9, r: 9 },
    ];
    for (let i = 0; i < levelConfig.blackHoleCount && i < targets.length; i++) {
      const tile = nearestPathTile(targets[i].c, targets[i].r, taken);
      if (!tile) continue;
      const key = tile.col + "," + tile.row;
      stars.delete(key);
      blackHoles.add(key);
      taken.add(key);
    }
  }

  return { stars, planets, blackHoles };
}
