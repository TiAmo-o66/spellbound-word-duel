// Boot: build the duel, wire the input, stage a screenshot scene when the
// page is opened with ?shot=start|play|end, and draw.
import {
  SCREEN_PLAY, cast, clearWord, createDuel, currentWord, newRack,
  shuffleRack, startDuel,
} from './duel.js';
import { fitStage, render } from './render.js';
import { stageShot } from './shots.js';
import { wireInput } from './input.js';
import { sound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0
  ? seedParam
  : (Date.now() % 2147483646) + 1;

let state = createDuel(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

function draw() {
  render(state);
}

const actions = {
  start() {
    startDuel(state);
    draw();
  },
  again() {
    // A fresh duel, a fresh seed: a plain reload without the shot params.
    window.location.href = window.location.pathname;
  },
  cast() {
    if (state.screen !== SCREEN_PLAY || state.over) return;
    const sealsBefore = state.sealsBroken;
    const spell = cast(state, currentWord(state));
    if (spell) {
      if (spell.valid) {
        sound.cast();
        if (state.sealsBroken > sealsBefore) sound.seal();
        if (state.over?.won) sound.victory();
      } else if (spell.reason !== 'short') {
        sound.invalid();
        sound.strike();
      }
    }
    draw();
  },
  clear() {
    clearWord(state);
    draw();
  },
  shuffle() {
    shuffleRack(state);
    draw();
  },
  newRack() {
    const hpBefore = state.playerHp;
    newRack(state);
    if (state.playerHp < hpBefore) sound.strike();
    draw();
  },
  help() {
    document.getElementById('howtoOverlay').classList.toggle('on');
  },
  afterMove() {
    draw();
  },
};

wireInput(state, actions);
window.addEventListener('resize', fitStage);
fitStage();
draw();
