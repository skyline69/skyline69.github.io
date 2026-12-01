import { paintAt } from './geometry';
import { createGroup, leaf, type MoverGroup } from './movers';
import { fillEllipse, mark, scatter, type DabSpec, type Layer, type Point } from './pen';
import type { Rand } from './rng';
import type { Palette } from './shapes';

// ── Blobs: clouds and masses of foliage ──

/** Centre x, centre y, radius x, radius y. */
export type Ellipse = readonly [number, number, number, number];

export interface BlobStyle {
  readonly spacing: number;
  /** Width of one scallop of the outline. */
  readonly bump: number;
  /** How far a scallop bulges out. */
  readonly height: number;
  /** Share of scallops left undrawn. */
  readonly gap: number;
  readonly length: number;
  /** Share of dabs painted in the accent colour. */
  readonly accent: number;
  /** Area per small inner leaf mark. */
  readonly marks: number;
  /** A fixed dab direction. Without it, dabs follow the round of the mass. */
  readonly angle?: number;
  /** Thin the paint inside the text clearings. */
  readonly respectClearings?: boolean;
  /** Circumference per loose leaf. When set, the mass gets leaves that flutter. */
  readonly leafSpacing?: number;
}

interface BlobPart {
  readonly rand: Rand;
  readonly layer: Layer;
  readonly ellipse: Ellipse;
  /** Ellipses in front of this one. */
  readonly later: readonly Ellipse[];
  readonly palette: Palette;
  readonly style: BlobStyle;
}

function hidden(later: readonly Ellipse[], x: number, y: number, reach: number): boolean {
  return later.some(
    ([cx, cy, rx, ry]: Ellipse): boolean => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < reach,
  );
}

function shade(palette: Palette, value: number): string {
  if (value < -0.3) {
    return palette[0];
  }
  return value < 0.3 ? palette[1] : palette[2];
}

function blobPaint(part: BlobPart): void {
  const { rand, style, palette }: BlobPart = part;
  const [cx, cy, rx, ry]: Ellipse = part.ellipse;
  const accent: string | undefined = palette[3];
  scatter(
    rand,
    part.layer,
    { x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry },
    style.spacing,
    (x: number, y: number): DabSpec | null => {
      const nx: number = (x - cx) / rx;
      const ny: number = (y - cy) / ry;
      if (nx * nx + ny * ny > 1 || hidden(part.later, x, y, 1)) {
        return null;
      }
      if (style.respectClearings === true && rand() > paintAt(x, y)) {
        return null;
      }
      if (rand() < 0.06) {
        return null;
      }
      const lit: string = shade(palette, nx * 0.45 + ny * 0.8 + (rand() - 0.5) * 0.55);
      const color: string = accent !== undefined && rand() < style.accent ? accent : lit;
      const angle: number =
        style.angle === undefined
          ? Math.atan2(ny, nx) + Math.PI / 2 + (rand() - 0.5) * 0.9
          : style.angle + (rand() - 0.5) * 0.6;
      return mark(color, angle, style.length * (0.7 + rand() * 0.6));
    },
  );
}

function blobOutline(part: BlobPart): void {
  const { rand, style }: BlobPart = part;
  const [cx, cy, rx, ry]: Ellipse = part.ellipse;
  const count: number = Math.max(6, Math.round(((rx + ry) * Math.PI) / style.bump));
  const start: number = rand() * Math.PI * 2;
  const on = (angle: number, grow: number): Point => [
    cx + Math.cos(angle) * (rx + grow),
    cy + Math.sin(angle) * (ry + grow),
  ];
  for (let k: number = 0; k < count; k += 1) {
    const a1: number = start + (k / count) * Math.PI * 2;
    const a2: number = start + ((k + 1) / count) * Math.PI * 2;
    const middle: Point = on((a1 + a2) / 2, 0);
    const skip: boolean = hidden(part.later, middle[0], middle[1], 0.94) || rand() < style.gap;
    if (!skip) {
      const bulge: number = style.height * (0.7 + rand() * 0.6);
      part.layer.ink.push({
        points: [
          on(a1, 0),
          on(a1 + (a2 - a1) * 0.3, bulge),
          on(a1 + (a2 - a1) * 0.7, bulge),
          on(a2, 0),
        ],
      });
    }
  }
}

