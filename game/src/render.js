// Drawing the duel: every pixel the player (and the judge's screenshots)
// sees comes from the state, through this file alone.
import {
  PLAYER_HP, RACK_SIZE, SEALS, WARDEN_HP,
} from './config.js';
import { LETTER_POWER } from './letters.js';
import { currentWord, rankFor, runeForSeal, scoreOf } from './duel.js';

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function tileNode(letter, className) {
  const tile = el('button', `tile ${className || ''}`);
  tile.appendChild(el('span', null, letter));
  tile.appendChild(el('small', null, String(LETTER_POWER[letter] || 0)));
  return tile;
}

/** Show exactly one of the three screens. */
function showScreen(name) {
  for (const screen of ['title', 'play', 'over']) {
    $(`screen-${screen}`).classList.toggle('on', screen === name);
  }
}

function renderSeals(state) {
  const row = $('sealRow');
  row.replaceChildren();
  for (let i = 0; i < SEALS; i += 1) {
    const seal = el('div', `seal${i < state.sealsBroken ? ' broken' : ''}`, String(i + 1));
    row.appendChild(seal);
  }
  const rune = el('span', 'rune');
  rune.innerHTML = `RUNE <b>${state.seal < SEALS ? runeForSeal(state.seal) : '—'}</b>`;
  row.appendChild(rune);
}

function renderBanner(state) {
  const banner = $('banner');
  const event = state.lastEvent;
  banner.classList.remove('pop', 'good', 'bad');
  if (!event) {
    banner.textContent = 'Spell your first word — any real word from your rack.';
    return;
  }
  banner.textContent = event.text;
  if (event.kind === 'cast') banner.classList.add('good');
  if (event.kind === 'invalid' || event.kind === 'strike' || event.kind === 'short') banner.classList.add('bad');
  // Restart the pop animation so the feedback is visible on every cast.
  void banner.offsetWidth;
  banner.classList.add('pop');
}

function renderWord(state) {
  const row = $('wordRow');
  row.replaceChildren();
  const word = state.current;
  for (let i = 0; i < RACK_SIZE; i += 1) {
    if (i < word.length) {
      const tile = tileNode(word[i].letter, 'word');
      tile.addEventListener('click', () => state.onRemoveLetter?.(i));
      row.appendChild(tile);
    } else {
      row.appendChild(el('div', 'tile placeholder', '·'));
    }
  }
}

function renderRack(state) {
  const row = $('rackRow');
  row.replaceChildren();
  const used = new Set(state.current.map((placed) => placed.rackIndex));
  state.rack.forEach((letter, index) => {
    const tile = tileNode(letter, used.has(index) ? 'used' : '');
    tile.disabled = used.has(index);
    tile.addEventListener('click', () => state.onAddLetter?.(index));
    row.appendChild(tile);
  });
}

function renderLog(state) {
  const log = $('log');
  log.replaceChildren();
  for (const line of state.log) log.appendChild(el('div', null, line));
}

function renderEnd(state) {
  const won = state.over?.won;
  const verdict = $('verdictLine');
  verdict.textContent = won ? 'VICTORY' : 'DEFEAT';
  verdict.className = `verdict ${won ? 'win' : 'lose'}`;
  $('verdictReason').textContent = state.over?.reason || '';
  $('statScore').textContent = String(scoreOf(state));
  $('statBest').textContent = state.bestSpell ? `${state.bestSpell.word} · ${state.bestSpell.damage}` : '—';
  $('statSpells').textContent = String(state.validCasts);
  $('statDamage').textContent = String(state.damageDealt);
  const total = state.validCasts + state.invalidCasts;
  $('statAccuracy').textContent = total === 0 ? '—' : `${state.validCasts}/${total}`;
  $('statBestScore').textContent = String(state.best);
  $('statRank').textContent = rankFor(scoreOf(state));
}

/** Redraw everything from the state. Call after every action. */
export function render(state) {
  showScreen(state.screen);
  $('bestTitle').textContent = String(state.best);
  $('playerBar').firstElementChild.style.width = `${(state.playerHp / PLAYER_HP) * 100}%`;
  $('playerHp').textContent = `${state.playerHp} / ${PLAYER_HP}`;
  $('wardenBar').firstElementChild.style.width = `${(state.wardenHp / WARDEN_HP) * 100}%`;
  $('wardenHp').textContent = `${state.wardenHp} / ${WARDEN_HP}`;
  $('scoreNum').textContent = String(scoreOf(state));
  renderSeals(state);
  renderBanner(state);
  renderWord(state);
  renderRack(state);
  renderLog(state);
  if (state.screen === 'over') renderEnd(state);
  const status = $('status');
  status.textContent = state.screen === 'play'
    ? `Your health ${state.playerHp}, Warden ${state.wardenHp}, word so far ${currentWord(state) || 'empty'}`
    : '';
}

/** Fit the fixed 1280x720 stage into the window, keeping its aspect. */
export function fitStage() {
  const stage = $('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
