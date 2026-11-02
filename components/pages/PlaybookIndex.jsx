'use client';

import { useState } from 'react';
import PostCard from '@/components/PostCard';
import { ARTICLES } from '@/lib/data';

const KICKERS = ['All', ...new Set(ARTICLES.map((a) => a.kicker))];

/** Playbook header + filterable article grid (FinalCta is rendered by the page). */
export default function PlaybookIndex() {
  const [kicker, setKicker] = useState('All');
  const list = ARTICLES.filter((a) => kicker === 'All' || a.kicker === kicker);

  return (
    <section className="env-ink">
      <div className="wrap phead">
        <p className="mono">The Playbook · Blog</p>
        <h1 className="d1">
          The moves
          <br />
          <em>we&apos;ve learned.</em>
        </h1>
        <p className="lede mute">Practical notes on SEO, ads, branding, social and web. Written for people who run businesses.</p>
        <div className="banner" style={{ marginTop: 40, borderColor: 'var(--line-d)', maxWidth: 760 }}>
          <span className="sample">Sample</span>
          <p>These articles are sample content for the prototype. They&apos;ll be replaced with live, SEO-planned posts.</p>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: 'clamp(80px,10vw,140px)' }}>
        <div className="pb-filters" role="group" aria-label="Filter articles">
          {KICKERS.map((k) => (
            <button key={k} aria-pressed={kicker === k} onClick={() => setKicker(k)}>
              {k}
            </button>
          ))}
        </div>
        <div className="pb-grid">
          {list.map((a, i) => (
            <PostCard key={a.slug + kicker} a={a} big={i === 0 && kicker === 'All'} />
          ))}
        </div>
      </div>
    </section>
  );
}
