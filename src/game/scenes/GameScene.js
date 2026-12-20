import Phaser from 'phaser';
import {
  GRID, CELL, SIZE, MIN_TIMEOUT, SPEED_DECREASE, SWIPE_THRESHOLD, COLORS,
} from '../constants';
import audio from '../audio';

/* ═══════════════════════════════════════════
   GameScene — main gameplay using Phaser's
   native game loop, timers, input, and
   collision helpers.
   ═══════════════════════════════════════════ */
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  /* ───────────────────────────────────────────
     Phaser lifecycle: init
     Called each time the scene starts/restarts.
     ─────────────────────────────────────────── */
  init(data) {
    this.initialTimeout = data.timeout || 150;
    this.emitter = data.emitter || null;

    this.snake = [{ x: 10, y: 10 }];
    this.dir = { x: 0, y: 0 };
    this.nextDir = { x: 0, y: 0 };
    this.beat = { x: 5, y: 5 };
    this.score = 0;
    this.frameTimeout = this.initialTimeout;
    this.isPlaying = false;
    this.isGameOver = false;

    // Touch tracking
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchActive = false;
  }

  /* ───────────────────────────────────────────
     Phaser lifecycle: create
     ─────────────────────────────────────────── */
  create() {
    // ── Background stars ──
    this.stars = [];
    for (let i = 0; i < 60; i++) {
      const star = this.add.rectangle(
        Math.random() * SIZE,
        Math.random() * SIZE,
        Math.random() * 1.5 + 0.5,
        Math.random() * 1.5 + 0.5,
        0xaaaaff,
        Math.random() * 0.4 + 0.2,
      );
      star.speed = Math.random() * 0.3 + 0.1;
      this.stars.push(star);
    }

    // ── Grid lines ──
    this.gridGfx = this.add.graphics();
    this.gridGfx.lineStyle(0.5, 0x00ffff, 0.04);
    for (let i = 0; i <= GRID; i++) {
      this.gridGfx.moveTo(i * CELL, 0);
      this.gridGfx.lineTo(i * CELL, SIZE);
      this.gridGfx.moveTo(0, i * CELL);
      this.gridGfx.lineTo(SIZE, i * CELL);
    }
    this.gridGfx.strokePath();

    // ── Snake display objects ──
    this.snakeSprites = [];
    this.headSprite = this.add.image(
      this.snake[0].x * CELL + CELL / 2,
      this.snake[0].y * CELL + CELL / 2,
      'snakeHead',
    ).setDepth(2);

    // ── Eyes (dark squares on head) ──
    this.eyeL = this.add.rectangle(0, 0, 3, 3, 0x050510).setDepth(3);
    this.eyeR = this.add.rectangle(0, 0, 3, 3, 0x050510).setDepth(3);

    // ── Beat sprite ──
    this.placeBeat();
    this.beatSprite = this.add.image(
      this.beat.x * CELL + CELL / 2,
      this.beat.y * CELL + CELL / 2,
      'beat',
    ).setDepth(2);

    // Beat pulsing tween
    this.tweens.add({
      targets: this.beatSprite,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0.7,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // ── Particle emitters ──
    this.pinkEmitter = this.add.particles(0, 0, 'pixel', {
      speed: { min: 60, max: 150 },
      lifespan: 500,
      quantity: 12,
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: 0xff00ff,
      emitting: false,
    }).setDepth(5);

    this.cyanEmitter = this.add.particles(0, 0, 'pixel', {
      speed: { min: 40, max: 120 },
      lifespan: 500,
      quantity: 6,
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: 0x00ffff,
      emitting: false,
    }).setDepth(5);

    // ── Snake tick timer (Phaser native) ──
    this.snakeTimer = this.time.addEvent({
      delay: this.frameTimeout,
      callback: this.tick,
      callbackScope: this,
      loop: true,
      paused: true,
    });

    // ── Keyboard input (Phaser native) ──
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');

    // ── Pointer / touch input ──
    this.input.on('pointerdown', (pointer) => {
      if (this.isGameOver) {
        this.emitEvent('requestRestart');
        return;
      }
      if (!this.isPlaying) {
        this.startPlaying();
        return;
      }
      this.touchStartX = pointer.x;
      this.touchStartY = pointer.y;
      this.touchActive = true;
    });

    this.input.on('pointermove', (pointer) => {
      if (!this.touchActive || !this.isPlaying || this.isGameOver) return;
      const dx = pointer.x - this.touchStartX;
      const dy = pointer.y - this.touchStartY;
      if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) return;
      this.touchActive = false;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && this.dir.x !== -1) this.nextDir = { x: 1, y: 0 };
        else if (dx < 0 && this.dir.x !== 1) this.nextDir = { x: -1, y: 0 };
      } else {
        if (dy > 0 && this.dir.y !== -1) this.nextDir = { x: 0, y: 1 };
        else if (dy < 0 && this.dir.y !== 1) this.nextDir = { x: 0, y: -1 };
      }
    });

    this.input.on('pointerup', () => { this.touchActive = false; });
  }

  /* ───────────────────────────────────────────
     Called by React when user selects difficulty
     and presses start
     ─────────────────────────────────────────── */
  startPlaying() {
    if (this.isPlaying) return;
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.isPlaying = true;
    audio.init();
    audio.playStart();
    this.snakeTimer.paused = false;
    this.emitEvent('playing');
  }

  /* ───────────────────────────────────────────
     Phaser lifecycle: update (runs every frame)
     Handles smooth rendering and input polling
     ─────────────────────────────────────────── */
  update() {
    // Stars drift
    this.stars.forEach(s => {
      s.y += s.speed;
      if (s.y > SIZE) { s.y = 0; s.x = Math.random() * SIZE; }
    });

    // Poll keyboard (runs every frame for responsiveness)
    if (this.isPlaying && !this.isGameOver) {
      if (this.cursors.up.isDown || this.wasd.W.isDown) {
        if (this.dir.y !== 1) this.nextDir = { x: 0, y: -1 };
      } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
        if (this.dir.y !== -1) this.nextDir = { x: 0, y: 1 };
      } else if (this.cursors.left.isDown || this.wasd.A.isDown) {
        if (this.dir.x !== 1) this.nextDir = { x: -1, y: 0 };
      } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
        if (this.dir.x !== -1) this.nextDir = { x: 1, y: 0 };
      }
    }
  }

  /* ───────────────────────────────────────────
     Snake game tick — runs at frameTimeout rate
     via Phaser's native time event system
     ─────────────────────────────────────────── */
  tick() {
    if (!this.isPlaying || this.isGameOver) return;

    this.dir = { ...this.nextDir };
    const head = {
      x: this.snake[0].x + this.dir.x,
      y: this.snake[0].y + this.dir.y,
    };

    // ── Wall collision (Phaser geometry) ──
    const gridBounds = new Phaser.Geom.Rectangle(0, 0, GRID, GRID);
    if (!Phaser.Geom.Rectangle.Contains(gridBounds, head.x, head.y)) {
      this.handleGameOver();
      return;
    }

    // ── Self collision ──
    if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
      this.handleGameOver();
      return;
    }

    this.snake.unshift(head);

    // ── Beat collision (Phaser geometry) ──
    const headRect = new Phaser.Geom.Rectangle(head.x, head.y, 1, 1);
    const beatRect = new Phaser.Geom.Rectangle(this.beat.x, this.beat.y, 1, 1);
    if (Phaser.Geom.Intersects.RectangleToRectangle(headRect, beatRect)) {
      this.score += 10;
      this.frameTimeout = Math.max(MIN_TIMEOUT, this.frameTimeout - SPEED_DECREASE);

      // Update timer speed
      this.snakeTimer.delay = this.frameTimeout;

      audio.playEat();

      // Particles at beat position
      const bx = this.beat.x * CELL + CELL / 2;
      const by = this.beat.y * CELL + CELL / 2;
      this.pinkEmitter.emitParticleAt(bx, by, 12);
      this.cyanEmitter.emitParticleAt(bx, by, 6);

      this.placeBeat();
      this.emitEvent('scoreChange', {
        score: this.score,
        bpm: Math.round(60000 / this.frameTimeout),
        level: Math.floor((this.initialTimeout - this.frameTimeout) / (SPEED_DECREASE * 3)) + 1,
      });
    } else {
      this.snake.pop();
    }

    this.renderSnake();
  }

  /* ───────────────────────────────────────────
     Render snake sprites to match grid state
     ─────────────────────────────────────────── */
  renderSnake() {
    // Head position
    this.headSprite.setPosition(
      this.snake[0].x * CELL + CELL / 2,
      this.snake[0].y * CELL + CELL / 2,
    );

    // Eye positions based on direction
    const hx = this.snake[0].x * CELL;
    const hy = this.snake[0].y * CELL;
    if (this.dir.x === 1) { // right
      this.eyeL.setPosition(hx + 14.5, hy + 6.5);
      this.eyeR.setPosition(hx + 14.5, hy + 13.5);
    } else if (this.dir.x === -1) { // left
      this.eyeL.setPosition(hx + 5.5, hy + 6.5);
      this.eyeR.setPosition(hx + 5.5, hy + 13.5);
    } else if (this.dir.y === -1) { // up
      this.eyeL.setPosition(hx + 6.5, hy + 5.5);
      this.eyeR.setPosition(hx + 13.5, hy + 5.5);
    } else { // down
      this.eyeL.setPosition(hx + 6.5, hy + 14.5);
      this.eyeR.setPosition(hx + 13.5, hy + 14.5);
    }

    // Body segments — sync sprite count
    while (this.snakeSprites.length < this.snake.length - 1) {
      const seg = this.add.image(0, 0, 'snakeBody').setDepth(1);
      this.snakeSprites.push(seg);
    }
    while (this.snakeSprites.length > this.snake.length - 1) {
      this.snakeSprites.pop().destroy();
    }

    // Position and tint body segments
    for (let i = 0; i < this.snakeSprites.length; i++) {
      const s = this.snake[i + 1];
      const sprite = this.snakeSprites[i];
      sprite.setPosition(s.x * CELL + CELL / 2, s.y * CELL + CELL / 2);

      // Gradient tint from cyan to teal
      const t = (i + 1) / this.snake.length;
      const r = Math.round(t * 160);
      const g = Math.round(255 - t * 100);
      const b = Math.round(255 - t * 55);
      sprite.setTint(Phaser.Display.Color.GetColor(r, g, b));
    }
  }

  /* ───────────────────────────────────────────
     Place beat at random free position
     ─────────────────────────────────────────── */
  placeBeat() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID),
      };
    } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
    this.beat = pos;

    if (this.beatSprite) {
      this.beatSprite.setPosition(
        this.beat.x * CELL + CELL / 2,
        this.beat.y * CELL + CELL / 2,
      );
    }
  }

  /* ───────────────────────────────────────────
     Game over
     ─────────────────────────────────────────── */
  handleGameOver() {
    this.isGameOver = true;
    this.isPlaying = false;
    this.snakeTimer.paused = true;
    audio.playGameOver();

    // Explode snake segments
    this.snake.forEach(s => {
      this.cyanEmitter.emitParticleAt(
        s.x * CELL + CELL / 2,
        s.y * CELL + CELL / 2,
        4,
      );
    });

    // Camera shake (Phaser native)
    this.cameras.main.shake(300, 0.01);

    this.emitEvent('gameOver', { score: this.score });
  }

  /* ───────────────────────────────────────────
     Emit event to React via shared emitter
     ─────────────────────────────────────────── */
  emitEvent(name, data) {
    if (this.emitter) {
      this.emitter.emit(name, data);
    }
  }

  /* ───────────────────────────────────────────
     Restart (called from PhaserGame.jsx)
     ─────────────────────────────────────────── */
  restart(timeout) {
    // Clean up body sprites
    this.snakeSprites.forEach(s => s.destroy());
    this.snakeSprites = [];

    // Re-init state
    this.initialTimeout = timeout;
    this.snake = [{ x: 10, y: 10 }];
    this.dir = { x: 0, y: 0 };
    this.nextDir = { x: 0, y: 0 };
    this.score = 0;
    this.frameTimeout = timeout;
    this.isPlaying = false;
    this.isGameOver = false;

    this.snakeTimer.delay = timeout;
    this.snakeTimer.paused = true;

    this.placeBeat();
    this.renderSnake();

    this.headSprite.setPosition(
      this.snake[0].x * CELL + CELL / 2,
      this.snake[0].y * CELL + CELL / 2,
    );
  }
}
