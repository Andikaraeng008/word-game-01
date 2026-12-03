// Vowel Drought — a tiny seeded random generator, so a screenshot seed
// always deals the same rack and the same banned vowels.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from 0 to n-1 using rng. */
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

/** A random item from an array using rng. */
export function randomPick(rng, items) {
  return items[randomInt(rng, items.length)];
}

/** A shuffled copy of an array using rng (Fisher-Yates). */
export function shuffled(rng, items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
