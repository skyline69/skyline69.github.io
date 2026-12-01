import type { CollectionEntry } from 'astro:content';
import type { AgentCard, AgentProject, AgentSite, AgentTool } from './agents';
import {
  getActiveHighlights,
  getActiveProjects,
  getProfile,
  getStack,
  type TechTile,
} from './content';
import { fillAge, getAge } from './date';
import { MESSAGES, textIn, type Locale } from './i18n';
import type { StackItem } from './stack';

// ── Site-wide data shared by the page and the agent files ──

type Profile = CollectionEntry<'profile'>['data'];

/** The image shown when a link to the site is shared. See AGENTS.md for how it is made. */
export const SHARE_IMAGE: Readonly<{ path: string; width: number; height: number }> = {
  path: '/og.png',
  width: 1200,
  height: 630,
};

/** Edge colour of the card apps draw for a shared link: the drawing's leaf green. */
export const SHARE_ACCENT: string = '#86ad68';

/** Canonical site root, with a trailing slash. */
export const DEFAULT_SITE: URL = new URL('https://dasguney.com/');

/** Name, title and meta description, so the page and the Markdown copy always agree. */
export interface SiteMeta {
  /** The site's own name: who it belongs to. */
  siteName: string;
  /** The page title: the name plus what they do, which is what people search for. */
  title: string;
  description: string;
}

/**
 * Page title and meta description for a profile, in one locale.
 */
export function siteMeta(profile: Profile, locale: Locale = 'en'): SiteMeta {
  const siteName: string = `${profile.name} (${profile.handle})`;
  const intro: string = textIn(profile, profile.translations, locale).intro;
  return {
    siteName,
    title: `${siteName}, ${MESSAGES[locale].role}`,
    description: `${siteName} ${MESSAGES[locale].tagline} ${intro}`,
  };
}

/**
 * Everything on the page as plain data, for robots, Markdown and llms.txt.
 */
export async function loadAgentSite(site: URL): Promise<AgentSite> {
  const [profileEntry, projectEntries, highlightEntries, stack] = await Promise.all([
    getProfile(),
    getActiveProjects(),
    getActiveHighlights(),
    getStack(),
  ]);
  const profile: Profile = profileEntry.data;
  const age: number = getAge(profile.birthDate);
  const meta: SiteMeta = siteMeta(profile);

  return {
    title: meta.siteName,
    description: meta.description,
    url: new URL('/', site).href,
    name: profile.name,
    headline: `${profile.headline} ${profile.headlineAccent}`,
    intro: profile.intro,
    summary: profile.summary.map((text: string): string => fillAge(text, age)),
    origin: profile.origin,
    languages: profile.languages,
    next: profile.next,
    githubUrl: profile.githubUrl,
    projects: projectEntries.map(({ data }: CollectionEntry<'projects'>): AgentProject => ({
      title: data.title,
      description: data.description,
      tags: data.tags,
      repoUrl: data.repoUrl,
      siteUrl: data.siteUrl,
      archived: data.status === 'archived',
      note: data.note,
    })),
    stack: stack.map((item: StackItem<TechTile>): AgentTool => ({
      name: item.name,
      url: item.url,
      usedIn: item.usedIn,
    })),
    cards: highlightEntries.map(({ data }: CollectionEntry<'highlights'>): AgentCard => ({
      title: data.title,
      body: data.body,
      accent: data.accent,
    })),
  };
}
