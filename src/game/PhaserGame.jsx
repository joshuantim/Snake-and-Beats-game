import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from './config';

/* ═══════════════════════════════════════════
   PhaserGame — React ↔ Phaser bridge
   Mounts and manages the Phaser.Game instance.
   Exposes scene methods via ref.
   ═══════════════════════════════════════════ */
const PhaserGame = forwardRef(function PhaserGame({ emitter }, ref) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  useImperativeHandle(ref, () => ({
    /** Get the active GameScene instance */
    getScene() {
      if (!gameRef.current) return null;
      return gameRef.current.scene.getScene('Game');
    },
    /** Start playing after difficulty selection */
    startPlaying() {
      const scene = this.getScene();
      if (scene) scene.startPlaying();
    },
    /** Restart with a new timeout */
    restart(timeout) {
      const scene = this.getScene();
      if (scene) scene.restart(timeout);
    },
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const config = createPhaserConfig(containerRef.current);
    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Pass the emitter to GameScene when it starts
    game.events.on('ready', () => {
      const gameScene = game.scene.getScene('Game');
      if (gameScene) {
        gameScene.emitter = emitter;
      }
    });

    // Also pass emitter when Game scene wakes up
    game.scene.getScenes(false).forEach((s) => {
      if (s.scene.key === 'Game') {
        s.emitter = emitter;
      }
    });

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
});

export default PhaserGame;
