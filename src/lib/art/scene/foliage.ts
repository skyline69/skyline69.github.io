import { GROUND, groundY, paintAt } from '../geometry';
import {
  arc,
  chunks,
  dab,
  fillEllipse,
  fillPolygon,
  line,
  mark,
  type Layer,
  type Point,
} from '../pen';
import { blob, type BlobStyle, type Ellipse } from '../blob';
import { LEAF, addLayer, type World } from '../world';

// ── Front foliage and the ground ──

const CLUSTER: BlobStyle = {
  spacing: 14,
  bump: 40,
  height: 11,
  gap: 0.1,
  length: 10,
  accent: 0.05,
  marks: 800,
  leafSpacing: 30,
};

const TUFT: BlobStyle = {
  spacing: 12,
  bump: 30,
  height: 8,
  gap: 0.12,
  length: 9,
  accent: 0.08,
  marks: 500,
  leafSpacing: 22,
};

const CLUSTERS: readonly (readonly Ellipse[])[] = [
  [
    [1090, 965, 170, 115],
    [830, 1065, 150, 105],
    [960, 1005, 250, 150],
  ],
  [
    [1365, 1165, 68, 78],
    [1270, 1100, 160, 112],
  ],
  [[870, 1500, 118, 68]],
  [
    [1375, 1648, 52, 56],
    [1290, 1600, 128, 82],
  ],
  [
    [1250, 2092, 70, 46],
    [1340, 2040, 92, 68],
  ],
  [
    [1252, 2442, 68, 52],
    [1322, 2390, 94, 88],
  ],
];

const TUFTS: readonly Ellipse[] = [
  [170, 1132, 52, 28],
  [335, 1122, 64, 34],
  [545, 1128, 60, 32],
  [330, 2232, 68, 50],
  [1238, 2934, 48, 34],
  [826, 3360, 44, 30],
  [1268, 3866, 46, 32],
];

/**
 * The leaves in front of everything else. Each mass carries loose leaves that flutter.
 */
export function frontFoliage(world: World): void {
  const layer: Layer = addLayer(world);
  const target: { rand: World['rand']; layer: Layer; groups: World['groups'] } = {
    rand: world.rand,
    layer,
    groups: world.groups,
  };
  for (const cluster of CLUSTERS) {
    blob(target, cluster, LEAF, CLUSTER);
  }
  for (const tuft of TUFTS) {
    blob(target, [tuft], LEAF, TUFT);
  }
}

function grass(world: World, layer: Layer): void {
  const { rand }: World = world;
  const colors: readonly string[] = ['gr1', 'gr2', 'gr3'];
  let k: number = 0;
  for (let x: number = 40; x < 1400; x += 5 + rand() * 9) {
    const underTrunk: boolean = x > 860 && x < 1130;
    const height: number = 8 + rand() * 22;
    const lean: number = (rand() - 0.5) * 10;
    const y: number = groundY(x);
    if (!underTrunk) {
      if (k % 2 === 1) {
        layer.fine.push({
          points: [
            [x, y + 2],
            [x + lean * 0.4, y - height * 0.6],
            [x + lean, y - height],
          ],
        });
      }
      dab(
        layer,
        [x, y - height * 0.35],
        mark(colors[k % 3] ?? 'gr2', -Math.PI / 2 + lean * 0.03, height * 0.6, 7),
      );
    }
    k += 1;
  }
}

function underground(world: World, layer: Layer): void {
  const { rand }: World = world;
  for (let k: number = 0; k < 16; k += 1) {
    const at: Point = [70 + rand() * 1300, GROUND + 70 + rand() * 840];
    const radii: Point = [9 + rand() * 16, 6 + rand() * 9];
    const start: number = rand() * 3;
    if (paintAt(at[0], at[1]) >= 1) {
      fillEllipse(layer, at, radii);
      arc(layer.ink, at, radii, [start, start + 5.6], 8);
      dab(layer, [at[0] - 2, at[1] - 1], mark('so4', 0, radii[0] * 0.9, 7));
      dab(layer, [at[0] + 2, at[1] + 3], mark('so4', 0, radii[0] * 0.6, 7));
    }
  }
  // A seed that has just sprouted, and a worm.
  fillEllipse(layer, [1215, 4850], [9, 12]);
  arc(layer.ink, [1215, 4850], [9, 12], [0, 6.4], 8);
  layer.fine.push({
    points: [
      [1215, 4838],
      [1213, 4822],
      [1220, 4812],
      [1228, 4816],
    ],
  });
  dab(layer, [1224, 4812], mark('lf1', 0.3, 8, 7));
  dab(layer, [1215, 4850], mark('bk1', 1.2, 8, 7));
  layer.ink.push({
    points: [
      [1265, 5230],
      [1280, 5222],
      [1295, 5234],
      [1310, 5224],
      [1326, 5232],
    ],
  });
  dab(layer, [1282, 5226], mark('fl2', 0.3, 12, 5));
  dab(layer, [1308, 5228], mark('fl2', -0.3, 12, 5));
}

/** A playing card caught in the leaves: a nod to the Balatro mod manager. */
function stuckCard(layer: Layer): void {
  const center: Point = [760, 1150];
  const turn: number = 0.35;
  const at = (u: number, v: number): Point => [
    center[0] + u * Math.cos(turn) - v * Math.sin(turn),
    center[1] + u * Math.sin(turn) + v * Math.cos(turn),
  ];
  const corners: Point[] = [at(-12, -17), at(12, -17), at(12, 17), at(-12, 17)];
  fillPolygon(layer, corners);
  for (const [i, corner] of corners.entries()) {
    line(layer.ink, corner, corners[(i + 1) % corners.length] ?? corner);
  }
  layer.fine.push(
    { points: [at(0, -8), at(6, 0), at(0, 8)] },
    { points: [at(0, 8), at(-6, 0), at(0, -8)] },
  );
  dab(layer, center, mark('fl2', turn + 1.2, 6, 7));
}

/**
 * The ground line, grass, stones and small things in the soil.
 */
export function groundDetails(world: World): void {
  const layer: Layer = addLayer(world);
  const left: Point[] = [];
  const right: Point[] = [];
  for (let x: number = 24; x <= 846; x += 16) {
    left.push([x, groundY(x)]);
  }
  for (let x: number = 1146; x <= 1416; x += 16) {
    right.push([x, groundY(x)]);
  }
  chunks(world.rand, layer.ink, left, 5, 0.14);
  chunks(world.rand, layer.ink, right, 5, 0.14);
  grass(world, layer);
  underground(world, layer);
  stuckCard(layer);
}
