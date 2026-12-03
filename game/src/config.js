// SPELLBOUND tuning: every number and colour in one place.
// The duel: you (120 HP) face the Clockwork Warden (150 HP, five seals of 30 HP).
// Each word you cast is a spell; the Warden strikes back after every cast.
export const RACK_SIZE = 7;
export const MIN_WORD = 3;
export const PLAYER_HP = 120;
export const WARDEN_HP = 150;
export const SEAL_HP = 30;
export const SEALS = 5;

// What the Warden's strike costs you, by the seal it is guarding (0-based).
export const RETALIATION = [6, 8, 10, 12, 14];

// Damage of a word: the sum of its letter powers, plus a length bonus.
export const LENGTH_BONUS_PER_LETTER = 2;
// A word holding J, Q, X or Z is a surge spell: double damage.
export const SURGE_LETTERS = new Set(['J', 'Q', 'X', 'Z']);
export const SURGE_MULTIPLIER = 2;
// A word holding the seal's rune letter doubles again.
export const RUNE_MULTIPLIER = 2;
// Using every tile of the rack is a grand spell: a flat bonus after multipliers.
export const GRAND_SPELL_BONUS = 25;
// A palindrome wards you: it heals as well as harms.
export const PALINDROME_HEAL = 12;
// A word the lexicon rejects still costs you: the Warden strikes for half.
export const INVALID_STRIKE_DIVISOR = 2;

// The rune letter of each seal, in order. Common letters, so a player can
// reach them; the seal's letter is shown on screen from the round's start.
export const RUNE_CYCLE = ['E', 'A', 'T', 'S', 'R'];

// Rank titles by final score. A win lands near 500 (damage, five seals at
// 50 each, the victory bonus); only a duel of huge words reaches Archmage.
export const RANKS = [
  [0, 'Apprentice'],
  [150, 'Adept'],
  [300, 'Spellbinder'],
  [420, 'Warlock'],
  [520, 'Archmage'],
];

export const VICTORY_BONUS = 100;
export const SEAL_BONUS = 50;

// The playfield is a fixed 1280x720 logical stage; the page scales it to fit
// the window, so no rule depends on the screen size.
export const STAGE = { width: 1280, height: 720 };

export const PALETTE = {
  backdrop: '#171226',
  panel: '#221a38',
  panelEdge: '#4a3a72',
  ink: '#f4ead8',
  muted: '#b8aed6',
  gold: '#f2c94c',
  violet: '#9b7ff0',
  ember: '#e5534b',
  leaf: '#6fce7c',
  tile: '#2e2450',
  tileEdge: '#6b57a8',
  tileUsed: '#1a1430',
  warden: '#e5534b',
  player: '#6fce7c',
};

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_BODY = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'spellbound.best';
