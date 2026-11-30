import React from 'react';

export default function AuthForm({ mode, form, setForm, changeMode, submit, loading, error, notice }) {
  return (
    <>
              <span className="form-kicker">WELCOME TO DAILY GLUCOSE</span>
              <h2>{mode === 'login' ? 'Good to see you.' : 'Let’s get started.'}</h2>
              <p className="form-description">{mode === 'login' ? 'Log in to keep track of your readings.' : 'Create an account to start tracking your readings.'}</p>
              <div className="tabs" aria-label="Account options"><button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => changeMode('login')} aria-pressed={mode === 'login'}>Log in</button><button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => changeMode('register')} aria-pressed={mode === 'register'}>Create account</button></div>
              {error && <p className="message error" role="alert">{error}</p>}
              {notice && <p className="message success" role="status">{notice}</p>}
              <form onSubmit={submit}>
                {mode === 'register' && <label>Full name<input name="name" autoComplete="name" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="Your name" /></label>}
                <label>Email address<input type="email" name="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
                <label>Password<input type="password" name="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={mode === 'register' ? 8 : undefined} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'} /></label>
                <button className="primary" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Log in to Daily Glucose' : 'Create my account'}</button>
              </form>
              <p className="form-footer">{mode === 'login' ? 'New here?' : 'Already have an account?'} <button type="button" className="text-button" onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create an account' : 'Log in'}</button></p>
            </>
  );
}
