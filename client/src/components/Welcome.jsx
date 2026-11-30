import React from 'react';

export default function Welcome({ user, onLogout }) {
  return (
    <div className="welcome">
      <div className="form-icon" aria-hidden="true">✓</div>
      <span className="form-kicker">YOU’RE SIGNED IN</span>
      <h2>Welcome, {user.name}.</h2>
      <p>You’re all set. Your readings will be available here soon.</p>
      <button className="primary" onClick={onLogout}>Log out</button>
    </div>
  );
}
