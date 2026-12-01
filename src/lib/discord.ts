import type { JsonValue } from './seo';

// ── Discord component embed: the card Discord shows when the site's link is shared ──
// Discord reads a JSON payload from the page head and builds the preview from its own
// components, so the card can carry a headline, the share image, the project list and
// buttons. Rules: https://docs.discord.com/developers/link-previews/component-embeds

/** Discord ignores a payload larger than this. Escape sequences count at full length. */
export const EMBED_BYTE_LIMIT: number = 3000;

/** Component type numbers from the Discord component reference. */
const TYPE: Readonly<
  Record<'actionRow' | 'button' | 'textDisplay' | 'mediaGallery' | 'container', number>
> = {
  actionRow: 1,
  button: 2,
  textDisplay: 10,
  mediaGallery: 12,
  container: 17,
};

/** The only button style a link preview may use. */
const LINK_BUTTON: number = 5;

export interface EmbedProject {
  title: string;
  url: string;
  tags: readonly string[];
}

export interface EmbedInput {
  /** Shown as the card's heading. */
  name: string;
  headline: string;
  headlineAccent: string;
  intro: string;
  pageUrl: string;
  githubUrl: string;
  /** Absolute URL of the share image, and its description. */
  image: string;
  imageAlt: string;
  /** Colour of the card's edge, as `#rrggbb`. */
  accent: string;
  projects: readonly EmbedProject[];
  /** Button labels, in the page's language. */
  labels: { site: string; github: string };
}

function text(content: string): JsonValue {
  return { type: TYPE.textDisplay, content };
}

function linkButton(label: string, url: string): JsonValue {
  return { type: TYPE.button, style: LINK_BUTTON, label, url };
}

function projectList(projects: readonly EmbedProject[]): string {
  return projects
    .map((project: EmbedProject): string => {
      const tags: string = project.tags.length > 0 ? `: ${project.tags.join(', ')}` : '';
      return `- [${project.title}](${project.url})${tags}`;
    })
    .join('\n');
}

function container(input: EmbedInput, withProjects: boolean): JsonValue {
  const heading: string = `# ${input.name}\n${input.headline} **${input.headlineAccent}**\n${input.intro}`;
  const listed: JsonValue[] =
    withProjects && input.projects.length > 0 ? [text(projectList(input.projects))] : [];
  return {
    component: {
      type: TYPE.container,
      accent_color: Number.parseInt(input.accent.replace('#', ''), 16),
      components: [
        text(heading),
        {
          type: TYPE.mediaGallery,
          items: [{ media: { url: input.image }, description: input.imageAlt }],
        },
        ...listed,
        {
          type: TYPE.actionRow,
          components: [
            linkButton(input.labels.site, input.pageUrl),
            linkButton(input.labels.github, input.githubUrl),
          ],
        },
      ],
    },
  };
}

/**
 * Serialize a payload for an inline script tag. Escapes "<" so it cannot close the tag.
 */
export function serializeEmbed(data: JsonValue): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

/**
 * Size of a serialized payload as Discord counts it.
 */
export function embedBytes(serialized: string): number {
  return new TextEncoder().encode(serialized).length;
}

/**
 * The payload for one page, serialized and within Discord's size limit. When the full card
 * is too large the project list is left out; when even that does not fit the result is
 * undefined and Discord falls back to the Open Graph tags.
 */
export function buildComponentEmbed(input: EmbedInput): string | undefined {
  for (const withProjects of [true, false]) {
    const serialized: string = serializeEmbed(container(input, withProjects));
    if (embedBytes(serialized) <= EMBED_BYTE_LIMIT) {
      return serialized;
    }
  }
  return undefined;
}
