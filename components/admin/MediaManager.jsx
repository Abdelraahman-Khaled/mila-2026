'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

const CHUNK = 8 * 1024 * 1024;
const ACCEPT = 'image/*,video/*,.pdf,.heic,.mkv,.avi';
const STATUS_TEXT = { pending: 'Waiting', processing: 'Compressing…', failed: 'Failed', ready: '' };

const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const uploadId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

/** Sends one file in 8 MB chunks; resumes from where the server says if a chunk is out of step. */
async function uploadFile(file, { projectId, collection, onProgress }) {
  const id = uploadId();
  let offset = 0;
  for (let tries = 0; ; ) {
    const end = Math.min(offset + CHUNK, file.size);
    const qs = new URLSearchParams({
      project: projectId,
      upload: id,
      name: file.name,
      offset,
      total: file.size,
      collection,
    });
    let res;
    try {
      res = await fetch(`/api/admin/upload?${qs}`, {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream' },
        body: file.slice(offset, end),
      });
    } catch (err) {
      if (++tries > 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * tries));
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 409 && Number.isFinite(data.offset)) {
      offset = data.offset;
      continue;
    }
    if (res.status === 401) {
      window.location.href = '/admin/login';
      throw new Error('Signed out');
    }
    if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
    if (data.done) return data;
    offset = data.offset;
    tries = 0;
    onProgress(offset / file.size);
  }
}

