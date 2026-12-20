/* ═══════════════════════════════════════════
   CRTOverlay — Scanlines + Vignette
   CSS-only overlay on top of the Phaser canvas.
   ═══════════════════════════════════════════ */
export default function CRTOverlay() {
  return (
    <>
      {/* Scanlines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.15) 2px,
            rgba(0,0,0,0.15) 4px
          )`,
          pointerEvents: 'none',
          zIndex: 15,
        }}
      />
      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(
            ellipse at center,
            transparent 60%,
            rgba(0,0,0,0.5) 100%
          )`,
          pointerEvents: 'none',
          zIndex: 16,
        }}
      />
    </>
  );
}
