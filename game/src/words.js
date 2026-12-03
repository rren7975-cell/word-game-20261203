// The wordplay at the heart of Word Fusion: real English compound words, each one the
// fusion of two shorter words. A pair of tiles fuses exactly when their concatenation
// (first tile, then second) is one of these compounds — order matters, SUN + FLOWER
// works but FLOWER + SUN does not. Every tile word below appears as the first or the
// second half of at least one compound, so no tile is ever useless.

/** [first half, second half] of every compound the game accepts. */
export const COMPOUND_PAIRS = [
  ['SUN', 'FLOWER'], ['SUN', 'LIGHT'], ['SUN', 'BEAM'], ['SUN', 'RISE'],
  ['SUN', 'SET'], ['SUN', 'SHINE'], ['SUN', 'DAY'], ['SUN', 'BURN'],
  ['MOON', 'LIGHT'], ['MOON', 'BEAM'], ['MOON', 'SHINE'], ['MOON', 'RISE'],
  ['STAR', 'LIGHT'], ['STAR', 'FISH'], ['STAR', 'SHINE'],
  ['RAIN', 'BOW'], ['RAIN', 'DROP'], ['RAIN', 'FALL'], ['RAIN', 'STORM'], ['RAIN', 'COAT'],
  ['SNOW', 'BALL'], ['SNOW', 'FALL'], ['SNOW', 'MAN'], ['SNOW', 'STORM'],
  ['SNOW', 'BOARD'], ['SNOW', 'FLAKE'],
  ['FIRE', 'FLY'], ['FIRE', 'WORK'], ['FIRE', 'PLACE'], ['FIRE', 'HOUSE'],
  ['FIRE', 'WOOD'], ['FIRE', 'BALL'],
  ['WATER', 'FALL'], ['WATER', 'WAY'], ['WATER', 'PROOF'], ['WATER', 'COLOR'],
  ['WATER', 'MELON'],
  ['DAY', 'LIGHT'], ['DAY', 'TIME'], ['DAY', 'DREAM'], ['DAY', 'BREAK'],
  ['NIGHT', 'FALL'], ['NIGHT', 'LIGHT'], ['NIGHT', 'MARE'], ['NIGHT', 'TIME'],
  ['BOOK', 'MARK'], ['BOOK', 'SHOP'], ['BOOK', 'CASE'], ['BOOK', 'WORM'],
  ['NOTE', 'BOOK'], ['STORY', 'BOOK'],
  ['HOME', 'WORK'], ['HOME', 'TOWN'], ['HOME', 'MADE'],
  ['WORK', 'SHOP'], ['WORK', 'DAY'], ['WORK', 'HORSE'],
  ['HOUSE', 'WORK'], ['HOUSE', 'BOAT'], ['HOUSE', 'HOLD'],
  ['FOOT', 'BALL'], ['BASE', 'BALL'], ['BASKET', 'BALL'],
  ['SKATE', 'BOARD'], ['KEY', 'BOARD'], ['BLACK', 'BOARD'], ['WHITE', 'BOARD'],
  ['DASH', 'BOARD'], ['CUP', 'BOARD'], ['CHESS', 'BOARD'],
  ['CHECK', 'MARK'], ['LAND', 'MARK'],
  ['FLOWER', 'BED'], ['FLOWER', 'POT'],
  ['EYE', 'BROW'], ['EYE', 'BALL'],
  ['TEAR', 'DROP'], ['EAR', 'DROP'], ['DOWN', 'FALL'],
  ['BIRD', 'HOUSE'], ['BIRD', 'BATH'], ['BIRD', 'SEED'],
  ['FISH', 'BOWL'], ['FISH', 'HOOK'], ['GOLD', 'FISH'], ['CAT', 'FISH'], ['JELLY', 'FISH'],
  ['PAN', 'CAKE'], ['CUP', 'CAKE'],
  ['BLUE', 'BERRY'], ['STRAW', 'BERRY'], ['BLACK', 'BERRY'], ['RASP', 'BERRY'],
  ['DRIFT', 'WOOD'], ['WOOD', 'LAND'], ['WOOD', 'WORK'],
  ['SAND', 'STONE'], ['SAND', 'BOX'], ['SAND', 'CASTLE'],
  ['HAND', 'SHAKE'], ['HAND', 'BAG'], ['HAND', 'BOOK'], ['HAND', 'MADE'], ['HAND', 'STAND'],
  ['FOOT', 'STEP'], ['FOOT', 'PRINT'], ['FOOT', 'PATH'],
  ['HEAD', 'ACHE'], ['HEAD', 'LIGHT'], ['HEAD', 'LINE'], ['HEAD', 'PHONE'],
  ['TOOTH', 'BRUSH'], ['TOOTH', 'PASTE'], ['TOOTH', 'ACHE'],
  ['HAIR', 'CUT'], ['HAIR', 'BRUSH'],
  ['SEA', 'SIDE'], ['SEA', 'SHELL'], ['SEA', 'FOOD'], ['SEA', 'HORSE'],
  ['SEA', 'PORT'], ['SEA', 'SHORE'],
  ['LAND', 'SCAPE'], ['LAND', 'SLIDE'],
  ['WIND', 'MILL'], ['WIND', 'FALL'], ['WIND', 'SHIELD'],
  ['STORM', 'CLOUD'], ['CLOUD', 'BURST'],
  ['GOLD', 'SMITH'], ['SILVER', 'SMITH'],
  ['PAPER', 'BACK'], ['PAPER', 'CLIP'],
  ['KEY', 'CHAIN'], ['KEY', 'HOLE'],
  ['LOCK', 'DOWN'],
  ['DOOR', 'BELL'], ['DOOR', 'STEP'], ['DOOR', 'KNOB'],
  ['DRUM', 'STICK'],
  ['LIGHT', 'HOUSE'], ['LIGHT', 'NING'],
  ['ROAD', 'SIDE'], ['ROAD', 'WAY'], ['SIDE', 'WALK'], ['HILL', 'SIDE'],
  ['OVER', 'BOARD'], ['OVER', 'COME'], ['OVER', 'TAKE'], ['OVER', 'LOOK'], ['OVER', 'COAT'],
  ['UNDER', 'DOG'], ['UNDER', 'GROUND'], ['UNDER', 'WEAR'],
  ['BACK', 'GROUND'], ['BACK', 'BONE'], ['BACK', 'PACK'], ['BACK', 'YARD'], ['BACK', 'ACHE'],
  ['FORE', 'HEAD'], ['FORE', 'CAST'],
  ['AFTER', 'NOON'], ['AFTER', 'THOUGHT'],
  ['MID', 'NIGHT'], ['MID', 'DAY'], ['MID', 'TOWN'],
  ['CROSS', 'BOW'], ['CROSS', 'ROAD'], ['CROSS', 'WALK'],
  ['UP', 'LOAD'], ['DOWN', 'LOAD'], ['IN', 'BOX'], ['OUT', 'DOOR'], ['OUT', 'LINE'],
  ['OUT', 'SIDE'], ['IN', 'SIDE'], ['UP', 'HILL'], ['DOWN', 'HILL'],
  ['UP', 'STAIRS'], ['DOWN', 'STAIRS'],
  ['COW', 'BOY'], ['COW', 'GIRL'], ['BUTTER', 'FLY'], ['DRAGON', 'FLY'], ['LADY', 'BUG'],
  ['PINE', 'APPLE'], ['GRAPE', 'FRUIT'], ['PASS', 'WORD'], ['PASS', 'PORT'],
  ['BIRTH', 'DAY'], ['PLAY', 'GROUND'], ['PLAY', 'TIME'],
  ['BATH', 'ROOM'], ['BED', 'ROOM'], ['BED', 'TIME'], ['CLASS', 'ROOM'],
  ['SHOE', 'LACE'], ['EAR', 'ACHE'], ['STOMACH', 'ACHE'],
  ['HEART', 'ACHE'], ['HEART', 'BEAT'], ['HEART', 'BREAK'],
];

