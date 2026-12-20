/* ═══════════════════════════════════════════
   Snake & Beats — Shared Constants
   ═══════════════════════════════════════════ */

export const GRID = 20;
export const CELL = 20;
export const SIZE = 400;
export const MIN_TIMEOUT = 50;
export const SPEED_DECREASE = 3;
export const SWIPE_THRESHOLD = 30;

export const DIFFICULTIES = [
  {
    name: 'EASY',
    key: '1',
    timeout: 250,
    color: '#0f0',
    glow: 'rgba(0,255,0,',
    desc: 'Chill vibes',
  },
  {
    name: 'MEDIUM',
    key: '2',
    timeout: 200,
    color: '#ff0',
    glow: 'rgba(255,255,0,',
    desc: 'Steady rhythm',
  },
  {
    name: 'HARD',
    key: '3',
    timeout: 150,
    color: '#f00',
    glow: 'rgba(255,0,0,',
    desc: 'Full speed',
  },
];

export const COLORS = {
  bg: '#050510',
  cyan: '#0ff',
  pink: '#f0f',
  gridLine: 'rgba(0,255,255,0.04)',
  starColor: '#aaf',
};
