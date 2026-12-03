// The whole game state: one round of Word Fusion, from the title screen through the
// last second to the results. Pure logic — no drawing, no input — so the screenshot
// stager can drive it with scripted moves and the tests can play it headlessly.

import {
  CHAIN_BONUS_PER_HIT,
  FEEDBACK_SECONDS,
  HINTS_PER_ROUND,
  POINTS_PER_LETTER,
  ROUND_SECONDS,
  SHUFFLES_PER_ROUND,
  STEP,
  TRAY_SIZE,
} from './config.js';
import { makeRng, randInt, shuffled } from './random.js';
import { COMPOUND_PAIRS, VOCAB, fuse, validFusions } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh state for a round dealt from `seed`. */
export function createState(seed) {
  const state = {
    screen: SCREEN_TITLE,
    seed,
    rng: makeRng(seed),
    timeLeft: ROUND_SECONDS,
    score: 0,
    chain: 0,
    bestChain: 0,
    tray: [],
    selected: -1,
    found: [],
    foundSet: new Set(),
    attempts: 0,
    hits: 0,
    hintsLeft: HINTS_PER_ROUND,
    shufflesLeft: SHUFFLES_PER_ROUND,
    hintPair: null,
    feedback: null,
    feedbackTimer: 0,
    feedbackGood: false,
    justFused: null,
    justFusedTimer: 0,
    best: 0,
    over: false,
  };
  dealTray(state);
  return state;
}

/** Draw a fresh tray of distinct words that always holds at least one valid fusion. */
export function dealTray(state) {
  const deck = shuffled(state.rng, VOCAB);
  state.tray = deck.slice(0, TRAY_SIZE);
  ensureFusion(state);
  state.selected = -1;
  state.hintPair = null;
}

/** If the tray holds no valid fusion, swap one tile for a word that completes a pair. */
function ensureFusion(state) {
  if (validFusions(state.tray).length > 0) return;
  // Try each tray word in a random order: find a partner for it in either order
  // (a word can be the first half of one compound and the second half of another).
  const order = shuffled(state.rng, state.tray.map((_, i) => i));
  for (const slot of order) {
    const word = state.tray[slot];
    const partners = VOCAB.filter(
      (candidate) => candidate !== word && !state.tray.includes(candidate) && (fuse(word, candidate) !== null || fuse(candidate, word) !== null),
    );
    if (partners.length === 0) continue;
    const partner = partners[randInt(state.rng, partners.length)];
    const otherSlots = state.tray.map((_, i) => i).filter((i) => i !== slot);
    state.tray[otherSlots[randInt(state.rng, otherSlots.length)]] = partner;
    return;
  }
  // Last resort (unreachable in practice: every tile word has a partner): force a
  // whole compound pair onto the tray.
  const [first, second] = COMPOUND_PAIRS[randInt(state.rng, COMPOUND_PAIRS.length)];
  state.tray[0] = first;
  state.tray[1] = second;
}

/** Start the round from the title screen. */
export function startRound(state) {
  state.screen = SCREEN_PLAY;
  state.timeLeft = ROUND_SECONDS;
  state.score = 0;
  state.chain = 0;
  state.bestChain = 0;
  state.found = [];
  state.foundSet = new Set();
  state.attempts = 0;
  state.hits = 0;
  state.hintsLeft = HINTS_PER_ROUND;
  state.shufflesLeft = SHUFFLES_PER_ROUND;
  state.feedback = null;
  state.feedbackTimer = 0;
  state.justFused = null;
  state.over = false;
  dealTray(state);
}

/** Draw one fresh tile that is not already on the tray. */
function drawNewTile(state) {
  const pool = VOCAB.filter((word) => !state.tray.includes(word));
  if (pool.length === 0) return null;
  return pool[randInt(state.rng, pool.length)];
}

/** Click tile `index`: select it, or try to fuse it with the selected tile. */
export function clickTile(state, index) {
  if (state.screen !== SCREEN_PLAY || state.over) return;
  if (index < 0 || index >= state.tray.length) return;
  if (state.selected === -1) {
    state.selected = index;
    state.hintPair = null;
    return;
  }
  if (state.selected === index) {
    state.selected = -1;
    return;
  }
  tryFusion(state, state.selected, index);
}

