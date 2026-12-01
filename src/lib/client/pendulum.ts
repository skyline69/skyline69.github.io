// ── Pendulum: how a hanging card swings ──
// Pure physics, no DOM. Angles are in degrees, time in seconds.

/** One hanging thing: where it is, how fast it turns, and the pull it last felt. */
export interface Bob {
  readonly angle: number;
  readonly velocity: number;
  readonly acceleration: number;
}

/** What acts on a bob during one step, besides gravity and friction. */
export interface Push {
  /** A gentle, ever-changing breeze. */
  readonly wind: number;
  /** Drag from the page scrolling past. */
  readonly drag: number;
  /** A shove from the pointer moving across it. */
  readonly kick: number;
  /** Acceleration of the bob this one hangs from. A lower card lags the one above. */
  readonly carried: number;
}

/** Pull back to rest per degree of swing. Sets the swing period to about a second. */
const STIFFNESS: number = 38;
/** Friction per degree per second. A swing dies away in about two seconds. */
const DAMPING: number = 2.4;
/** How much of the upper bob's motion the lower one feels. */
const COUPLING: number = 0.3;
/** Largest swing either way, so text never tips too far to read. */
export const MAX_ANGLE: number = 12;

export const REST: Bob = { angle: 0, velocity: 0, acceleration: 0 };

/**
 * Move a bob forward by `dt` seconds.
 */
export function stepBob(bob: Bob, push: Push, dt: number): Bob {
  const acceleration: number =
    -STIFFNESS * bob.angle -
    DAMPING * bob.velocity +
    push.wind +
    push.drag +
    push.kick -
    push.carried * COUPLING;
  const velocity: number = bob.velocity + acceleration * dt;
  const angle: number = bob.angle + velocity * dt;
  if (Math.abs(angle) > MAX_ANGLE) {
    return { angle: Math.sign(angle) * MAX_ANGLE, velocity: 0, acceleration };
  }
  return { angle, velocity, acceleration };
}
