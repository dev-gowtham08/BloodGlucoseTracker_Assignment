import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const authCltr = {};

authCltr.register = async (req, res, next) => {
    try {
      const { pool } = req.app.locals;
      const { name, email, password } = req.body ?? {};
      if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: 'Please enter a name and valid email address.' });
      }
      if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ error: 'Password must be at least 8 characters and no more than 72 bytes.' });
      }
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      const result = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
        [name.trim(), email.trim().toLowerCase(), hash]
      );
      console.log('User registered:', result.rows[0]);
      return res.status(201).json({ user: result.rows[0] });
    } catch (err) {
      if (err.code === '23505' && err.constraint === 'users_email_unique') {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      return next(err);
    }
  };

authCltr.login = async (req, res, next) => {
    try {
      const { pool, jwtSecret } = req.app.locals;
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ error: 'Please enter your email and password.' });
      }
      const result = await pool.query('SELECT id, name, email, password_hash FROM users WHERE lower(email) = lower($1)', [email.trim()]);
      const user = result.rows[0];
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const token = jwt.sign({ sub: String(user.id) }, jwtSecret, { expiresIn: '1h', algorithm: 'HS256' });
      return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) { return next(err); }
  };

authCltr.me = async (req, res, next) => {
    try {
      const result = await req.app.locals.pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.userId]);
      if (!result.rows[0]) return res.status(401).json({ error: 'Account not found.' });
      return res.json({ user: result.rows[0] });
    } catch (err) { return next(err); }
  };

export default authCltr;