/** Try to fuse the two tiles; score on success, break the chain on a miss. */
export function tryFusion(state, firstIndex, secondIndex) {
  const first = state.tray[firstIndex];
  const second = state.tray[secondIndex];
  state.attempts += 1;
  const word = fuse(first, second);
  if (word === null) {
    state.chain = 0;
    state.feedback = `${first} + ${second} is not a word — try another pair!`;
    state.feedbackGood = false;
    state.feedbackTimer = FEEDBACK_SECONDS;
    state.selected = -1;
    return false;
  }
  state.hits += 1;
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  const points = word.length * POINTS_PER_LETTER + CHAIN_BONUS_PER_HIT * (state.chain - 1);
  state.score += points;
  const repeated = state.foundSet.has(word);
  state.found.push({ word, points, chain: state.chain, repeated });
  state.foundSet.add(word);
  state.feedback = `${first} + ${second} = ${word}!  +${points} points`;
  state.feedbackGood = true;
  state.feedbackTimer = FEEDBACK_SECONDS;
  state.justFused = { word, points };
  state.justFusedTimer = FEEDBACK_SECONDS;
  // The fused tiles leave the tray and fresh words drop in, keeping the tray full.
  const keep = state.tray.filter((_, i) => i !== firstIndex && i !== secondIndex);
  state.tray = keep;
  for (let i = state.tray.length; i < TRAY_SIZE; i += 1) {
    const tile = drawNewTile(state);
    if (tile === null) break;
    state.tray.push(tile);
  }
  ensureFusion(state);
  state.selected = -1;
  state.hintPair = null;
  return true;
}

/** Spend a hint: highlight one valid pair on the tray. */
export function useHint(state) {
  if (state.screen !== SCREEN_PLAY || state.over || state.hintsLeft <= 0) return false;
  const fusions = validFusions(state.tray);
  if (fusions.length === 0) return false;
  const [first, second] = fusions[randInt(state.rng, fusions.length)];
  state.hintsLeft -= 1;
  state.hintPair = [first, second];
  state.selected = -1;
  state.feedback = `Hint: try ${state.tray[first]} + ${state.tray[second]}!`;
  state.feedbackGood = true;
  state.feedbackTimer = FEEDBACK_SECONDS;
  return true;
}

/** Spend a shuffle: redeal the tray (keeping the same tray size and a valid fusion). */
export function useShuffle(state) {
  if (state.screen !== SCREEN_PLAY || state.over || state.shufflesLeft <= 0) return false;
  state.shufflesLeft -= 1;
  dealTray(state);
  state.feedback = 'Shuffled! Fresh words on the tray.';
  state.feedbackGood = true;
  state.feedbackTimer = FEEDBACK_SECONDS;
  return true;
}

/** Advance the round clock and fade the feedback banners. */
export function step(state, dt) {
  if (state.screen !== SCREEN_PLAY || state.over) return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.feedbackTimer > 0) {
    state.feedbackTimer -= dt;
    if (state.feedbackTimer <= 0) state.feedback = null;
  }
  if (state.justFusedTimer > 0) state.justFusedTimer -= dt;
  if (state.timeLeft <= 0) endRound(state);
}

/** Close the round and remember the best score. */
export function endRound(state) {
  state.over = true;
  state.screen = SCREEN_OVER;
  state.timeLeft = 0;
  state.best = Math.max(state.best, state.score);
}

/** The longest word fused this round, or null when none was fused. */
export function longestWord(state) {
  if (state.found.length === 0) return null;
  return state.found.reduce((best, entry) => (entry.word.length > best.word.length ? entry : best));
}

/** Whole percent of fusion attempts that made a word. */
export function accuracy(state) {
  if (state.attempts === 0) return 100;
  return Math.round((100 * state.hits) / state.attempts);
}

export { STEP };
