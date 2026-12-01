import {
  arc,
  dab,
  ellipsePoints,
  fillPolygon,
  line,
  mark,
  scatter,
  type DabSpec,
  type Layer,
  type Point,
} from './pen';
import type { Rand } from './rng';
import type { Palette } from './shapes';

// ── Tree houses: round windows, living roofs, solar panels ──

export interface HouseSpec {
  /** Left edge and floor line. */
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  /** `arch` is a planted round roof, `shed` a sloped roof carrying a solar panel. */
  readonly roof: 'arch' | 'shed';
  readonly rise: number;
  readonly walls: Palette;
  readonly roofColors?: Palette;
  /** Round windows: offset from the left, height above the floor, radius. */
  readonly windows: readonly (readonly [number, number, number])[];
  /** Offset from the left, width, height. */
  readonly door: readonly [number, number, number];
}

type Window = readonly [number, number, number];

function solarPanel(layer: Layer, spec: HouseSpec, top: number): void {
  const start: Point = [spec.x - 8, top - spec.rise];
  const span: number = Math.hypot(spec.w + 16, spec.rise);
  const along: Point = [(spec.w + 16) / span, spec.rise / span];
  const up: Point = [along[1], -along[0]];
  const on = (t: number, lift: number): Point => [
    start[0] + along[0] * span * t + up[0] * lift,
    start[1] + along[1] * span * t + up[1] * lift,
  ];
  const corners: Point[] = [on(0.1, 3), on(0.92, 3), on(0.92, 16), on(0.1, 16)];
  line(layer.ink, start, [spec.x + spec.w + 8, top]);
  fillPolygon(layer, corners);
  for (const [i, corner] of corners.entries()) {
    line(layer.ink, corner, corners[(i + 1) % corners.length] ?? corner);
  }
  for (let i: number = 1; i < 6; i += 1) {
    const t: number = 0.1 + (0.82 * i) / 6;
    line(layer.fine, on(t, 3), on(t, 16));
  }
  for (let i: number = 0; i < 9; i += 1) {
    const t: number = 0.1 + (0.82 * (i + 0.5)) / 9;
    const color: string = i % 2 === 0 ? 'pn2' : 'pn1';
    dab(layer, on(t, 9.5), mark(color, Math.atan2(along[1], along[0]), 12));
  }
}

function shell(layer: Layer, spec: HouseSpec, top: number): void {
  const { x, y, w, rise }: HouseSpec = spec;
  const middle: Point = [x + w / 2, top];
  const roofLine: Point[] =
    spec.roof === 'arch'
      ? ellipsePoints(middle, [w / 2 + 5, rise], [Math.PI, Math.PI * 2], 10)
      : [
          [x - 8, top - rise],
          [x + w + 8, top],
        ];
  fillPolygon(layer, [[x, y], [x, top], ...roofLine, [x + w, top], [x + w, y]]);
  line(layer.ink, [x, y], [x, spec.roof === 'arch' ? top : top - rise + 4]);
  line(layer.ink, [x + w, y], [x + w, top]);
  line(layer.ink, [x - 4, y], [x + w + 4, y]);
  if (spec.roof === 'arch') {
    arc(layer.ink, middle, [w / 2 + 5, rise], [Math.PI, Math.PI * 2], 9);
    arc(layer.ink, middle, [w / 2 + 5, rise], [Math.PI, Math.PI * 2], 9);
    line(layer.ink, [x - 6, top], [x + w + 6, top]);
  } else {
    solarPanel(layer, spec, top);
  }
}

function siding(rand: Rand, layer: Layer, spec: HouseSpec, windows: readonly Window[]): void {
  const { x, y, w, rise }: HouseSpec = spec;
  const top: number = y - spec.h;
  const roofColors: Palette = spec.roofColors ?? spec.walls;
  const pick = (px: number, py: number): DabSpec | null => {
    if (px < x + 2 || px > x + w - 2 || py > y - 2) {
      return null;
    }
    const inRoof: boolean = spec.roof === 'arch' && py < top;
    const overArch: boolean =
      inRoof && ((px - x - w / 2) / (w / 2)) ** 2 + ((py - top) / rise) ** 2 > 0.92;
    const overShed: boolean =
      spec.roof === 'shed' && py < top - rise + (rise * (px - x + 8)) / (w + 16) + 4;
    const onWindow: boolean = windows.some(
      ([wx, wy, radius]: Window): boolean => Math.hypot(px - wx, py - wy) < radius + 3,
    );
    if (overArch || overShed || onWindow) {
      return null;
    }
    const across: number = (px - x) / w + (rand() - 0.5) * 0.3;
    const colors: Palette = inRoof ? roofColors : spec.walls;
    const color: string = across < 0.3 ? colors[0] : across < 0.7 ? colors[1] : colors[2];
    const angle: number = inRoof ? -0.4 + (rand() - 0.5) * 0.8 : (rand() - 0.5) * 0.25;
    return mark(color, angle, 10 + rand() * 5);
  };
  scatter(rand, layer, { x0: x, y0: top - rise, x1: x + w, y1: y }, 12, pick);
}

function glaze(rand: Rand, layer: Layer, windows: readonly Window[]): void {
  for (const [wx, wy, radius] of windows) {
    for (let k: number = 0; k < 9; k += 1) {
      const angle: number = rand() * Math.PI * 2;
      const reach: number = Math.sqrt(rand()) * radius * 0.7;
      const color: string = rand() < 0.5 ? 'gl1' : 'gl2';
      dab(
        layer,
        [wx + Math.cos(angle) * reach, wy + Math.sin(angle) * reach],
        mark(color, -0.7, radius * 0.6, 7),
      );
    }
    // A soft halo, only visible once the windows light up.
    dab(layer, [wx, wy], mark('gh', 0, 0.1, 64));
    arc(layer.ink, [wx, wy], [radius, radius], [0, Math.PI * 2], 10);
    arc(layer.ink, [wx, wy], [radius + 1.5, radius + 1.5], [1, 1 + Math.PI * 2], 10);
    line(layer.fine, [wx - radius, wy], [wx + radius, wy]);
    line(layer.fine, [wx, wy - radius], [wx, wy + radius]);
  }
}

function door(layer: Layer, spec: HouseSpec): void {
  const [offset, width, height]: readonly [number, number, number] = spec.door;
  const left: number = spec.x + offset;
  const springing: number = spec.y - height + width / 2;
  line(layer.ink, [left, spec.y], [left, springing]);
  arc(layer.ink, [left + width / 2, springing], [width / 2, width / 2], [Math.PI, Math.PI * 2], 5);
  line(layer.ink, [left + width, springing], [left + width, spec.y]);
  dab(layer, [left + width / 2, spec.y - height / 2], mark('bk2', Math.PI / 2, height * 0.5));
}

/**
 * A tree house standing on a platform.
 */
export function house(rand: Rand, layer: Layer, spec: HouseSpec): void {
  const windows: Window[] = spec.windows.map(([dx, dy, radius]: Window): Window => [
    spec.x + dx,
    spec.y - dy,
    radius,
  ]);
  shell(layer, spec, spec.y - spec.h);
  siding(rand, layer, spec, windows);
  glaze(rand, layer, windows);
  door(layer, spec);
}
