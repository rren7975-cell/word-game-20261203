// Keyboard and mouse input: clicks on tiles and buttons, keys for the same actions.
// The renderer owns the button and tile rectangles; input asks it where they are.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clickTile, startRound, useHint, useShuffle } from './state.js';

/** The buttons the play screen shows, in the order the renderer draws them. */
export const BUTTONS = ['hint', 'shuffle', 'howto', 'restart'];

/**
 * Wire up the canvas and the key handlers. `game` is the object main.js owns
 * ({ state, render, audio, buttonRects, tileRects }); the handlers call into it.
 */
export function attachInput(canvas, game) {
  canvas.addEventListener('click', (event) => {
    const point = toLogical(canvas, event);
    handleClick(game, point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    handleKey(game, event);
  });
}

/** Convert a mouse event into logical playfield coordinates. */
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** Is `point` inside `rect` ({x, y, w, h})? */
function inside(point, rect) {
  return rect !== null && point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Route one click: title start, play tile/button, or results restart. */
function handleClick(game, x, y) {
  const state = game.state;
  const point = { x, y };
  if (state.screen === SCREEN_TITLE) {
    if (inside(point, game.buttonRects.start)) {
      game.audio.unlock();
      startRound(state);
      game.audio.start();
    }
    return;
  }
  if (state.screen === SCREEN_OVER) {
    if (inside(point, game.buttonRects.again)) {
      game.audio.unlock();
      startRound(state);
      game.audio.start();
    }
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  for (let i = 0; i < game.tileRects.length; i += 1) {
    if (inside(point, game.tileRects[i])) {
      const before = state.score;
      const wasSelected = state.selected;
      clickTile(state, i);
      if (state.selected !== -1 && wasSelected === -1) game.audio.select();
      else if (state.score > before) game.audio.fuse();
      else if (state.selected === -1 && wasSelected !== -1) game.audio.miss();
      return;
    }
  }
  if (inside(point, game.buttonRects.hint)) {
    if (useHint(state)) game.audio.hint();
  } else if (inside(point, game.buttonRects.shuffle)) {
    if (useShuffle(state)) game.audio.shuffle();
  } else if (inside(point, game.buttonRects.howto)) {
    state.screen = SCREEN_TITLE;
  } else if (inside(point, game.buttonRects.restart)) {
    startRound(state);
    game.audio.start();
  }
}

/** Keys: Enter/Space start or restart, H hint, S shuffle, R restart, Esc how-to. */
function handleKey(game, event) {
  const state = game.state;
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (state.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) {
    game.audio.unlock();
    startRound(state);
    game.audio.start();
    event.preventDefault();
    return;
  }
  if (state.screen === SCREEN_OVER && (key === 'enter' || key === ' ' || key === 'r')) {
    game.audio.unlock();
    startRound(state);
    game.audio.start();
    event.preventDefault();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;
  if (key === 'h') {
    if (useHint(state)) game.audio.hint();
  } else if (key === 's') {
    if (useShuffle(state)) game.audio.shuffle();
  } else if (key === 'r') {
    startRound(state);
    game.audio.start();
  } else if (key === 'escape') {
    state.screen = SCREEN_TITLE;
  } else if (key >= '1' && key <= '8') {
    clickTile(state, Number(key) - 1);
  }
}
