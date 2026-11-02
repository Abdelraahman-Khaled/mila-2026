'use client';

import { useEffect } from 'react';
import { reducedMotion } from '@/lib/motion';

/**
 * Adds `.in` to every `.rv` element as it scrolls into view.
 * One IntersectionObserver for the whole site; a MutationObserver picks up
 * elements added by navigation or filtering (replaces the per-page hook).
 */
export default function RevealManager() {
  useEffect(() => {
    // Start once the browser is idle, i.e. after React has finished hydrating
    // the server HTML (sections hydrate in chunks). Touching `.rv` classes
    // before that would make hydration see a mismatched className.
    let stop = () => {};
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => (stop = watchReveals()), { timeout: 1500 });
    return () => {
      cancelIdle(id);
      stop();
    };
  }, []);

  return null;
}

/** Starts revealing `.rv` elements; returns a cleanup function. */
function watchReveals() {
  const pending = () => document.querySelectorAll('.rv:not(.in)');
  let raf = 0;

  if (reducedMotion() || !('IntersectionObserver' in window)) {
    const showAll = () => {
      raf = 0;
      pending().forEach((el) => el.classList.add('in'));
    };
    showAll();
    const mo = new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(showAll);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  const watched = new WeakSet();
  const scan = () => {
    raf = 0;
    pending().forEach((el) => {
      if (!watched.has(el)) {
        watched.add(el);
        io.observe(el);
      }
    });
  };
  scan();
  const mo = new MutationObserver(() => {
    if (!raf) raf = requestAnimationFrame(scan);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    mo.disconnect();
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}
