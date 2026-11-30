import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('authorization') || '');
  if (!match) return res.status(401).json({ error: 'Authentication required.' });
  try {
    const payload = jwt.verify(match[1], req.app.locals.jwtSecret, { algorithms: ['HS256'] });
    if (!/^\d+$/.test(payload.sub || '')) throw new Error('Invalid subject');
    req.userId = Number(payload.sub);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}
