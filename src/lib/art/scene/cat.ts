import { addItem, createGroup, type MoverGroup, type MoverItem } from '../movers';
import {
  arc,
  dab,
  fillEllipse,
  fillPolygon,
  line,
  mark,
  scatter,
  type DabSpec,
  type Point,
} from '../pen';
import { limbSmall, taper } from '../shapes';
import type { World } from '../world';

// ── The rainbow cat: a nod to neo-lolcat ──
// It sits on a branch stub. The tail swishes, the head follows a butterfly and one paw
// bats at it. Each part is a mover with its own pivot; the motion itself is CSS.

const BODY: Point = [1136, 2964];
const HEAD: Point = [1156, 2932];
const RAINBOW: readonly string[] = ['fl2', 'fl1', 'lf1', 'sk1', 'fl3'];

/** Where the butterfly hovers, just out of reach. */
export const BUTTERFLY: Point = [1190, 2912];

function body(world: World, group: MoverGroup): void {
  const { rand }: World = world;
  const [cx, cy]: Point = BODY;
  const item: MoverItem = addItem(group, [0, 0], { className: 'cat-body', duration: 1, delay: 0 });
  fillEllipse(item, BODY, [21, 26]);
  scatter(
    rand,
    item,
    { x0: cx - 21, y0: cy - 26, x1: cx + 21, y1: cy + 26 },
    7,
    (x: number, y: number): DabSpec | null => {
      const nx: number = (x - cx) / 21;
      const ny: number = (y - cy) / 26;
      if (nx * nx + ny * ny > 1) {
        return null;
      }
      const band: number = Math.max(0, Math.min(4, Math.floor((ny + 1) * 2.5)));
      return mark(RAINBOW[band] ?? 'fl1', 0, 8, 7);
    },
  );
  arc(item.ink, BODY, [21, 26], [1.2, 5.6], 12);
  item.fine.push({
    points: [
      [cx - 10, cy + 24],
      [cx - 15, cy + 8],
      [cx - 6, cy - 6],
    ],
  });
  line(item.ink, [cx + 11, cy + 4], [cx + 13, cy + 26]);
  line(item.ink, [cx + 19, cy + 6], [cx + 20, cy + 26]);
  line(item.ink, [cx + 11, cy + 26], [cx + 23, cy + 26]);
}

function head(world: World, group: MoverGroup): void {
  const { rand }: World = world;
  const [hx, hy]: Point = HEAD;
  const item: MoverItem = addItem(group, [1148, 2944], {
    className: 'cat-head',
    duration: 4,
    delay: 0,
  });
  const ears: readonly (readonly Point[])[] = [
    [
      [hx - 12, hy - 8],
      [hx - 12, hy - 23],
      [hx - 2, hy - 13],
    ],
    [
      [hx + 2, hy - 13],
      [hx + 12, hy - 24],
      [hx + 13, hy - 8],
    ],
  ];
  fillEllipse(item, HEAD, [15, 14]);
  for (const ear of ears) {
    fillPolygon(item, ear);
    item.ink.push({ points: ear });
  }
  for (let k: number = 0; k < 6; k += 1) {
    const at: Point = [hx + (rand() - 0.5) * 18, hy + (rand() - 0.5) * 16];
    dab(item, at, mark(k % 3 === 0 ? 'wc2' : 'wc1', 0.2, 8, 7));
  }
  dab(item, [hx - 8, hy - 15], mark('fl2', 1.2, 4, 4));
  dab(item, [hx + 8, hy - 16], mark('fl2', 1.9, 4, 4));
  arc(item.ink, HEAD, [15, 14], [-0.9, 4.2], 11);
  // Eyes wide open, a nose, whiskers.
  dab(item, [hx + 5, hy - 2], mark('ik', 0, 0.1, 4.5));
  dab(item, [hx + 12, hy - 2], mark('ik', 0, 0.1, 4));
  item.fine.push({
    points: [
      [hx + 12, hy + 3],
      [hx + 14, hy + 5],
      [hx + 12, hy + 7],
    ],
  });
  line(item.fine, [hx + 11, hy + 4], [hx + 26, hy]);
  line(item.fine, [hx + 11, hy + 6], [hx + 26, hy + 8]);
  line(item.fine, [hx + 2, hy + 5], [hx - 10, hy + 10]);
}

/**
 * The cat, built from four parts so each can move on its own.
 */
export function cat(world: World): void {
  const group: MoverGroup = createGroup(world.groups, [1068, 2880, 170, 150]);
  const tail: MoverItem = addItem(group, [1122, 2984], {
    className: 'cat-tail',
    duration: 2.4,
    delay: 0,
  });
  limbSmall(tail, taper([1122, 2984], [1104, 2990], [1100, 3016], [8, 5]), ['fl2', 'fl1', 'fl3']);
  body(world, group);
  head(world, group);
  const paw: MoverItem = addItem(group, [1150, 2954], {
    className: 'cat-paw',
    duration: 4,
    delay: 0,
  });
  limbSmall(paw, taper([1150, 2954], [1160, 2948], [1176, 2932], [9, 8]), ['wc1', 'wc2', 'wc3']);
}
