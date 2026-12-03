// A word becomes a spell: this file reads the spell off the word itself.
// Damage is the sum of the letter powers plus a length bonus; a word holding
// a surge letter (J, Q, X, Z) doubles, a word holding the seal's rune letter
// doubles again, and using every tile of the rack adds a grand bonus. A
// palindrome wards the caster as well as harming the Warden.
import {
  GRAND_SPELL_BONUS, LENGTH_BONUS_PER_LETTER, MIN_WORD, PALINDROME_HEAL,
  RACK_SIZE, RUNE_MULTIPLIER, SURGE_LETTERS, SURGE_MULTIPLIER,
} from './config.js';
import { LETTER_POWER } from './letters.js';
import { LEXICON } from './words.js';

export function isPalindrome(word) {
  return word.length >= MIN_WORD && word === [...word].reverse().join('');
}

/**
 * Score a word against the seal's rune letter. Returns the spell, whether
 * or not the word is in the lexicon: `valid` says if the lexicon holds it.
 */
export function scoreWord(word, runeLetter) {
  const upper = word.toUpperCase();
  const valid = LEXICON.has(upper);
  let base = 0;
  for (const letter of upper) base += LETTER_POWER[letter] || 0;
  base += Math.max(0, upper.length - MIN_WORD) * LENGTH_BONUS_PER_LETTER;
  const surge = [...upper].some((letter) => SURGE_LETTERS.has(letter));
  const rune = runeLetter !== null && upper.includes(runeLetter);
  const grand = upper.length === RACK_SIZE;
  const palindrome = isPalindrome(upper);
  let multiplier = 1;
  if (surge) multiplier *= SURGE_MULTIPLIER;
  if (rune) multiplier *= RUNE_MULTIPLIER;
  let damage = base * multiplier;
  if (grand) damage += GRAND_SPELL_BONUS;
  return {
    word: upper, valid, base, damage, surge, rune, grand, palindrome,
    heal: palindrome ? PALINDROME_HEAL : 0,
    // A one-line account of the spell, for the log and the judge's screenshots.
    label: [
      upper,
      `— ${damage} damage`,
      surge ? 'SURGE ×2' : null,
      rune ? `RUNE ${runeLetter} ×2` : null,
      grand ? 'GRAND SPELL' : null,
      palindrome ? `WARD +${PALINDROME_HEAL}` : null,
    ].filter(Boolean).join(' '),
  };
}
