import sharp from 'sharp';

// ── Icons: render every raster icon from the seedling mark ──
// Run with `bun run icons`. Writes into public/. The vector favicon (public/favicon.svg) is
// written by hand and uses the same shapes; change both together.

const PAPER: string = '#f3efe1';
const INK: string = '#2c2b27';
const LEAF: string = '#86ad68';

const LEAVES: string =
  'M16.1 17C12 16.4 9.4 13.6 9 9.8 13 9.6 15.6 12.4 16.1 17Z' +
  'M16.2 13.6C17 9.6 19.8 7 23.6 6.8 23.6 10.8 20.6 13.4 16.2 13.6Z';
const STEM: string = 'M16 27C16 21 15.6 16 16.2 11';

interface MarkOptions {
  /** Corner radius on the 32 unit grid. Zero for icons the system masks itself. */
  readonly radius: number;
  /** How large the seedling is drawn. Smaller leaves room for a system mask. */
  readonly scale: number;
  /** Ink width on the 32 unit grid. Tiny icons need a heavier line. */
  readonly stroke: number;
}

/**
 * The mark as an SVG document.
 */
function mark({ radius, scale, stroke }: MarkOptions): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
      `<rect width="32" height="32" rx="${radius}" fill="${PAPER}"/>` +
      `<g transform="translate(16 17) scale(${scale}) translate(-16 -17)">` +
      `<path d="${LEAVES}" fill="${LEAF}"/>` +
      `<path d="${STEM}${LEAVES}" fill="none" stroke="${INK}" stroke-width="${stroke}" ` +
      `stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g></svg>`,
  );
}

async function png(svg: Buffer, size: number): Promise<Buffer> {
  const image: Buffer = await sharp(svg, { density: (72 * size) / 32 })
    .resize(size, size)
    .png()
    .toBuffer();
  return image;
}

/**
 * Pack PNG images into an .ico file. Modern browsers read PNG entries directly.
 */
function ico(images: readonly { size: number; data: Buffer }[]): Buffer {
  const header: Buffer = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset: number = 6 + images.length * 16;
  const entries: Buffer[] = images.map(({ size, data }: { size: number; data: Buffer }): Buffer => {
    const entry: Buffer = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([
    header,
    ...entries,
    ...images.map(({ data }: { data: Buffer }): Buffer => data),
  ]);
}

const small: Buffer = mark({ radius: 7, scale: 1.16, stroke: 2.3 });
const rounded: Buffer = mark({ radius: 7, scale: 1.16, stroke: 1.7 });
const square: Buffer = mark({ radius: 0, scale: 0.95, stroke: 1.15 });

const favicon: Buffer = ico([
  { size: 16, data: await png(small, 16) },
  { size: 32, data: await png(rounded, 32) },
  { size: 48, data: await png(rounded, 48) },
]);

await Bun.write('public/favicon.ico', favicon);
await Bun.write('public/apple-touch-icon.png', await png(square, 180));
await Bun.write('public/icon-192.png', await png(square, 192));
await Bun.write('public/icon-512.png', await png(square, 512));
process.stdout.write('Wrote favicon.ico, apple-touch-icon.png, icon-192.png and icon-512.png\n');
