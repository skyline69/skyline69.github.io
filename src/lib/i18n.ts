import type { Light } from './light';

// ── Locales ──

/** Languages the page is published in. English is the default and lives at the root. */
export const LOCALES = ['en', 'de', 'tr'] as const;

export type Locale = (typeof LOCALES)[number];

/** Locales with their own URL prefix and a `translations` block in the content. */
export type TranslatedLocale = Exclude<Locale, 'en'>;

export const DEFAULT_LOCALE: Locale = 'en';

/** How a locale names itself, and its Open Graph locale. */
export interface LocaleInfo {
  name: string;
  ogLocale: string;
}

export const LOCALE_INFO: Readonly<Record<Locale, LocaleInfo>> = {
  en: { name: 'English', ogLocale: 'en_US' },
  de: { name: 'Deutsch', ogLocale: 'de_DE' },
  tr: { name: 'Türkçe', ogLocale: 'tr_TR' },
};

/**
 * Type guard for locale codes coming from route params or the DOM.
 */
export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * The first published locale among the reader's preferred languages (`navigator.languages`),
 * matched by language and ignoring region: "de-AT" counts as German. Null when none match.
 */
export function preferredLocale(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const language: string = tag.toLowerCase().split('-')[0] ?? '';
    if (isLocale(language)) {
      return language;
    }
  }
  return null;
}

/**
 * Root-relative path of a locale's page: "/" for English, "/de/" for German.
 */
