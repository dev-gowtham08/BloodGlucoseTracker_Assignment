import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import { app } from '../src/index.js';

test('reports use calendar boundaries, rounded averages, empty states and user isolation', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const client = await pool.connect();
  const secret = 'test-secret';
  app.locals.pool = client;
  app.locals.jwtSecret = secret;
  try {
    await client.query('BEGIN');
    const users = await client.query("INSERT INTO users (name, email, password_hash) VALUES ('Report test', $1, 'unused'), ('Other user', $2, 'unused') RETURNING id", [`test-${crypto.randomUUID()}@example.com`, `test-${crypto.randomUUID()}@example.com`]);
    const [user, other] = users.rows.map(row => row.id);
    const auth = `Bearer ${jwt.sign({ sub: String(user) }, secret)}`;
    const rows = [
      [user, '2023-12-01', 'morning', 80], [user, '2023-12-31', 'morning', 100],
      [user, '2024-01-01', 'morning', 120], [user, '2024-01-15', 'morning', 101],
      [user, '2024-01-15', 'after_lunch', 102], [user, '2024-01-16', 'morning', 600],
      [other, '2024-01-15', 'morning', 600],
    ];
    for (const row of rows) await client.query('INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)', row);
    assert.equal((await request(app).get('/reports?date=2024-01-15')).status, 401);
    assert.equal((await request(app).get('/reports?date=2024-02-30').set('Authorization', auth)).status, 400);
    assert.equal((await request(app).get('/reports').set('Authorization', auth)).status, 400);
    const response = await request(app).get('/reports?date=2024-01-15').set('Authorization', auth);
    assert.equal(response.status, 200);
    const { daily, monthToDate, monthly } = response.body;
    assert.deepEqual([daily.start, daily.end, daily.count, daily.highest, daily.lowest, daily.average], ['2024-01-15', '2024-01-15', 2, 102, 101, 101.5]);
    assert.deepEqual(daily.readings.map(row => row.slot), ['morning', 'after_lunch']);
    assert.deepEqual([monthToDate.start, monthToDate.end, monthToDate.count, monthToDate.average], ['2024-01-01', '2024-01-15', 3, 107.7]);
    assert.deepEqual([monthly.start, monthly.end, monthly.count, monthly.lowest, monthly.highest, monthly.average], ['2023-12-01', '2023-12-31', 2, 80, 100, 90]);
    const leap = (await request(app).get('/reports?date=2024-03-15').set('Authorization', auth)).body;
    assert.deepEqual([leap.monthly.start, leap.monthly.end, leap.monthly.count, leap.monthly.average], ['2024-02-01', '2024-02-29', 0, null]);
    assert.deepEqual([leap.daily.count, leap.daily.highest, leap.daily.lowest, leap.daily.average, leap.daily.readings], [0, null, null, null, []]);
  } finally {
    await client.query('ROLLBACK');
    client.release();
    await pool.end();
  }
});
