// Seeded randomness and value noise. The same seed always builds the same vale,
// which is what makes the screenshot scenes repeatable frame for frame.

/** mulberry32: a tiny, fast seeded generator returning floats in [0, 1). */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A hash of integer lattice points, stable across runs, in [0, 1). */
function latticeHash(seed, x, y) {
  let h = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

/**
 * Smooth value noise: bilinear interpolation of hashed lattice points.
 * `scale` is the lattice spacing in world units; larger means broader hills.
 */
export function makeNoise(seed, scale) {
  return function noise(x, y) {
    const gx = x / scale;
    const gy = y / scale;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = smooth(gx - x0);
    const fy = smooth(gy - y0);
    const a = latticeHash(seed, x0, y0);
    const b = latticeHash(seed, x0 + 1, y0);
    const c = latticeHash(seed, x0, y0 + 1);
    const d = latticeHash(seed, x0 + 1, y0 + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

/** Two octaves of noise summed, for coastlines and biome edges that feel grown, not drawn. */
export function makeFractalNoise(seed, scale) {
  const coarse = makeNoise(seed, scale);
  const fine = makeNoise(seed ^ 0x9e3779b9, scale / 3.1);
  return function fractal(x, y) {
    return coarse(x, y) * 0.72 + fine(x, y) * 0.28;
  };
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Distance from point (px, py) to the segment (ax, ay)-(bx, by). */
export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lengthSq;
  t = clamp(t, 0, 1);
  return distance(px, py, ax + dx * t, ay + dy * t);
}

/** Shortest distance from a point to any segment of a polyline of [x, y] pairs. */
export function distanceToPolyline(px, py, points) {
  let best = Infinity;
  for (let i = 0; i + 1 < points.length; i += 1) {
    const d = distanceToSegment(px, py, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}
