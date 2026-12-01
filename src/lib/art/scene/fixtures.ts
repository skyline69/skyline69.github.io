import type { HouseSpec } from '../buildings';
import { CREAM, LEAF, TERRACOTTA } from '../world';

// ── Fixtures: where the houses and lanterns are ──
// Kept apart from the drawing code because the night layer needs the same positions to
// know where light comes from.

export const HOUSES: readonly HouseSpec[] = [
  {
    x: 1196,
    y: 1410,
    w: 168,
    h: 104,
    roof: 'arch',
    rise: 48,
    walls: CREAM,
    roofColors: LEAF,
    windows: [
      [44, 56, 19],
      [104, 56, 19],
    ],
    door: [136, 24, 50],
  },
  {
    x: 782,
    y: 1790,
    w: 136,
    h: 96,
    roof: 'shed',
    rise: 40,
    walls: TERRACOTTA,
    windows: [[40, 52, 17]],
    door: [88, 26, 56],
  },
  {
    x: 404,
    y: 2290,
    w: 208,
    h: 128,
    roof: 'arch',
    rise: 60,
    walls: CREAM,
    roofColors: LEAF,
    windows: [
      [52, 70, 23],
      [122, 70, 23],
    ],
    door: [166, 28, 62],
  },
  {
    x: 1262,
    y: 2652,
    w: 96,
    h: 70,
    roof: 'arch',
    rise: 34,
    walls: TERRACOTTA,
    roofColors: LEAF,
    windows: [[30, 40, 13]],
    door: [60, 22, 44],
  },
];

/** Where each lantern hangs from, and how long its cord is. */
export const LANTERNS: readonly (readonly [number, number, number])[] = [
  [840, 3386, 28],
  [1172, 1420, 34],
  [430, 2300, 30],
  [1300, 2662, 26],
  [800, 1800, 26],
  [700, 2346, 30],
];

/** Distance from the end of a lantern's cord to the middle of its glass. */
export const LANTERN_DROP: number = 15;

/** A source of warm light on the sheet: its centre and how far it glows. */
export interface Lamp {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/**
 * Every lit window and lantern, for the night layer.
 */
export function lamps(): Lamp[] {
  const windows: Lamp[] = HOUSES.flatMap((house: HouseSpec): Lamp[] =>
    house.windows.map(([dx, dy, radius]: readonly [number, number, number]): Lamp => ({
      x: house.x + dx,
      y: house.y - dy,
      radius: radius * 3.4,
    })),
  );
  const lanterns: Lamp[] = LANTERNS.map(
    ([x, y, cord]: readonly [number, number, number]): Lamp => ({
      x,
      y: y + cord + LANTERN_DROP,
      radius: 58,
    }),
  );
  return [...windows, ...lanterns];
}
