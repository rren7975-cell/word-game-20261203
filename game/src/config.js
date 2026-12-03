// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds in one round of Word Fusion. */
export const ROUND_SECONDS = 90;

/** How many word tiles sit on the tray at once. */
export const TRAY_SIZE = 8;

/** Hints and shuffles a player gets per round. */
export const HINTS_PER_ROUND = 3;
export const SHUFFLES_PER_ROUND = 3;

/** Points per letter of a fused word, plus a chain bonus per consecutive hit. */
export const POINTS_PER_LETTER = 10;
export const CHAIN_BONUS_PER_HIT = 10;

/** How long the success / miss feedback banner stays up, in seconds. */
export const FEEDBACK_SECONDS = 1.6;

/** The tray: one row of tiles, centred. */
export const TRAY = { y: 216, tileWidth: 146, tileHeight: 112, gap: 10 };

export const PALETTE = {
  backdrop: '#f6efdc',
  paper: '#fffaf0',
  panel: '#efe4c8',
  ink: '#2b2118',
  muted: '#7a6a55',
  tile: '#fffdf6',
  tileEdge: '#d8c9a3',
  selected: '#e07840',
  selectedFill: '#ffe9d6',
  accent: '#e07840',
  good: '#3f7d44',
  goodFill: '#dff0d8',
  bad: '#b3402e',
  badFill: '#fbe3de',
  gold: '#b8860b',
  button: '#2b2118',
  buttonText: '#fffaf0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-fusion.best';
