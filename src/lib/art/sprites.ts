import {
  arc,
  boil,
  createLayer,
  dab,
  fillEllipse,
  fillPolygon,
  finish,
  finishSketched,
  fmt,
  line,
  mark,
  strokePath,
  type Drawn,
  type Frames,
  type Layer,
  type Point,
  type Stroke,
} from './pen';
import { createRand, type Rand } from './rng';
import { blob, type BlobStyle, type Ellipse } from './blob';
import { limb, taper } from './shapes';
import { CLOUD, SHOOT } from './world';

// ── Sprites: pieces drawn apart from the scene so they can move as a whole ──

/** A drawing with its own box on the sheet. */
export interface Sprite extends Drawn {
  readonly viewBox: string;
  readonly style: string;
  readonly w: number;
  readonly h: number;
}

/** A drawing whose ink boils. */
export interface BoilingSprite extends Drawn {
  readonly frames: Frames;
}

const CLOUD_STYLE: BlobStyle = {
  spacing: 15,
  bump: 50,
  height: 15,
  gap: 0.22,
  length: 11,
  accent: 0.2,
  marks: 1e9,
  angle: -0.12,
};

/** Each cloud, back to front. The first one hides the eye. */
const CLOUDS: readonly (readonly Ellipse[])[] = [
  [
    [880, 402, 118, 80],
    [1100, 408, 116, 78],
    [1000, 366, 140, 98],
    [985, 442, 235, 86],
  ],
  [
    [250, 124, 70, 42],
    [335, 114, 80, 48],
    [300, 140, 130, 38],
  ],
  [
    [1280, 585, 90, 60],
    [1380, 580, 56, 60],
    [1330, 612, 104, 58],
  ],
  [
    [480, 772, 60, 40],
    [560, 766, 66, 44],
    [520, 790, 120, 38],
  ],
];

/**
 * The clouds, each in its own box so it can drift.
 */
export function clouds(): Sprite[] {
  return CLOUDS.map((ellipses: readonly Ellipse[], i: number): Sprite => {
    const layer: Layer = createLayer();
    blob({ rand: createRand(60 + i), layer }, ellipses, CLOUD, CLOUD_STYLE);
    const left: number = Math.floor(
      Math.min(...ellipses.map((e: Ellipse): number => e[0] - e[2])) - 30,
    );
    const top: number = Math.floor(
      Math.min(...ellipses.map((e: Ellipse): number => e[1] - e[3])) - 30,
    );
    const right: number = Math.ceil(
      Math.max(...ellipses.map((e: Ellipse): number => e[0] + e[2])) + 30,
    );
    const bottom: number = Math.ceil(
      Math.max(...ellipses.map((e: Ellipse): number => e[1] + e[3])) + 30,
    );
    const drawn: Drawn = finishSketched(layer, 400 + i * 9);
    return {
      fill: drawn.fill,
      dabs: drawn.dabs,
      fine: drawn.fine,
      ink: drawn.ink,
      viewBox: `${left} ${top} ${right - left} ${bottom - top}`,
      style: `left:${left}px;top:${top}px`,
      w: right - left,
      h: bottom - top,
    };
  });
}

/**
 * The turbine's three blades, drawn around the hub at the origin so the sprite can spin.
 */
export function rotor(): Drawn {
  const layer: Layer = createLayer();
  for (let k: number = 0; k < 3; k += 1) {
    const angle: number = 0.5 + (k * Math.PI * 2) / 3;
    const cos: number = Math.cos(angle);
    const sin: number = Math.sin(angle);
    const tip: Point = [cos * 66, sin * 66];
    const left: Point = [cos * 22 - sin * 6, sin * 22 + cos * 6];
    const right: Point = [cos * 22 + sin * 6, sin * 22 - cos * 6];
    fillPolygon(layer, [[0, 0], left, tip, right]);
    layer.ink.push({ points: [[0, 0], left, tip] }, { points: [[0, 0], right, tip] });
    dab(layer, [cos * 30, sin * 30], mark('wc1', angle, 30, 7));
  }
  fillEllipse(layer, [0, 0], [6, 6]);
  arc(layer.ink, [0, 0], [5, 5], [0, 6.4], 6);
  return finish(layer, 520, 0.7);
}

