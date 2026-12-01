import { GROUND, PROJECT_BRANCH, trunkHalf, trunkX, type Taper } from '../geometry';
import {
  arc,
  chunks,
  fillPolygon,
  line,
  mark,
  scatter,
  type DabSpec,
  type Layer,
  type Point,
} from '../pen';
import { blob } from '../blob';
import { limb, taper } from '../shapes';
import { BARK, DEEP_LEAF, addLayer, type World } from '../world';

// ── The tree: crown, branches, roots and trunk ──

/** Hub of the wind turbine. Its rotor is a separate sprite that spins. */
export const TURBINE_HUB: Point = [1300, 770];

/**
 * The dark mass of leaves behind everything, with the turbine's mast rising out of it.
 */
export function backCrown(world: World): void {
  const layer: Layer = addLayer(world);
  blob(
    { rand: world.rand, layer },
    [
      [1330, 1240, 108, 210],
      [770, 1280, 150, 150],
      [1060, 1130, 380, 290],
    ],
    DEEP_LEAF,
    { spacing: 15, bump: 58, height: 12, gap: 0.14, length: 10, accent: 0, marks: 1400 },
  );
  const [hx, hy]: Point = TURBINE_HUB;
  fillPolygon(layer, [
    [hx - 3, 1050],
    [hx - 2, hy],
    [hx + 2, hy],
    [hx + 3, 1050],
  ]);
  line(layer.ink, [hx - 3, 1050], [hx - 2, hy]);
  line(layer.ink, [hx + 3, 1050], [hx + 2, hy]);
}

const BRANCHES: readonly Taper[] = [
  PROJECT_BRANCH,
  taper([1000, 1500], [1150, 1470], [1400, 1380], [40, 10]),
  taper([1005, 1700], [1150, 1690], [1300, 1620], [26, 7]),
  taper([990, 1820], [860, 1800], [800, 1720], [36, 8]),
  taper([1005, 2150], [1200, 2180], [1420, 2040], [40, 10]),
  taper([985, 2330], [700, 2380], [420, 2250], [44, 12]),
  taper([1000, 3040], [1120, 3020], [1210, 2960], [26, 8]),
  taper([995, 3420], [900, 3430], [840, 3380], [22, 7]),
  taper([1005, 3950], [1140, 3930], [1250, 3880], [26, 7]),
  // A neighbouring tree at the right edge, holding the lookout.
  taper([1352, GROUND + 10], [1338, 3400], [1356, 2440], [54, 34]),
];

/** Tip of the root that reaches towards the visitor's shoot in the contact section. */
const ROOT_TIP: Point = [868, 5150];

const ROOTS: readonly Taper[] = [
  taper([940, GROUND - 10], [900, 4900], ROOT_TIP, [64, 6]),
  taper([1000, GROUND], [1010, 5000], [1060, 5400], [70, 5]),
  taper([1070, GROUND - 10], [1250, 4800], [1400, 5100], [56, 5]),
  taper([960, GROUND], [700, 4700], [420, 4790], [40, 4]),
  taper([1040, GROUND], [1200, 4720], [1330, 4760], [34, 4]),
  taper([700, 4744], [660, 4800], [640, 4862], [9, 2]),
  taper([540, 4772], [520, 4810], [478, 4838], [7, 2]),
  taper([1036, 5200], [1100, 5250], [1120, 5330], [9, 2]),
  taper([1012, 5060], [960, 5120], [950, 5200], [9, 2]),
  taper([1290, 4900], [1310, 4990], [1280, 5060], [9, 2]),
  taper([1240, 4740], [1280, 4800], [1340, 4830], [8, 2]),
  // Three rootlets at the tip, spread like fingers.
  taper(ROOT_TIP, [852, 5146], [840, 5142], [5, 2]),
  taper(ROOT_TIP, [850, 5152], [834, 5153], [5, 2]),
  taper(ROOT_TIP, [854, 5158], [844, 5164], [5, 2]),
];

/**
 * Branches and roots. They are drawn before the trunk so it hides where they join.
 */
export function limbs(world: World): void {
  const layer: Layer = addLayer(world);
  for (const curve of [...BRANCHES, ...ROOTS]) {
    limb(world.rand, layer, curve, BARK);
  }
}

function bark(world: World, layer: Layer): void {
  const { rand }: World = world;
  scatter(
    rand,
    layer,
    { x0: 760, y0: 1040, x1: 1240, y1: GROUND + 6 },
    14,
    (x: number, y: number): DabSpec | null => {
      const across: number = (x - trunkX(y)) / trunkHalf(y);
      if (across < -1 || across > 1) {
        return null;
      }
      const lit: number = across + (rand() - 0.5) * 0.5;
      const wood: string = lit < -0.3 ? 'bk1' : lit < 0.4 ? 'bk2' : 'bk3';
      const color: string = rand() < 0.07 && across < 0.2 ? 'bk4' : wood;
      return mark(color, Math.PI / 2 + (rand() - 0.5) * 0.3 + across * 0.08, 12 + rand() * 7);
    },
  );
  for (let k: number = 0; k < 150; k += 1) {
    const top: number = 1200 + rand() * (GROUND - 1340);
    const across: number = (rand() - 0.5) * 1.7;
    const length: number = 40 + rand() * 80;
    const points: Point[] = [0, 1, 2, 3].map((j: number): Point => {
      const y: number = top + (length * j) / 3;
      return [trunkX(y) + across * trunkHalf(y) * 0.96 + Math.sin(j * 1.7 + k) * 2.5, y];
    });
    layer.fine.push({ points });
  }
}

/**
 * The trunk, from inside the crown down to the ground, with bark lines and a few knots.
 */
export function trunk(world: World): void {
  const layer: Layer = addLayer(world);
  const left: Point[] = [];
  const right: Point[] = [];
  for (let y: number = 1040; y <= GROUND + 14; y += 44) {
    left.push([trunkX(y) - trunkHalf(y), y]);
    right.push([trunkX(y) + trunkHalf(y), y]);
  }
  fillPolygon(layer, [...left, ...right.toReversed()]);
  chunks(world.rand, layer.ink, left, 4, 0.08);
  chunks(world.rand, layer.ink, right, 4, 0.08);
  chunks(world.rand, layer.ink, right, 5, 0.7);
  bark(world, layer);
  const knots: readonly Point[] = [
    [1010, 2050],
    [985, 3220],
    [1020, 3700],
  ];
  for (const knot of knots) {
    arc(layer.fine, knot, [13, 18], [0, 5.6], 8);
    arc(layer.fine, knot, [6, 9], [1, 6.6], 6);
  }
}
