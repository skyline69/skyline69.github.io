// ── Seeded random numbers ──

/** A source of numbers in [0, 1). */
export type Rand = () => number;

const MODULUS: number = 4_294_967_296;
const MULTIPLIER: number = 1_664_525;
const INCREMENT: number = 1_013_904_223;

/**
 * Deterministic pseudo-random numbers: the same seed always draws the same scene, so every
 * build produces the same picture.
 */
export function createRand(seed: number): Rand {
  let state: number = Math.abs(Math.trunc(seed)) % MODULUS;
  return (): number => {
    state = (state * MULTIPLIER + INCREMENT) % MODULUS;
    return state / MODULUS;
  };
}