/**
 * The sun's rays around the origin. They turn slowly as one sprite.
 */
export function sunRays(): string {
  const strokes: Stroke[] = [];
  for (let k: number = 0; k < 12; k += 1) {
    const angle: number = (k / 12) * Math.PI * 2 + 0.2;
    const reach: number = 88 + (k % 3) * 7;
    if (k % 4 !== 3) {
      line(
        strokes,
        [Math.cos(angle) * 72, Math.sin(angle) * 72],
        [Math.cos(angle) * reach, Math.sin(angle) * reach],
      );
    }
  }
  return strokePath(strokes, 530, { amp: 0.7 });
}

/**
 * The green shoot in the contact section that reaches for the tree's root. Drawn in its
 * own 200 by 110 box.
 */
export function shoot(): BoilingSprite {
  const layer: Layer = createLayer();
  const rand: Rand = createRand(77);
  limb(rand, layer, taper([2, 74], [90, 36], [150, 62], [24, 9]), SHOOT);
  limb(rand, layer, taper([146, 62], [164, 52], [178, 49], [7, 3]), SHOOT);
  limb(rand, layer, taper([148, 63], [170, 62], [186, 63], [8, 3]), SHOOT);
  limb(rand, layer, taper([146, 66], [162, 74], [174, 78], [7, 3]), SHOOT);
  layer.fine.push(
    {
      points: [
        [60, 46],
        [50, 30],
        [62, 18],
      ],
    },
    {
      points: [
        [62, 18],
        [72, 32],
        [62, 46],
      ],
    },
    {
      points: [
        [102, 62],
        [112, 80],
        [104, 94],
      ],
    },
    {
      points: [
        [104, 94],
        [92, 80],
        [100, 62],
      ],
    },
  );
  dab(layer, [61, 32], mark('lf1', 1.4, 14, 7));
  dab(layer, [102, 78], mark('lf2', 1.6, 14, 7));
  return { ...finish(layer, 800), frames: boil(layer.ink, 800) };
}

/**
 * The hand-drawn underline under the accent word of the headline, in a 200 by 18 box.
 */
export function underline(): Frames {
  return boil(
    [
      {
        points: [
          [4, 9],
          [60, 6],
          [130, 11],
          [196, 7],
        ],
      },
      {
        points: [
          [12, 14],
          [90, 12],
          [188, 14],
        ],
      },
    ],
    900,
    1.3,
  );
}

/**
 * The spark where the shoot meets the root, in a 40 by 40 box.
 */
export function spark(): Frames {
  const strokes: Stroke[] = [];
  for (let k: number = 0; k < 7; k += 1) {
    const angle: number = (k / 7) * Math.PI * 2 + 0.3;
    const reach: number = 15 + (k % 2) * 4;
    strokes.push({
      points: [
        [20 + Math.cos(angle) * 9, 20 + Math.sin(angle) * 9],
        [20 + Math.cos(angle) * reach, 20 + Math.sin(angle) * reach],
      ],
    });
  }
  return boil(strokes, 920, 0.9);
}

/** A firefly: where it floats and how its glow is timed. */
export interface Firefly {
  readonly style: string;
}

/**
 * Fireflies among the branches. They only show at dusk and at night.
 */
export function fireflies(): Firefly[] {
  const rand: Rand = createRand(303);
  const flies: Firefly[] = [];
  for (let k: number = 0; k < 20; k += 1) {
    const x: number = Math.round(620 + rand() * 780);
    const y: number = Math.round(1260 + rand() * 3300);
    const duration: number = fmt(5 + rand() * 5);
    const delay: number = fmt(-rand() * 8);
    flies.push({
      style: `left:${x}px;top:${y}px;animation-duration:${duration}s;animation-delay:${delay}s`,
    });
  }
  return flies;
}
