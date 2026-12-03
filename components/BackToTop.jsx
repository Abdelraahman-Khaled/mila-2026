'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from './lang';
import { scrollToTarget } from '@/lib/scroll';

/** The brand knight fills from its base to its ears as the page is read. */
export default function BackToTop({ path, hidden = false }) {
  const t = useT();
  const button = useRef(null);
  const [visible, setVisible] = useState(false);
  const label = t('Back to top', 'العودة إلى الأعلى');

  useEffect(() => {
    const root = document.scrollingElement || document.documentElement;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const distance = Math.max(0, root.scrollHeight - root.clientHeight);
      const progress = distance ? Math.min(1, Math.max(0, root.scrollTop / distance)) : 0;
      button.current?.style.setProperty('--back-top-progress', String(progress));
      setVisible(distance > 0 && root.scrollTop > 240);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(document.documentElement);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [path]);

  const active = visible && !hidden;
  return (
    <button
      ref={button}
      type="button"
      className="back-top"
      data-visible={active}
      aria-label={label}
      title={label}
      aria-hidden={!active}
      tabIndex={active ? 0 : -1}
      disabled={!active}
      onClick={() => {
        document.getElementById('main')?.focus({ preventScroll: true });
        scrollToTarget(0);
      }}
    >
      <span className="back-top__knight" aria-hidden="true">
        <span className="back-top__fill" />
      </span>
    </button>
  );
}
