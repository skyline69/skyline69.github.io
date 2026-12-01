// ── Light: the scene follows the reader's clock ──

/** The three palettes the scene can be painted in. */
export const LIGHTS = ['day', 'dusk', 'night'] as const;

export type Light = (typeof LIGHTS)[number];

/**
 * Type guard for a light name coming from storage or the DOM.
 */
export function isLight(value: string | null | undefined): value is Light {
  return (LIGHTS as readonly (string | null | undefined)[]).includes(value);
}

/**
 * The light for an hour of the day (0 to 23): day from 7 to 17, dusk around it from 5 and
 * until 20, night otherwise. The same rule is inlined in Layout.astro so the right palette
 * is set before the first paint.
 */
export function lightAt(hour: number): Light {
  if (hour >= 7 && hour < 17) {
    return 'day';
  }
  return hour >= 5 && hour < 20 ? 'dusk' : 'night';
}
