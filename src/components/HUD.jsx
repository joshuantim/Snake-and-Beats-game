import './HUD.css';

/* ═══════════════════════════════════════════
   HUD — Score bar and footer
   Pure React component, no game logic.
   ═══════════════════════════════════════════ */
export default function HUD({ score, highScore, bpm, level }) {
  return (
    <>
      {/* Top bar */}
      <div className="hud">
        <div className="hud-item">
          SCORE <span className="hud-value">{score}</span>
        </div>
        <div className="hud-item">
          HI <span className="hud-value">{highScore}</span>
        </div>
      </div>
    </>
  );
}

export function HUDFooter({ bpm, level }) {
  return (
    <div className="hud-footer">
      <div className="bpm-display">
        <span className="bpm-dot" />
        BPM <span className="bpm-val">{bpm}</span>
      </div>
      <div className="hud-item hud-footer-level">
        LEVEL <span className="hud-value">{level}</span>
      </div>
    </div>
  );
}
