import { house } from '../buildings';
import { GROUND, trunkHalf, trunkX } from '../geometry';
import {
  arc,
  chunks,
  dab,
  ellipsePoints,
  fillEllipse,
  fillPolygon,
  line,
  mark,
  scatter,
  type DabSpec,
  type Layer,
  type Point,
} from '../pen';
import { deck } from '../shapes';
import { addLayer, type World } from '../world';
import { HOUSES } from './fixtures';
import { guitar } from './guitar';

// ── The tree town: platforms, a rope bridge, a ladder, houses and a greenhouse ──

/** Where the wind chime hangs. Its tubes are movers; the disc is drawn here. */
export const CHIME: Point = [1228, 3894];

function ropeBridge(layer: Layer): void {
  const walk: Point[] = [];
  const rail: Point[] = [];
  for (let i: number = 0; i <= 12; i += 1) {
    const t: number = i / 12;
    const sag: number = 4 * t * (1 - t);
    const x: number = 1072 + 160 * t;
    const y: number = 2702 - 50 * t + 26 * sag;
    walk.push([x, y]);
    rail.push([x, y - 30 + 8 * sag]);
    line(layer.fine, [x, y], [x, y - 30 + 8 * sag]);
    dab(layer, [x, y + 2], mark(i % 2 === 0 ? 'bk2' : 'bk1', 0, 12, 7));
  }
  layer.ink.push({ points: walk }, { points: walk }, { points: rail });
}

/** Where the ladder runs: a little right of the trunk's middle. */
function ladderX(y: number): number {
  return trunkX(y) + trunkHalf(y) * 0.15;
}

function ladder(world: World, layer: Layer): void {
  const center: (y: number) => number = ladderX;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let y: number = 2760; y <= GROUND - 130; y += 52) {
    left.push([center(y) - 13, y]);
    right.push([center(y) + 13, y]);
  }
  chunks(world.rand, layer.ink, left, 5, 0.04);
  chunks(world.rand, layer.ink, right, 5, 0.04);
  for (let y: number = 2772; y <= GROUND - 140; y += 26) {
    line(layer.ink, [center(y) - 13, y], [center(y) + 13, y]);
  }
}

/**
 * Platforms with their braces, the rope bridge to the neighbouring tree, and the ladder.
 */
export function platforms(world: World): void {
  const layer: Layer = addLayer(world);
  const { rand }: World = world;
  deck(rand, layer, 1150, 1408, 1410);
  line(layer.ink, [1175, 1419], [1172, 1452]);
  line(layer.ink, [1250, 1419], [1248, 1434]);
  deck(rand, layer, 762, 948, 1790);
  line(layer.ink, [800, 1799], [940, 1850]);
  deck(rand, layer, 372, 652, 2290);
  line(layer.ink, [600, 2299], [598, 2332]);
  line(layer.ink, [420, 2299], [470, 2318]);
  deck(rand, layer, 1232, 1392, 2652);
  line(layer.ink, [1250, 2661], [1340, 2720]);
  ropeBridge(layer);
  ladder(world, layer);
}

function greenhouse(world: World, layer: Layer): void {
  const { rand }: World = world;
  const center: Point = [1240, GROUND + 2];
  const radius: number = 100;
  const half: Point = [Math.PI, Math.PI * 2];
  fillPolygon(layer, ellipsePoints(center, [radius, radius], half, 14));
  arc(layer.ink, center, [radius, radius], half, 12);
  arc(layer.ink, center, [radius, radius], half, 12);
  for (const k of [0.38, 0.72]) {
    arc(layer.fine, center, [radius * k, radius], half, 10);
  }
  line(layer.fine, center, [center[0], center[1] - radius]);
  for (const k of [0.45, 0.8]) {
    const width: number = radius * Math.sqrt(1 - k * k);
    arc(layer.fine, [center[0], center[1] - radius * k], [width, width * 0.16], [0, Math.PI], 8);
  }
  line(layer.ink, [center[0] - radius - 8, center[1]], [center[0] + radius + 8, center[1]]);
  scatter(
    rand,
    layer,
    { x0: center[0] - radius, y0: center[1] - radius, x1: center[0] + radius, y1: center[1] },
    13,
    (x: number, y: number): DabSpec | null => {
      if (Math.hypot(x - center[0], y - center[1]) > radius - 4) {
        return null;
      }
      if (center[1] - y < radius * 0.42) {
        return mark(rand() < 0.5 ? 'lf2' : 'lf1', Math.PI / 2 + (rand() - 0.5), 10, 7);
      }
      return rand() < 0.5 ? mark('gl1', -0.8, 12) : null;
    },
  );
}

/**
 * Houses, the geodesic greenhouse, the guitar leaning on the trunk and the chime's disc.
 */
export function buildings(world: World): void {
  const layer: Layer = addLayer(world);
  const { rand }: World = world;
  for (const spec of HOUSES) {
    house(rand, layer, spec);
  }
  greenhouse(world, layer);
  guitar(world, layer);
  line(layer.fine, CHIME, [CHIME[0], CHIME[1] + 40]);
  fillEllipse(layer, [CHIME[0], CHIME[1] + 44], [22, 6]);
  arc(layer.ink, [CHIME[0], CHIME[1] + 44], [22, 6], [0, 6.4], 10);
}
