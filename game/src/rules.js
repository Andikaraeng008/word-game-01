// Vowel Drought — the word rules. A word is valid only when it is long
// enough, in the dictionary, free of the banned vowel, and spellable from
// the rack. Scoring rewards long words and rare letters, then the combo.
import {
  COMBO_MAX,
  COMBO_STEP,
  LENGTH_BONUS_PER_LETTER,
  LETTER_VALUES,
  MIN_WORD_LENGTH,
} from './config.js';
import { rackIndexesFor } from './rack.js';
import { WORD_SET } from './words.js';

/**
 * Check a word against the rules. Returns { ok: true, indexes } when the
 * word may be banked, else { ok: false, reason } with a message the
 * player can read.
 */
export function validateWord(word, banned, rack) {
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: `Too short — words need ${MIN_WORD_LENGTH} letters.` };
  }
  if (word.includes(banned)) {
    return { ok: false, reason: `No ${banned} allowed this round!` };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, reason: `"${word}" is not in the word list.` };
  }
  const indexes = rackIndexesFor(rack, word);
  if (indexes === null) {
    return { ok: false, reason: 'The rack cannot spell that word.' };
  }
  return { ok: true, indexes };
}

/** The points a word is worth before the combo multiplier. */
export function basePoints(word) {
  let points = 0;
  for (const letter of word) points += LETTER_VALUES[letter] ?? 1;
  points += Math.max(0, word.length - MIN_WORD_LENGTH) * LENGTH_BONUS_PER_LETTER;
  return points;
}

/** The combo multiplier for a streak of `combo` valid words in a row. */
export function comboMultiplier(combo) {
  return Math.min(1 + (combo - 1) * COMBO_STEP, COMBO_MAX);
}

/** The final points for a word at the given combo. */
export function scoreWord(word, combo) {
  return Math.round(basePoints(word) * comboMultiplier(combo));
}
