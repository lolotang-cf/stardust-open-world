// Stardust Vale — every tuning number, colour and world dimension in one place.
// The camera shows a 1280x720 logical window onto a much larger world; the
// renderer scales that window to the browser, so no rule depends on screen size.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3840, height: 2560 };

/** Fixed simulation step: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 16,          // collision circle
  walkSpeed: 255,      // world units per second
  sprintSpeed: 395,
  accel: 1500,         // how fast velocity chases the wanted direction
  staminaMax: 100,
  staminaDrain: 26,    // per second while sprinting
  staminaRegen: 17,    // per second while not sprinting
  startX: 1780,
  startY: 1585,        // south gate of Emberwick village
};

/** One full day/night cycle, in seconds of play. */
export const DAY_LENGTH = 170;
/** Where in the cycle a new game begins: a bright morning. 0 = midnight. */
export const DAY_START = 0.34;

export const CAMERA = {
  zoomPlay: 1.0,
  lookAhead: 64,       // units the camera leans toward the walk direction
  follow: 4.2,         // exponential smoothing rate
};

export const INTERACT_RADIUS = 86;
export const COLLECT_RADIUS = 42;

export const PALETTE = {
  ink: '#22303c',
  parchment: '#fff6e0',
  parchmentDim: '#e8dcc0',
  gold: '#f6c453',
  star: '#ffe9a3',
  teal: '#1f8a8c',
  panel: 'rgba(24, 34, 48, 0.86)',
  panelEdge: 'rgba(255, 233, 163, 0.55)',
  quest: '#ffd166',
  good: '#8ee08a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const GAME_TITLE = 'Stardust Vale';
export const GAME_SUBTITLE = 'An Open-World Quest to Relight the Sky';
