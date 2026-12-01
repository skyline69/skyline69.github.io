import { eye, type EyeSprite } from './eye';
import { viewGroups, type GroupView } from './movers';
import { finishSketched, type Drawn, type Frames, type Layer } from './pen';
import { createRand } from './rng';
import { earth, sky } from './scene/backdrop';
import { cat } from './scene/cat';
import { frontFoliage, groundDetails } from './scene/foliage';
import { garden } from './scene/garden';
import { hangings } from './scene/hanging';
import { buildings, platforms } from './scene/town';
import { backCrown, limbs, trunk } from './scene/tree';
import {
  clouds,
  fireflies,
  rotor,
  shoot,
  spark,
  sunRays,
  underline,
  type BoilingSprite,
  type Firefly,
  type Sprite,
} from './sprites';
import type { World } from './world';

// ── The whole drawing ──

/** Everything the page needs to render the scene. All of it is plain path data. */
export interface SceneArt {
  /** The still scene, back to front. */
  readonly layers: readonly Drawn[];
  /** Overlays whose parts swing: leaves, vines, lanterns, flowers, the cat. */
  readonly movers: readonly GroupView[];
  readonly clouds: readonly Sprite[];
  readonly rotor: Drawn;
  readonly sunRays: string;
  readonly eye: EyeSprite;
  readonly shoot: BoilingSprite;
  readonly underline: Frames;
  readonly spark: Frames;
  readonly fireflies: readonly Firefly[];
}

let cached: SceneArt | null = null;

function draw(): SceneArt {
  const world: World = { rand: createRand(11), layers: [], groups: [] };
  // Order is depth: each call adds layers in front of the ones before.
  sky(world);
  earth(world);
  backCrown(world);
  limbs(world);
  trunk(world);
  platforms(world);
  buildings(world);
  frontFoliage(world);
  groundDetails(world);
  hangings(world);
  garden(world);
  cat(world);
  return {
    layers: world.layers.map((layer: Layer, i: number): Drawn =>
      finishSketched(layer, 100 + i * 7),
    ),
    movers: viewGroups(world.groups, 2000),
    clouds: clouds(),
    rotor: rotor(),
    sunRays: sunRays(),
    eye: eye(),
    shoot: shoot(),
    underline: underline(),
    spark: spark(),
    fireflies: fireflies(),
  };
}

/**
 * The scene, drawn once per build and shared by every locale's page.
 */
export function getScene(): SceneArt {
  cached ??= draw();
  return cached;
}
