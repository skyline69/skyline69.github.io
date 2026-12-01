import { isLocale, preferredLocale, type Locale } from '../i18n';

// ── Language hint: suggest the reader's own language, remember their answer ──

const CHOICE_KEY: string = 'lang-choice';

/** Let the page settle before anything else asks for attention. */
const SHOW_DELAY_MS: number = 1600;
/** Matches the fade in LanguageHint.astro. */
const HIDE_MS: number = 400;

/**
 * Remember that the reader has settled on a language (picked one, followed the hint or
 * dismissed it), so the hint never comes back.
 */
export function rememberLocale(locale: Locale): void {
  localStorage.setItem(CHOICE_KEY, locale);
}

function hasChosen(): boolean {
  return localStorage.getItem(CHOICE_KEY) !== null;
}

function show(hint: HTMLElement): void {
  hint.hidden = false;
  window.setTimeout((): void => {
    hint.classList.add('is-shown');
  }, SHOW_DELAY_MS);
}

function hide(hint: HTMLElement): void {
  hint.classList.remove('is-shown');
  window.setTimeout((): void => {
    hint.hidden = true;
  }, HIDE_MS);
}

/**
 * Show the hint for the reader's preferred language when this page is in another one and
 * they have not settled on a language yet.
 */
export function initLangHint(): void {
  const current: string = document.documentElement.lang;
  const preferred: Locale | null = preferredLocale(navigator.languages);
  if (!isLocale(current) || preferred === null || preferred === current || hasChosen()) {
    return;
  }
  const hint: HTMLElement | null = document.querySelector<HTMLElement>(
    `[data-lang-hint="${preferred}"]`,
  );
  const go: HTMLAnchorElement | null =
    hint?.querySelector<HTMLAnchorElement>('[data-lang-hint-go]') ?? null;
  const close: HTMLButtonElement | null =
    hint?.querySelector<HTMLButtonElement>('[data-lang-hint-close]') ?? null;
  if (!hint || !go || !close) {
    return;
  }

  const base: string = go.getAttribute('href') ?? '/';
  go.addEventListener('click', (): void => {
    rememberLocale(preferred);
    // Stay on the same section in the other language.
    go.href = `${base}${window.location.hash}`;
  });
  close.addEventListener('click', (): void => {
    rememberLocale(current);
    hide(hint);
  });
  show(hint);
}
