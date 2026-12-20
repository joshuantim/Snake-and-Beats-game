import { useState, useRef, useCallback, useEffect } from 'react';
import PhaserGame from './game/PhaserGame';

/* Lightweight browser-safe event emitter (no Node.js polyfill needed) */
class Emitter {
  constructor() { this._listeners = {}; }
  on(evt, fn) { (this._listeners[evt] ??= []).push(fn); }
  off(evt, fn) { this._listeners[evt] = (this._listeners[evt] || []).filter(f => f !== fn); }
  emit(evt, data) { (this._listeners[evt] || []).forEach(fn => fn(data)); }
  removeAllListeners() { this._listeners = {}; }
}
import { DIFFICULTIES } from './game/constants';
import audio from './game/audio';
import HUD, { HUDFooter } from './components/HUD';
import DifficultyPicker from './components/DifficultyPicker';
import CRTOverlay from './components/CRTOverlay';
import Instructions from './components/Instructions';
import './App.css';

/* ═══════════════════════════════════════════
   App — top-level state & layout
   Coordinates React UI ↔ Phaser game engine.
   ═══════════════════════════════════════════ */
export default function App() {
  // Game phase: 'picking' → 'ready' → 'playing' → 'gameover' → 'picking'
  const [phase, setPhase] = useState('picking');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    () => parseInt(localStorage.getItem('snakeBeatsHi') || '0', 10)
  );
  const [bpm, setBpm] = useState(120);
  const [level, setLevel] = useState(1);
  const [difficulty, setDifficulty] = useState(null);
  const [shaking, setShaking] = useState(false);

  const phaserRef = useRef(null);
  const emitterRef = useRef(new Emitter());

  // ── Listen to events from Phaser ──
  useEffect(() => {
    const em = emitterRef.current;

    em.on('scoreChange', (data) => {
      setScore(data.score);
      setBpm(data.bpm);
      setLevel(data.level);
      if (data.score > highScore) {
        setHighScore(data.score);
        localStorage.setItem('snakeBeatsHi', data.score);
      }
    });

    em.on('gameOver', (data) => {
      setPhase('gameover');
      setShaking(true);
      setTimeout(() => setShaking(false), 300);
      if (data.score > highScore) {
        setHighScore(data.score);
        localStorage.setItem('snakeBeatsHi', data.score);
      }
    });

    em.on('playing', () => {
      setPhase('playing');
    });

    em.on('requestRestart', () => {
      setPhase('picking');
      setScore(0);
      setBpm(120);
      setLevel(1);
    });

    return () => em.removeAllListeners();
  }, [highScore]);

  // ── Difficulty selection handler ──
  const handleSelectDifficulty = useCallback((index) => {
    const diff = DIFFICULTIES[index];
    setDifficulty(diff);
    setScore(0);
    setBpm(Math.round(60000 / diff.timeout));
    setLevel(1);
    setPhase('ready');
    audio.init();

    // Tell Phaser to restart with this difficulty
    setTimeout(() => {
      if (phaserRef.current) {
        phaserRef.current.restart(diff.timeout);
      }
    }, 100);
  }, []);

  // ── Handle "press any key to start" in ready phase ──
  useEffect(() => {
    if (phase !== 'ready') return;
    const handler = (e) => {
      // Ignore 1/2/3 carry-over
      if (['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].includes(e.code)) return;
      if (phaserRef.current) {
        phaserRef.current.startPlaying();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase]);

  // ── Game over overlay ──
  const showGameOver = phase === 'gameover';

  return (
    <div className="game-container">
      <div className="title">Snake &amp; Beats</div>

      <HUD score={score} highScore={highScore} bpm={bpm} level={level} />

      <div className={`canvas-wrapper ${shaking ? 'shake' : ''}`}>
        <PhaserGame ref={phaserRef} emitter={emitterRef.current} />
        <CRTOverlay />

        {/* Difficulty picker overlay */}
        <DifficultyPicker
          visible={phase === 'picking'}
          onSelect={handleSelectDifficulty}
        />

        {/* "Press to start" overlay */}
        {phase === 'ready' && (
          <div className="overlay-screen" onClick={() => phaserRef.current?.startPlaying()}>
            <h2 className="overlay-title-cyan">SNAKE</h2>
            <h2 className="overlay-title-pink">&amp; BEATS</h2>
            <div className="overlay-divider" />
            <p className="overlay-prompt blink">PRESS ANY KEY OR TAP TO START</p>
          </div>
        )}

        {/* Game over overlay */}
        {showGameOver && (
          <div className="overlay-screen" onClick={() => {
            setPhase('picking');
            setScore(0);
            setBpm(120);
            setLevel(1);
          }}>
            <h2 className="overlay-gameover">GAME OVER</h2>
            <p className="overlay-score">SCORE: {score}</p>
            {score >= highScore && score > 0 && (
              <p className="overlay-highscore">★ NEW HIGH SCORE ★</p>
            )}
            <p className="overlay-prompt blink">PRESS ANY KEY OR TAP TO RESTART</p>
          </div>
        )}
      </div>

      <HUDFooter bpm={bpm} level={level} />
      <Instructions />
    </div>
  );
}
