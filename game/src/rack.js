// Vowel Drought — the letter rack. Tiles come from a weighted bag (common
// letters are more likely), and used tiles are refilled so the rack always
// holds RACK_SIZE tiles.
import { RACK_SIZE } from './config.js';
import { randomPick } from './random.js';

/** The letter bag: each letter repeated by its rough English frequency. */
const LETTER_BAG = [
  'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A',
  'B', 'B',
  'C', 'C', 'C',
  'D', 'D', 'D', 'D',
  'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E',
  'F', 'F',
  'G', 'G', 'G',
  'H', 'H',
  'I', 'I', 'I', 'I', 'I', 'I', 'I', 'I', 'I',
  'J',
  'K',
  'L', 'L', 'L', 'L',
  'M', 'M',
  'N', 'N', 'N', 'N', 'N', 'N',
  'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O',
  'P', 'P',
  'Q',
  'R', 'R', 'R', 'R', 'R', 'R',
  'S', 'S', 'S', 'S',
  'T', 'T', 'T', 'T', 'T', 'T',
  'U', 'U', 'U', 'U',
  'V', 'V',
  'W', 'W',
  'X',
  'Y', 'Y',
  'Z',
];

/** Deal a fresh rack of RACK_SIZE tiles using rng. */
export function dealRack(rng) {
  const rack = [];
  for (let i = 0; i < RACK_SIZE; i++) rack.push(randomPick(rng, LETTER_BAG));
  return rack;
}

/** Draw one fresh tile using rng. */
export function drawTile(rng) {
  return randomPick(rng, LETTER_BAG);
}

/**
 * Refill the rack after tiles were used: every used position gets a new
 * tile. `used` is a Set of rack indexes that were spent.
 */
export function refillRack(rack, used, rng) {
  return rack.map((tile, i) => (used.has(i) ? drawTile(rng) : tile));
}

/**
 * Which rack indexes spell `word` (letters used once each), or null when
 * the rack cannot spell it. Picks the first matching tile for each letter.
 */
export function rackIndexesFor(rack, word) {
  const free = rack.map((_, i) => i);
  const picked = [];
  for (const letter of word) {
    const at = free.findIndex((i) => rack[i] === letter);
    if (at === -1) return null;
    picked.push(free[at]);
    free.splice(at, 1);
  }
  return picked;
}
