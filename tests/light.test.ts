import { describe, expect, test } from 'bun:test';
import { LIGHTS, isLight, lightAt } from '../src/lib/light';

describe('lightAt', () => {
  test('follows the clock', () => {
    expect(lightAt(12)).toBe('day');
    expect(lightAt(7)).toBe('day');
    expect(lightAt(6)).toBe('dusk');
    expect(lightAt(17)).toBe('dusk');
    expect(lightAt(19)).toBe('dusk');
    expect(lightAt(20)).toBe('night');
    expect(lightAt(2)).toBe('night');
  });

  test('covers every hour with a known light', () => {
    for (let hour: number = 0; hour < 24; hour += 1) {
      expect(LIGHTS).toContain(lightAt(hour));
    }
  });
});

describe('isLight', () => {
  test('accepts the three lights only', () => {
    expect(isLight('dusk')).toBe(true);
    expect(isLight('noon')).toBe(false);
    expect(isLight(null)).toBe(false);
  });
});
