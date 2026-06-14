/* boosters.js — Per-level booster state derived from the chosen booster. */

class BoosterState {
  constructor(key) {
    this.key = key;
    this.def = BOOSTERS.find((b) => b.key === key);

    this.speedMultiplier = key === "speed" ? SPEED_BOOST_MULTIPLIER : 1;
    this.scoreMultiplier = key === "double" ? 2 : 1;

    // Shield: one absorb per level.
    this.shieldAvailable = key === "shield";

    // Magnet: collects stars within 2 tiles for the whole level.
    this.magnetActive = key === "magnet";
    this.magnetRange = TILE * 2;

    // Freeze: usable once via Space / button.
    this.hasFreeze = key === "freeze";
    this.freezeUsed = false;
  }

  // Returns true if the hit is absorbed by the shield (and consumes it).
  absorbHit() {
    if (this.shieldAvailable) {
      this.shieldAvailable = false;
      return true;
    }
    return false;
  }

  // Returns true if freeze was successfully triggered this call.
  useFreeze() {
    if (this.hasFreeze && !this.freezeUsed) {
      this.freezeUsed = true;
      return true;
    }
    return false;
  }
}
