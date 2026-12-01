import React, { useEffect, useState } from 'react';

export const slots = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export default function ReadingForm({ date, editing, busy, disabled, onSave, onCancel }) {
  const [slot, setSlot] = useState('morning');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setSlot(editing?.slot || 'morning');
    setValue(editing ? String(editing.value) : '');
    setError('');
  }, [editing, date]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!value.trim()) return setError('Please enter a glucose value.');
    const number = Number(value);
    if (!Number.isInteger(number) || number < 40 || number > 600) {
      return setError('Value must be a whole number between 40 and 600 mg/dl.');
    }
    try {
      await onSave({ date, slot, value: number }, editing?.id);
      setValue('');
      setSlot('morning');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="reading-card" aria-labelledby="form-title">
      <span className="form-kicker">{editing ? 'MAKE A CHANGE' : 'YOUR DAILY CHECK-IN'}</span>
      <h2 id="form-title">{editing ? 'Edit reading' : 'Add a reading'}</h2>
      <p className="card-description">{editing ? 'Update the details for this reading.' : 'Record a glucose value for the selected date.'}</p>
      {error && <p className="message error" role="alert">{error}</p>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="reading-slot">Time of day</label>
        <select id="reading-slot" value={slot} onChange={event => setSlot(event.target.value)}>
          {Object.entries(slots).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <label htmlFor="reading-value">Glucose value <span className="unit-label">mg/dl</span></label>
        <input id="reading-value" type="number" inputMode="numeric" min="40" max="600" step="1" placeholder="e.g. 110" value={value} onChange={event => setValue(event.target.value)} />
        <p className="field-hint">Enter a whole number between 40 and 600.</p>
        <button className="primary" type="submit" disabled={busy || disabled}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add reading'}</button>
        {editing && <button className="cancel-button" type="button" onClick={onCancel} disabled={busy}>Cancel editing</button>}
      </form>
    </section>
  );
}
