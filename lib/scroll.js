import { reducedMotion } from './motion';

/**
 * The site's single Lenis instance (set by <SmoothScroll />), or null when
 * smooth scrolling is off (server, reduced motion, before mount).
 * Scroll through these helpers so code works with or without Lenis.
 */
let lenis = null;

export const setLenis = (instance) => {
  lenis = instance;
};

/** Scroll to a y offset or an element. `smooth: false` jumps instantly. */
export function scrollToTarget(target, { smooth = true, offset = 0 } = {}) {
  if (typeof window === 'undefined' || target == null) return;
  const animate = smooth && !reducedMotion();
  if (lenis) {
    lenis.scrollTo(target, { offset, immediate: !animate, force: true });
    return;
  }
  const behavior = animate ? 'smooth' : 'auto';
  if (typeof target === 'number') window.scrollTo({ top: target + offset, behavior });
  else target.scrollIntoView({ behavior });
}

/** Pause page scrolling (modals, full-screen menus). Calls nest safely. */
let locks = 0;
export function lockScroll() {
  locks += 1;
  lenis?.stop();
  return () => {
    locks = Math.max(0, locks - 1);
    if (!locks) lenis?.start();
  };
}
