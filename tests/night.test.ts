import { describe, expect, test } from 'bun:test';
import { lamps } from '../src/lib/art/scene/fixtures';
import {
  FLOATS_PER_POINT,
  KIND,
  buildPoints,
  formatLamps,
  parseLamps,
  strengthFor,
  type Lamp,
} from '../src/lib/client/night/points';

describe('lamps', () => {
  test('every lit window and lantern is a lamp', () => {
    expect(lamps()).toHaveLength(12);
  });

  test('survive the trip through a data attribute', () => {
    const all: Lamp[] = lamps();
    expect(parseLamps(formatLamps(all))).toEqual(all);
  });

  test('parseLamps skips anything that is not three numbers', () => {
    expect(parseLamps('')).toEqual([]);
    expect(parseLamps('1,2,3;oops;4,5;6,7,x')).toEqual([{ x: 1, y: 2, radius: 3 }]);
  });
});

describe('buildPoints', () => {
  const one: Lamp[] = [{ x: 10, y: 20, radius: 30 }];
  const points: Float32Array = buildPoints(one, 5);

  test('packs whole points, lamps first', () => {
    expect(points.length % FLOATS_PER_POINT).toBe(0);
    expect([points[0], points[1], points[2]]).toEqual([10, 20, 30]);
    expect(points[7]).toBe(KIND.lamp);
  });

  test('is the same for the same seed and holds only finite numbers', () => {
    expect([...buildPoints(one, 5)]).toEqual([...points]);
    expect(points.every((value: number): boolean => Number.isFinite(value))).toBe(true);
  });

  test('adds fireflies and stars', () => {
    const kinds: number[] = [...points].filter(
      (_: number, i: number): boolean => i % FLOATS_PER_POINT === 7,
    );
    expect(kinds.filter((kind: number): boolean => kind === KIND.firefly).length).toBeGreaterThan(
      100,
    );
    expect(kinds.filter((kind: number): boolean => kind === KIND.star).length).toBeGreaterThan(50);
  });
});

describe('strengthFor', () => {
  test('is off by day, soft at dusk and full at night', () => {
    expect(strengthFor('day')).toBe(0);
    expect(strengthFor('')).toBe(0);
    expect(strengthFor('dusk')).toBeGreaterThan(0);
    expect(strengthFor('night')).toBe(1);
  });
});
