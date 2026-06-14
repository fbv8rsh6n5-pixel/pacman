/* config.js — Game constants, level definitions and booster catalog. */

const TILE = 24; // pixel size of a single maze tile

// Base scoring (before any multiplier)
const SCORE = {
  star: 10,
  planet: 50,
  ghost: 200,
};

// Power mode / freeze durations (milliseconds)
const POWER_MODE_MS = 5000;
const FREEZE_MS = 3000;

const START_LIVES = 3;

// Per-level configuration.
const LEVELS = {
  1: {
    id: 1,
    name: "Level 1",
    subtitle: "Stars Only",
    ghostSpeed: 1, // slowest
    pacmanSpeed: 2,
    hasPlanets: false,
    hasBlackHoles: false,
    hasPowerMode: false,
    planetCount: 0,
    blackHoleCount: 0,
  },
  2: {
    id: 2,
    name: "Level 2",
    subtitle: "Stars + Planets",
    ghostSpeed: 1.25, // medium
    pacmanSpeed: 2,
    hasPlanets: true,
    hasBlackHoles: false,
    hasPowerMode: true,
    planetCount: 5,
    blackHoleCount: 0,
  },
  3: {
    id: 3,
    name: "Level 3",
    subtitle: "Stars + Planets + Black Holes",
    ghostSpeed: 1.5, // fastest
    pacmanSpeed: 2,
    hasPlanets: true,
    hasBlackHoles: true,
    hasPowerMode: true,
    planetCount: 5,
    blackHoleCount: 5,
  },
};

// Booster catalog. `key` is the internal id used throughout the game.
const BOOSTERS = [
  {
    key: "speed",
    name: "Speed Boost",
    icon: "⚡",
    description: "Pacman moves faster for the whole level.",
  },
  {
    key: "shield",
    name: "Shield",
    icon: "🛡️",
    description: "Absorbs one ghost hit. Consumed after use.",
  },
  {
    key: "magnet",
    name: "Magnet",
    icon: "🧲",
    description: "Auto-collects stars within 2 tiles.",
  },
  {
    key: "freeze",
    name: "Freeze",
    icon: "❄️",
    description: "Press Space (or button) to freeze ghosts 3s. Once per level.",
  },
  {
    key: "double",
    name: "Double Score",
    icon: "✖️2",
    description: "Doubles every point earned this level.",
  },
];

const GHOST_COLORS = ["#ff4d6d", "#ff9f1c", "#4cc9f0", "#b5179e"];
// Keeps the boosted speed an integer (2 * 1.5 = 3) so grid alignment holds.
const SPEED_BOOST_MULTIPLIER = 1.5;