export function localePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`;
}

/**
 * The text fields of a content entry in one locale. English is the entry itself; other
 * locales come from its `translations` block, so a missing optional field never falls
 * back to English.
 */
export function textIn<T>(
  base: NoInfer<T>,
  translations: Readonly<Record<TranslatedLocale, T>>,
  locale: Locale,
): T {
  return locale === 'en' ? base : translations[locale];
}

// ── Interface copy ──

/** The sections below the sky, in page order. Their ids are also the anchor names. */
export const SECTION_IDS = ['work', 'stack', 'about', 'contact'] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** Headline and one line of explanation for the 404 page. */
export interface ErrorCopy {
  title: string;
  body: string;
}

/** Every string the page shows that does not come from the content collections. */
export interface Messages {
  skipToContent: string;
  sectionsNav: string;
  sectionLabels: Readonly<Record<SectionId, string>>;
  language: string;
  light: string;
  lightNames: Readonly<Record<Light, string>>;
  climbDown: string;
  workTitle: string;
  workLead: string;
  stackTitle: string;
  stackLead: string;
  aboutTitle: string;
  contactTitle: string;
  contactLead: string;
  sayHello: string;
  archived: string;
  source: string;
  viewOnGitHub: string;
  visitSite: string;
  from: string;
  speaks: string;
  next: string;
  and: string;
  usedIn: (list: string) => string;
  unused: string;
  tagline: string;
  /** What the site owner does, as it reads after their name in the page title. */
  role: string;
  /** Describes the share image for people who cannot see it. */
  shareImageAlt: string;
  notFound: ErrorCopy;
  backHome: string;
  langHint: string;
  langHintAction: string;
  dismiss: string;
}

const EN: Messages = {
  skipToContent: 'Skip to content',
  sectionsNav: 'Sections',
  sectionLabels: { work: 'Work', stack: 'Stack', about: 'About', contact: 'Contact' },
  language: 'Language',
  light: 'Light',
  lightNames: { day: 'Day', dusk: 'Dusk', night: 'Night' },
  climbDown: 'Climb down the tree',
  workTitle: 'What grows up here',
  workLead: 'Every project hangs from its own branch.',
  stackTitle: 'What holds it up',
  stackLead: 'Rust first. Then the rest of the seed drawer.',
  aboutTitle: 'Down on the ground',
  contactTitle: 'Reach out',
  contactLead: 'If that is your kind of soil, say hello.',
  sayHello: 'Say hello',
  archived: 'Archived',
  source: 'Source',
  viewOnGitHub: 'View on GitHub',
  visitSite: 'Visit the site',
  from: 'From',
  speaks: 'Speaks',
  next: 'Next',
  and: 'and',
  usedIn: (list: string): string => `Used in ${list}.`,
  unused: 'In the toolbox, not in a listed project yet.',
  tagline: 'builds big, fast software, mostly in Rust.',
  role: 'software developer',
  shareImageAlt:
    'A hand-drawn sky. An eye peeks through a tear in a cloud, next to the words: I build big, fast software, mostly in Rust.',
  notFound: { title: 'Page not found', body: 'Nothing grows here.' },
  backHome: 'Back to the tree',
  langHint: 'This page is also in English.',
  langHintAction: 'Read in English',
  dismiss: 'Dismiss',
};

const DE: Messages = {
  skipToContent: 'Zum Inhalt springen',
  sectionsNav: 'Abschnitte',
  sectionLabels: { work: 'Projekte', stack: 'Stack', about: 'Über mich', contact: 'Kontakt' },
  language: 'Sprache',
  light: 'Licht',
  lightNames: { day: 'Tag', dusk: 'Dämmerung', night: 'Nacht' },
  climbDown: 'Den Baum hinabklettern',
  workTitle: 'Was hier oben wächst',
  workLead: 'Jedes Projekt hängt an seinem eigenen Ast.',
  stackTitle: 'Was das Ganze trägt',
  stackLead: 'Zuerst Rust. Dann der Rest der Saatgutschublade.',
  aboutTitle: 'Unten am Boden',
  contactTitle: 'Melde dich',
  contactLead: 'Wenn das dein Boden ist, sag Hallo.',
  sayHello: 'Hallo sagen',
  archived: 'Archiviert',
  source: 'Quellcode',
  viewOnGitHub: 'Auf GitHub ansehen',
  visitSite: 'Zur Website',
  from: 'Herkunft',
  speaks: 'Sprachen',
  next: 'Als Nächstes',
  and: 'und',
  usedIn: (list: string): string => `Verwendet in ${list}.`,
  unused: 'Im Werkzeugkasten, noch in keinem gelisteten Projekt.',
  tagline: 'baut große, schnelle Software, meist in Rust.',
  role: 'Softwareentwickler',
  shareImageAlt:
    'Ein handgezeichneter Himmel. Ein Auge schaut durch einen Riss in einer Wolke, daneben auf Englisch: I build big, fast software, mostly in Rust.',
  notFound: { title: 'Seite nicht gefunden', body: 'Hier wächst nichts.' },
  backHome: 'Zurück zum Baum',
  langHint: 'Diese Seite gibt es auch auf Deutsch.',
  langHintAction: 'Auf Deutsch lesen',
  dismiss: 'Schließen',
};

const TR: Messages = {
  skipToContent: 'İçeriğe geç',
  sectionsNav: 'Bölümler',
  sectionLabels: { work: 'Projeler', stack: 'Araçlar', about: 'Hakkımda', contact: 'İletişim' },
  language: 'Dil',
  light: 'Işık',
  lightNames: { day: 'Gündüz', dusk: 'Alacakaranlık', night: 'Gece' },
  climbDown: 'Ağaçtan aşağı in',
  workTitle: 'Burada, yukarıda yetişenler',
  workLead: 'Her proje kendi dalında asılı.',
  stackTitle: 'Her şeyi ayakta tutan',
  stackLead: 'Önce Rust. Sonra tohum çekmecesinin geri kalanı.',
  aboutTitle: 'Aşağıda, toprakta',
  contactTitle: 'Bana ulaş',
  contactLead: 'Bu senin toprağınsa bir merhaba de.',
  sayHello: 'Merhaba de',
  archived: 'Arşivlendi',
  source: 'Kaynak kod',
  viewOnGitHub: "GitHub'da görüntüle",
  visitSite: 'Siteyi ziyaret et',
  from: 'Köken',
  speaks: 'Diller',
  next: 'Sırada',
  and: 've',
  usedIn: (list: string): string => `Kullanıldığı projeler: ${list}.`,
  unused: 'Araç kutusunda, henüz listelenen bir projede değil.',
  tagline: 'büyük ve hızlı yazılımlar geliştiriyor, çoğunlukla Rust ile.',
  role: 'yazılım geliştirici',
  shareImageAlt:
    'Elle çizilmiş bir gökyüzü. Bir bulutun yırtığından bir göz bakıyor, yanında İngilizce şu yazı var: I build big, fast software, mostly in Rust.',
  notFound: { title: 'Sayfa bulunamadı', body: 'Burada bir şey yetişmiyor.' },
  backHome: 'Ağaca dön',
  langHint: 'Bu sayfa Türkçe olarak da var.',
  langHintAction: 'Türkçe oku',
  dismiss: 'Kapat',
};

export const MESSAGES: Readonly<Record<Locale, Messages>> = { en: EN, de: DE, tr: TR };
