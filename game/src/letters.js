// The letter bag and the rack: what a word can be built from.
// Powers follow the familiar Scrabble values, so a player can guess them:
// common letters are cheap, rare letters are strong.
import { RACK_SIZE } from './config.js';
import { LEXICON } from './words.js';
import { shuffle } from './random.js';

export const LETTER_POWER = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// How many of each letter the bag holds (the familiar 98-tile distribution).
const BAG_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4,
  M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1,
  Y: 2, Z: 1,
};

function fullBag() {
  const bag = [];
  for (const [letter, count] of Object.entries(BAG_COUNTS)) {
    for (let i = 0; i < count; i += 1) bag.push(letter);
  }
  return bag;
}

/** A tile bag: draw letters, reshuffling a fresh bag when it runs out. */
export function createBag(random) {
  let tiles = shuffle(fullBag(), random);
  return {
    draw(n) {
      const out = [];
      while (out.length < n) {
        if (tiles.length === 0) tiles = shuffle(fullBag(), random);
        out.push(tiles.pop());
      }
      return out;
    },
  };
}

/** Can `word` be spelled from these rack tiles (each tile used once)? */
export function canSpell(word, rack) {
  const counts = {};
  for (const tile of rack) counts[tile] = (counts[tile] || 0) + 1;
  for (const letter of word) {
    if (!counts[letter]) return false;
    counts[letter] -= 1;
  }
  return true;
}

/** The best word (by damage) the rack can spell, or null when it holds none. */
export function bestWord(rack, scoreWord) {
  let best = null;
  let bestScore = -1;
  for (const word of LEXICON) {
    if (word.length < 3 || word.length > rack.length) continue;
    if (!canSpell(word, rack)) continue;
    const score = scoreWord(word, null).damage;
    if (score > bestScore) {
      bestScore = score;
      best = word;
    }
  }
  return best;
}

/** Deal a rack that holds at least one spellable word (re-deal if it does not). */
export function dealRack(bag, scoreWord) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const rack = bag.draw(RACK_SIZE);
    if (bestWord(rack, scoreWord) !== null) return rack;
    // A dead rack's tiles go back in the bag's draw pile by simply drawing
    // again: the bag is long, and a re-deal is cheap and deterministic.
  }
  // Extremely unlikely: fall back to a rack that spells CAT.
  return ['C', 'A', 'T', 'E', 'R', 'S', 'N'];
}
