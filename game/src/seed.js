// seed.js — deterministic PRNG for Turkey Run: seeded runs and screenshot scenes.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an element with the given random source.
export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

// Integer in [min, max] inclusive.
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Smooth 1D value noise in [0, 1] from a seeded lattice.
export function makeNoise(rng) {
  const lattice = new Float32Array(256);
  for (let i = 0; i < 256; i++) lattice[i] = rng();
  const at = (x) => lattice[((Math.floor(x) % 256) + 256) % 256];
  return function noise(x) {
    const i = Math.floor(x), f = x - i;
    const u = f * f * (3 - 2 * f);
    return at(i) * (1 - u) + at(i + 1) * u;
  };
}
