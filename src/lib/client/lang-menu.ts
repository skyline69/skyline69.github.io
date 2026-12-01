import { isLocale } from '../i18n';
import { rememberLocale } from './lang-hint';

// ── Language menu: closes on its own, keeps the section when switching ──

/**
 * Wire up the header language menu. The menu is a native <details>, so it opens and closes
 * without JavaScript; this closes it on an outside press or Escape, and appends the current
 * hash to the language links so switching language stays on the same section.
 */
export function initLangMenu(): void {
  const menu: HTMLDetailsElement | null =
    document.querySelector<HTMLDetailsElement>('[data-lang-menu]');
  const summary: HTMLElement | null = menu?.querySelector('summary') ?? null;
  if (!menu || !summary) {
    return;
  }

  document.addEventListener('pointerdown', (event: PointerEvent): void => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) {
      menu.open = false;
    }
  });

  menu.addEventListener('keydown', (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });

  for (const link of menu.querySelectorAll<HTMLAnchorElement>('[data-lang-link]')) {
    const base: string = link.getAttribute('href') ?? '/';
    const locale: string = link.hreflang;
    link.addEventListener('click', (): void => {
      // A language picked here is final: the language hint does not come back.
      if (isLocale(locale)) {
        rememberLocale(locale);
      }
      link.href = `${base}${window.location.hash}`;
    });
  }
}
