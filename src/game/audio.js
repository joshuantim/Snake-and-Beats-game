/* ═══════════════════════════════════════════
   Snake & Beats — 8-bit Audio Synthesizer
   Uses Web AudioContext for retro sound FX.
   Complies with autoplay policies by
   initializing on first user interaction.
   ═══════════════════════════════════════════ */

class AudioManager {
  constructor() {
    this.ctx = null;
  }

  /** Must be called inside a user-gesture handler. */
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** Ascending square-wave arpeggio C5→E5→G5 */
  playEat() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(523.25, t);
      osc.frequency.setValueAtTime(659.25, t + 0.05);
      osc.frequency.setValueAtTime(783.99, t + 0.1);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch (e) { /* ignore */ }
  }

  /** Descending sawtooth buzz + square burst */
  playGameOver() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(440, t);
      osc1.frequency.exponentialRampToValueAtTime(55, t + 0.6);
      gain1.gain.setValueAtTime(0.2, t);
      gain1.gain.linearRampToValueAtTime(0, t + 0.6);
      osc1.connect(gain1).connect(this.ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.6);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(120, t);
      osc2.frequency.setValueAtTime(60, t + 0.1);
      gain2.gain.setValueAtTime(0.1, t);
      gain2.gain.linearRampToValueAtTime(0, t + 0.3);
      osc2.connect(gain2).connect(this.ctx.destination);
      osc2.start(t);
      osc2.stop(t + 0.3);
    } catch (e) { /* ignore */ }
  }

  /** Ascending arpeggio C4→E4→G4→C5 */
  playStart() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(262, t);
      osc.frequency.setValueAtTime(330, t + 0.08);
      osc.frequency.setValueAtTime(392, t + 0.16);
      osc.frequency.setValueAtTime(523, t + 0.24);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    } catch (e) { /* ignore */ }
  }
}

// Singleton
const audio = new AudioManager();
export default audio;
