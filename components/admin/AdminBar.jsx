'use client';

import { api } from './api';

export default function AdminBar({ back }) {
  const logout = async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };
  return (
    <header className="adm-bar">
      <a href="/admin" className="adm-brand">
        Mila Knight <span>Works</span>
      </a>
      <nav>
        {back && <a href="/admin">← All projects</a>}
        <a href="/en/work" target="_blank" rel="noreferrer">Site ↗</a>
        <button type="button" onClick={logout}>Sign out</button>
      </nav>
    </header>
  );
}
