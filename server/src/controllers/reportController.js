const reportCltr = {};

function reportRanges(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '0002-01-01') return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return null;
  const monthStart = `${date.slice(0, 7)}-01`;
  const previousEnd = new Date(`${monthStart}T00:00:00Z`);
  previousEnd.setUTCDate(0);
  const previousEndString = previousEnd.toISOString().slice(0, 10);
  return {
    daily: { start: date, end: date },
    monthToDate: { start: monthStart, end: date },
    monthly: { start: `${previousEndString.slice(0, 7)}-01`, end: previousEndString },
  };
}

function summarize(range, readings) {
  const matching = readings.filter(reading => reading.date >= range.start && reading.date <= range.end);
  const values = matching.map(reading => reading.value);
  return {
    ...range,
    count: values.length,
    highest: values.length ? Math.max(...values) : null,
    lowest: values.length ? Math.min(...values) : null,
    average: values.length ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10 : null,
  };
}

reportCltr.get = async (req, res, next) => {
  const ranges = reportRanges(req.query.date);
  if (!ranges) return res.status(400).json({ error: 'Please provide a valid date in YYYY-MM-DD format.' });
  try {
    const result = await req.app.locals.pool.query(
      "SELECT id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3 ORDER BY reading_date, id",
      [req.userId, ranges.monthly.start, ranges.daily.end]
    );
    const readings = result.rows;
    return res.json({
      daily: { ...summarize(ranges.daily, readings), readings: readings.filter(reading => reading.date === ranges.daily.start) },
      monthToDate: summarize(ranges.monthToDate, readings),
      monthly: summarize(ranges.monthly, readings),
    });
  } catch (err) { return next(err); }
};

export default reportCltr;