function blobMarks(part: BlobPart): void {
  const { rand }: BlobPart = part;
  const [cx, cy, rx, ry]: Ellipse = part.ellipse;
  const count: number = Math.round((rx * ry) / part.style.marks);
  for (let k: number = 0; k < count; k += 1) {
    const angle: number = rand() * Math.PI * 2;
    const reach: number = Math.sqrt(rand()) * 0.8;
    const x: number = cx + Math.cos(angle) * rx * reach;
    const y: number = cy + Math.sin(angle) * ry * reach;
    const turn: number = rand() * Math.PI * 2;
    const size: number = 5 + rand() * 5;
    if (!hidden(part.later, x, y, 1)) {
      part.layer.fine.push({
        points: [
          [x + Math.cos(turn) * size, y + Math.sin(turn) * size],
          [x + Math.cos(turn + 1.3) * size * 0.8, y + Math.sin(turn + 1.3) * size * 0.8],
          [x + Math.cos(turn + 2.6) * size, y + Math.sin(turn + 2.6) * size],
        ],
      });
    }
  }
}

function blobLeaves(part: BlobPart, group: MoverGroup, spacing: number): void {
  const { rand, palette }: BlobPart = part;
  const [cx, cy, rx, ry]: Ellipse = part.ellipse;
  const count: number = Math.round(((rx + ry) * Math.PI) / spacing);
  for (let k: number = 0; k < count; k += 1) {
    const around: number = rand() * Math.PI * 2;
    const onRim: boolean = rand() < 0.7;
    const reach: number = onRim ? 0.8 + rand() * 0.2 : Math.sqrt(rand()) * 0.8;
    const at: Point = [cx + Math.cos(around) * rx * reach, cy + Math.sin(around) * ry * reach];
    const angle: number = onRim ? around + (rand() - 0.5) * 1.3 : rand() * Math.PI * 2;
    const length: number = 11 + rand() * 8;
    const pick: number = rand();
    const color: string = shade(palette, pick < 0.4 ? -1 : pick < 0.7 ? 0 : 1);
    if (!hidden(part.later, at[0], at[1], onRim ? 0.8 : 1)) {
      leaf(rand, group, at, { angle, length, color });
    }
  }
}

function boundsOf(ellipses: readonly Ellipse[]): readonly [number, number, number, number] {
  const left: number = Math.min(...ellipses.map((e: Ellipse): number => e[0] - e[2]));
  const right: number = Math.max(...ellipses.map((e: Ellipse): number => e[0] + e[2]));
  const top: number = Math.min(...ellipses.map((e: Ellipse): number => e[1] - e[3]));
  const bottom: number = Math.max(...ellipses.map((e: Ellipse): number => e[1] + e[3]));
  return [left - 30, top - 30, right - left + 60, bottom - top + 60];
}

export interface BlobTarget {
  readonly rand: Rand;
  readonly layer: Layer;
  /** Where loose leaves go. Needed only when the style asks for them. */
  readonly groups?: MoverGroup[];
}

/**
 * A cloud or a mass of foliage: overlapping ellipses, listed back to front, painted with
 * dabs and outlined in scallops. Ellipses in front hide the ones behind.
 */
export function blob(
  target: BlobTarget,
  ellipses: readonly Ellipse[],
  palette: Palette,
  style: BlobStyle,
): void {
  const group: MoverGroup | null =
    style.leafSpacing !== undefined && target.groups !== undefined
      ? createGroup(target.groups, boundsOf(ellipses))
      : null;
  for (const [index, ellipse] of ellipses.entries()) {
    const part: BlobPart = {
      rand: target.rand,
      layer: target.layer,
      ellipse,
      later: ellipses.slice(index + 1),
      palette,
      style,
    };
    fillEllipse(target.layer, [ellipse[0], ellipse[1]], [ellipse[2] + 5, ellipse[3] + 5]);
    blobPaint(part);
    blobOutline(part);
    blobMarks(part);
    if (group !== null && style.leafSpacing !== undefined) {
      blobLeaves(part, group, style.leafSpacing);
    }
  }
}
