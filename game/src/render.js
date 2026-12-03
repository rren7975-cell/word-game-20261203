// All canvas drawing: the how-to-play title screen, the play screen with its tile
// tray and feedback, and the end-of-round results. It also records where the tiles
// and buttons are, so input can route clicks to them.

import { FIELD, FONT, PALETTE, TRAY } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, accuracy, longestWord } from './state.js';

/** Draw `state` onto `ctx` and record the clickable rectangles into `rects`. */
export function render(state, ctx, rects) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  rects.tileRects = [];
  rects.buttonRects = {};
  if (state.screen === SCREEN_TITLE) {
    drawTitle(state, ctx, rects);
  } else if (state.screen === SCREEN_PLAY) {
    drawPlay(state, ctx, rects);
  } else if (state.screen === SCREEN_OVER) {
    drawOver(state, ctx, rects);
  }
}

/** A rounded rectangle path, filled and optionally stroked. */
function roundRect(ctx, x, y, w, h, radius, fill, stroke = null, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  if (fill !== null) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke !== null) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/** Centred text at (x, y), with font size, weight, colour and alignment. */
function text(ctx, value, x, y, size, weight, colour, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** A labelled button; returns its rectangle for input. */
function button(ctx, label, x, y, w, h, enabled = true) {
  const fill = enabled ? PALETTE.button : '#b9ac93';
  roundRect(ctx, x, y, w, h, 12, fill);
  text(ctx, label, x + w / 2, y + h / 2 + 1, 20, '700', PALETTE.buttonText);
  return { x, y, w, h };
}

/** One word tile: a card with the word centred, lifted when selected or hinted. */
function tile(ctx, word, x, y, w, h, mode) {
  const lift = mode === 'selected' ? -8 : 0;
  const fill = mode === 'selected' ? PALETTE.selectedFill : mode === 'hint' ? PALETTE.goodFill : PALETTE.tile;
  const edge = mode === 'selected' ? PALETTE.selected : mode === 'hint' ? PALETTE.good : PALETTE.tileEdge;
  roundRect(ctx, x, y + lift, w, h, 14, fill, edge, mode === 'normal' ? 2 : 4);
  // Shrink the word to fit the card, however long it is.
  let size = 34;
  ctx.font = `800 ${size}px ${FONT}`;
  const maxWidth = w - 18;
  while (ctx.measureText(word).width > maxWidth && size > 16) {
    size -= 2;
    ctx.font = `800 ${size}px ${FONT}`;
  }
  text(ctx, word, x + w / 2, y + h / 2 + lift, size, '800', PALETTE.ink);
  return { x, y: y + lift, w, h };
}

/** mm:ss for the round clock. */
function clock(seconds) {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// ---- title / how-to-play ---------------------------------------------------

function drawTitle(state, ctx, rects) {
  text(ctx, 'WORD FUSION', FIELD.width / 2, 92, 64, '800', PALETTE.ink);
  text(ctx, 'Fuse two words into one real word — before the clock runs out.', FIELD.width / 2, 148, 24, '600', PALETTE.muted);

  const panel = { x: 220, y: 188, w: 840, h: 330 };
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18, PALETTE.paper, PALETTE.tileEdge, 2);
  text(ctx, 'HOW TO PLAY', FIELD.width / 2, panel.y + 36, 26, '800', PALETTE.accent);

  const lines = [
    '1.  Click two word tiles. If they make a real compound word, they fuse — you score.',
    '2.  Order matters: SUN + FLOWER works, but FLOWER + SUN does not.',
    '3.  Chain fusions without a miss for bonus points. 3 hints, 3 shuffles per round.',
    '4.  90 seconds on the clock. Fuse as many words as you can!',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, panel.x + 56, panel.y + 82 + i * 32, 18, '500', PALETTE.ink, 'left');
  });

  // The worked example: SUN + FLOWER = SUNFLOWER.
  const ey = panel.y + 224;
  exampleTile(ctx, 'SUN', 330, ey);
  text(ctx, '+', 452, ey + 26, 30, '800', PALETTE.accent);
  exampleTile(ctx, 'FLOWER', 478, ey);
  text(ctx, '=', 632, ey + 26, 30, '800', PALETTE.accent);
  exampleTile(ctx, 'SUNFLOWER', 658, ey, true);
  text(ctx, '+90 pts', 908, ey + 26, 22, '800', PALETTE.good);

  text(ctx, 'Mouse: click tiles   ·   Keys: 1–8 pick a tile, H hint, S shuffle, R restart', FIELD.width / 2, panel.y + 292, 17, '500', PALETTE.muted);

  rects.buttonRects.start = button(ctx, '▶  START FUSING', FIELD.width / 2 - 160, 556, 320, 64);
  if (state.best > 0) {
    text(ctx, `Best score so far: ${state.best}`, FIELD.width / 2, 650, 20, '700', PALETTE.gold);
  }
}

