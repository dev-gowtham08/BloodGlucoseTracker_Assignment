import React from 'react';
import { slots } from './ReadingForm';

function formatDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(0);
  value.setUTCFullYear(year, month - 1, day);
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(value);
}

function ReportCard({ title, report, showReadings }) {
  const range = report.start === report.end ? formatDate(report.start) : `${formatDate(report.start)} – ${formatDate(report.end)}`;
  return (
    <article className="report-card">
      <h3>{title}</h3>
      <p className="report-range">{range}</p>
      {report.count === 0 ? <p className="report-empty">No readings for this period yet.</p> : (
        <>
          <dl className="report-stats">
            <div><dt>Highest</dt><dd>{report.highest} <span>mg/dl</span></dd></div>
            <div><dt>Lowest</dt><dd>{report.lowest} <span>mg/dl</span></dd></div>
            <div><dt>Average</dt><dd>{report.average.toFixed(1)} <span>mg/dl</span></dd></div>
            <div><dt>Readings</dt><dd>{report.count}</dd></div>
          </dl>
          {showReadings && <ul className="report-readings">{report.readings.map(reading => <li key={reading.id}><span>{slots[reading.slot]}</span><strong>{reading.value} mg/dl</strong></li>)}</ul>}
        </>
      )}
    </article>
  );
}

export default function Reports({ reports, loading, error, onRetry }) {
  return (
    <section className="reports" aria-labelledby="reports-title">
      <div className="reports-heading"><span className="form-kicker">A CLOSER LOOK</span><h2 id="reports-title">Your reports</h2><p>See how your readings come together over time.</p></div>
      {loading ? <p role="status">Loading reports…</p> : error ? <div className="message error" role="alert">{error} <button type="button" className="text-button" onClick={onRetry}>Try again</button></div> : reports && (
        <div className="reports-grid">
          <ReportCard title="Daily" report={reports.daily} showReadings />
          <ReportCard title="Month to date" report={reports.monthToDate} />
          <ReportCard title="Previous month" report={reports.monthly} />
        </div>
      )}
    </section>
  );
}
