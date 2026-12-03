// A tiny seeded random number generator (mulberry32), so a screenshot scene with a
// fixed seed always deals the same tiles and plays the same round.

/** A function that returns a fresh float in [0, 1) on every call. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer in [0, n). */
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

/** The items of `list` in a fresh shuffled order, drawn from `rng`. */
export function shuffled(rng, list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
