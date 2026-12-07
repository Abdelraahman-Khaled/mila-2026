'use client';

import { useState } from 'react';
import { api } from './api';

/** All projects: order, publish toggle, status at a glance. */
export default function ProjectList({ initial }) {
  const [projects, setProjects] = useState(initial);
  const [error, setError] = useState('');

  const run = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
      const { projects: fresh } = await api('/api/admin/projects').catch(() => ({ projects }));
      setProjects(fresh);
    }
  };

  const move = (i, d) =>
    run(async () => {
      const j = i + d;
      if (j < 0 || j >= projects.length) return;
      const next = [...projects];
      [next[i], next[j]] = [next[j], next[i]];
      setProjects(next);
      await api('/api/admin/projects', { method: 'PUT', body: { order: next.map((p) => p.id) } });
    });

  const togglePublished = (p) =>
    run(async () => {
      setProjects((list) => list.map((x) => (x.id === p.id ? { ...x, published: !p.published } : x)));
      await api(`/api/admin/projects/${p.id}`, { method: 'PATCH', body: { published: !p.published } });
    });

  return (
    <>
      <div className="adm-head">
        <h1>Projects <small>{projects.length}</small></h1>
        <a className="adm-btn primary" href="/admin/projects/new">+ New project</a>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <p className="adm-hint">The order here is the order on the site. Hidden projects don&apos;t appear on the site.</p>
      <ul className="adm-plist">
        {projects.map((p, i) => (
          <li key={p.id} className={p.published ? '' : 'off'}>
            <div className="adm-order">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === projects.length - 1} aria-label="Move down">↓</button>
            </div>
            <a href={`/admin/projects/${p.id}`} className="adm-pthumb">
              {p.thumb ? <img src={p.thumb} alt="" loading="lazy" /> : <span>No media</span>}
            </a>
            <a href={`/admin/projects/${p.id}`} className="adm-pname">
              <b>{p.name}</b>
              {p.nameAr && <span className="adm-ar">{p.nameAr}</span>}
              <small>
                {p.category}
                {p.sector ? ` · ${p.sector}` : ''} · /{p.slug}
              </small>
            </a>
            <div className="adm-pcounts">
              <span>{p.counts.images} images</span>
              <span>{p.counts.videos} videos</span>
              {p.counts.pending > 0 && <span className="adm-badge pending">{p.counts.pending} processing</span>}
              {p.counts.failed > 0 && <span className="adm-badge failed">{p.counts.failed} failed</span>}
              {p.caseStudy && <span className="adm-badge">case study</span>}
            </div>
            <label className="adm-switch">
              <input type="checkbox" checked={p.published} onChange={() => togglePublished(p)} />
              {p.published ? 'Visible' : 'Hidden'}
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
