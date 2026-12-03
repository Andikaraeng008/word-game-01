// Vowel Drought — the numbers that tune the game. One place, so a round's
// length, targets and letter values are easy to find and change.
export const ROUND_COUNT = 5;
export const ROUND_SECONDS = 60;
export const RACK_SIZE = 12;
export const MIN_WORD_LENGTH = 3;
export const NEW_RACK_COST = 10;
export const BANNED_VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Points a round must reach to advance, one per round. */
export const ROUND_TARGETS = [40, 60, 80, 100, 130];

/** Points per letter, by how rare it is. */
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

/** Extra points for a long word: (length - MIN_WORD_LENGTH) * this. */
export const LENGTH_BONUS_PER_LETTER = 2;

/** Combo multiplier grows 25% per word in a row, capped at this. */
export const COMBO_STEP = 0.25;
export const COMBO_MAX = 3;
