'use client';

import { useEffect, useState } from 'react';
import { useT } from './lang';

/**
 * "On this page": links to the article's h2s (ids added in lib/blog/toc.js).
 * Highlights the section being read; collapsible on small screens.
 */
export default function ArticleToc({ items = [] }) {
  const t = useT();
  const [active, setActive] = useState(items[0]?.id);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1080px)');
    const sync = () => setOpen(!mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    if (!els.length) return;
    const onScroll = () => {
      // The last heading above the top third of the screen is the current section.
      const line = window.innerHeight / 3;
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  if (items.length < 2) return null;

  const go = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${encodeURIComponent(id)}`);
    setActive(id);
    if (window.matchMedia('(max-width: 1080px)').matches) setOpen(false);
  };

  return (
    <nav className="art-toc" aria-label={t('On this page', 'محتويات المقال')}>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>{t('On this page', 'محتويات المقال')}</summary>
        <ol>
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? 'location' : undefined}
                onClick={(e) => go(e, i.id)}
              >
                {i.title}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
