import { describe, expect, test } from 'bun:test';
import {
  EMBED_BYTE_LIMIT,
  buildComponentEmbed,
  embedBytes,
  serializeEmbed,
  type EmbedInput,
} from '../src/lib/discord';

const input: EmbedInput = {
  name: 'Efe (skyline69)',
  headline: 'I build big, fast software, mostly in',
  headlineAccent: 'Rust.',
  intro: 'Maker of Tron Terminal, Gravitas and neo-lolcat.',
  pageUrl: 'https://dasguney.com/',
  githubUrl: 'https://github.com/skyline69',
  image: 'https://dasguney.com/og.png',
  imageAlt: 'A hand-drawn sky.',
  accent: '#86ad68',
  projects: [
    { title: 'Tron Terminal', url: 'https://github.com/skyline69/tron-terminal', tags: ['Rust'] },
    { title: 'Gravitas', url: 'https://github.com/skyline69/gravitas', tags: [] },
  ],
  labels: { site: 'Visit the site', github: 'View on GitHub' },
};

/** The card for `input`, written out by hand in the order Discord's reference gives. */
const expected = {
  component: {
    type: 17,
    accent_color: 0x86_ad_68,
    components: [
      {
        type: 10,
        content:
          '# Efe (skyline69)\nI build big, fast software, mostly in **Rust.**\nMaker of Tron Terminal, Gravitas and neo-lolcat.',
      },
      {
        type: 12,
        items: [
          { media: { url: 'https://dasguney.com/og.png' }, description: 'A hand-drawn sky.' },
        ],
      },
      {
        type: 10,
        content:
          '- [Tron Terminal](https://github.com/skyline69/tron-terminal): Rust\n- [Gravitas](https://github.com/skyline69/gravitas)',
      },
      {
        type: 1,
        components: [
          { type: 2, style: 5, label: 'Visit the site', url: 'https://dasguney.com/' },
          { type: 2, style: 5, label: 'View on GitHub', url: 'https://github.com/skyline69' },
        ],
      },
    ],
  },
};

describe('buildComponentEmbed', () => {
  test('is one container with heading, image, projects and two link buttons', () => {
    expect(buildComponentEmbed(input)).toBe(JSON.stringify(expected));
  });

  test('stays within the size limit', () => {
    expect(embedBytes(buildComponentEmbed(input) ?? '')).toBeLessThanOrEqual(EMBED_BYTE_LIMIT);
  });

  test('drops the project list when the full card is too large', () => {
    const many = Array.from({ length: 40 }, (_: unknown, i: number) => ({
      title: `Project number ${i}`,
      url: `https://github.com/skyline69/project-number-${i}`,
      tags: ['Rust', 'TypeScript'],
    }));
    const card: string = buildComponentEmbed({ ...input, projects: many }) ?? '';
    expect(card).not.toBe('');
    expect(card).not.toContain('Project number');
    expect(card).toContain('"type":12');
    expect(card).toContain('"style":5');
  });

  test('gives up when even the short card cannot fit', () => {
    expect(buildComponentEmbed({ ...input, intro: 'x'.repeat(EMBED_BYTE_LIMIT) })).toBeUndefined();
  });
});

describe('serializeEmbed', () => {
  test('cannot close the script tag it sits in, and counts bytes, not characters', () => {
    expect(serializeEmbed({ content: '</script> ü' })).not.toContain('<');
    expect(embedBytes('ü')).toBe(2);
  });
});