export default function MediaManager({ project }) {
  const [media, setMedia] = useState(project.media);
  const [coverId, setCoverId] = useState(project.coverMediaId);
  const [queue, setQueue] = useState([]); // uploads in this session
  const [collection, setCollection] = useState('');
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  const busyUploading = useRef(false);
  const waiting = useRef([]);

  const reload = useCallback(async () => {
    const { project: p } = await api(`/api/admin/projects/${project.id}`);
    setMedia(p.media);
    setCoverId(p.coverMediaId);
  }, [project.id]);

  // While anything is being compressed, check back every few seconds.
  const working = media.some((m) => m.status === 'pending' || m.status === 'processing');
  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => reload().catch(() => {}), 4000);
    return () => clearInterval(t);
  }, [working, reload]);

  const run = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
      await reload().catch(() => {});
    }
  };

  const addFiles = async (files) => {
    const items = Array.from(files).map((file) => ({ key: uploadId(), file, progress: 0, state: 'queued', note: '' }));
    if (!items.length) return;
    setQueue((q) => [...items, ...q]);
    waiting.current.push(...items);
    if (busyUploading.current) return; // the running loop picks them up
    busyUploading.current = true;
    try {
      // One file at a time, in the order they were added.
      for (let next; (next = waiting.current.shift()); ) {
        const update = (patch) => setQueue((q) => q.map((x) => (x.key === next.key ? { ...x, ...patch } : x)));
        update({ state: 'uploading' });
        try {
          const r = await uploadFile(next.file, {
            projectId: project.id,
            collection,
            onProgress: (p) => update({ progress: p }),
          });
          update({ state: 'done', progress: 1, note: r.duplicate ? 'Already in this project' : 'Uploaded, compressing…' });
          await reload().catch(() => {});
        } catch (err) {
          update({ state: 'error', note: err.message });
        }
      }
    } finally {
      busyUploading.current = false;
    }
  };

  const patch = (m, body) =>
    run(async () => {
      setMedia((list) => list.map((x) => (x.id === m.id ? { ...x, ...body } : x)));
      await api(`/api/admin/media/${m.id}`, { method: 'PATCH', body });
      if ('collection' in body) await reload();
    });

  const remove = (m) =>
    run(async () => {
      if (!confirm(`Delete ${m.name}? This can't be undone.`)) return;
      setMedia((list) => list.filter((x) => x.id !== m.id));
      await api(`/api/admin/media/${m.id}`, { method: 'DELETE' });
    });

  const retry = (m) =>
    run(async () => {
      await api(`/api/admin/media/${m.id}/retry`, { method: 'POST' });
      await reload();
    });

  const makeCover = (m) =>
    run(async () => {
      const next = coverId === m.id ? null : m.id;
      setCoverId(next);
      await api(`/api/admin/projects/${project.id}`, { method: 'PATCH', body: { coverMediaId: next } });
    });

  // Reorder within a collection (the site groups media by collection, then this order).
  const move = (group, i, d) =>
    run(async () => {
      const j = i + d;
      if (j < 0 || j >= group.length) return;
      const ids = group.map((m) => m.id);
      [ids[i], ids[j]] = [ids[j], ids[i]];
      setMedia((list) => {
        const rank = new Map(ids.map((id, k) => [id, k]));
        return [...list].sort((a, b) =>
          a.collection === b.collection && rank.has(a.id) && rank.has(b.id) ? rank.get(a.id) - rank.get(b.id) : 0,
        );
      });
      await api(`/api/admin/projects/${project.id}/order`, { method: 'PUT', body: { order: ids } });
    });

  const groups = [];
  for (const m of media) {
    let g = groups.at(-1);
    if (!g || g.id !== m.collection) groups.push((g = { id: m.collection, items: [] }));
    g.items.push(m);
  }
  const collections = [...new Set(media.map((m) => m.collection).filter(Boolean))];

  return (
    <section className="adm-media">
      <div className="adm-head">
        <h2>Images &amp; videos <small>{media.length}</small></h2>
      </div>

      <div
        className={'adm-drop' + (drag ? ' on' : '')}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <p>
          <b>Drop images or videos here</b> or{' '}
          <button type="button" className="adm-link" onClick={() => input.current?.click()}>choose files</button>
        </p>
        <label className="adm-inline">
          Collection (optional)
          <input
            list="adm-collections"
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            placeholder="e.g. videos, social, branding"
          />
          <datalist id="adm-collections">
            {collections.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <small>They are compressed automatically (videos can take a few minutes) and appear on the site when ready.</small>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {queue.length > 0 && (
        <ul className="adm-queue">
          {queue.map((u) => (
            <li key={u.key} className={u.state}>
              <span className="n">{u.file.name}</span>
              <span className="s">{fmtSize(u.file.size)}</span>
              <progress max="1" value={u.progress} />
              <span className="t">{u.state === 'uploading' ? `${Math.round(u.progress * 100)}%` : u.note || u.state}</span>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="adm-error" role="alert">{error}</p>}

      {groups.map((g) => (
        <div key={g.id || '_'} className="adm-group">
          <h3>{g.id || 'No collection'}</h3>
          <ul className="adm-mgrid">
            {g.items.map((m, i) => (
              <li key={m.id} className={(m.published ? '' : 'off ') + m.status}>
                <div className="adm-mthumb">
                  {m.thumb ? <img src={m.thumb} alt="" loading="lazy" /> : <span>{m.kind}</span>}
                  {m.kind === 'video' && <em className="adm-kind">▶ {m.duration ? `${Math.round(m.duration)}s` : 'video'}</em>}
                  {coverId === m.id && <em className="adm-cover">Cover</em>}
                  {m.status !== 'ready' && <em className={'adm-badge ' + m.status}>{STATUS_TEXT[m.status]}</em>}
                </div>
                <p className="adm-mname" title={m.name}>
                  {m.name} <small>{fmtSize(m.bytes)}</small>
                </p>
                {m.status === 'failed' && <p className="adm-error small" title={m.error}>{m.error?.split('\n')[0]}</p>}
                <input
                  className="adm-alt"
                  defaultValue={m.alt || ''}
                  placeholder="Alt text (describe the image)"
                  maxLength={300}
                  onBlur={(e) => e.target.value !== (m.alt || '') && patch(m, { alt: e.target.value })}
                />
                <input
                  className="adm-alt"
                  list="adm-collections"
                  defaultValue={m.collection}
                  placeholder="Collection"
                  maxLength={80}
                  onBlur={(e) => e.target.value !== m.collection && patch(m, { collection: e.target.value })}
                />
                <div className="adm-mtools">
                  <button type="button" onClick={() => move(g.items, i, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
                  <button type="button" onClick={() => move(g.items, i, 1)} disabled={i === g.items.length - 1} aria-label="Move later">→</button>
                  {m.status === 'ready' && m.kind !== 'document' && (
                    <button type="button" onClick={() => makeCover(m)} className={coverId === m.id ? 'on' : ''}>
                      {coverId === m.id ? '★ Cover' : '☆ Cover'}
                    </button>
                  )}
                  {m.status === 'failed' && <button type="button" onClick={() => retry(m)}>Retry</button>}
                  <label className="adm-switch">
                    <input type="checkbox" checked={m.published} onChange={() => patch(m, { published: !m.published })} />
                    {m.published ? 'Visible' : 'Hidden'}
                  </label>
                  <button type="button" className="danger" onClick={() => remove(m)} aria-label={`Delete ${m.name}`}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
