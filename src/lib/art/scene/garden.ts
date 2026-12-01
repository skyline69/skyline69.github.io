import { GROUND, groundY } from '../geometry';
import { addItem, createGroup, wind, type MoverGroup, type MoverItem } from '../movers';
import { arc, dab, fillEllipse, fmt, mark, type Point } from '../pen';
import type { World } from '../world';

// ── The garden: flowers that lean with the wind ──

const PETALS: readonly string[] = ['fl1', 'fl2', 'fl3', 'fl4'];

function flower(world: World, group: MoverGroup, x: number, color: string): void {
  const { rand }: World = world;
  const base: Point = [x, groundY(x)];
  const height: number = 24 + rand() * 80;
  const lean: number = (rand() - 0.5) * 16;
  const head: Point = [x + lean, base[1] - height];
  const item: MoverItem = addItem(group, base, {
    className: height > 70 ? 'mv a0' : 'mv a1',
    duration: fmt(3 + rand() * 2.4),
    delay: wind(rand, x),
  });
  const turn: number = rand() * Math.PI * 2;
  item.fine.push({ points: [[x, base[1] + 2], [x + lean * 0.4, base[1] - height * 0.5], head] });
  dab(item, [x + lean * 0.3 + 5, base[1] - height * 0.4], mark('gr2', -0.7, 8, 7));
  for (let j: number = 0; j < 6; j += 1) {
    const angle: number = (j / 6) * Math.PI * 2 + turn;
    dab(
      item,
      [head[0] + Math.cos(angle) * 5, head[1] + Math.sin(angle) * 5],
      mark(color, angle, 6, 7),
    );
  }
  dab(item, head, mark('su2', 0, 0.1, 5));
}

function sunflower(world: World, group: MoverGroup, x: number, height: number): void {
  const { rand }: World = world;
  const base: Point = [x, groundY(x)];
  const head: Point = [x + 6, base[1] - height];
  const item: MoverItem = addItem(group, base, {
    className: 'mv a0',
    duration: fmt(3.6 + rand()),
    delay: wind(rand, x),
  });
  item.ink.push({
    points: [
      [x, base[1] + 2],
      [x + 4, base[1] - height * 0.5],
      [head[0], head[1] + 14],
    ],
  });
  fillEllipse(item, head, [15, 15]);
  arc(item.ink, head, [9, 9], [0, 6.4], 8);
  for (let j: number = 0; j < 12; j += 1) {
    const angle: number = (j / 12) * Math.PI * 2;
    const on = (turn: number, reach: number): Point => [
      head[0] + Math.cos(angle + turn) * reach,
      head[1] + Math.sin(angle + turn) * reach,
    ];
    dab(item, on(0, 14), mark(j % 3 === 0 ? 'su1' : 'fl1', angle, 9, 7));
    item.fine.push({ points: [on(-0.2, 10), on(0, 21), on(0.2, 10)] });
  }
  for (let j: number = 0; j < 4; j += 1) {
    const at: Point = [head[0] + (rand() - 0.5) * 8, head[1] + (rand() - 0.5) * 8];
    dab(item, at, mark('bk3', rand() * 3, 4, 7));
  }
  for (const [share, side] of [
    [0.35, -1],
    [0.6, 1],
  ] as const) {
    const stem: Point = [x + 8 * share, base[1] - height * share];
    const tip: Point = [stem[0] + side * 26, stem[1] - 4];
    item.fine.push(
      { points: [stem, [stem[0] + side * 14, stem[1] - 12], tip] },
      { points: [tip, [stem[0] + side * 12, stem[1] + 3], stem] },
    );
    dab(item, [stem[0] + side * 13, stem[1] - 4], mark('gr2', side > 0 ? -0.3 : 3.4, 14, 7));
  }
}

/**
 * Flowers along the ground on both sides of the tree, and three sunflowers by the trunk.
 */
export function garden(world: World): void {
  const { rand }: World = world;
  const left: MoverGroup = createGroup(world.groups, [30, GROUND - 240, 800, 270]);
  const right: MoverGroup = createGroup(world.groups, [1340, GROUND - 130, 90, 150]);
  for (let k: number = 0; k < 44; k += 1) {
    const color: string = PETALS[k % PETALS.length] ?? 'fl1';
    if (k < 34) {
      flower(world, left, 50 + rand() * 680, color);
    } else {
      flower(world, right, 1362 + rand() * 44, color);
    }
  }
  sunflower(world, left, 742, 150);
  sunflower(world, left, 772, 188);
  sunflower(world, left, 803, 166);
}
