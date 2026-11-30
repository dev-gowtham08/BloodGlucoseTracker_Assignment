import React, { useEffect, useState } from 'react';
import { api } from '../api';
import ReadingForm from './ReadingForm';
import ReadingList from './ReadingList';

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function Dashboard({ user, token, onLogout, onSessionExpired }) {
  const [date, setDate] = useState(localToday);
  const [readings, setReadings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    let active = true;
    api('/readings', { headers: { Authorization: `Bearer ${token}` } })
      .then(data => { if (active) setReadings(data.readings); })
      .catch(err => {
        if (!active) return;
        if (err.status === 401) onSessionExpired();
        else setError(err.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, onSessionExpired]);

  async function save(data, id) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const result = await api(id ? `/readings/${id}` : '/readings', { method: id ? 'PUT' : 'POST', headers, data });
      setReadings(current => id ? current.map(item => item.id === id ? result.reading : item) : [...current, result.reading]);
      setEditing(null);
      setNotice(id ? 'Reading updated.' : 'Reading added.');
    } catch (err) {
      if (err.status === 401) onSessionExpired();
      throw err;
    } finally { setBusy(false); }
  }

  async function remove(reading) {
    if (!window.confirm('Delete this reading?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api(`/readings/${reading.id}`, { method: 'DELETE', headers });
      setReadings(current => current.filter(item => item.id !== reading.id));
      if (editing?.id === reading.id) setEditing(null);
      setNotice('Reading deleted.');
    } catch (err) {
      if (err.status === 401) onSessionExpired();
      else setError(err.message);
    } finally { setBusy(false); }
  }

  const dailyReadings = readings.filter(reading => reading.date === date).sort((a, b) => ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'].indexOf(a.slot) - ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'].indexOf(b.slot));
  return (
    <main className="dashboard">
      <div className="dashboard-top"><div><span className="eyebrow">YOUR PERSONAL GLUCOSE LOG</span><h1>Hello, {user.name}.</h1><p>A little check-in for a clearer picture of your day.</p></div><button className="logout-button" onClick={onLogout}>Log out</button></div>
      <div className="date-bar"><div><strong>Your readings</strong><span>Choose a day to view or add readings.</span></div><label htmlFor="selected-date">Selected date<input id="selected-date" type="date" value={date} max={localToday()} onChange={event => { if (event.target.value) { setDate(event.target.value); setEditing(null); setNotice(''); } }} /></label></div>
      {error && <p className="message error" role="alert">{error}</p>}
      {notice && <p className="message success" role="status">{notice}</p>}
      <div className="dashboard-grid"><ReadingForm date={date} editing={editing} busy={busy || loading} onSave={save} onCancel={() => setEditing(null)} /><ReadingList readings={dailyReadings} loading={loading} busy={busy} onEdit={reading => { setEditing(reading); setNotice(''); }} onDelete={remove} /></div>
    </main>
  );
}