/** One tile of the worked example on the title screen; the word shrinks to fit. */
function exampleTile(ctx, word, x, y, fused = false) {
  const w = fused ? 190 : 110;
  roundRect(ctx, x, y, w, 52, 10, fused ? PALETTE.goodFill : PALETTE.tile, fused ? PALETTE.good : PALETTE.tileEdge, fused ? 3 : 2);
  let size = fused ? 26 : 24;
  ctx.font = `800 ${size}px ${FONT}`;
  while (ctx.measureText(word).width > w - 16 && size > 14) {
    size -= 2;
    ctx.font = `800 ${size}px ${FONT}`;
  }
  text(ctx, word, x + w / 2, y + 27, size, '800', fused ? PALETTE.good : PALETTE.ink);
}

// ---- play ------------------------------------------------------------------

function drawPlay(state, ctx, rects) {
  drawTopBar(state, ctx);
  drawFoundStrip(state, ctx);
  drawTray(state, ctx, rects);
  drawFeedback(state, ctx);
  drawButtons(state, ctx, rects);
  text(ctx, 'Click two word tiles to fuse them into one real word. Order matters!', FIELD.width / 2, 668, 18, '500', PALETTE.muted);
}

function drawTopBar(state, ctx) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, 76);
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 76, FIELD.width, 3);
  text(ctx, 'WORD FUSION', 28, 40, 30, '800', PALETTE.ink, 'left');
  const lowTime = state.timeLeft <= 15;
  text(ctx, `⏱  ${clock(state.timeLeft)}`, FIELD.width / 2 - 190, 40, 30, '800', lowTime ? PALETTE.bad : PALETTE.ink);
  text(ctx, `SCORE  ${state.score}`, FIELD.width / 2 + 60, 40, 30, '800', PALETTE.ink);
  text(ctx, `CHAIN  ×${state.chain}`, FIELD.width / 2 + 300, 40, 28, '800', state.chain >= 3 ? PALETTE.good : PALETTE.muted);
  text(ctx, `FOUND  ${state.found.length}`, FIELD.width - 28, 40, 26, '700', PALETTE.muted, 'right');
}

function drawFoundStrip(state, ctx) {
  text(ctx, 'WORDS YOU FUSED:', 28, 112, 18, '700', PALETTE.muted, 'left');
  if (state.found.length === 0) {
    text(ctx, '— none yet —', 230, 112, 18, '500', PALETTE.muted, 'left');
    return;
  }
  let x = 230;
  let drawn = 0;
  const shown = state.found.slice(-9);
  for (const entry of shown) {
    ctx.font = `700 18px ${FONT}`;
    const w = ctx.measureText(entry.word).width + 24;
    if (x + w > FIELD.width - 28) break;
    roundRect(ctx, x, 94, w, 36, 18, PALETTE.goodFill, PALETTE.good, 1.5);
    text(ctx, entry.word, x + w / 2, 113, 18, '700', PALETTE.good);
    x += w + 8;
    drawn += 1;
  }
  if (state.found.length > drawn) {
    text(ctx, `+${state.found.length - drawn} more`, x + 8, 112, 16, '600', PALETTE.muted, 'left');
  }
}

