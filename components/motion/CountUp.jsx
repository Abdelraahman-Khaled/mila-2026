'use client';

import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/motion';

/** Counts from 0 to `to` (ease-out cubic) the first time it scrolls into view. */
export default function CountUp({ to, prefix = '', suffix = '', dur = 1600 }) {
  const ref = useRef(null);
  const target = parseFloat(String(to).replace(/,/g, ''));
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (reducedMotion()) {
      setVal(target);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        setVal(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, dur]);

  return (
    <span ref={ref}>
      {prefix}
      {Math.round(val).toLocaleString('en-US')}
      {suffix}
    </span>
  );
}
