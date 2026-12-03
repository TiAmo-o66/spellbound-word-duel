// The duel itself: screens, health, seals, the rack, and what each cast does.
// A duel is plain data, so the screenshot scenes can play it forward with the
// same functions the player uses, and the same seed always gives the same duel.
import {
  BEST_KEY, INVALID_STRIKE_DIVISOR, MIN_WORD, PALINDROME_HEAL, PLAYER_HP,
  RANKS, RETALIATION, RUNE_CYCLE, SEAL_BONUS, SEAL_HP, SEALS, VICTORY_BONUS,
  WARDEN_HP,
} from './config.js';
import { bestWord, canSpell, createBag, dealRack } from './letters.js';
import { scoreWord } from './spells.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** The rune letter the current seal answers to. */
export function runeForSeal(seal) {
  return RUNE_CYCLE[Math.min(seal, RUNE_CYCLE.length - 1)];
}

/** A fresh duel, its rack dealt from the seeded bag. */
export function createDuel(seed) {
  const random = createRandom(seed);
  const bag = createBag(random);
  const state = {
    seed,
    screen: SCREEN_TITLE,
    playerHp: PLAYER_HP,
    wardenHp: WARDEN_HP,
    seal: 0,
    sealsBroken: 0,
    rack: [],
    current: [],
    log: [
      'The Clockwork Warden waits behind five seals.',
      'Spell a word from your rack — every word is a spell.',
    ],
    casts: 0,
    validCasts: 0,
    invalidCasts: 0,
    damageDealt: 0,
    bestSpell: null,
    lastEvent: null,
    over: null,
    best: 0,
  };
  state.rack = dealRack(bag, (word) => scoreWord(word, runeForSeal(0)));
  state.bag = bag;
  try {
    state.best = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    state.best = 0;
  }
  return state;
}

/** The score so far: damage dealt, seals broken, and the victory bonus. */
export function scoreOf(state) {
  return state.damageDealt + state.sealsBroken * SEAL_BONUS + (state.over?.won ? VICTORY_BONUS : 0);
}

export function rankFor(score) {
  let rank = RANKS[0][1];
  for (const [at, name] of RANKS) if (score >= at) rank = name;
  return rank;
}

function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 5) state.log = state.log.slice(-5);
}

function sealCount(wardenHp) {
  return Math.min(SEALS, Math.floor((WARDEN_HP - wardenHp) / SEAL_HP));
}

/** The Warden strikes back for the seal it is guarding. Returns the hit. */
function wardenStrikes(state, divisor = 1) {
  const hit = Math.max(1, Math.ceil(RETALIATION[state.seal] / divisor));
  state.playerHp = Math.max(0, state.playerHp - hit);
  pushLog(state, `The Warden strikes back for ${hit}.`);
  if (state.playerHp <= 0) endDuel(state, false, 'Your health is spent — the Warden stands.');
  return hit;
}

function endDuel(state, won, reason) {
  state.screen = SCREEN_OVER;
  state.over = { won, reason };
  const score = scoreOf(state);
  pushLog(state, won ? `Victory! The last seal breaks — ${score} points.` : reason);
  if (score > state.best) {
    state.best = score;
    try {
      localStorage.setItem(BEST_KEY, String(score));
    } catch {
      // A browser that refuses storage still plays the duel.
    }
  }
}

/** Refill the rack after a cast, keeping it spellable. */
function refillRack(state) {
  const used = new Set(state.current.map((placed) => placed.rackIndex));
  const kept = state.rack.filter((_, index) => !used.has(index));
  const drawn = state.bag.draw(state.rack.length - kept.length);
  const rack = [...kept, ...drawn];
  if (bestWord(rack, (word) => scoreWord(word, runeForSeal(state.seal))) === null) {
    state.rack = dealRack(state.bag, (word) => scoreWord(word, runeForSeal(state.seal)));
  } else {
    state.rack = rack;
  }
  state.current = [];
}