function drawTray(state, ctx, rects) {
  text(ctx, 'TAP TWO TILES — IF THEY MAKE A REAL WORD, THEY FUSE', FIELD.width / 2, TRAY.y - 34, 20, '700', PALETTE.muted);
  const totalWidth = TRAY.tileWidth * state.tray.length + TRAY.gap * (state.tray.length - 1);
  let x = (FIELD.width - totalWidth) / 2;
  state.tray.forEach((word, i) => {
    let mode = 'normal';
    if (state.selected === i) mode = 'selected';
    else if (state.hintPair !== null && (state.hintPair[0] === i || state.hintPair[1] === i)) mode = 'hint';
    rects.tileRects.push(tile(ctx, word, x, TRAY.y, TRAY.tileWidth, TRAY.tileHeight, mode));
    x += TRAY.tileWidth + TRAY.gap;
  });
  // The tile number keys, under each tile.
  state.tray.forEach((_, i) => {
    const tileX = (FIELD.width - totalWidth) / 2 + i * (TRAY.tileWidth + TRAY.gap);
    text(ctx, String(i + 1), tileX + TRAY.tileWidth / 2, TRAY.y + TRAY.tileHeight + 22, 15, '600', PALETTE.muted);
  });
  // A fresh fusion pops big below the tray while the banner is up.
  if (state.justFused !== null && state.justFusedTimer > 0) {
    const alpha = Math.min(1, state.justFusedTimer / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    text(ctx, `${state.justFused.word}  +${state.justFused.points}`, FIELD.width / 2, TRAY.y + TRAY.tileHeight + 50, 32, '800', PALETTE.good);
    ctx.restore();
  }
}

function drawFeedback(state, ctx) {
  const y = 428;
  if (state.feedback === null) {
    text(ctx, state.selected === -1 ? 'Pick a tile to start fusing…' : `First tile: ${state.tray[state.selected]} — now pick its partner!`, FIELD.width / 2, y + 28, 22, '600', PALETTE.muted);
    return;
  }
  const fill = state.feedbackGood ? PALETTE.goodFill : PALETTE.badFill;
  const edge = state.feedbackGood ? PALETTE.good : PALETTE.bad;
  const colour = state.feedbackGood ? PALETTE.good : PALETTE.bad;
  ctx.font = `700 24px ${FONT}`;
  const w = Math.min(FIELD.width - 120, ctx.measureText(state.feedback).width + 56);
  roundRect(ctx, (FIELD.width - w) / 2, y, w, 56, 14, fill, edge, 2);
  text(ctx, state.feedback, FIELD.width / 2, y + 29, 24, '700', colour);
}

function drawButtons(state, ctx, rects) {
  const y = 516;
  const bw = 210;
  const gap = 24;
  const total = bw * 4 + gap * 3;
  let x = (FIELD.width - total) / 2;
  rects.buttonRects.hint = button(ctx, `💡 HINT (${state.hintsLeft})`, x, y, bw, 56, state.hintsLeft > 0);
  x += bw + gap;
  rects.buttonRects.shuffle = button(ctx, `🔀 SHUFFLE (${state.shufflesLeft})`, x, y, bw, 56, state.shufflesLeft > 0);
  x += bw + gap;
  rects.buttonRects.howto = button(ctx, '❓ HOW TO PLAY', x, y, bw, 56);
  x += bw + gap;
  rects.buttonRects.restart = button(ctx, '↻ RESTART', x, y, bw, 56);
}

// ---- results ---------------------------------------------------------------

function drawOver(state, ctx, rects) {
  text(ctx, "TIME'S UP!", FIELD.width / 2, 96, 56, '800', PALETTE.ink);
  const isBest = state.score > 0 && state.score >= state.best;
  if (isBest) {
    roundRect(ctx, FIELD.width / 2 - 130, 132, 260, 40, 20, '#f7e6a2', PALETTE.gold, 2);
    text(ctx, '★ NEW BEST SCORE ★', FIELD.width / 2, 153, 20, '800', PALETTE.gold);
  }
  text(ctx, 'FINAL SCORE', FIELD.width / 2, 210, 22, '700', PALETTE.muted);
  text(ctx, String(state.score), FIELD.width / 2, 268, 72, '800', PALETTE.accent);

  const longest = longestWord(state);
  const stats = [
    ['WORDS FUSED', String(state.found.length)],
    ['LONGEST WORD', longest === null ? '—' : longest.word],
    ['BEST CHAIN', `×${state.bestChain}`],
    ['ACCURACY', `${accuracy(state)}%`],
  ];
  const boxW = 200;
  const gap = 20;
  const total = boxW * stats.length + gap * (stats.length - 1);
  let x = (FIELD.width - total) / 2;
  stats.forEach(([label, value]) => {
    roundRect(ctx, x, 316, boxW, 92, 14, PALETTE.paper, PALETTE.tileEdge, 2);
    text(ctx, label, x + boxW / 2, 344, 16, '700', PALETTE.muted);
    // Long words (AFTERTHOUGHT) shrink to fit their box instead of spilling out.
    let size = 30;
    ctx.font = `800 ${size}px ${FONT}`;
    while (ctx.measureText(value).width > boxW - 20 && size > 15) {
      size -= 2;
      ctx.font = `800 ${size}px ${FONT}`;
    }
    text(ctx, value, x + boxW / 2, 380, size, '800', PALETTE.ink);
    x += boxW + gap;
  });

  text(ctx, 'YOUR WORDS:', FIELD.width / 2, 448, 20, '700', PALETTE.muted);
  if (state.found.length === 0) {
    text(ctx, 'No words fused this round — try again, the words are waiting!', FIELD.width / 2, 486, 20, '500', PALETTE.muted);
  } else {
    drawWordChips(state, ctx, 462);
  }
  rects.buttonRects.again = button(ctx, '↻  PLAY AGAIN', FIELD.width / 2 - 160, 584, 320, 64);
  text(ctx, 'Press Enter or click Play Again to go again.', FIELD.width / 2, 676, 17, '500', PALETTE.muted);
}

/** The fused words as wrapped chips, centred, starting at `topY`. */
function drawWordChips(state, ctx, topY) {
  ctx.font = `700 20px ${FONT}`;
  const words = state.found.map((entry) => entry.word);
  const rows = [];
  let row = [];
  let rowWidth = 0;
  for (const word of words) {
    const w = ctx.measureText(word).width + 28;
    if (rowWidth + w > 1000 && row.length > 0) {
      rows.push([row, rowWidth]);
      row = [];
      rowWidth = 0;
    }
    row.push([word, w]);
    rowWidth += w + 10;
  }
  if (row.length > 0) rows.push([row, rowWidth]);
  const shownRows = rows.slice(0, 2);
  const shownCount = shownRows.flatMap(([r]) => r).length;
  let y = topY;
  for (const [chips, width] of shownRows) {
    let x = (FIELD.width - width) / 2;
    for (const [word, w] of chips) {
      roundRect(ctx, x, y, w, 40, 20, PALETTE.goodFill, PALETTE.good, 1.5);
      text(ctx, word, x + w / 2, y + 21, 20, '700', PALETTE.good);
      x += w + 10;
    }
    y += 48;
  }
  if (words.length > shownCount) {
    text(ctx, `…and ${words.length - shownCount} more`, FIELD.width / 2, y + 6, 16, '600', PALETTE.muted);
  }
}
