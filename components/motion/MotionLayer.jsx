'use client';

import { useEffect, useRef } from 'react';
import { finePointer, reducedMotion } from '@/lib/motion';

/**
 * Custom cursor (dot + trailing ring with labels, magnetic buttons) and the
 * scroll-velocity skew on the big footer marquee.
 *
 * Unlike the original, neither loop runs forever: each rAF loop sleeps once it
 * settles, and --vel is written only to `.mq.huge` instead of <html>, so idle
 * pages cost no per-frame work or document-wide style recalculation.
 */
export default function MotionLayer() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  // Scroll velocity -> --vel on the big marquee.
  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let v = 0;
    const write = (val) => {
      document.querySelectorAll('.mq.huge').forEach((el) => el.style.setProperty('--vel', val));
    };
    const tick = () => {
      const now = performance.now();
      const y = window.scrollY;
      const inst = (y - lastY) / Math.max(16, now - lastT);
      v += (inst - v) * 0.12;
      lastY = y;
      lastT = now;
      if (inst === 0 && Math.abs(v) < 0.003) {
        v = 0;
        write('0');
        raf = 0;
        return;
      }
      write(Math.max(-1, Math.min(1, v / 3)).toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (raf) return;
      lastT = performance.now() - 16;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Cursor.
  useEffect(() => {
    if (reducedMotion() || !finePointer()) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    let raf = 0;
    let magnet = null;

    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      const hit = e.target.closest?.('[data-cursor], a, button');
      const text = hit?.getAttribute?.('data-cursor') || '';
      ring.current?.classList.toggle('big', !!hit);
      ring.current?.classList.toggle('lab', !!text);
      if (label.current && label.current.textContent !== text) label.current.textContent = text;

      const m = e.target.closest?.('.btn, .magnet');
      if (magnet && magnet !== m) magnet.style.transform = '';
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(mx - r.left - r.width / 2) * 0.22}px, ${(my - r.top - r.height / 2) * 0.32}px)`;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div className="cur-dot" ref={dot} aria-hidden="true" />
      <div className="cur-ring" ref={ring} aria-hidden="true">
        <span ref={label} />
      </div>
    </>
  );
}
