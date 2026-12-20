import Phaser from 'phaser';
import { SIZE, CELL, COLORS } from '../constants';

/* ═══════════════════════════════════════════
   BootScene — procedurally generate textures
   and prepare the star field, then hand off
   to GameScene.
   ═══════════════════════════════════════════ */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    /* ── Snake head texture ─────────────────── */
    const headGfx = this.make.graphics({ x: 0, y: 0, add: false });
    headGfx.fillStyle(0x00ffff, 1);
    headGfx.fillRoundedRect(1, 1, CELL - 2, CELL - 2, 4);
    headGfx.generateTexture('snakeHead', CELL, CELL);
    headGfx.destroy();

    /* ── Snake body texture ─────────────────── */
    const bodyGfx = this.make.graphics({ x: 0, y: 0, add: false });
    bodyGfx.fillStyle(0x00cccc, 1);
    bodyGfx.fillRoundedRect(2, 2, CELL - 4, CELL - 4, 3);
    bodyGfx.generateTexture('snakeBody', CELL, CELL);
    bodyGfx.destroy();

    /* ── Beat (food) texture ────────────────── */
    const beatGfx = this.make.graphics({ x: 0, y: 0, add: false });
    const c = CELL / 2;
    const r = CELL / 2 - 2;
    beatGfx.fillStyle(0xff00ff, 1);
    beatGfx.beginPath();
    beatGfx.moveTo(c, c - r);
    beatGfx.lineTo(c + r, c);
    beatGfx.lineTo(c, c + r);
    beatGfx.lineTo(c - r, c);
    beatGfx.closePath();
    beatGfx.fillPath();
    beatGfx.generateTexture('beat', CELL, CELL);
    beatGfx.destroy();

    /* ── 1px white particle texture ─────────── */
    const pxGfx = this.make.graphics({ x: 0, y: 0, add: false });
    pxGfx.fillStyle(0xffffff, 1);
    pxGfx.fillRect(0, 0, 4, 4);
    pxGfx.generateTexture('pixel', 4, 4);
    pxGfx.destroy();

    this.scene.start('Game');
  }
}
