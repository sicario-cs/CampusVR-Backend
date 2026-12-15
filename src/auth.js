import jwt from 'jsonwebtoken';

const TOKEN_LIFETIME = '8h';

function getSecret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set. Add it to the .env file.');
  return process.env.JWT_SECRET;
}

export function createToken(user) {
  return jwt.sign({ name: user.name, email: user.email, role: user.role }, getSecret(), {
    subject: user.id,
    expiresIn: TOKEN_LIFETIME,
  });
}

// Route middleware: only lets the request through with a valid "Authorization: Bearer <token>" header
export function requireLogin(req, res, next) {
  const secret = getSecret();
  const token = req.get('Authorization')?.replace(/^Bearer /, '');
  try {
    req.user = jwt.verify(token, secret, { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ error: 'Log in first' });
  }
}

// Route middleware (after requireLogin): only administrators
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Only administrators can do this' });
  next();
}
