import { createRand, type Rand } from './rng';

// ── The pen: ink strokes, paint dabs and paper fills ──

export type Point = readonly [number, number];

/** A hand-drawn line through a list of points. */
export interface Stroke {
  readonly points: readonly Point[];
}

/** One short brush mark. */
export interface DabSpec {
  readonly color: string;
  readonly angle: number;
  readonly length: number;
  readonly width: number;
}

/**
 * Everything drawn at one depth: a paper fill that hides what is behind, paint dabs, fine
 * lines and ink. Coordinates are stored relative to `origin`, which is the pivot of a part
 * that moves and [0, 0] for everything else.
 */
export interface Layer {
  fill: string;
  readonly ink: Stroke[];
  readonly fine: Stroke[];
  readonly dabs: Map<string, string>;
  readonly origin: Point;
}

/** All dabs of one colour and width as a single path. */
export interface DabPath {
  readonly d: string;
  readonly color: string;
  readonly width: string;
}

/** A layer turned into path data. */
export interface Drawn {
  readonly fill: string;
  readonly dabs: readonly DabPath[];
  readonly fine: string;
  readonly ink: string;
}

/** Three slightly different drawings of the same lines, shown in turn so the line boils. */
export type Frames = readonly [string, string, string];

const EMPTY_PATH: string = 'M0 0';

/**
 * Round to one decimal: enough for a hand-drawn line, and it keeps the markup small.
 */
export function fmt(value: number): number {
  return Math.round(value * 10) / 10;
}

export function createLayer(origin: Point = [0, 0]): Layer {
  return { fill: '', ink: [], fine: [], dabs: new Map<string, string>(), origin };
}

/**
 * Shorthand for a dab spec.
 */
export function mark(color: string, angle: number, length: number, width: number = 10): DabSpec {
  return { color, angle, length, width };
}

/**
 * Paint one dab centred on a point.
 */
export function dab(layer: Layer, at: Point, spec: DabSpec): void {
  const key: string = `${spec.color}|${spec.width}`;
  const dx: number = Math.cos(spec.angle) * spec.length;
  const dy: number = Math.sin(spec.angle) * spec.length;
  // Whole pixels are plenty for where a brush mark starts, and they keep the page small.
  const x: number = Math.round(at[0] - layer.origin[0] - dx / 2);
  const y: number = Math.round(at[1] - layer.origin[1] - dy / 2);
  const path: string = layer.dabs.get(key) ?? '';
  layer.dabs.set(key, `${path}M${x} ${y}l${fmt(dx)} ${fmt(dy)}`);
}

export interface Box {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

/** Decides what, if anything, is painted at a point. */
export type Picker = (x: number, y: number) => DabSpec | null;

/**
 * Cover a box with dabs on a jittered grid. The picker shapes the region and chooses the
 * colour, so one loop paints skies, bark and foliage alike.
 */
export function scatter(rand: Rand, layer: Layer, box: Box, spacing: number, pick: Picker): void {
  for (let y: number = box.y0; y <= box.y1; y += spacing) {
    for (let x: number = box.x0; x <= box.x1; x += spacing) {
      const px: number = x + (rand() - 0.5) * spacing;
      const py: number = y + (rand() - 0.5) * spacing;
      const spec: DabSpec | null = pick(px, py);
      if (spec !== null) {
        dab(layer, [px, py], spec);
      }
    }
  }
}

/**
 * A closed outline as path data.
 */
export function polygonPath(points: readonly Point[], origin: Point = [0, 0]): string {
  const parts: string[] = points.map(
    (p: Point, i: number): string =>
      `${i === 0 ? 'M' : 'L'}${fmt(p[0] - origin[0])} ${fmt(p[1] - origin[1])}`,
  );
  return `${parts.join('')}Z`;
}

/**
 * Cover an area with paper so nothing behind it shows through.
 */
export function fillPolygon(layer: Layer, points: readonly Point[]): void {
  layer.fill += polygonPath(points, layer.origin);
}

/**
 * Points around an ellipse, or along part of it. `sweep` is the start and end angle.
 */
export function ellipsePoints(center: Point, radii: Point, sweep: Point, steps: number): Point[] {
  const points: Point[] = [];
  for (let i: number = 0; i <= steps; i += 1) {
    const angle: number = sweep[0] + ((sweep[1] - sweep[0]) * i) / steps;
    points.push([center[0] + Math.cos(angle) * radii[0], center[1] + Math.sin(angle) * radii[1]]);
  }
  return points;
}

export function fillEllipse(layer: Layer, center: Point, radii: Point): void {
  fillPolygon(layer, ellipsePoints(center, radii, [0, Math.PI * 2], 20).slice(0, -1));
}

/**
 * A straight line, split into pieces so the hand can wobble along it.
 */
export function line(strokes: Stroke[], from: Point, to: Point): void {
  const steps: number = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 60));
  const points: Point[] = [];
  for (let i: number = 0; i <= steps; i += 1) {
    const t: number = i / steps;
    points.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
  }
  strokes.push({ points });
}

