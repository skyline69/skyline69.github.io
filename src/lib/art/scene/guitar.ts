import { GROUND } from '../geometry';
import { dab, fillPolygon, line, mark, type Layer, type Point, type Stroke } from '../pen';
import type { World } from '../world';

// ── The guitar leaning on the trunk ──

const FOOT: Point = [842, GROUND - 4];
const LEAN: number = 0.22;

/** A point on the guitar: `u` across the body, `v` up the neck. */
function at(u: number, v: number): Point {
  const cos: number = Math.cos(LEAN);
  const sin: number = Math.sin(LEAN);
  return [FOOT[0] + u * cos + v * sin, FOOT[1] + u * sin - v * cos];
}

/** Points on a circle of the guitar's body. `sweep` is the start and end angle. */
function ring(center: Point, radius: number, sweep: Point, steps: number): Point[] {
  const points: Point[] = [];
  for (let i: number = 0; i <= steps; i += 1) {
    const angle: number = sweep[0] + ((sweep[1] - sweep[0]) * i) / steps;
    points.push(at(center[0] + Math.cos(angle) * radius, center[1] + Math.sin(angle) * radius));
  }
  return points;
}

function outline(strokes: Stroke[], center: Point, radius: number, sweep: Point): void {
  strokes.push({ points: ring(center, radius, sweep, 14) });
}

/**
 * Two round bouts, a neck, a sound hole and three strings.
 */
export function guitar(world: World, layer: Layer): void {
  const { rand }: World = world;
  const full: Point = [0, Math.PI * 2];
  fillPolygon(layer, ring([0, 34], 34, full, 16));
  fillPolygon(layer, ring([0, 82], 25, full, 14));
  fillPolygon(layer, [
    at(-5, 100),
    at(5, 100),
    at(5, 232),
    at(8, 236),
    at(8, 256),
    at(-8, 256),
    at(-8, 236),
    at(-5, 232),
  ]);
  outline(layer.ink, [0, 34], 34, [-0.4, 3.55]);
  outline(layer.ink, [0, 34], 34, [3.4, 5.9]);
  outline(layer.ink, [0, 82], 25, [-0.6, 3.75]);
  outline(layer.fine, [0, 60], 8, [0, 6.5]);
  const edges: readonly (readonly [Point, Point])[] = [
    [at(-5, 104), at(-5, 232)],
    [at(5, 104), at(5, 232)],
    [at(-8, 236), at(-8, 256)],
    [at(8, 236), at(8, 256)],
    [at(-8, 256), at(8, 256)],
    [at(-12, 22), at(12, 22)],
  ];
  for (const [from, to] of edges) {
    line(layer.ink, from, to);
  }
  for (const u of [-3, 0, 3]) {
    line(layer.fine, at(u, 22), at(u, 238));
  }
  for (let k: number = 0; k < 26; k += 1) {
    const angle: number = rand() * Math.PI * 2;
    const reach: number = Math.sqrt(rand());
    const upper: boolean = k % 3 === 0;
    const spot: Point = upper
      ? at(Math.cos(angle) * 21 * reach, 82 + Math.sin(angle) * 21 * reach)
      : at(Math.cos(angle) * 30 * reach, 34 + Math.sin(angle) * 30 * reach);
    dab(layer, spot, mark(k % 2 === 0 ? 'bk1' : 'fl1', 1.2, 9, 7));
  }
  for (let k: number = 0; k < 7; k += 1) {
    dab(layer, at(0, 110 + k * 19), mark('bk3', LEAN - Math.PI / 2, 12, 7));
  }
}
