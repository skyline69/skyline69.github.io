import { quad, type Taper } from './geometry';
import { chunks, dab, fillPolygon, line, mark, type Layer, type Point } from './pen';
import type { Rand } from './rng';

// ── Shapes: branches and platforms ──

/** Light, mid, dark and an optional accent. Light falls from the upper left. */
export type Palette = readonly [string, string, string, string?];

/**
 * Shorthand for a tapering curve: start, bend, end, then width at the start and the end.
 */
export function taper(from: Point, via: Point, to: Point, width: Point): Taper {
  return { from, via, to, width };
}

interface SpineStep {
  readonly center: Point;
  /** Unit direction of travel. */
  readonly dir: Point;
  readonly half: number;
}

function spine(curve: Taper, steps: number): SpineStep[] {
  const out: SpineStep[] = [];
  for (let i: number = 0; i <= steps; i += 1) {
    const t: number = i / steps;
    const dx: number =
      2 * (1 - t) * (curve.via[0] - curve.from[0]) + 2 * t * (curve.to[0] - curve.via[0]);
    const dy: number =
      2 * (1 - t) * (curve.via[1] - curve.from[1]) + 2 * t * (curve.to[1] - curve.via[1]);
    const length: number = Math.hypot(dx, dy) || 1;
    out.push({
      center: [
        quad(curve.from[0], curve.via[0], curve.to[0], t),
        quad(curve.from[1], curve.via[1], curve.to[1], t),
      ],
      dir: [dx / length, dy / length],
      half: (curve.width[0] + (curve.width[1] - curve.width[0]) * t) / 2,
    });
  }
  return out;
}

function sides(steps: readonly SpineStep[]): { left: Point[]; right: Point[] } {
  return {
    left: steps.map((s: SpineStep): Point => [
      s.center[0] - s.dir[1] * s.half,
      s.center[1] + s.dir[0] * s.half,
    ]),
    right: steps.map((s: SpineStep): Point => [
      s.center[0] + s.dir[1] * s.half,
      s.center[1] - s.dir[0] * s.half,
    ]),
  };
}

/**
 * A branch or a root: a tapering band with bark dabs, lit from the upper left, and a broken
 * outline on both sides.
 */
export function limb(rand: Rand, layer: Layer, curve: Taper, palette: Palette): void {
  const reach: number =
    Math.hypot(curve.via[0] - curve.from[0], curve.via[1] - curve.from[1]) +
    Math.hypot(curve.to[0] - curve.via[0], curve.to[1] - curve.via[1]);
  const steps: SpineStep[] = spine(curve, Math.max(6, Math.round(reach / 42)));
  for (const { center, dir, half } of steps) {
    const count: number = Math.max(1, Math.round(half / 4));
    for (let j: number = 0; j < count; j += 1) {
      const across: number = (rand() - 0.5) * 1.7;
      const ox: number = -dir[1] * half * across;
      const oy: number = dir[0] * half * across;
      const along: number = (rand() - 0.5) * 30;
      const lit: boolean = ox * 0.5 + oy * 0.8 < 0;
      const color: string = lit ? palette[0] : rand() < 0.55 ? palette[1] : palette[2];
      dab(
        layer,
        [center[0] + ox + dir[0] * along, center[1] + oy + dir[1] * along],
        mark(
          color,
          Math.atan2(dir[1], dir[0]) + (rand() - 0.5) * 0.3,
          11 + rand() * 5,
          half > 9 ? 10 : 7,
        ),
      );
    }
  }
  const { left, right }: { left: Point[]; right: Point[] } = sides(steps);
  fillPolygon(layer, [...left, ...right.toReversed()]);
  chunks(rand, layer.ink, left, 4, 0.1);
  chunks(rand, layer.ink, right, 4, 0.1);
}

/**
 * A short limb for small moving parts such as a tail or a paw: tidy dabs along the middle,
 * a closed outline and a rounded tip.
 */
export function limbSmall(layer: Layer, curve: Taper, colors: readonly string[]): void {
  const steps: SpineStep[] = spine(curve, 8);
  for (const [i, { center, dir, half }] of steps.entries()) {
    if (i % 2 === 0) {
      const color: string = colors[(i / 2) % colors.length] ?? '';
      dab(
        layer,
        center,
        mark(color, Math.atan2(dir[1], dir[0]), 5, Math.max(4, Math.round(half * 1.6))),
      );
    }
  }
  const { left, right }: { left: Point[]; right: Point[] } = sides(steps);
  fillPolygon(layer, [...left, ...right.toReversed()]);
  const tip: Point = [
    curve.to[0] + (curve.to[0] - curve.via[0]) * 0.08,
    curve.to[1] + (curve.to[1] - curve.via[1]) * 0.08,
  ];
  layer.ink.push({ points: left }, { points: right });
  const lastLeft: Point | undefined = left.at(-1);
  const lastRight: Point | undefined = right.at(-1);
  if (lastLeft !== undefined && lastRight !== undefined) {
    layer.ink.push({ points: [lastLeft, tip, lastRight] });
  }
}

/**
 * A wooden platform with a railing.
 */
export function deck(rand: Rand, layer: Layer, x0: number, x1: number, y: number): void {
  fillPolygon(layer, [
    [x0, y],
    [x1, y],
    [x1, y + 9],
    [x0, y + 9],
  ]);
  line(layer.ink, [x0 - 3, y], [x1 + 3, y]);
  line(layer.ink, [x0, y + 9], [x1, y + 9]);
  line(layer.ink, [x0, y], [x0, y + 9]);
  line(layer.ink, [x1, y], [x1, y + 9]);
  line(layer.ink, [x0 + 2, y - 24], [x1 - 2, y - 24]);
  for (let x: number = x0 + 4; x <= x1 - 2; x += 22) {
    line(layer.fine, [x, y], [x, y - 24]);
  }
  for (let x: number = x0 + 6; x < x1; x += 12) {
    dab(layer, [x, y + 4.5], mark(rand() < 0.5 ? 'bk1' : 'bk2', 0, 10, 7));
  }
}
