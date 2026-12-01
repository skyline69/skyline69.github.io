// ── Where things are in the drawing ──
// Pure numbers shared by the build-time art and the client scripts, so both agree on where
// the ground, the trunk and the project branch are.

/** The drawing is one tall sheet, 1:1 with CSS pixels. */
export const SHEET_WIDTH: number = 1440;
export const SHEET_HEIGHT: number = 5700;

/** Height of each page section, top to bottom: sky, canopy, trunk, garden, roots. */
export const SECTION_HEIGHTS: readonly [number, number, number, number, number] = [
  900, 1800, 1100, 1100, 800,
];

/** Y of the ground line the tree stands on. */
export const GROUND: number = 4620;

/** A quadratic curve with a thickness that tapers from start to end. */
export interface Taper {
  readonly from: readonly [number, number];
  readonly via: readonly [number, number];
  readonly to: readonly [number, number];
  readonly width: readonly [number, number];
}

/** The long branch the project cards hang from. */
export const PROJECT_BRANCH: Taper = {
  from: [985, 1290],
  via: [560, 1120],
  to: [130, 1160],
  width: [34, 6],
};

/**
 * A point on a quadratic curve through three control values.
 */
export function quad(a: number, b: number, c: number, t: number): number {
  const u: number = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

/** Where a cord meets the branch, and how thick the branch is there. */
export interface BranchHit {
  readonly y: number;
  readonly thickness: number;
}

/**
 * The centre line and thickness of the project branch above an x position, or null when
 * the branch does not reach that far. The branch runs right to left, so x falls as t rises.
 */
export function branchAt(x: number, branch: Taper = PROJECT_BRANCH): BranchHit | null {
  const margin: number = 20;
  if (x < branch.to[0] + margin || x > branch.from[0] - margin) {
    return null;
  }
  let low: number = 0;
  let high: number = 1;
  for (let i: number = 0; i < 28; i += 1) {
    const mid: number = (low + high) / 2;
    if (quad(branch.from[0], branch.via[0], branch.to[0], mid) > x) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const t: number = (low + high) / 2;
  return {
    y: quad(branch.from[1], branch.via[1], branch.to[1], t),
    thickness: branch.width[0] + (branch.width[1] - branch.width[0]) * t,
  };
}

/**
 * The ground is not a ruler line: it rolls a little.
 */
export function groundY(x: number): number {
  return GROUND + 9 * Math.sin(x / 90) + 5 * Math.sin(x / 37 + 2);
}

/**
 * Centre of the trunk at a height. It sways as it climbs.
 */
export function trunkX(y: number): number {
  return 1000 + 24 * Math.sin(y / 410) + 10 * Math.sin(y / 137 + 1.3);
}

/**
 * Half the trunk's width at a height: slim in the crown, flared at the foot.
 */
export function trunkHalf(y: number): number {
  const climb: number = Math.max(0, Math.min(1, (y - 1150) / (GROUND - 1150)));
  const flareStart: number = GROUND - 260;
  const flare: number = y > flareStart ? ((y - flareStart) / 260) ** 2 * 80 : 0;
  return 34 + 62 * climb + flare;
}

/** Areas kept unpainted so the text column stays readable: x0, y0, x1, y1. */
const CLEARINGS: readonly (readonly [number, number, number, number])[] = [
  [-300, -300, 1740, 70],
  [-300, 170, 800, 700],
  [-300, 930, 790, 2060],
  [-300, 2740, 790, 3420],
  [-300, 3840, 790, 4480],
  [-300, 4950, 800, 5440],
];

const CLEARING_FEATHER: number = 90;

/**
 * How much paint a point gets: 0 inside a clearing, rising to 1 over a soft, ragged edge.
 */
export function paintAt(x: number, y: number): number {
  let amount: number = 1;
  for (const [x0, y0, x1, y1] of CLEARINGS) {
    const dx: number = Math.max(x0 - x, 0, x - x1);
    const dy: number = Math.max(y0 - y, 0, y - y1);
    amount = Math.min(amount, Math.hypot(dx, dy) / CLEARING_FEATHER);
  }
  return amount;
}

/**
 * The painting thins out towards the left and right edges of the sheet.
 */
export function edgeFade(x: number): number {
  return Math.max(0, Math.min(1, (x - 8) / 70, (SHEET_WIDTH - 8 - x) / 70));
}
