// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh duel, steered by the autopilot (always the
// strongest word the rack can spell), so the frame is what a real game looks
// like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, addLetter, autopilotCast, autopilotWord, startDuel } from './duel.js';

/** How many autopilot casts the mid-game scene plays before its frame. */
const PLAY_CASTS = 5;
/** How many letters of the next word the mid-game scene leaves half-built. */
const PLAY_WORD_SHOWN = 3;

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, state) {
  if (name !== 'play' && name !== 'end') {
    state.screen = SCREEN_TITLE;
    return SCREEN_TITLE;
  }
  startDuel(state);
  if (name === 'play') {
    for (let i = 0; i < PLAY_CASTS && !state.over; i += 1) autopilotCast(state);
    if (!state.over) {
      // Leave the next word half-built on the rack, so the frame shows a
      // word in progress (gold tiles, the rest dimmed) as well as the duel.
      const word = autopilotWord(state);
      if (word) {
        const used = {};
        let placed = 0;
        for (const letter of word) {
          if (placed >= PLAY_WORD_SHOWN) break;
          const index = state.rack.findIndex((tile, i) => tile === letter && !used[i]);
          if (index === -1) break;
          used[index] = true;
          if (addLetter(state, index)) placed += 1;
        }
      }
    }
    return state.over ? SCREEN_OVER : SCREEN_PLAY;
  }
  // The end scene plays until the duel is over, one way or the other.
  let guard = 0;
  while (!state.over && guard < 60) {
    autopilotCast(state);
    guard += 1;
  }
  return SCREEN_OVER;
}