/** Cast the word the player has built. Returns the spell (or the rejection). */
export function cast(state, word) {
  if (state.screen !== SCREEN_PLAY || state.over) return null;
  const upper = word.toUpperCase();
  if (upper.length < MIN_WORD) {
    state.lastEvent = { kind: 'short', text: 'Too short — a spell needs 3 letters', amount: 0 };
    pushLog(state, `"${upper}" is too short to be a spell.`);
    return { valid: false, reason: 'short' };
  }
  const spell = scoreWord(upper, runeForSeal(state.seal));
  state.casts += 1;
  if (!spell.valid) {
    state.invalidCasts += 1;
    pushLog(state, `The lexicon rejects "${upper}" — no such spell.`);
    const hit = wardenStrikes(state, INVALID_STRIKE_DIVISOR);
    // The banner keeps the rejection (the strike is in the log), so the
    // player sees why the word failed instead of only the Warden's reply.
    state.lastEvent = { kind: 'invalid', text: `The lexicon rejects ${upper} — the Warden strikes for ${hit}`, amount: 0 };
    return spell;
  }
  state.validCasts += 1;
  state.damageDealt += spell.damage;
  if (!state.bestSpell || spell.damage > state.bestSpell.damage) state.bestSpell = spell;
  state.wardenHp = Math.max(0, state.wardenHp - spell.damage);
  if (spell.heal > 0) {
    state.playerHp = Math.min(PLAYER_HP, state.playerHp + spell.heal);
  }
  pushLog(state, spell.label + (spell.heal > 0 ? ` — and wards you +${PALINDROME_HEAL}.` : '.'));
  const broken = sealCount(state.wardenHp);
  if (broken > state.sealsBroken) {
    state.sealsBroken = broken;
    state.seal = Math.min(broken, SEALS - 1);
    pushLog(state, `Seal ${broken} breaks! The rune is now ${runeForSeal(state.seal)}.`);
  }
  refillRack(state);
  if (state.wardenHp <= 0) {
    endDuel(state, true, 'The last seal breaks.');
    state.lastEvent = { kind: 'cast', text: `${spell.label} — the last seal breaks!`, amount: spell.damage };
    return spell;
  }
  const hit = wardenStrikes(state);
  // The banner keeps the spell (the strike is in the log): the player sees
  // what their word did, not only the Warden's reply.
  state.lastEvent = { kind: 'cast', text: `${spell.label} · Warden strikes ${hit}`, amount: spell.damage };
  return spell;
}

/** Throw the rack away and deal a fresh one; the Warden strikes for it. */
export function newRack(state) {
  if (state.screen !== SCREEN_PLAY || state.over) return;
  state.rack = dealRack(state.bag, (word) => scoreWord(word, runeForSeal(state.seal)));
  state.current = [];
  pushLog(state, 'You scatter the tiles and draw a fresh rack.');
  const hit = wardenStrikes(state);
  state.lastEvent = { kind: 'strike', text: `Fresh rack — the Warden strikes for ${hit}`, amount: hit };
}

/** Shuffle the rack's tiles in place (free: the Warden does not notice). */
export function shuffleRack(state) {
  const random = createRandom((state.seed + state.casts * 7919 + state.rack.join('').length * 13) | 0);
  const order = state.rack.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  state.rack = order.map((i) => state.rack[i]);
}

/** The word the player has built so far, as a string. */
export function currentWord(state) {
  return state.current.map((placed) => placed.letter).join('');
}

/** Put a rack tile into the word, if it is still free. */
export function addLetter(state, rackIndex) {
  if (state.screen !== SCREEN_PLAY || state.over) return false;
  if (state.current.some((placed) => placed.rackIndex === rackIndex)) return false;
  if (state.current.length >= state.rack.length) return false;
  state.current.push({ letter: state.rack[rackIndex], rackIndex });
  return true;
}

/** Take a placed letter back out of the word. */
export function removeLetter(state, position) {
  if (position < 0 || position >= state.current.length) return false;
  state.current.splice(position, 1);
  return true;
}

/** Take the last placed letter back. */
export function backspace(state) {
  return removeLetter(state, state.current.length - 1);
}

/** Clear the word being built. */
export function clearWord(state) {
  state.current = [];
}

/** Start the duel from the title screen. */
export function startDuel(state) {
  state.screen = SCREEN_PLAY;
  state.lastEvent = { kind: 'start', text: 'The duel begins — spell your first word!', amount: 0 };
  pushLog(state, 'The duel begins. Spell your first word!');
}

/** The strongest word the rack can spell right now (the autopilot's pick). */
export function autopilotWord(state) {
  return bestWord(state.rack, (word) => scoreWord(word, runeForSeal(state.seal)));
}

/** Play the strongest word available, once. Used by the screenshot scenes. */
export function autopilotCast(state) {
  const word = autopilotWord(state);
  if (!word) {
    newRack(state);
    return;
  }
  state.current = [];
  const used = {};
  for (const letter of word) {
    const index = state.rack.findIndex((tile, i) => tile === letter && !used[i]);
    if (index === -1) return;
    used[index] = true;
    state.current.push({ letter, rackIndex: index });
  }
  cast(state, word);
}
