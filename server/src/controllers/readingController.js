const readingCltr = {};

const slots = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function validate({ date, slot, value }) {
  if (value === undefined || value === null || value === '') return 'Please enter a glucose value.';
  if (!Number.isInteger(value) || value < 40 || value > 600) return 'Value must be a whole number between 40 and 600 mg/dl.';
  if (!validDate(date)) return 'Please enter a valid date in YYYY-MM-DD format.';
  if (date > today()) return 'Date cannot be in the future.';
  if (!Object.hasOwn(slots, slot)) return 'Please select a valid time slot.';
  return null;
}

function validId(id) {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) <= 2147483647;
}

function handleError(err, slot, res, next) {
  if (err.code === '23505' && err.constraint === 'readings_user_date_slot_unique') {
    return res.status(409).json({ error: `You already have ${slot === 'morning' ? 'a' : 'an'} ${slots[slot]} reading for this date.` });
  }
  return next(err);
}

const fields = "id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value";

readingCltr.list = async (req, res, next) => {
  try {
    const result = await req.app.locals.pool.query(
      `SELECT ${fields} FROM readings WHERE user_id = $1 ORDER BY reading_date DESC, id DESC`, [req.userId]
    );
    return res.json({ readings: result.rows });
  } catch (err) { return next(err); }
};

readingCltr.create = async (req, res, next) => {
  const { date, slot, value } = req.body ?? {};
  const error = validate({ date, slot, value });
  if (error) return res.status(400).json({ error });
  try {
    const result = await req.app.locals.pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4) RETURNING ${fields}`,
      [req.userId, date, slot, value]
    );
    return res.status(201).json({ reading: result.rows[0] });
  } catch (err) { return handleError(err, slot, res, next); }
};

readingCltr.update = async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid reading ID.' });
  const { date, slot, value } = req.body ?? {};
  const error = validate({ date, slot, value });
  if (error) return res.status(400).json({ error });
  try {
    const result = await req.app.locals.pool.query(
      `UPDATE readings SET reading_date = $1, slot = $2, value = $3 WHERE id = $4 AND user_id = $5 RETURNING ${fields}`,
      [date, slot, value, req.params.id, req.userId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Reading not found.' });
    return res.json({ reading: result.rows[0] });
  } catch (err) { return handleError(err, slot, res, next); }
};

readingCltr.remove = async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid reading ID.' });
  try {
    const result = await req.app.locals.pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id', [req.params.id, req.userId]);
    if (!result.rows.length) return res.status(404).json({ error: 'Reading not found.' });
    return res.status(204).end();
  } catch (err) { return next(err); }
};

export default readingCltr;
