// ── Small hand-drawn icons ──
// Fixed path data for the project cards and the seed packets, each on its own small grid.

/** One path of a doodle. `dab` is a brush mark, `ink` and `fine` are lines, `card` is an inked shape filled like the card it sits on. */
export interface DoodlePath {
  readonly d: string;
  readonly kind: 'dab' | 'ink' | 'fine' | 'card';
  /** Colour token for a dab. */
  readonly color?: string;
  readonly width?: number;
}

/** Project icons on a 56 by 56 grid, keyed by the project's file name. */
const PROJECT_DOODLES: Readonly<Record<string, readonly DoodlePath[]>> = {
  'tron-terminal': [
    { kind: 'dab', color: 'sk2', width: 9, d: 'M10 22l14-3M14 34l16-2M30 24l14-2M28 38l14-3' },
    {
      kind: 'ink',
      d: 'M7.6 13.8C19 12.6 37 13.4 48.3 14.2 49 23 48.6 34 48 43.4 36 44.6 19 44 8.2 43.6 7.2 34 7.4 23 7.6 13.8ZM8 20.4C20 19.6 36 20.2 48.4 20',
    },
    { kind: 'ink', d: 'M14.5 27l6.5 4.4-6.6 4.2M25.5 36.4h8' },
  ],
  gravitas: [
    { kind: 'dab', color: 'fl3', width: 9, d: 'M16 30l10-2M24 40l12-3M30 22l10-3' },
    {
      kind: 'ink',
      d: 'M28 12.5C37 12 44.6 19 44.4 28.2 44.2 37 37 44 28.2 43.8 19 43.6 12 36.6 12.2 28 12.4 19.6 19.4 12.8 28 12.5Z',
    },
    { kind: 'ink', d: 'M24 21.5L35 28.3 24.2 34.8Z' },
    { kind: 'fine', d: 'M6 34C14 44 42 24 50 14' },
  ],
  'neo-lolcat': [
    { kind: 'dab', color: 'fl2', width: 4.5, d: 'M5 47C11 30 45 30 51 47' },
    { kind: 'dab', color: 'fl1', width: 4.5, d: 'M11 49C16 37 40 37 45 49' },
    { kind: 'dab', color: 'lf2', width: 4.5, d: 'M17 51C21 44 35 44 39 51' },
    {
      kind: 'card',
      d: 'M17.5 21.5L16 7.6 25.4 13.8C27.2 13.3 29 13.3 30.8 13.8L40 7.4 38.6 21.4C40.2 29.8 35 35.8 28 35.8 21 35.8 15.8 29.8 17.5 21.5Z',
    },
    {
      kind: 'ink',
      d: 'M22.6 22.5c1 1.2 2.2 1.2 3.2 0M30.4 22.5c1 1.2 2.2 1.2 3.2 0M28 26.5v1.6M26 29.4c1 .9 3 .9 4 0',
    },
  ],
  'balatro-mod-manager': [
    { kind: 'dab', color: 'fl2', width: 9, d: 'M20 20l12-3M22 32l14-2M24 42l10-2' },
    {
      kind: 'ink',
      d: 'M17 9.5C25 8.6 33 8.8 40.4 9.6 41 20 40.8 36 40 46.4 32 47.2 24 47 16.4 46.2 15.8 34 16 20 17 9.5Z',
    },
    { kind: 'ink', d: 'M28.4 19.5L34.6 28 28.2 36.6 22 28ZM19.6 13.6h3M33.6 42.6h3' },
  ],
};

/** Seedlings on a 32 by 32 grid. Seed packets cycle through them. */
export const SPROUTS: readonly string[] = [
  'M16 27C16 21 15.6 16 16.2 11M16.1 17C12 16.4 9.4 13.6 9 9.8 13 9.6 15.6 12.4 16.1 17ZM16.2 13.6C17 9.6 19.8 7 23.6 6.8 23.6 10.8 20.6 13.4 16.2 13.6Z',
  'M16 28C15.8 23 16.2 19 16 15M16 15C11.6 15.2 9.6 11.6 10.4 6.6 12.4 8 14 8.2 16 6 18 8.2 19.6 8 21.6 6.6 22.4 11.6 20.4 15.2 16 15ZM16 23C13 22.6 11.4 21 11 18.6',
  'M16 28C16.4 21 15.4 14 17 7M16.2 22.5C13 21.5 11.2 19.8 10.4 17.4M16 18C19 17 20.8 15.2 21.6 12.8M16.1 13.6C13.4 12.6 12 11 11.4 8.8M16.6 10C18.6 9 19.8 7.6 20.2 5.8',
];

/** A project without its own icon gets a seedling, scaled up to the project grid. */
const FALLBACK: readonly DoodlePath[] = [
  { kind: 'dab', color: 'lf1', width: 9, d: 'M18 26l12-3M22 38l14-2' },
  {
    kind: 'ink',
    d: 'M28 48C28 38 27.4 30 28.4 20M28.2 30C21 29 16.6 24 16 17.6 23 17.2 27.4 22 28.2 30ZM28.4 24C29.8 17 34.6 12.4 41.2 12 41.2 19 36 23.6 28.4 24Z',
  },
];

/**
 * The icon for a project, by the id of its content entry.
 */
export function projectDoodle(id: string): readonly DoodlePath[] {
  return PROJECT_DOODLES[id] ?? FALLBACK;
}

/**
 * The seedling for the nth seed packet.
 */
export function sproutFor(index: number): string {
  return SPROUTS[index % SPROUTS.length] ?? '';
}
