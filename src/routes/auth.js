import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createToken } from '../auth.js';

// What the frontend gets after signing up or logging in
const session = (user) => ({
  token: createToken(user),
  user: { name: user.name, email: user.email, role: user.role },
});

export default function createAuthRouter(users) {
  const router = Router();

  // POST /api/auth/register  { name, email, password }  ->  { token, user }   (always a normal user)
  router.post('/register', async (req, res) => {
    const { name, email, password } = req.body ?? {};
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const user = await users.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  });

  // POST /api/auth/login  { email, password }  ->  { token, user }
  router.post('/login', async (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await users.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Wrong email or password' });
    }

    res.json(session(user));
  });

  return router;
}
