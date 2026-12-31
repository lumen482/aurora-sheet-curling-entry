// Small seeded PRNG so a screenshot mode can rebuild the same position every time.

export function createRng(seed) {
  let s = (Number(seed) >>> 0) || 1;
  const next = () => {
    // xorshift32
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  next();
  return {
    next,
    range(a, b) { return a + (b - a) * next(); },
    int(a, b) { return Math.floor(this.range(a, b + 1)); },
    pick(arr) { return arr[Math.floor(next() * arr.length) % arr.length]; },
  };
}