/* input.js — Keyboard + mobile touch input. Exposes a small Input object. */

const Input = {
  // Last requested direction (queued; consumed by the player).
  requestedDir: null,
  // Set true for one frame-read when the freeze key/button is pressed.
  freezePressed: false,

  _onFreeze: null, // optional callback set by the game
  _onPause: null, // optional callback set by the game

  setDirection(dir) {
    this.requestedDir = dir;
  },

  triggerFreeze() {
    this.freezePressed = true;
    if (this._onFreeze) this._onFreeze();
  },

  triggerPause() {
    if (this._onPause) this._onPause();
  },

  init() {
    window.addEventListener("keydown", (e) => {
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          this.setDirection({ x: 0, y: -1 });
          e.preventDefault();
          break;
        case "ArrowDown":
        case "s":
        case "S":
          this.setDirection({ x: 0, y: 1 });
          e.preventDefault();
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          this.setDirection({ x: -1, y: 0 });
          e.preventDefault();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          this.setDirection({ x: 1, y: 0 });
          e.preventDefault();
          break;
        case " ":
        case "Spacebar":
          this.triggerFreeze();
          e.preventDefault();
          break;
        case "p":
        case "P":
        case "Escape":
          this.triggerPause();
          e.preventDefault();
          break;
      }
    });

    // Mobile D-pad buttons.
    const dirMap = {
      "btn-up": { x: 0, y: -1 },
      "btn-down": { x: 0, y: 1 },
      "btn-left": { x: -1, y: 0 },
      "btn-right": { x: 1, y: 0 },
    };
    for (const [id, dir] of Object.entries(dirMap)) {
      const el = document.getElementById(id);
      if (!el) continue;
      const press = (e) => {
        e.preventDefault();
        this.setDirection(dir);
      };
      el.addEventListener("touchstart", press, { passive: false });
      el.addEventListener("mousedown", press);
    }

    const freezeBtn = document.getElementById("btn-freeze");
    if (freezeBtn) {
      const press = (e) => {
        e.preventDefault();
        this.triggerFreeze();
      };
      freezeBtn.addEventListener("touchstart", press, { passive: false });
      freezeBtn.addEventListener("mousedown", press);
    }
  },
};
