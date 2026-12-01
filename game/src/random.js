// Seeded random: the same seed always grows the same garden, so a
// screenshot scene and a replayed day are reproducible.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rollWeather(rng) {
  const r = rng();
  if (r < 0.5) return 'cerah';
  if (r < 0.8) return 'berawan';
  return 'hujan';
}
