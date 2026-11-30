import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { app } from '../src/index.js';

function setup() {
  const users = [];
  const pool = { async query(sql, params) {
    if (sql.startsWith('INSERT')) {
      if (users.some(u => u.email === params[1])) {
        const error = new Error('duplicate');
        error.code = '23505'; error.constraint = 'users_email_unique'; throw error;
      }
      const user = { id: users.length + 1, name: params[0], email: params[1], password_hash: params[2] };
      users.push(user);
      return { rows: [{ id: user.id, name: user.name, email: user.email }] };
    }
    if (sql.includes('lower(email)')) return { rows: users.filter(u => u.email === params[0].toLowerCase()) };
    return { rows: users.filter(u => u.id === params[0]).map(({ id, name, email }) => ({ id, name, email })) };
  } };
  app.locals.pool = pool;
  app.locals.jwtSecret = 'test-secret';
  return { app, users };
}

test('registers with a bcrypt hash and logs in case-insensitively', async () => {
  const { app, users } = setup();
  const created = await request(app).post('/auth/register').send({ name: ' Demo ', email: 'Demo@Example.com', password: 'password123' });
  assert.equal(created.status, 201);
  assert.deepEqual(created.body.user, { id: 1, name: 'Demo', email: 'demo@example.com' });
  assert.equal(await bcrypt.compare('password123', users[0].password_hash), true);
  assert.notEqual(users[0].password_hash, 'password123');
  const login = await request(app).post('/auth/login').send({ email: 'DEMO@example.com', password: 'password123' });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);
  assert.equal((await request(app).get('/auth/me').set('Authorization', `Bearer ${login.body.token}`)).status, 200);
});

test('rejects invalid registration, duplicate email and incorrect credentials', async () => {
  const { app } = setup();
  assert.equal((await request(app).post('/auth/register').send({ name: 'A', email: 'bad', password: 'short' })).status, 400);
  assert.equal((await request(app).post('/auth/register').send({ name: 'A', email: 'a@example.com', password: 'short' })).status, 400);
  assert.equal((await request(app).post('/auth/register').send({ name: 'A', email: 'a@example.com', password: 'x'.repeat(73) })).status, 400);
  await request(app).post('/auth/register').send({ name: 'A', email: 'a@example.com', password: 'password123' });
  assert.equal((await request(app).post('/auth/register').send({ name: 'A', email: 'A@example.com', password: 'password123' })).status, 409);
  assert.equal((await request(app).post('/auth/login').send({ email: 'a@example.com', password: 'wrong' })).status, 401);
});

test('protected route rejects missing, invalid and expired tokens', async () => {
  const { app } = setup();
  assert.equal((await request(app).get('/auth/me')).status, 401);
  assert.equal((await request(app).get('/auth/me').set('Authorization', 'Bearer invalid')).status, 401);
  const { default: jwt } = await import('jsonwebtoken');
  const expired = jwt.sign({ sub: '1', exp: Math.floor(Date.now() / 1000) - 1 }, 'test-secret');
  assert.equal((await request(app).get('/auth/me').set('Authorization', `Bearer ${expired}`)).status, 401);
});
