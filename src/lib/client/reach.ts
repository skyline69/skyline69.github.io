// ── The shoot reaches for the root ──

/**
 * While the contact button is hovered or focused, the green shoot in the drawing stretches
 * towards the tree's root and a spark appears where they almost touch.
 */
export function initReach(): void {
  const art: HTMLElement | null = document.querySelector<HTMLElement>('[data-art]');
  const button: HTMLElement | null = document.querySelector<HTMLElement>('[data-reach]');
  if (!art || !button) {
    return;
  }
  const reach = (on: boolean) => (): void => {
    art.classList.toggle('reaching', on);
  };
  button.addEventListener('pointerenter', reach(true));
  button.addEventListener('pointerleave', reach(false));
  button.addEventListener('focus', reach(true));
  button.addEventListener('blur', reach(false));
}
