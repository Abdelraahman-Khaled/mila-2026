'use client';

import { useState } from 'react';
import { api } from './api';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await api('/api/admin/login', { method: 'POST', body: { user: f.get('user'), password: f.get('password') } });
      window.location.href = '/admin';
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="adm-card adm-loginform" onSubmit={submit}>
      <h1>Works dashboard</h1>
      <label>
        Username
        <input name="user" autoComplete="username" required autoFocus />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button className="adm-btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
