/* main.js — App entry point: wires screens, flow and the game instance. */

(function () {
  let selectedLevel = null;
  let game = null;

  function init() {
    Input.init();

    const canvas = document.getElementById("game-canvas");
    game = new Game(canvas, onLevelEnd);

    // Start screen -> level selection
    document.getElementById("btn-start").addEventListener("click", () => {
      UI.showScreen("screen-levels");
    });

    // Level buttons -> booster selection
    document.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedLevel = Number(btn.dataset.level);
        UI.showScreen("screen-boosters");
      });
    });

    // Booster cards -> start the selected level
    UI.buildBoosters((boosterKey) => {
      UI.showScreen("screen-game");
      game.start(selectedLevel, boosterKey);
      UI.prepareGame(game);
    });

    // Back buttons
    document.getElementById("btn-levels-back").addEventListener("click", () => {
      UI.showScreen("screen-start");
    });
    document.getElementById("btn-boosters-back").addEventListener("click", () => {
      UI.showScreen("screen-levels");
    });
    document.getElementById("btn-quit").addEventListener("click", () => {
      game.stop();
      UI.showScreen("screen-levels");
    });

    // Pause / continue
    document.getElementById("btn-pause").addEventListener("click", () => game.togglePause());
    document.getElementById("btn-continue").addEventListener("click", () => game.togglePause());
    document.getElementById("btn-pause-quit").addEventListener("click", () => {
      game.stop();
      UI.showScreen("screen-levels");
    });

    // Result -> level selection
    document.getElementById("btn-result-back").addEventListener("click", () => {
      UI.showScreen("screen-levels");
    });

    // Optional deeplink: #play=<level>,<boosterKey> jumps straight into a game.
    const m = /play=(\d),(\w+)/.exec(location.hash);
    if (m) {
      selectedLevel = Number(m[1]);
      UI.showScreen("screen-game");
      game.start(selectedLevel, m[2]);
      UI.prepareGame(game);
    }
  }

  function onLevelEnd(result) {
    // Per spec: never auto-advance. Show result, then return to level select.
    UI.showResult(result);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
