import {
  createLayer,
  dab,
  finish,
  fmt,
  mark,
  type DabPath,
  type Drawn,
  type Layer,
  type Point,
} from './pen';
import type { Rand } from './rng';

// ── Movers: parts of the drawing that swing on their own ──
// Each item is drawn around its own pivot and placed with a translate, so a CSS rotation
// turns it about that pivot in every browser, with no transform-origin involved.

/** One moving part: a layer plus how it moves. */
export interface MoverItem extends Layer {
  readonly className: string;
  /** Seconds per swing. */
  readonly duration: number;
  /** Negative start offset in seconds, so parts do not move in step. */
  readonly delay: number;
}

/** A small overlay holding parts that sit close together. */
export interface MoverGroup {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly items: MoverItem[];
}

export interface Motion {
  readonly className: string;
  readonly duration: number;
  readonly delay: number;
}

/** A moving part ready for the template. */
export interface MoverView {
  readonly className: string;
  readonly style: string;
  readonly transform: string;
  readonly fill: string;
  readonly dabs: readonly DabPath[];
  readonly fine: string;
  readonly ink: string;
}

export interface GroupView {
  readonly viewBox: string;
  readonly style: string;
  readonly w: number;
  readonly h: number;
  readonly items: readonly MoverView[];
}

/**
 * Open a new overlay covering a box of the sheet: x, y, width, height.
 */
export function createGroup(
  groups: MoverGroup[],
  box: readonly [number, number, number, number],
): MoverGroup {
  const group: MoverGroup = {
    x: Math.round(box[0]),
    y: Math.round(box[1]),
    w: Math.round(box[2]),
    h: Math.round(box[3]),
    items: [],
  };
  groups.push(group);
  return group;
}

/**
 * Add a part that turns about `pivot`.
 */
export function addItem(group: MoverGroup, pivot: Point, motion: Motion): MoverItem {
  const item: MoverItem = { ...createLayer(pivot), ...motion };
  group.items.push(item);
  return item;
}

/**
 * A start offset that grows with x, so a gust seems to travel across the tree.
 */
export function wind(rand: Rand, x: number): number {
  return fmt(-(x / 1440) * 4 - rand() * 1.5);
}

/**
 * One leaf: a dab with a two-stroke outline, fluttering about its stem end.
 */
export function leaf(
  rand: Rand,
  group: MoverGroup,
  at: Point,
  shape: { angle: number; length: number; color: string },
): void {
  const item: MoverItem = addItem(group, at, {
    className: `mv a${1 + Math.floor(rand() * 3)}`,
    duration: fmt(2.6 + rand() * 2.6),
    delay: wind(rand, at[0]),
  });
  const cos: number = Math.cos(shape.angle);
  const sin: number = Math.sin(shape.angle);
  const half: number = shape.length * 0.34;
  const local = (u: number, v: number): Point => [
    at[0] + u * cos - v * sin,
    at[1] + u * sin + v * cos,
  ];
  dab(item, local(shape.length * 0.5, 0), mark(shape.color, shape.angle, shape.length * 0.55, 7));
  const tip: Point = local(shape.length, 0);
  item.fine.push(
    { points: [at, local(shape.length * 0.35, -half), tip] },
    { points: [at, local(shape.length * 0.4, half), tip] },
  );
  if (rand() < 0.5) {
    item.fine.push({ points: [local(shape.length * 0.1, 0), local(shape.length * 0.85, 0)] });
  }
}

/**
 * Turn the groups into what the template renders.
 */
export function viewGroups(groups: readonly MoverGroup[], seed: number): GroupView[] {
  return groups.map((group: MoverGroup, g: number): GroupView => ({
    viewBox: `0 0 ${group.w} ${group.h}`,
    style: `left:${group.x}px;top:${group.y}px`,
    w: group.w,
    h: group.h,
    items: group.items.map((item: MoverItem, i: number): MoverView => {
      const dx: number = fmt(item.origin[0] - group.x);
      const dy: number = fmt(item.origin[1] - group.y);
      const drawn: Drawn = finish(item, seed + g * 60 + i, 0.6);
      return {
        className: item.className,
        style: `animation-duration:${item.duration}s;animation-delay:${item.delay}s`,
        transform: `translate(${dx} ${dy})`,
        fill: drawn.fill,
        dabs: drawn.dabs,
        fine: drawn.fine,
        ink: drawn.ink,
      };
    }),
  }));
}
