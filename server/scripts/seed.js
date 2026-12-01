import 'dotenv/config';
import bcrypt from 'bcrypt';
import pg from 'pg';

const email = 'demo@dailyglucose.example';
const password = 'DemoGlucose123!';

if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL in server/.env before running the seed script.');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
let client;
try {
  client = await pool.connect();
  await client.query('BEGIN');
  // Never change an existing account, even if it uses the demo email.
  const existing = await client.query('SELECT id FROM users WHERE lower(email) = lower($1)', [email]);
  if (existing.rows.length) {
    await client.query('ROLLBACK');
    console.log('A user with the demo email already exists. No data was changed.');
  } else {
    const hash = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await client.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id', ['Demo User', email, hash]);
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousDate = `${previousMonth.getFullYear()}-${String(previousMonth.getMonth() + 1).padStart(2, '0')}-01`;
    const readings = [
      [today, 'morning', 98], [today, 'after_breakfast', 132], [today, 'after_lunch', 118],
      [previousDate, 'morning', 104], [previousDate, 'after_dinner', 126],
    ];
    for (const [date, slot, value] of readings) {
      await client.query('INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)', [user.rows[0].id, date, slot, value]);
    }
    await client.query('COMMIT');
    console.log(`Demo account created: ${email}. See the README for the demo password.`);
  }
} catch (error) {
  if (client) await client.query('ROLLBACK').catch(() => {});
  console.error('Could not seed the database:', error.message);
  process.exitCode = 1;
} finally {
  if (client) client.release();
  await pool.end();
}