export function arc(
  strokes: Stroke[],
  center: Point,
  radii: Point,
  sweep: Point,
  steps: number,
): void {
  strokes.push({ points: ellipsePoints(center, radii, sweep, steps) });
}

/**
 * Break a long outline into overlapping strokes and leave some out, the way a pen lifts.
 */
export function chunks(
  rand: Rand,
  strokes: Stroke[],
  points: readonly Point[],
  size: number,
  gap: number,
): void {
  for (let i: number = 0; i < points.length - 1; i += size) {
    if (rand() >= gap) {
      strokes.push({ points: points.slice(i, i + size + 1) });
    }
  }
}

function curve(points: readonly Point[]): string {
  const first: Point | undefined = points[0];
  if (first === undefined || points.length < 2) {
    return '';
  }
  let out: string = `M${fmt(first[0])} ${fmt(first[1])}`;
  for (let i: number = 0; i < points.length - 1; i += 1) {
    const b: Point = points[i] ?? first;
    const a: Point = points[i - 1] ?? b;
    const c: Point = points[i + 1] ?? b;
    const d: Point = points[i + 2] ?? c;
    out +=
      `C${fmt(b[0] + (c[0] - a[0]) / 6)} ${fmt(b[1] + (c[1] - a[1]) / 6)} ` +
      `${fmt(c[0] - (d[0] - b[0]) / 6)} ${fmt(c[1] - (d[1] - b[1]) / 6)} ` +
      `${fmt(c[0])} ${fmt(c[1])}`;
  }
  return out;
}

export interface StrokeStyle {
  /** How far each point strays from where it was aimed. */
  readonly amp: number;
  /** Share of the strokes drawn. Below 1 gives a loose second pass over some lines. */
  readonly keep?: number;
  readonly origin?: Point;
}

/**
 * Strokes as smooth path data, each point nudged by a seeded hand tremor.
 */
export function strokePath(strokes: readonly Stroke[], seed: number, style: StrokeStyle): string {
  const rand: Rand = createRand(seed);
  const origin: Point = style.origin ?? [0, 0];
  const keep: number = style.keep ?? 1;
  let out: string = '';
  for (const stroke of strokes) {
    const skipped: boolean = keep < 1 && rand() > keep;
    if (!skipped) {
      out += curve(
        stroke.points.map((p: Point): Point => [
          p[0] - origin[0] + (rand() - 0.5) * 2 * style.amp,
          p[1] - origin[1] + (rand() - 0.5) * 2 * style.amp,
        ]),
      );
    }
  }
  return out;
}

function dabPaths(layer: Layer): DabPath[] {
  return [...layer.dabs.entries()].map(([key, d]: [string, string]): DabPath => {
    const [color, width]: string[] = key.split('|');
    return { d, color: color ?? '', width: width ?? '10' };
  });
}

/**
 * Turn a layer into path data. `amp` is the tremor of the ink line.
 */
export function finish(layer: Layer, seed: number, amp: number = 1.1): Drawn {
  const origin: Point = layer.origin;
  return {
    fill: layer.fill === '' ? EMPTY_PATH : layer.fill,
    dabs: dabPaths(layer),
    fine: strokePath(layer.fine, seed + 91, { amp: 0.7, origin }) || EMPTY_PATH,
    ink: strokePath(layer.ink, seed + 1, { amp, origin }) || EMPTY_PATH,
  };
}

/**
 * Like `finish`, with a loose second pass over some of the lines for a sketched look.
 */
export function finishSketched(layer: Layer, seed: number): Drawn {
  const drawn: Drawn = finish(layer, seed);
  const again: string = strokePath(layer.ink, seed + 200, { amp: 1.6, keep: 0.38 });
  return { ...drawn, ink: `${drawn.ink}${again}` };
}

/**
 * Three takes of the same strokes for a boiling line.
 */
export function boil(strokes: readonly Stroke[], seed: number, amp: number = 1.1): Frames {
  const take = (offset: number): string =>
    strokePath(strokes, seed + offset, { amp }) || EMPTY_PATH;
  return [take(1), take(2), take(3)];
}
