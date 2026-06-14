/* game.js — Core game state, fixed-timestep loop and canvas rendering. */

const STEP_MS = 1000 / 60;

class Game {
  constructor(canvas, onEnd) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onEnd = onEnd; // called with { won, level, score }
    this.running = false;

    canvas.width = MAZE_COLS * TILE;
    canvas.height = MAZE_ROWS * TILE;
  }

  start(levelId, boosterKey) {
    this.config = LEVELS[levelId];
    this.levelId = levelId;
    this.booster = new BoosterState(boosterKey);

    this.score = 0;
    this.lives = START_LIVES;

    const items = buildCollectibles(this.config);
    this.stars = items.stars;
    this.planets = items.planets;
    this.blackHoles = items.blackHoles;

    this.player = new Player(this.config.pacmanSpeed * this.booster.speedMultiplier);
    this.ghosts = createGhosts(this.config);

    this.powerTimer = 0;
    this.freezeTimer = 0;
    this.invulnTimer = 0;
    this.elapsed = 0;

    Input.requestedDir = null;
    Input.freezePressed = false;
    Input._onPause = () => this.togglePause();

    this.running = true;
    this.paused = false;
    this.lastTs = performance.now();
    this.acc = 0;

    UI.updateHUD(this);
    UI.setPaused(false);
    requestAnimationFrame((ts) => this.loop(ts));
  }

  stop() {
    this.running = false;
    this.paused = false;
    UI.setPaused(false);
  }

  togglePause() {
    if (!this.running) return;
    this.paused = !this.paused;
    this.acc = 0; // drop any buffered time so we don't fast-forward on resume
    UI.setPaused(this.paused);
  }

  loop(ts) {
    if (!this.running) return;
    if (this.paused) {
      // Freeze simulation but keep the loop alive so we can resume cleanly.
      this.lastTs = ts;
      requestAnimationFrame((t) => this.loop(t));
      return;
    }
    let dt = ts - this.lastTs;
    this.lastTs = ts;
    if (dt > 100) dt = 100; // avoid spiral of death after tab switch
    this.acc += dt;
    while (this.acc >= STEP_MS) {
      this.fixedUpdate(STEP_MS);
      if (!this.running) return; // fixedUpdate may have ended the level
      this.acc -= STEP_MS;
    }
    this.elapsed = ts;
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  fixedUpdate(ms) {
    // --- Timers ---
    if (this.powerTimer > 0) this.powerTimer = Math.max(0, this.powerTimer - ms);
    if (this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - ms);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - ms);

    // --- Freeze booster ---
    if (Input.freezePressed) {
      Input.freezePressed = false;
      if (this.booster.useFreeze()) {
        this.freezeTimer = FREEZE_MS;
        UI.updateHUD(this);
      }
    }

    // --- Player movement ---
    this.player.update();

    // --- Magnet booster (collect nearby stars) ---
    if (this.booster.magnetActive) this.applyMagnet();

    // --- Collectible pickup on player's tile ---
    this.collectAtPlayer();

    // --- Ghost frightened state follows power mode ---
    const frightened = this.powerTimer > 0;
    for (const g of this.ghosts) g.setFrightened(frightened);

    // --- Ghost movement (unless frozen) ---
    if (this.freezeTimer <= 0) {
      const pt = currentTile(this.player);
      for (const g of this.ghosts) g.update(pt);
    }

    // --- Black hole hazard ---
    if (this.config.hasBlackHoles && this.invulnTimer <= 0) {
      const key = occupiedKey(this.player);
      if (this.blackHoles.has(key)) this.loseLife();
    }

    // --- Ghost collisions ---
    this.handleGhostCollisions();

    // --- Win / lose checks ---
    if (this.stars.size === 0 && this.planets.size === 0) {
      this.endLevel(true);
      return;
    }
    if (this.lives <= 0) {
      this.endLevel(false);
      return;
    }
  }

  applyMagnet() {
    const range = this.booster.magnetRange;
    for (const key of [...this.stars]) {
      const [col, row] = key.split(",").map(Number);
      const c = tileCenter(col, row);
      if (pixelDistance(this.player.x, this.player.y, c.x, c.y) <= range) {
        this.stars.delete(key);
        this.addScore(SCORE.star);
      }
    }
  }

  collectAtPlayer() {
    const key = occupiedKey(this.player);
    if (this.stars.has(key)) {
      this.stars.delete(key);
      this.addScore(SCORE.star);
    } else if (this.planets.has(key)) {
      this.planets.delete(key);
      this.addScore(SCORE.planet);
      if (this.config.hasPowerMode) {
        this.powerTimer = POWER_MODE_MS;
        UI.updateHUD(this);
      }
    }
  }

  handleGhostCollisions() {
    for (const g of this.ghosts) {
      if (!actorsCollide(this.player, g)) continue;
      if (g.state === "frightened") {
        this.addScore(SCORE.ghost);
        g.respawn();
      } else if (this.invulnTimer <= 0) {
        if (this.booster.absorbHit()) {
          this.invulnTimer = 1200; // brief grace after shield pops
          UI.updateHUD(this);
        } else {
          this.loseLife();
          return; // positions reset; stop checking
        }
      }
    }
  }

  loseLife() {
    this.lives -= 1;
    UI.updateHUD(this);
    if (this.lives <= 0) return; // endLevel handled in fixedUpdate
    // Reset positions, keep score/collectibles.
    this.player.reset();
    for (const g of this.ghosts) g.reset();
    this.powerTimer = 0;
    this.freezeTimer = 0;
    this.invulnTimer = 1500;
    Input.requestedDir = null;
  }

  addScore(base) {
    this.score += base * this.booster.scoreMultiplier;
    UI.updateHUD(this);
  }

  endLevel(won) {
    this.running = false;
    this.onEnd({ won, level: this.levelId, score: this.score });
  }

  // ---------------- Rendering ----------------

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawBackground();
    this.drawMaze();
    this.drawCollectibles();
    this.drawGhosts();
    this.drawPlayer();
  }

  drawBackground() {
    const ctx = this.ctx;
    ctx.fillStyle = "#05060f";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    // faint starfield
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    for (let i = 0; i < 60; i++) {
      const x = (i * 73) % this.canvas.width;
      const y = (i * 137) % this.canvas.height;
      const tw = (Math.sin(this.elapsed / 600 + i) + 1) * 0.6;
      ctx.globalAlpha = 0.05 + 0.1 * tw;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
  }

  drawMaze() {
    const ctx = this.ctx;
    for (let row = 0; row < MAZE_ROWS; row++) {
      for (let col = 0; col < MAZE_COLS; col++) {
        if (MAZE_LAYOUT[row][col] !== "#") continue;
        const x = col * TILE;
        const y = row * TILE;
        ctx.fillStyle = "#101a3a";
        ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
        ctx.strokeStyle = "#2a3f7a";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
      }
    }
  }

  drawCollectibles() {
    const ctx = this.ctx;
    const t = this.elapsed / 1000;

    // Stars
    for (const key of this.stars) {
      const [col, row] = key.split(",").map(Number);
      const c = tileCenter(col, row);
      const pulse = 0.7 + 0.3 * Math.sin(t * 4 + col + row);
      ctx.save();
      ctx.shadowColor = "#fff7b0";
      ctx.shadowBlur = 8 * pulse;
      ctx.fillStyle = "#fff3a0";
      ctx.beginPath();
      ctx.arc(c.x, c.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Planets
    let pi = 0;
    for (const key of this.planets) {
      const [col, row] = key.split(",").map(Number);
      const c = tileCenter(col, row);
      const colors = ["#ff6b6b", "#4ecdc4", "#ffd93d", "#a06bff", "#6bcbff"];
      const color = colors[pi % colors.length];
      pi++;
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 7, 0, Math.PI * 2);
      ctx.fill();
      // ring
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 10, 4, t + pi, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Black holes (swirling vortex)
    for (const key of this.blackHoles) {
      const [col, row] = key.split(",").map(Number);
      const c = tileCenter(col, row);
      this.drawBlackHole(c.x, c.y, t);
    }
  }

  drawBlackHole(cx, cy, t) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    // outer glow
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
    grad.addColorStop(0, "#000000");
    grad.addColorStop(0.5, "#3a0d5c");
    grad.addColorStop(1, "rgba(120,40,200,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    // swirling arms
    ctx.rotate(t * 3);
    ctx.strokeStyle = "rgba(180,120,255,0.9)";
    ctx.lineWidth = 1.6;
    for (let a = 0; a < 3; a++) {
      ctx.beginPath();
      for (let r = 1; r < 10; r += 0.5) {
        const ang = r * 0.9 + (a * Math.PI * 2) / 3;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (r === 1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // dark core
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawGhosts() {
    const ctx = this.ctx;
    const blink = this.powerTimer > 0 && this.powerTimer < 1500 &&
      Math.floor(this.elapsed / 200) % 2 === 0;
    for (const g of this.ghosts) {
      const r = TILE / 2 - 2;
      const x = g.x;
      const y = g.y;
      let body = g.color;
      if (g.state === "frightened") body = blink ? "#ffffff" : "#2b5cff";

      ctx.save();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(x, y - 1, r, Math.PI, 0);
      ctx.lineTo(x + r, y + r - 2);
      // wavy bottom
      const feet = 3;
      for (let i = 0; i < feet; i++) {
        const fx = x + r - ((i + 1) * (2 * r)) / feet;
        const fy = y + r - 2 - (i % 2 === 0 ? 4 : 0);
        ctx.lineTo(fx, fy);
      }
      ctx.lineTo(x - r, y + r - 2);
      ctx.closePath();
      ctx.fill();

      // eyes
      const lookX = g.dir.x * 1.5;
      const lookY = g.dir.y * 1.5;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x - 3.5, y - 2, 2.6, 0, Math.PI * 2);
      ctx.arc(x + 3.5, y - 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = g.state === "frightened" ? "#ff2b2b" : "#1a2a6b";
      ctx.beginPath();
      ctx.arc(x - 3.5 + lookX, y - 2 + lookY, 1.3, 0, Math.PI * 2);
      ctx.arc(x + 3.5 + lookX, y - 2 + lookY, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawPlayer() {
    const ctx = this.ctx;
    const p = this.player;
    const r = p.radius;
    const open = (Math.sin(p.mouth) + 1) / 2; // 0..1
    const mouth = 0.08 + open * 0.6; // mouth half-angle in radians
    let angle = 0;
    if (p.facing.x === 1) angle = 0;
    else if (p.facing.x === -1) angle = Math.PI;
    else if (p.facing.y === -1) angle = -Math.PI / 2;
    else if (p.facing.y === 1) angle = Math.PI / 2;

    // shield aura
    if (this.booster.shieldAvailable) {
      ctx.save();
      ctx.strokeStyle = "rgba(120,200,255,0.8)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#7ad0ff";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // invulnerability flicker
    if (this.invulnTimer > 0 && Math.floor(this.elapsed / 120) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#ffd23f";
    ctx.shadowColor = "#ffe98a";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, mouth, Math.PI * 2 - mouth);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
