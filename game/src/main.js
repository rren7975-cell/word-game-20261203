// Boot, the animation loop, and the screenshot hook. The canvas is the fixed 1280x720
// logical playfield, scaled to the window; the game runs on a fixed 60 Hz step with
// an accumulator, so the round clock ticks the same on any display.

import { BEST_KEY, FIELD, STEP } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { SCREEN_OVER, SCREEN_PLAY, createState, step } from './state.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 7) || 7;

const state = createState(seed);
try {
  state.best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  state.best = 0;
}

const game = {
  state,
  audio: createAudio(),
  tileRects: [],
  buttonRects: {},
};
attachInput(canvas, game);

if (shotName !== null) {
  // A screenshot scene: stage the real game, draw one frame, and say so.
  stageShot(shotName, state);
  render(state, ctx, game);
  announce(state);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    let wasOver = state.screen === SCREEN_OVER;
    while (accumulator >= STEP) {
      step(state, STEP);
      accumulator -= STEP;
    }
    if (state.screen === SCREEN_OVER && !wasOver) {
      game.audio.fanfare();
      try {
        window.localStorage.setItem(BEST_KEY, String(state.best));
      } catch {
        // Best score is a nicety; a browser that blocks storage still plays.
      }
    }
    render(state, ctx, game);
    announce(state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/** Keep the screen-reader status line in step with the game. */
function announce(state) {
  let message;
  if (state.screen === SCREEN_OVER) {
    message = `Time's up! Final score ${state.score}, ${state.found.length} words fused.`;
  } else if (state.screen === SCREEN_PLAY) {
    message = `Score ${state.score}, ${Math.ceil(state.timeLeft)} seconds left, ${state.found.length} words fused.`;
  } else {
    message = 'Word Fusion: fuse two words into one real word. Press Enter to start.';
  }
  if (status.textContent !== message) status.textContent = message;
}
