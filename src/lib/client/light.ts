import { isLight, type Light } from '../light';

// ── Light switch: day, dusk or night ──

const STORAGE_KEY: string = 'light';

/** Browser chrome colour per light: the paper colour of that palette. */
const THEME_COLOR: Readonly<Record<Light, string>> = {
  day: '#f3efe1',
  dusk: '#f1e6d6',
  night: '#1c2330',
};

function show(light: Light, buttons: readonly HTMLButtonElement[]): void {
  document.documentElement.dataset['light'] = light;
  document
    .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLOR[light]);
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset['lightSet'] === light));
  }
}

/**
 * Wire up the light buttons. The page already carries the light picked before first paint
 * (see Layout.astro); a choice made here lasts for the visit, so tomorrow the page follows
 * the clock again.
 */
export function initLight(): void {
  const buttons: HTMLButtonElement[] = [
    ...document.querySelectorAll<HTMLButtonElement>('[data-light-set]'),
  ];
  const current: string | undefined = document.documentElement.dataset['light'];
  show(isLight(current) ? current : 'day', buttons);
  for (const button of buttons) {
    button.addEventListener('click', (): void => {
      const light: string | undefined = button.dataset['lightSet'];
      if (isLight(light)) {
        sessionStorage.setItem(STORAGE_KEY, light);
        show(light, buttons);
      }
    });
  }
}
