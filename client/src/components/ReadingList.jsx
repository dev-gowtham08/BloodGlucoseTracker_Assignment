import React from 'react';
import { slots } from './ReadingForm';

export default function ReadingList({ readings, loading, error, onRetry, busy, onEdit, onDelete }) {
  return (
    <section className="reading-card list-card" aria-labelledby="readings-title">
      <div className="card-heading"><div><span className="form-kicker">YOUR LOG</span><h2 id="readings-title">Daily readings</h2></div><span className="count-badge">{readings.length} / 4</span></div>
      <p className="card-description">Your readings for the selected date.</p>
      {loading ? <p role="status" className="empty-list">Loading readings…</p> : error ? <p className="message error" role="alert">{error} <button type="button" className="text-button" onClick={onRetry}>Try again</button></p> : readings.length === 0 ? (
        <div className="empty-list"><span className="empty-icon" aria-hidden="true">♡</span><strong>No readings yet</strong><p>Add your first reading for this day to see it here.</p></div>
      ) : (
        <ul className="reading-list">
          {readings.map(reading => <li key={reading.id}>
            <div className="reading-slot"><span className="slot-icon" aria-hidden="true">✦</span><div><strong>{slots[reading.slot]}</strong><span>Blood glucose</span></div></div>
            <div className="reading-actions"><div className="reading-value"><strong>{reading.value}</strong> <span>mg/dl</span></div><button type="button" disabled={busy} onClick={() => onEdit(reading)} aria-label={`Edit ${slots[reading.slot]} reading`}>Edit</button><button type="button" disabled={busy} onClick={() => onDelete(reading)} aria-label={`Delete ${slots[reading.slot]} reading`}>Delete</button></div>
          </li>)}
        </ul>
      )}
    </section>
  );
}
