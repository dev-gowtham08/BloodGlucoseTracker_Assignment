import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import pg from 'pg';
import { app } from '../src/index.js';

// Set TEST_DATABASE_URL to a database with the Sweety schema to run this test.
test('reading CRUD, validation, duplicate slots and user isolation', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const client = await pool.connect();
  const secret = 'test-secret';
  app.locals.pool = client;
  app.locals.jwtSecret = secret;
  try {
    await client.query('BEGIN');
    const users = await client.query("INSERT INTO users (name, email, password_hash) VALUES ('Test', $1, 'unused'), ('Test 2', $2, 'unused') RETURNING id", [`test-${crypto.randomUUID()}@example.com`, `test-${crypto.randomUUID()}@example.com`]);
    const token = id => `Bearer ${jwt.sign({ sub: String(id) }, secret)}`;
    const first = token(users.rows[0].id);
    const second = token(users.rows[1].id);
    const data = { date: '2020-02-29', slot: 'morning', value: 100 };
    assert.equal((await request(app).get('/readings')).status, 401);
    for (const [input, message] of [
      [{ ...data, value: null }, 'Please enter a glucose value.'],
      [{ ...data, value: 40.5 }, 'Value must be a whole number between 40 and 600 mg/dl.'],
      [{ ...data, value: 601 }, 'Value must be a whole number between 40 and 600 mg/dl.'],
      [{ ...data, date: '2021-02-29' }, 'Please enter a valid date in YYYY-MM-DD format.'],
      [{ ...data, date: '9999-01-01' }, 'Date cannot be in the future.'],
      [{ ...data, slot: 'invalid' }, 'Please select a valid time slot.'],
    ]) {
      const response = await request(app).post('/readings').set('Authorization', first).send(input);
      assert.equal(response.status, 400);
      assert.equal(response.body.error, message);
    }
    const created = await request(app).post('/readings').set('Authorization', first).send(data);
    assert.equal(created.status, 201);
    assert.equal(created.body.reading.date, data.date);
    const id = created.body.reading.id;
    // Use a savepoint because PostgreSQL aborts a transaction after a constraint violation.
    await client.query('SAVEPOINT duplicate_check');
    assert.equal((await request(app).post('/readings').set('Authorization', first).send(data)).status, 409);
    await client.query('ROLLBACK TO SAVEPOINT duplicate_check');
    for (const slot of ['after_breakfast', 'after_lunch', 'after_dinner']) {
      assert.equal((await request(app).post('/readings').set('Authorization', first).send({ ...data, slot, value: 40 })).status, 201);
    }
    assert.equal((await request(app).get('/readings').set('Authorization', second)).body.readings.length, 0);
    assert.equal((await request(app).put(`/readings/${id}`).set('Authorization', second).send(data)).status, 404);
    assert.equal((await request(app).delete(`/readings/${id}`).set('Authorization', second)).status, 404);
    const updated = await request(app).put(`/readings/${id}`).set('Authorization', first).send({ ...data, value: 600 });
    assert.equal(updated.body.reading.value, 600);
    assert.equal((await request(app).get('/readings').set('Authorization', first)).body.readings.length, 4);
    assert.equal((await request(app).delete(`/readings/${id}`).set('Authorization', first)).status, 204);
    assert.equal((await request(app).get('/readings').set('Authorization', first)).body.readings.length, 3);
  } finally {
    await client.query('ROLLBACK');
    client.release();
    await pool.end();
  }
});