/** first + second -> the compound word, for every pair above. */
const COMPOUNDS = new Map();
for (const [first, second] of COMPOUND_PAIRS) {
  COMPOUNDS.set(`${first}+${second}`, first + second);
}

/** Every word that can appear as a tile: each half of at least one compound. */
export const VOCAB = [...new Set(COMPOUND_PAIRS.flat())].sort();

/**
 * The compound made by fusing `first` then `second`, or null when those two words
 * do not fuse (in that order).
 */
export function fuse(first, second) {
  return COMPOUNDS.get(`${first}+${second}`) ?? null;
}

/** Every valid fusion partner for `word`, as [partner, compound] pairs, both orders. */
export function partnersOf(word) {
  const found = [];
  for (const [first, second] of COMPOUND_PAIRS) {
    if (first === word) found.push([second, first + second]);
    else if (second === word) found.push([first, first + second]);
  }
  return found;
}

/** All valid fusions among the words on the tray, as [firstIndex, secondIndex, compound]. */
export function validFusions(tray) {
  const found = [];
  for (let i = 0; i < tray.length; i += 1) {
    for (let j = 0; j < tray.length; j += 1) {
      if (i === j) continue;
      const word = fuse(tray[i], tray[j]);
      if (word !== null) found.push([i, j, word]);
    }
  }
  return found;
}
