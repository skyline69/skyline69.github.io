import { branchAt, type BranchHit } from '../art/geometry';
import { REST, stepBob, type Bob } from './pendulum';

// ── Hanging cards: tied to the branch, swinging as pendulums ──

/** A card with everything hanging below it. */
interface Hinge {
  readonly el: HTMLElement;
  /** Index of the hinge this one hangs from, or -1 when it hangs from the branch. */
  readonly parent: number;
  /** Which way scrolling drags it, so neighbours do not swing in step. */
  readonly side: number;
  bob: Bob;
}

/** Where the pointer is and how far it moved sideways since the last frame. */
interface Pointer {
  x: number;
  y: number;
  moved: number;
}

const POINTER_REACH: number = 20;

function findHinges(root: HTMLElement): Hinge[] {
  const elements: HTMLElement[] = [...root.querySelectorAll<HTMLElement>('[data-hinge]')];
  return elements.map((el: HTMLElement, i: number): Hinge => {
    const above: HTMLElement | null =
      el.parentElement?.closest<HTMLElement>('[data-hinge]') ?? null;
    return {
      el,
      parent: above === null ? -1 : elements.indexOf(above),
      side: i % 2 === 0 ? 1 : -1,
      bob: REST,
    };
  });
}

/** Position of an element inside the page, ignoring transforms. */
function offsetIn(page: HTMLElement, el: HTMLElement): { x: number; y: number } {
  let x: number = 0;
  let y: number = 0;
  let node: Element | null = el;
  while (node instanceof HTMLElement && node !== page) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  return { x, y };
}

/**
 * Measure where the branch passes above each top card and end its cord there. Where no
 * branch is above a card, the cord keeps its default length.
 */
function tieCords(page: HTMLElement, art: HTMLElement, hinges: readonly Hinge[]): void {
  for (const { el, parent } of hinges) {
    if (parent < 0) {
      const at: { x: number; y: number } = offsetIn(page, el);
      const hit: BranchHit | null = branchAt(at.x + el.offsetWidth / 2 - art.offsetLeft);
      const length: number = hit === null ? 0 : at.y - art.offsetTop - hit.y;
      const tied: boolean = hit !== null && length > 24 && length < 420;
      el.classList.toggle('is-tied', tied);
      if (hit !== null && tied) {
        el.style.setProperty('--cl', `${length.toFixed(1)}px`);
        el.style.setProperty('--bt', `${(hit.thickness + 8).toFixed(1)}px`);
      } else {
        el.style.removeProperty('--cl');
        el.style.removeProperty('--bt');
      }
    }
  }
}

function under(pointer: Pointer, el: HTMLElement): boolean {
  const box: DOMRect = el.getBoundingClientRect();
  return (
    pointer.x > box.left - POINTER_REACH &&
    pointer.x < box.right + POINTER_REACH &&
    pointer.y > box.top - POINTER_REACH &&
    pointer.y < box.bottom + POINTER_REACH
  );
}

/**
 * Run the pendulums while the cards are on screen: a breeze keeps them alive, scrolling
 * drags them and the pointer pushes them.
 */
function swing(root: HTMLElement, hinges: Hinge[]): void {
  const pointer: Pointer = { x: 0, y: 0, moved: 0 };
  let lastTime: number = 0;
  let lastScroll: number = window.scrollY;
  let visible: boolean = false;
  let running: boolean = false;

  const frame = (time: number): void => {
    if (!visible) {
      running = false;
      return;
    }
    const dt: number = Math.min(0.034, lastTime === 0 ? 0.016 : (time - lastTime) / 1000);
    const scrolled: number = Math.max(-60, Math.min(60, window.scrollY - lastScroll));
    const moved: number = Math.max(-80, Math.min(80, pointer.moved));
    lastTime = time;
    lastScroll = window.scrollY;
    pointer.moved = 0;
    for (const [i, hinge] of hinges.entries()) {
      hinge.bob = stepBob(
        hinge.bob,
        {
          wind: Math.sin((time / 1000) * (0.8 + i * 0.13) + i * 1.7) * 12,
          drag: scrolled * 3 * hinge.side,
          kick: moved !== 0 && under(pointer, hinge.el) ? moved * 8 : 0,
          carried: hinges[hinge.parent]?.bob.acceleration ?? 0,
        },
        dt,
      );
      hinge.el.style.setProperty('--sw', `${hinge.bob.angle.toFixed(2)}deg`);
    }
    requestAnimationFrame(frame);
  };

  document.addEventListener('pointermove', (event: PointerEvent): void => {
    pointer.moved += event.clientX - pointer.x;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  new IntersectionObserver((entries: IntersectionObserverEntry[]): void => {
    visible = entries.some((entry: IntersectionObserverEntry): boolean => entry.isIntersecting);
    if (visible && !running) {
      running = true;
      lastTime = 0;
      lastScroll = window.scrollY;
      requestAnimationFrame(frame);
    }
  }).observe(root);
}

/**
 * Tie the project cards to the branch and let them swing. Readers who ask for less motion
 * get the cords tied and the cards still.
 */
export function initHanging(): void {
  const page: HTMLElement | null = document.querySelector<HTMLElement>('[data-page]');
  const art: HTMLElement | null = document.querySelector<HTMLElement>('[data-art]');
  const root: HTMLElement | null = document.querySelector<HTMLElement>('[data-hanging]');
  if (!page || !art || !root) {
    return;
  }
  const hinges: Hinge[] = findHinges(root);
  const tie = (): void => {
    tieCords(page, art, hinges);
  };
  tie();
  window.addEventListener('resize', tie);
  // Web fonts change the height of the text above the cards once they arrive.
  void document.fonts.ready.then(tie);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    swing(root, hinges);
  }
}
