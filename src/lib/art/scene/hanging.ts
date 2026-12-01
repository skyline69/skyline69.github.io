import { addItem, createGroup, wind, type MoverGroup, type MoverItem } from '../movers';
import { arc, dab, fillEllipse, fmt, line, mark, type Point } from '../pen';
import type { World } from '../world';
import { LANTERNS, LANTERN_DROP } from './fixtures';
import { CHIME } from './town';

// ── Things that hang and swing: vines, lanterns and the wind chime ──

function vine(world: World, top: Point, length: number): void {
  const { rand }: World = world;
  const group: MoverGroup = createGroup(world.groups, [top[0] - 16, top[1] - 2, 32, length + 12]);
  const item: MoverItem = addItem(group, top, {
    className: 'mv a0',
    duration: fmt(3.4 + rand() * 2.2),
    delay: wind(rand, top[0]),
  });
  const phase: number = rand() * 6;
  const steps: number = Math.max(2, Math.round(length / 15));
  const points: Point[] = [];
  for (let i: number = 0; i <= steps; i += 1) {
    const at: Point = [top[0] + Math.sin(i * 0.8 + phase) * 4, top[1] + i * 15];
    const side: number = i % 2 === 0 ? -1 : 1;
    points.push(at);
    if (i > 0) {
      const color: string = i % 3 === 0 ? 'lf1' : 'lf2';
      dab(item, [at[0] + side * 6, at[1] - 4], mark(color, side > 0 ? 0.7 : 2.4, 8, 7));
    }
  }
  item.fine.push({ points });
}

function lantern(world: World, top: Point, cord: number): void {
  const { rand }: World = world;
  const [x, y]: Point = top;
  const group: MoverGroup = createGroup(world.groups, [x - 20, y - 2, 40, cord + 36]);
  const item: MoverItem = addItem(group, top, {
    className: 'mv a1',
    duration: fmt(3 + rand() * 1.6),
    delay: wind(rand, x),
  });
  const body: Point = [x, y + cord + LANTERN_DROP];
  line(item.fine, top, [x, y + cord]);
  fillEllipse(item, body, [10, 14]);
  arc(item.ink, body, [10, 14], [-1.4, 4.9], 9);
  line(item.ink, [x - 6, y + cord + 1], [x + 6, y + cord + 1]);
  line(item.ink, [x - 5, body[1] + 14], [x + 5, body[1] + 14]);
  for (let k: number = 0; k < 4; k += 1) {
    const at: Point = [x + (rand() - 0.5) * 9, body[1] + (rand() - 0.5) * 14];
    dab(item, at, mark(k % 2 === 0 ? 'gl2' : 'gl1', Math.PI / 2, 7, 7));
  }
  dab(item, body, mark('gh', 0, 0.1, 64));
}

function chime(world: World): void {
  const [x, y]: Point = CHIME;
  const group: MoverGroup = createGroup(world.groups, [x - 32, y + 44, 64, 130]);
  const tubes: readonly Point[] = [
    [-16, 52],
    [-8, 70],
    [0, 60],
    [8, 78],
    [16, 48],
  ];
  const top: number = y + 50;
  for (const [i, [offset, length]] of tubes.entries()) {
    const tx: number = x + offset;
    const item: MoverItem = addItem(group, [tx, top], {
      className: 'mv a1',
      duration: fmt(2.4 + i * 0.35),
      delay: fmt(-i * 0.5),
    });
    line(item.ink, [tx - 2, top], [tx - 2, top + length]);
    line(item.ink, [tx + 2, top], [tx + 2, top + length]);
    line(item.fine, [tx - 2, top + length], [tx + 2, top + length]);
    dab(item, [tx, top + length * 0.5], mark('gl2', Math.PI / 2, length * 0.7, 3));
  }
  const clapper: MoverItem = addItem(group, [x + 4, top], {
    className: 'mv a2',
    duration: 2.9,
    delay: -1.2,
  });
  line(clapper.fine, [x + 4, top], [x + 4, top + 66]);
  arc(clapper.ink, [x + 4, top + 72], [6, 6], [0, 6.4], 7);
  dab(clapper, [x + 4, top + 72], mark('su2', 0, 0.1, 9));
}

/** Where each vine starts, and how long it is. */
const VINES: readonly (readonly [number, number, number])[] = [
  [1100, 2180, 90],
  [1180, 2175, 130],
  [1330, 2110, 110],
  [1390, 1420, 80],
  [1160, 1420, 60],
  [380, 2300, 90],
  [640, 2300, 70],
  [900, 1566, 70],
  [1060, 3040, 80],
  [1385, 2662, 100],
  [300, 1160, 40],
  [1220, 1670, 90],
];

/**
 * Everything that hangs from the tree. Each piece is a mover turning about its top end.
 */
export function hangings(world: World): void {
  for (const [x, y, length] of VINES) {
    vine(world, [x, y], length);
  }
  for (const [x, y, cord] of LANTERNS) {
    lantern(world, [x, y], cord);
  }
  chime(world);
}
