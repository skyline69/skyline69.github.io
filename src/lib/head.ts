import { buildComponentEmbed, type EmbedInput } from './discord';
import { buildJsonLd, serializeJsonLd, type SeoPage, type SeoPerson, type SeoProject } from './seo';

// ── Machine-readable data for the page head ──

/** Everything the layout puts in the head as data rather than as meta tags. */
export interface HeadData {
  /** Structured data for search engines. */
  jsonLd: string;
  /** The card Discord shows for a shared link, or undefined when it would be too large. */
  discordEmbed: string | undefined;
}

export interface HeadInput {
  person: SeoPerson;
  projects: readonly SeoProject[];
  page: SeoPage;
  embed: EmbedInput;
}

/**
 * Build the JSON-LD graph and the Discord card for one page.
 */
export function buildHead({ person, projects, page, embed }: HeadInput): HeadData {
  return {
    jsonLd: serializeJsonLd(buildJsonLd(person, projects, page)),
    discordEmbed: buildComponentEmbed(embed),
  };
}
