// ── The eye in the cloud follows the pointer ──

/** How far the iris can travel, in the sprite's own units. */
const REACH_X: number = 9;
const REACH_Y: number = 3.5;
/** Pointer distance, in pixels, at which the eye looks as far as it can. */
const FULL_LOOK: number = 240;

/**
 * Turn the iris towards the pointer. One update per frame at most.
 */
export function initEye(): void {
  const eye: SVGElement | null = document.querySelector<SVGElement>('[data-eye]');
  const look: SVGElement | null = document.querySelector<SVGElement>('[data-eye-look]');
  if (!eye || !look) {
    return;
  }
  let queued: boolean = false;
  let x: number = 0;
  let y: number = 0;

  const update = (): void => {
    queued = false;
    const box: DOMRect = eye.getBoundingClientRect();
    const dx: number = x - (box.left + box.width * 0.47);
    const dy: number = y - (box.top + box.height * 0.45);
    const distance: number = Math.hypot(dx, dy) || 1;
    const pull: number = Math.min(1, distance / FULL_LOOK);
    const lookX: string = ((dx / distance) * REACH_X * pull).toFixed(1);
    const lookY: string = ((dy / distance) * REACH_Y * pull).toFixed(1);
    look.style.transform = `translate(${lookX}px, ${lookY}px)`;
  };

  document.addEventListener('pointermove', (event: PointerEvent): void => {
    x = event.clientX;
    y = event.clientY;
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  });
}
