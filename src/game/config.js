import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import GameScene from './scenes/GameScene';
import { SIZE, COLORS } from './constants';

/* ═══════════════════════════════════════════
   Phaser Game Configuration
   Canvas renderer for native shadowBlur/glow
   ═══════════════════════════════════════════ */
export function createPhaserConfig(parent) {
  return {
    type: Phaser.CANVAS,
    width: SIZE,
    height: SIZE,
    parent,
    backgroundColor: COLORS.bg,
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: {
      touch: { capture: true },
    },
    scene: [BootScene, GameScene],
  };
}
