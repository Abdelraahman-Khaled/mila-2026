'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { reducedMotion } from '@/lib/motion';
import { setLenis } from '@/lib/scroll';

/**
 * Smooth, inertial wheel scrolling via Lenis. Lenis drives the real document
 * scroll (no transformed wrapper), so position: sticky, IntersectionObserver
 * and window.scrollY keep working unchanged.
 *
 * Off for reduced motion. Touch input stays native (Lenis' default), so
 * phones and tablets scroll exactly as before.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      stopInertiaOnNavigate: true,
      // Elements that scroll on their own (or opt out) keep native wheel scrolling.
      allowNestedScroll: true,
    });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
