'use client';

import { useState } from 'react';
import { api } from './api';

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

/** Create (no `project`) or edit a project's details. */
export default function ProjectForm({ project, categories, sectors }) {
  const editing = Boolean(project);
  const [f, setF] = useState({
    name: project?.name || '',
    nameAr: project?.nameAr || '',
    slug: project?.slug || '',
    category: project?.category || '',
    sector: project?.sector || '',
    summary: project?.summary || '',
    published: project?.published ?? true,
  });
  const [slugTouched, setSlugTouched] = useState(editing);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((old) => ({ ...old, [k]: v, ...(k === 'name' && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (editing) {
        await api(`/api/admin/projects/${project.id}`, { method: 'PATCH', body: f });
        setMsg({ ok: true, text: 'Saved. The site is updated.' });
      } else {
        const { id } = await api('/api/admin/projects', { method: 'POST', body: f });
        window.location.href = `/admin/projects/${id}`;
        return;
      }
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
    setBusy(false);
  };

  const remove = async () => {
    if (!confirm(`Delete "${project.name}" with all its images and videos? This can't be undone.`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
      window.location.href = '/admin';
    } catch (err) {
      setMsg({ ok: false, text: err.message });
      setBusy(false);
    }
  };

  return (
    <form className="adm-card adm-form" onSubmit={save}>
      <div className="adm-grid2">
        <label>
          Name (English) *
          <input value={f.name} onChange={set('name')} required maxLength={200} />
        </label>
        <label>
          Name (Arabic)
          <input value={f.nameAr} onChange={set('nameAr')} dir="rtl" maxLength={200} />
        </label>
        <label>
          Slug (URL) *
          <input
            value={f.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set('slug')(e);
            }}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="lowercase letters, numbers and dashes"
            maxLength={80}
          />
          <small>mila-knight.com/en/work/{f.slug || '…'}</small>
        </label>
        <label>
          Category *
          <select value={f.category} onChange={set('category')} required>
            <option value="" disabled>Choose…</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Sector (healthcare / branding filter)
          <select value={f.sector} onChange={set('sector')}>
            <option value="">None</option>
            {sectors.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label className="adm-switch adm-switch-field">
          <input type="checkbox" checked={f.published} onChange={set('published')} />
          Visible on the site
        </label>
      </div>
      <label>
        Summary
        <textarea value={f.summary} onChange={set('summary')} rows={3} maxLength={2000} />
      </label>
      {msg && <p className={msg.ok ? 'adm-ok' : 'adm-error'} role="status">{msg.text}</p>}
      <div className="adm-actions">
        <button className="adm-btn primary" disabled={busy}>{editing ? 'Save details' : 'Create project'}</button>
        {editing && (
          <button type="button" className="adm-btn danger" onClick={remove} disabled={busy}>Delete project</button>
        )}
      </div>
    </form>
  );
}
