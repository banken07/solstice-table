// rng.js — deterministic seeded randomness for Solstice Table.
// Every match is reproducible from its seed: the same seed deals the same
// decks in the same order, which is what makes the screenshot states and
// the headless balance bot exact instead of approximate.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32: tiny, fast, good enough distribution for shuffling 46 cards.
export function makeRng(seed) {
  let state = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function randomSeedWord(rng) {
  const words = [
    'amber', 'birch', 'clover', 'dawn', 'ember', 'fern', 'golden', 'harvest',
    'ivory', 'juniper', 'kindle', 'linden', 'meadow', 'north', 'orchard',
    'petal', 'quince', 'rowan', 'saffron', 'thistle', 'umber', 'vernal',
    'willow', 'yonder', 'zephyr',
  ];
  const a = pick(rng, words);
  const b = pick(rng, words);
  const n = 100 + Math.floor(rng() * 900);
  return `${a}-${b}-${n}`;
}
