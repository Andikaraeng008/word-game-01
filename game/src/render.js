// Vowel Drought — the renderer. It draws a game state into the DOM and
// nothing else: every number, tile and message on screen comes from here,
// so a screenshot always shows exactly what the game thinks.
import { ROUND_SECONDS, ROUND_TARGETS, ROUND_COUNT, LETTER_VALUES } from './config.js';
import {
  SCREEN_TITLE,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_OVER,
  currentWord,
  roundSummary,
  roundTitle,
} from './game.js';

const $ = (id) => document.getElementById(id);

/** Show one screen, hide the others. */
function showScreen(name) {
  for (const [id, key] of [
    ['screen-title', SCREEN_TITLE],
    ['screen-play', SCREEN_PLAY],
    ['screen-round', SCREEN_ROUND],
    ['screen-over', SCREEN_OVER],
  ]) {
    $(id).classList.toggle('hidden', key !== name);
  }
}

/** mm:ss for the timer. */
function clockText(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Draw the rack tiles, marking picked and used ones. */
function renderRack(game, onPick) {
  const rack = $('rack');
  rack.textContent = '';
  game.rack.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.textContent = letter;
    const value = document.createElement('small');
    value.textContent = String(LETTER_VALUES[letter] ?? 1);
    tile.appendChild(value);
    if (game.picked.includes(i)) tile.classList.add('picked');
    tile.addEventListener('click', () => onPick(i));
    rack.appendChild(tile);
  });
}

/** Draw the title screen's preview tiles. */
function renderTitleTiles(game) {
  const box = $('title-tiles');
  box.textContent = '';
  const letters = ['V', 'O', 'W', 'E', 'L', 'D', 'R', 'O', 'U', 'G', 'H', 'T'];
  for (const letter of letters) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    tile.textContent = letter;
    const value = document.createElement('small');
    value.textContent = String(LETTER_VALUES[letter] ?? 1);
    tile.appendChild(value);
    box.appendChild(tile);
  }
}

/** Draw the whole state. `onPick` is called with a rack index on tile click. */
export function render(game, onPick) {
  showScreen(game.screen);
  if (game.screen === SCREEN_TITLE) {
    renderTitleTiles(game);
    return;
  }
  if (game.screen === SCREEN_ROUND) {
    $('round-title').textContent = roundTitle(game);
    $('round-line').textContent = roundSummary(game);
    $('round-best').textContent = game.bestWord
      ? `Best word so far: ${game.bestWord} (${game.bestWordPoints} pts)`
      : 'No word banked yet.';
    return;
  }
  if (game.screen === SCREEN_OVER) {
    $('over-title').textContent = game.won ? 'YOU BEAT THE DROUGHT!' : 'GAME OVER';
    $('over-sub').textContent = game.overReason;
    $('over-score').textContent = String(game.score);
    $('over-rounds').textContent = `Rounds cleared: ${game.roundsCleared} / ${ROUND_COUNT}`;
    $('over-best').textContent = game.bestWord
      ? `Best word: ${game.bestWord} (${game.bestWordPoints} pts)`
      : 'Best word: —';
    $('over-words').textContent = `Words spelled: ${game.totalWords} · Best combo: x${game.bestCombo}`;
    return;
  }
  // Play screen.
  $('hud-round').textContent = `${game.round} / ${ROUND_COUNT}`;
  $('hud-time').textContent = clockText(game.timeLeft);
  $('hud-score').textContent = String(game.score);
  $('hud-target').textContent = String(ROUND_TARGETS[game.round - 1]);
  $('hud-combo').textContent = `x${game.combo}`;
  $('banned-letter').textContent = game.banned;
  $('time-fill').style.width = `${(game.timeLeft / ROUND_SECONDS) * 100}%`;
  const word = currentWord(game);
  $('current-word').textContent = word === '' ? '\u00a0' : word;
  const message = $('message');
  message.textContent = game.message;
  message.className = `message ${game.messageKind}`;
  renderRack(game, onPick);
  const history = $('history');
  history.textContent = '';
  for (const entry of game.history) {
    const item = document.createElement('li');
    item.textContent = `${entry.word} `;
    const points = document.createElement('span');
    points.textContent = `+${entry.points}`;
    item.appendChild(points);
    history.appendChild(item);
  }
  if (game.history.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'No words yet — spell one!';
    history.appendChild(item);
  }
}
