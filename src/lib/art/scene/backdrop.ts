import { GROUND, edgeFade, groundY, paintAt } from '../geometry';
import { arc, dab, line, mark, scatter, type DabSpec, type Layer, type Point } from '../pen';
import { blob, type BlobStyle } from '../blob';
import { FAR_LEAF, addLayer, type World } from '../world';

// ── Backdrop: sky, sun, far trees and the soil ──

/** Centre of the sun. Its rays are a separate sprite that turns. */
export const SUN: Point = [1255, 168];

function paintSky(world: World, layer: Layer): void {
  const { rand }: World = world;
  scatter(
    rand,
    layer,
    { x0: 0, y0: 6, x1: 1440, y1: 1120 },
    17,
    (x: number, y: number): DabSpec | null => {
      const fadeOut: boolean = y > 900 && rand() > 1 - (y - 900) / 220;
      const onSun: boolean = Math.hypot(x - SUN[0], y - SUN[1]) < 68;
      if (rand() > paintAt(x, y) * edgeFade(x) || fadeOut || onSun) {
        return null;
      }
      const height: number = y / 1000 + (rand() - 0.5) * 0.28;
      const color: string =
        height < 0.3 ? 'sk1' : height < 0.62 ? 'sk2' : height < 0.9 ? 'sk3' : 'sk4';
      return mark(color, -0.3 + (rand() - 0.5) * 0.5, 12 + rand() * 8);
    },
  );
  // Thin air between the branches, all the way down to the garden.
  scatter(
    rand,
    layer,
    { x0: 0, y0: 1100, x1: 1440, y1: GROUND - 40 },
    26,
    (x: number, y: number): DabSpec | null => {
      if (rand() > 0.34 * paintAt(x, y) * edgeFade(x)) {
        return null;
      }
      const pick: number = rand();
      const color: string = pick < 0.5 ? 'sk3' : pick < 0.8 ? 'ff1' : 'sk4';
      return mark(color, -0.3 + (rand() - 0.5) * 0.6, 12 + rand() * 8);
    },
  );
}

function sunAndStars(world: World, layer: Layer): void {
  const { rand }: World = world;
  for (let k: number = 0; k < 85; k += 1) {
    const angle: number = rand() * Math.PI * 2;
    const reach: number = Math.sqrt(rand()) * 56;
    dab(
      layer,
      [SUN[0] + Math.cos(angle) * reach, SUN[1] + Math.sin(angle) * reach],
      mark(reach < 30 ? 'su1' : 'su2', angle + Math.PI / 2, 11),
    );
  }
  arc(layer.fine, SUN, [60, 60], [0.3, 5.6], 14);
  // Stars are painted in a colour that only shows at night.
  for (let k: number = 0; k < 80; k += 1) {
    const x: number = 30 + rand() * 1380;
    const y: number = 90 + rand() * 760;
    const size: number = rand() < 0.25 ? 5 : 3;
    if (rand() < paintAt(x, y)) {
      dab(layer, [x, y], mark('st', 0, 0.1, size));
    }
  }
}

/**
 * The furthest layer: sky dabs, the sun's disc and the stars.
 */
export function sky(world: World): void {
  const layer: Layer = addLayer(world);
  paintSky(world, layer);
  sunAndStars(world, layer);
}

const FAR_STYLE: BlobStyle = {
  spacing: 15,
  bump: 40,
  height: 9,
  gap: 0.2,
  length: 10,
  accent: 0,
  marks: 1600,
  respectClearings: true,
};

function soil(world: World, layer: Layer): void {
  const { rand }: World = world;
  scatter(
    rand,
    layer,
    { x0: 0, y0: GROUND - 10, x1: 1440, y1: 5620 },
    15,
    (x: number, y: number): DabSpec | null => {
      const aboveGround: boolean = y < groundY(x) + 6;
      const thinned: boolean = rand() > paintAt(x, y) * edgeFade(x) || rand() > (5610 - y) / 80;
      if (aboveGround || thinned) {
        return null;
      }
      const depth: number = (y - GROUND) / 1040 + (rand() - 0.5) * 0.35;
      const loam: string = depth < 0.25 ? 'so1' : depth < 0.6 ? 'so2' : 'so3';
      return mark(rand() < 0.05 ? 'so4' : loam, (rand() - 0.5) * 0.5, 11 + rand() * 7);
    },
  );
  // Faint strata lines, broken wherever the pen lifts.
  for (const [i, top] of [GROUND + 150, GROUND + 390, GROUND + 640, GROUND + 860].entries()) {
    const points: Point[] = [];
    for (let x: number = 30; x <= 1410; x += 30) {
      points.push([x, top + 12 * Math.sin(x / 140 + i * 2) + 5 * Math.sin(x / 41 + i)]);
    }
    for (let j: number = 0; j < points.length - 3; j += 3) {
      const probe: Point = points[j + 1] ?? [0, 0];
      if (paintAt(probe[0], probe[1]) >= 1 && rand() >= 0.35) {
        layer.fine.push({ points: points.slice(j, j + 4) });
      }
    }
  }
}

/**
 * Behind the tree: two distant trees and the cross-section of the soil.
 */
export function earth(world: World): void {
  const layer: Layer = addLayer(world);
  const target: { rand: World['rand']; layer: Layer } = { rand: world.rand, layer };
  line(layer.fine, [808, GROUND - 232], [809, GROUND]);
  line(layer.fine, [816, GROUND - 232], [816, GROUND]);
  blob(target, [[812, GROUND - 300, 52, 74]], FAR_LEAF, FAR_STYLE);
  soil(world, layer);
}
