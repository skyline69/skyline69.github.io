import type { MoverGroup } from './movers';
import { createLayer, type Layer } from './pen';
import type { Rand } from './rng';
import type { Palette } from './shapes';

// ── The world being drawn ──

/** What every part of the scene draws into. */
export interface World {
  readonly rand: Rand;
  /** Depth layers, back to front. */
  readonly layers: Layer[];
  /** Overlays for parts that move. */
  readonly groups: MoverGroup[];
}

/**
 * Start a new layer in front of everything drawn so far.
 */
export function addLayer(world: World): Layer {
  const layer: Layer = createLayer();
  world.layers.push(layer);
  return layer;
}

// ── Palettes: names of colour tokens in styles/art.css ──

export const BARK: Palette = ['bk1', 'bk2', 'bk3'];
export const LEAF: Palette = ['lf1', 'lf2', 'lf3', 'lf4'];
export const DEEP_LEAF: Palette = ['lf2', 'lf3', 'lf3', 'lf2'];
export const FAR_LEAF: Palette = ['ff1', 'ff2', 'ff3'];
export const CREAM: Palette = ['wc1', 'wc2', 'wc3'];
export const TERRACOTTA: Palette = ['wt1', 'wt2', 'wt3'];
export const CLOUD: Palette = ['cl1', 'cl1', 'cl3', 'cl2'];
export const SHOOT: Palette = ['lf1', 'lf2', 'lf3'];
