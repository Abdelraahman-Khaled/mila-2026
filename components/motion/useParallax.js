'use client';

import { useEffect, useRef } from 'react';
import { finePointer, reducedMotion } from '@/lib/motion';

/**
 * Eases --px / --py (-0.5…0.5) on the returned element toward the pointer.
 * The rAF loop only runs while the values are still moving, then sleeps.
 */
export default function useParallax() {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion() || !finePointer()) return;
    let raf = 0;
    let tx = 0, ty = 0, x = 0, y = 0;
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      const el = ref.current;
      if (el) {
        el.style.setProperty('--px', x.toFixed(4));
        el.style.setProperty('--py', y.toFixed(4));
      }
      raf = Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
