// Vowel Drought — the game state. Pure logic, no DOM: a state machine with
// four screens (title, play, round, over) that the renderer draws and the
// input module drives. The timer only moves when tick() is called, so the
// screenshot autopilot can play the real game forward as fast as it likes.
import {
  MIN_WORD_LENGTH,
  NEW_RACK_COST,
  RACK_SIZE,
  ROUND_COUNT,
  ROUND_SECONDS,
  ROUND_TARGETS,
  BANNED_VOWELS,
} from './config.js';
import { dealRack, refillRack } from './rack.js';
import { mulberry32, shuffled } from './random.js';
import { scoreWord, validateWord } from './rules.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

/** A fresh game for a seed. The seed fixes the banned-vowel order. */
export function createGame(seed) {
  const rng = mulberry32(seed);
  const bannedOrder = shuffled(rng, BANNED_VOWELS);
  return {
    seed,
    rng,
    bannedOrder,
    screen: SCREEN_TITLE,
    round: 1,
    banned: bannedOrder[0],
    rack: dealRack(rng),
    picked: [],
    score: 0,
    roundScore: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: ROUND_SECONDS,
    message: '',
    messageKind: '',
    history: [],
    bestWord: null,
    bestWordPoints: 0,
    totalWords: 0,
    roundsCleared: 0,
    won: false,
    overReason: '',
  };
}

/** The letters currently picked, in order, as a word. */
export function currentWord(game) {
  return game.picked.map((i) => game.rack[i]).join('');
}

/** Start (or restart) a round: fresh rack, full timer, empty history. */
export function startRound(game) {
  game.rack = dealRack(game.rng);
  game.picked = [];
  game.roundScore = 0;
  game.combo = 0;
  game.timeLeft = ROUND_SECONDS;
  game.history = [];
  game.banned = game.bannedOrder[game.round - 1];
  game.message = `Spell a word from the rack — no ${game.banned} allowed!`;
  game.messageKind = '';
  game.screen = SCREEN_PLAY;
}

/** Begin the game from the title screen. */
export function startGame(game) {
  game.round = 1;
  game.score = 0;
  game.roundsCleared = 0;
  game.totalWords = 0;
  game.bestWord = null;
  game.bestWordPoints = 0;
  game.bestCombo = 0;
  game.won = false;
  game.overReason = '';
  startRound(game);
}

/** Pick or unpick a rack tile by index. */
export function pickTile(game, index) {
  if (game.screen !== SCREEN_PLAY) return;
  const at = game.picked.indexOf(index);
  if (at !== -1) {
    game.picked.splice(at, 1);
    return;
  }
  if (game.picked.length >= game.rack.length) return;
  game.picked.push(index);
}

/** Pick the first free tile holding `letter`, for keyboard play. */
export function pickLetter(game, letter) {
  if (game.screen !== SCREEN_PLAY) return false;
  for (let i = 0; i < game.rack.length; i++) {
    if (game.rack[i] === letter && !game.picked.includes(i)) {
      game.picked.push(i);
      return true;
    }
  }
  return false;
}

/** Undo the last picked tile. */
export function undoPick(game) {
  game.picked.pop();
}

/** Clear the current word. */
export function clearPicked(game) {
  game.picked = [];
}

/** Shuffle the rack's order (free). Picked tiles stay picked. */
export function shuffleRack(game) {
  if (game.screen !== SCREEN_PLAY) return;
  const pickedLetters = game.picked.map((i) => game.rack[i]);
  const rest = game.rack.filter((_, i) => !game.picked.includes(i));
  const mixed = shuffled(game.rng, rest);
  game.rack = [...pickedLetters, ...mixed];
  game.picked = pickedLetters.map((_, i) => i);
}

/** Redeal the whole rack for NEW_RACK_COST points. */
export function newRack(game) {
  if (game.screen !== SCREEN_PLAY) return;
  game.score = Math.max(0, game.score - NEW_RACK_COST);
  game.roundScore = Math.max(0, game.roundScore - NEW_RACK_COST);
  game.rack = dealRack(game.rng);
  game.picked = [];
  game.message = `New rack dealt (−${NEW_RACK_COST} pts).`;
  game.messageKind = '';
}

/** Submit the current word. Valid words bank points and refill tiles. */
export function submitWord(game) {
  if (game.screen !== SCREEN_PLAY) return;
  const word = currentWord(game);
  if (word.length === 0) {
    game.message = 'Pick some letters first!';
    game.messageKind = 'bad';
    return;
  }
  const check = validateWord(word, game.banned, game.rack);
  if (!check.ok) {
    game.combo = 0;
    game.message = check.reason;
    game.messageKind = 'bad';
    game.picked = [];
    return;
  }
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  const points = scoreWord(word, game.combo);
  game.score += points;
  game.roundScore += points;
  game.totalWords += 1;
  if (points > game.bestWordPoints) {
    game.bestWord = word;
    game.bestWordPoints = points;
  }
  const used = new Set(check.indexes);
  game.rack = refillRack(game.rack, used, game.rng);
  game.picked = [];
  game.history.push({ word, points, combo: game.combo });
  game.message = `Nice! ${word} = ${points} pts${game.combo > 1 ? ` (combo x${game.combo})` : ''}`;
  game.messageKind = 'good';
  if (game.roundScore >= ROUND_TARGETS[game.round - 1]) {
    endRound(game, true);
  }
}

/** Move the clock forward by dt seconds. The round ends at zero. */
export function tick(game, dt) {
  if (game.screen !== SCREEN_PLAY) return;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) {
    endRound(game, game.roundScore >= ROUND_TARGETS[game.round - 1]);
  }
}

/** Close a round: cleared (target met) or failed (time out, short). */
export function endRound(game, cleared) {
  if (cleared) {
    game.roundsCleared += 1;
    if (game.round >= ROUND_COUNT) {
      game.won = true;
      game.overReason = 'You beat the drought — all five vowels survived without!';
      game.screen = SCREEN_OVER;
      return;
    }
    game.screen = SCREEN_ROUND;
    return;
  }
  game.won = false;
  game.overReason = `Round ${game.round} ended at ${game.roundScore} of ${ROUND_TARGETS[game.round - 1]} — the drought wins this time.`;
  game.screen = SCREEN_OVER;
}

/** Advance from the round-end screen to the next round. */
export function nextRound(game) {
  if (game.screen !== SCREEN_ROUND) return;
  game.round += 1;
  startRound(game);
}

/** The round-end headline. */
export function roundTitle(game) {
  return `ROUND ${game.round} CLEAR!`;
}

/** The round-end summary line. */
export function roundSummary(game) {
  const target = ROUND_TARGETS[game.round - 1];
  return `You scored ${game.roundScore} — target was ${target}.`;
}
