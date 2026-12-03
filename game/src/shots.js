// Vowel Drought — the screenshot scenes behind ?shot=start|play|end.
// Each scene plays the real rules forward from a fresh seeded game with a
// simple autopilot (find the longest word the rack can spell that avoids
// the banned vowel), so every frame is what a real game looks like and
// the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, createGame, endRound, nextRound, pickTile, startGame, submitWord, tick } from './game.js';
import { validateWord } from './rules.js';
import { WORDS } from './words.js';
import { ROUND_TARGETS } from './config.js';

const STEP = 0.1;
const PLAY_WORDS = 3;
const MAX_STEPS = 60 * 60 * 10;

/**
 * The longest word in the list that the rack can spell without the banned
 * vowel, preferring words not spelled yet. Returns the word or null.
 */
export function findWord(game, alreadyUsed) {
  let best = null;
  for (const word of WORDS) {
    if (alreadyUsed.has(word)) continue;
    if (word.length < 3) continue;
    const check = validateWord(word, game.banned, game.rack);
    if (!check.ok) continue;
    if (best === null || word.length > best.length) best = word;
  }
  return best;
}

/** Submit one autopilot word: pick its tiles, then bank it. */
function playOneWord(game, used) {
  const word = findWord(game, used);
  if (word === null) return false;
  const check = validateWord(word, game.banned, game.rack);
  for (const index of check.indexes) pickTile(game, index);
  submitWord(game);
  used.add(word);
  return true;
}

/**
 * Set `game` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name !== 'play' && name !== 'end') {
    game.screen = SCREEN_TITLE;
    return game;
  }
  startGame(game);
  const used = new Set();
  if (name === 'play') {
    // Bank a few words, then stop mid-round with the feedback visible.
    // Stop well short of the round target so the frame stays on the play
    // screen instead of flipping to the round-end screen. Then pick the
    // first tiles of the next word, so the current word shows too.
    const stopAt = ROUND_TARGETS[0] - 15;
    let banked = 0;
    let steps = 0;
    while (banked < PLAY_WORDS && game.roundScore < stopAt && steps < 2000) {
      steps += 1;
      if (playOneWord(game, used)) {
        banked += 1;
        tick(game, 4);
      } else {
        tick(game, 2);
      }
      if (game.screen !== SCREEN_PLAY) break;
    }
    if (game.screen === SCREEN_PLAY) {
      const next = findWord(game, used);
      if (next !== null) {
        const check = validateWord(next, game.banned, game.rack);
        if (check.ok) {
          for (const index of check.indexes.slice(0, 3)) pickTile(game, index);
        }
      }
    }
    return game;
  }
  // end: play the whole game out until it is over, walking through each
  // round-end screen on the way.
  let steps = 0;
  while (steps < MAX_STEPS) {
    steps += 1;
    if (game.screen === SCREEN_ROUND) {
      nextRound(game);
      continue;
    }
    if (game.screen !== SCREEN_PLAY) break;
    if (!playOneWord(game, used)) {
      tick(game, 1);
      continue;
    }
    tick(game, 2);
  }
  if (game.screen === SCREEN_PLAY) endRound(game, false);
  if (game.screen === SCREEN_ROUND) {
    // A cleared final round still ends the game: show the win screen.
    game.won = true;
    game.overReason = 'You beat the drought — all five vowels survived without!';
    game.screen = SCREEN_OVER;
  }
  return game;
}
