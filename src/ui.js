/* ui.js — Screen switching, HUD updates and dynamic UI building. */

const UI = {
  showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  },

  // Build the booster selection cards. onSelect(key) is called on click.
  buildBoosters(onSelect) {
    const container = document.getElementById("booster-list");
    container.innerHTML = "";
    for (const b of BOOSTERS) {
      const card = document.createElement("div");
      card.className = "booster-card";
      card.innerHTML = `
        <div class="booster-icon">${b.icon}</div>
        <div class="booster-name">${b.name}</div>
        <div class="booster-desc">${b.description}</div>
        <button class="btn select-btn">Select</button>`;
      card.querySelector(".select-btn").addEventListener("click", () => onSelect(b.key));
      container.appendChild(card);
    }
  },

  // Configure HUD + mobile controls for the chosen booster, then update once.
  prepareGame(game) {
    const freezeBtn = document.getElementById("btn-freeze");
    freezeBtn.style.display = game.booster.hasFreeze ? "flex" : "none";
    this.updateHUD(game);
  },

  updateHUD(game) {
    document.getElementById("hud-level").textContent = "Level " + game.levelId;
    document.getElementById("hud-score").textContent = game.score;

    const lives = document.getElementById("hud-lives");
    lives.textContent = "❤️".repeat(Math.max(0, game.lives));

    document.getElementById("hud-booster").textContent =
      game.booster.def.icon + " " + game.booster.def.name;

    const power = document.getElementById("hud-power");
    if (game.powerTimer > 0) {
      power.style.display = "inline-block";
      power.textContent = "⚡ POWER " + Math.ceil(game.powerTimer / 1000) + "s";
    } else {
      power.style.display = "none";
    }

    const freeze = document.getElementById("hud-freeze");
    if (game.booster.hasFreeze) {
      freeze.style.display = "inline-block";
      freeze.textContent = game.booster.freezeUsed ? "❄️ Used" : "❄️ Ready (Space)";
    } else {
      freeze.style.display = "none";
    }
  },

  setPaused(paused) {
    const overlay = document.getElementById("pause-overlay");
    if (overlay) overlay.style.display = paused ? "flex" : "none";
    const btn = document.getElementById("btn-pause");
    if (btn) btn.textContent = paused ? "▶" : "⏸";
  },

  showResult(result) {
    this.showScreen("screen-result");
    document.getElementById("result-title").textContent = result.won
      ? "Level Complete! 🎉"
      : "Game Over 💀";
    document.getElementById("result-title").className = result.won ? "win" : "lose";
    document.getElementById("result-detail").textContent =
      "Level " + result.level + " — Final Score: " + result.score;
  },
};
