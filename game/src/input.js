// Keyboard and mouse: typing a letter claims a free rack tile with that
// letter; Enter casts; Backspace takes a letter back; Escape clears.
import {
  addLetter, backspace, cast, clearWord, currentWord, removeLetter,
} from './duel.js';

/** The free rack tile holding `letter`, or -1 when the rack has none left. */
function freeTile(state, letter) {
  const used = new Set(state.current.map((placed) => placed.rackIndex));
  return state.rack.findIndex((tile, index) => tile === letter && !used.has(index));
}

/**
 * Wire the buttons and keys. `actions` is what the buttons do (start, cast,
 * shuffle, new rack, help, again); the game logic itself lives in duel.js.
 */
export function wireInput(state, actions) {
  const $ = (id) => document.getElementById(id);
  $('startBtn').addEventListener('click', actions.start);
  $('againBtn').addEventListener('click', actions.again);
  $('castBtn').addEventListener('click', actions.cast);
  $('clearBtn').addEventListener('click', actions.clear);
  $('shuffleBtn').addEventListener('click', actions.shuffle);
  $('newRackBtn').addEventListener('click', actions.newRack);
  $('helpBtn').addEventListener('click', actions.help);
  $('closeHelpBtn').addEventListener('click', actions.help);

  // The rack and word tiles call back into the state; render.js invokes them.
  state.onAddLetter = (index) => {
    if (addLetter(state, index)) actions.afterMove();
  };
  state.onRemoveLetter = (position) => {
    if (removeLetter(state, position)) actions.afterMove();
  };

  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play' || state.over) {
      if (event.key === 'Enter' && state.screen === 'title') actions.start();
      if (event.key === 'Enter' && state.screen === 'over') actions.again();
      return;
    }
    if (event.key === 'Enter') {
      actions.cast();
    } else if (event.key === 'Backspace') {
      if (backspace(state)) actions.afterMove();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      clearWord(state);
      actions.afterMove();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      const index = freeTile(state, event.key.toUpperCase());
      if (index !== -1 && addLetter(state, index)) actions.afterMove();
    }
  });
}

/** The word the player has built, for the cast button. */
export function wordToCast(state) {
  return currentWord(state);
}
