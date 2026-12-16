import express from 'express';
import { connectDB, isDbConnected } from './db.js';
import authRouter from './routes/auth.js';
import poisRouter from './routes/pois.js';

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDbConnected() ? 'connected' : 'disconnected' });
});

app.use('/api/auth', authRouter);
app.use('/api/pois', poisRouter);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Any error thrown inside a route ends up here (Express 5 also catches async errors)
app.use((err, req, res, next) => {
  // Missing or wrong fields (Mongoose validation)
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  // Unique field already used (e.g. an email that is already registered)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Already exists' });
  }
  // Client errors from Express itself, e.g. invalid JSON in the body
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));

connectDB();
