// Deterministic seeded random numbers: every race, item roll and harbor prop
// comes from one seed, so ?seed=N always rebuilds the same grand prix.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seedFromQuery(search) {
  const m = /[?&]seed=(\d+)/.exec(search || '');
  return m ? (parseInt(m[1], 10) >>> 0) : 20261222;
}
export function pickWeighted(rng, table) {
  let total = 0;
  for (const row of table) total += row.weight;
  let roll = rng() * total;
  for (const row of table) { roll -= row.weight; if (roll <= 0) return row.value; }
  return table[table.length - 1].value;
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function angleWrap(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}
export function formatRaceTime(seconds) {
  if (!isFinite(seconds) || seconds == null) return '--:--.-';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}
