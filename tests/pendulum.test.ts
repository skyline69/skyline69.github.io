import { describe, expect, test } from 'bun:test';
import { MAX_ANGLE, REST, stepBob, type Bob, type Push } from '../src/lib/client/pendulum';

const CALM: Push = { wind: 0, drag: 0, kick: 0, carried: 0 };
const FRAME: number = 1 / 60;

function run(start: Bob, push: Push, frames: number): Bob {
  let bob: Bob = start;
  for (let i: number = 0; i < frames; i += 1) {
    bob = stepBob(bob, push, FRAME);
  }
  return bob;
}

describe('stepBob', () => {
  test('a bob at rest stays at rest', () => {
    expect(run(REST, CALM, 120)).toEqual(REST);
  });

  test('a displaced bob swings back and settles', () => {
    const start: Bob = { angle: 8, velocity: 0, acceleration: 0 };
    expect(stepBob(start, CALM, FRAME).velocity).toBeLessThan(0);
    const later: Bob = run(start, CALM, 600);
    expect(Math.abs(later.angle)).toBeLessThan(0.05);
    expect(Math.abs(later.velocity)).toBeLessThan(0.05);
  });

  test('a hard shove never tips it past the limit', () => {
    const shoved: Bob = run(REST, { ...CALM, kick: 5000 }, 120);
    expect(shoved.angle).toBe(MAX_ANGLE);
    expect(shoved.velocity).toBe(0);
  });

  test('a card lags the one it hangs from', () => {
    const carried: Bob = stepBob(REST, { ...CALM, carried: 100 }, FRAME);
    expect(carried.acceleration).toBeLessThan(0);
  });
});
