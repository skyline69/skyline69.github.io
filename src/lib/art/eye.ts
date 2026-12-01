import { quad } from './geometry';
import {
  boil,
  chunks,
  createLayer,
  dab,
  ellipsePoints,
  finish,
  line,
  mark,
  polygonPath,
  scatter,
  type DabSpec,
  type Layer,
  type Point,
} from './pen';
import { createRand, type Rand } from './rng';
import type { BoilingSprite } from './sprites';

// ── The eye behind the torn sky ──
// Someone peeks through a tear in the first cloud, fingers over the edge. Drawn in its own
// 360 by 250 box; the iris is separate markup so it can follow the pointer.

/** The eye sprite: the usual paths plus flat shapes that sit under and over the iris. */
export interface EyeSprite extends BoilingSprite {
  /** The dark inside of the tear. */
  readonly dark: string;
  /** The white of the eye. */
  readonly white: string;
  /** Lids and fingers, which cover the iris at its edges. */
  readonly skin: string;
}

const CENTER: Point = [180, 124];
/** Centre of the iris at rest. */
export const IRIS: Point = [169, 112];

const upperLid = (t: number): Point => [quad(126, 166, 212, t), quad(116, 74, 110, t)];
const lowerLid = (t: number): Point => [quad(126, 172, 212, t), quad(116, 146, 110, t)];

function lidPoints(lid: (t: number) => Point): Point[] {
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i: number): Point => lid(i / 8));
}

function tear(rand: Rand): Point[] {
  const points: Point[] = [];
  for (let i: number = 0; i < 16; i += 1) {
    const angle: number = (i / 16) * Math.PI * 2;
    const wobble: number = 1 + (rand() - 0.5) * 0.22;
    points.push([
      CENTER[0] + Math.cos(angle) * 100 * wobble,
      CENTER[1] + Math.sin(angle) * 64 * wobble,
    ]);
  }
  return points;
}

function face(rand: Rand, layer: Layer): void {
  scatter(
    rand,
    layer,
    { x0: CENTER[0] - 88, y0: CENTER[1] - 55, x1: CENTER[0] + 88, y1: CENTER[1] + 55 },
    9,
    (x: number, y: number): DabSpec | null => {
      const outside: boolean = ((x - CENTER[0]) / 88) ** 2 + ((y - CENTER[1]) / 55) ** 2 > 0.9;
      const t: number = (x - 126) / 86;
      const inEye: boolean = t > 0 && t < 1 && y > upperLid(t)[1] - 2 && y < lowerLid(t)[1] + 2;
      if (outside || inEye) {
        return null;
      }
      const brow: string = rand() < 0.6 ? 'sn3' : 'sn2';
      const cheek: string = rand() < 0.5 ? 'sn1' : 'sn2';
      return mark(y < 100 ? brow : cheek, 0.25 + (rand() - 0.5) * 0.5, 9, 7);
    },
  );
}

/** Four fingers hooked over the lower edge of the tear. Returns their outline shapes. */
function fingers(layer: Layer): string {
  const reach: readonly number[] = [6, 13, 11, 2];
  let shapes: string = '';
  for (const [i, extra] of reach.entries()) {
    const x: number = 150 + i * 25;
    const top: number = 150;
    const tip: number = 198 + extra;
    const half: number = 10.5;
    const outline: Point[] = [
      [x - half, top],
      [x - half, tip - half],
      ...ellipsePoints([x, tip - half], [half, half], [Math.PI, 0], 6),
      [x + half, top],
    ];
    shapes += polygonPath(outline);
    layer.ink.push({ points: outline });
    layer.fine.push(
      {
        points: [
          [x - 6, top + 17],
          [x, top + 20],
          [x + 6, top + 17],
        ],
      },
      {
        points: [
          [x - 6, tip - 9],
          [x, tip - 13],
          [x + 6, tip - 9],
        ],
      },
    );
    for (let k: number = 0; k < 5; k += 1) {
      const at: Point = [x + (k % 2 === 0 ? -4 : 4), top + 8 + (k * (tip - top - 14)) / 5];
      dab(layer, at, mark(k % 2 === 0 ? 'sn1' : 'sn2', Math.PI / 2, 9, 7));
    }
  }
  return shapes;
}

function lidLines(layer: Layer, upper: readonly Point[], lower: readonly Point[]): void {
  layer.ink.push({ points: upper }, { points: upper }, { points: lower });
  layer.fine.push(
    { points: upper.slice(1, 8).map((p: Point): Point => [p[0], p[1] - 10]) },
    { points: lower.slice(2, 7).map((p: Point): Point => [p[0], p[1] + 8]) },
  );
  line(layer.fine, [206, 104], [216, 98]);
  line(layer.fine, [201, 99], [209, 91]);
  line(layer.fine, [195, 96], [200, 87]);
}

/**
 * Build the eye sprite.
 */
export function eye(): EyeSprite {
  const rand: Rand = createRand(41);
  const layer: Layer = createLayer();
  const hole: Point[] = tear(rand);
  const upper: Point[] = lidPoints(upperLid);
  const lower: Point[] = lidPoints(lowerLid);
  const browArc: Point[] = ellipsePoints(CENTER, [88, 55], [Math.PI, Math.PI * 2], 12);
  const cheekArc: Point[] = ellipsePoints(CENTER, [88, 55], [Math.PI, 0], 12);
  face(rand, layer);
  lidLines(layer, upper, lower);
  const loop: Point[] = [...hole, ...hole.slice(0, 2)];
  chunks(rand, layer.ink, loop, 4, 0);
  chunks(rand, layer.ink, loop, 3, 0.3);
  const skin: string =
    polygonPath([...browArc, ...upper.toReversed()]) +
    polygonPath([...cheekArc, ...lower.toReversed()]) +
    fingers(layer);
  return {
    ...finish(layer, 700),
    frames: boil(layer.ink, 700),
    dark: polygonPath(hole),
    white: polygonPath([...upper, ...lower.toReversed()]),
    skin,
  };
}
