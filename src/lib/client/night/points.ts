import { createRand, type Rand } from '../../art/rng';

// ── Points of light for the night layer ──
// Pure data: every lamp glow, firefly and star as one instance for the GPU. Positions are
// in sheet coordinates, the same ones the drawing uses.

/** A lit window or lantern: its centre and how far it glows. */
export interface Lamp {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** Floats per point: x, y, size, phase, red, green, blue, kind. */
export const FLOATS_PER_POINT: number = 8;

/** What a point is. The shader moves and fades each kind differently. */
export const KIND: Readonly<Record<'lamp' | 'firefly' | 'star', number>> = {
  lamp: 0,
  firefly: 1,
  star: 2,
};

type Color = readonly [number, number, number];

const WARM: Color = [1, 0.84, 0.46];
const COOL: Color = [0.9, 0.93, 1];

function numbersIn(entry: string): number[] {
  const values: number[] = [];
  for (const part of entry.split(',')) {
    values.push(Number(part));
  }
  return values;
}

/**
 * Read the lamp list the page carries in a data attribute: "x,y,radius" joined by ";".
 * Entries that are not three numbers are skipped.
 */
export function parseLamps(text: string | undefined): Lamp[] {
  return (text ?? '')
    .split(';')
    .map((entry: string): number[] => numbersIn(entry))
    .filter(
      (values: number[]): boolean =>
        values.length === 3 && values.every((value: number): boolean => Number.isFinite(value)),
    )
    .map(([x, y, radius]: number[]): Lamp => ({ x: x ?? 0, y: y ?? 0, radius: radius ?? 0 }));
}

/**
 * The same list as text, for the data attribute.
 */
export function formatLamps(lamps: readonly Lamp[]): string {
  return lamps.map((lamp: Lamp): string => `${lamp.x},${lamp.y},${lamp.radius}`).join(';');
}

function fireflies(rand: Rand): number[][] {
  const flies: number[][] = [];
  // Most drift among the branches right of the text; a few hover over the flower beds.
  for (let i: number = 0; i < 170; i += 1) {
    const low: boolean = i >= 140;
    const x: number = low ? 40 + rand() * 760 : 560 + rand() * 860;
    const y: number = low ? 4260 + rand() * 340 : 1150 + rand() * 3400;
    flies.push([x, y, 11 + rand() * 6, rand() * 100, ...WARM, KIND.firefly]);
  }
  return flies;
}

function stars(rand: Rand): number[][] {
  const sky: number[][] = [];
  for (let i: number = 0; i < 110; i += 1) {
    sky.push([
      20 + rand() * 1400,
      80 + rand() * 780,
      3 + rand() * 4,
      rand() * 100,
      ...COOL,
      KIND.star,
    ]);
  }
  return sky;
}

/**
 * All points as one flat array, `FLOATS_PER_POINT` floats each.
 */
export function buildPoints(lamps: readonly Lamp[], seed: number): Float32Array {
  const rand: Rand = createRand(seed);
  const glows: number[][] = lamps.map((lamp: Lamp): number[] => [
    lamp.x,
    lamp.y,
    lamp.radius,
    rand() * 100,
    ...WARM,
    KIND.lamp,
  ]);
  return new Float32Array([...glows, ...fireflies(rand), ...stars(rand)].flat());
}

/**
 * How strongly the layer shines in a given light: full at night, softer at dusk, off by day.
 */
export function strengthFor(light: string | undefined): number {
  if (light === 'night') {
    return 1;
  }
  return light === 'dusk' ? 0.55 : 0;
}
