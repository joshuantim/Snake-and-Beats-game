import { useEffect } from 'react';
import { DIFFICULTIES } from '../game/constants';
import './DifficultyPicker.css';

/* ═══════════════════════════════════════════
   DifficultyPicker — React overlay component
   Rendered as HTML/CSS on top of the canvas.
   ═══════════════════════════════════════════ */
export default function DifficultyPicker({ onSelect, visible }) {
  // Keyboard shortcuts: 1, 2, 3
  useEffect(() => {
    if (!visible) return;
    const handler = (e) => {
      if (e.code === 'Digit1' || e.code === 'Numpad1') onSelect(0);
      else if (e.code === 'Digit2' || e.code === 'Numpad2') onSelect(1);
      else if (e.code === 'Digit3' || e.code === 'Numpad3') onSelect(2);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [visible, onSelect]);

  if (!visible) return null;

  return (
    <div className="difficulty-overlay">
      <div className="difficulty-title-group">
        <h1 className="difficulty-title-cyan">SNAKE</h1>
        <h1 className="difficulty-title-pink">&amp; BEATS</h1>
        <div className="difficulty-divider" />
      </div>

      <p className="difficulty-label">SELECT DIFFICULTY</p>

      <div className="difficulty-buttons">
        {DIFFICULTIES.map((d, i) => (
          <button
            key={d.name}
            className="difficulty-btn"
            style={{
              '--btn-color': d.color,
              '--btn-glow': d.glow + '0.4)',
            }}
            onClick={() => onSelect(i)}
          >
            <span className="difficulty-btn-name">{d.name}</span>
            <span className="difficulty-btn-key">[{d.key}]</span>
          </button>
        ))}
      </div>

      <p className="difficulty-hint">PRESS 1, 2, 3 &nbsp;OR&nbsp; TAP / CLICK</p>
    </div>
  );
}
