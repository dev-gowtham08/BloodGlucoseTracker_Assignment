import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import Intro from './components/Intro';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';

const TOKEN_KEY = 'sweety_token';

export default function App() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(Boolean(sessionStorage.getItem(TOKEN_KEY)));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) return;
    api('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(data => setUser(data.user))
      .catch(err => {
        if (err.status === 401) sessionStorage.removeItem(TOKEN_KEY);
        setError(err.status === 401 ? 'Your session has expired. Please log in again.' : err.message);
      })
      .finally(() => setChecking(false));
  }, []);

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
    setForm({ name: '', email: '', password: '' });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const body = mode === 'register' ? form : { email: form.email, password: form.password };
      const data = await api(`/auth/${mode}`, {
        method: 'POST',
        data: body,
      });
      if (mode === 'register') {
        setMode('login');
        setForm({ name: '', email: '', password: '' });
        setNotice('Account created. Please log in.');
      } else {
        sessionStorage.setItem(TOKEN_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        setForm({ name: '', email: '', password: '' });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setMode('login');
    setNotice('You have logged out.');
    setError('');
  }

  const sessionExpired = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setError('Your session has expired. Please log in again.');
  }, []);

  return (
    <div className="page">
      <header className="header"><div className="brand"><span className="brand-mark" aria-hidden="true">✳</span> Daily Glucose<span className="brand-dot">.</span></div><span className="header-label">YOUR GLUCOSE COMPANION</span></header>
      {user ? <Dashboard user={user} token={token} onLogout={logout} onSessionExpired={sessionExpired} /> : <main className="layout">
        <Intro />
        <section className="form-panel" aria-label="Account">
          {checking ? <p role="status">Checking your session…</p> : (
            <AuthForm mode={mode} form={form} setForm={setForm} changeMode={changeMode} submit={submit} loading={loading} error={error} notice={notice} />
          )}
        </section>
      </main>}
      <footer>Built for the little steps that matter. <span>© Daily Glucose</span></footer>
    </div>
  );
}

