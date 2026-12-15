import mongoose from 'mongoose';

const RETRY_MS = 5000;

// Connects to MongoDB Atlas. The API keeps running even if the database is down,
// and retries every few seconds until it connects.
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not set. Copy .env.example to .env and add your Atlas connection string.');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}. Retrying in ${RETRY_MS / 1000}s...`);
    setTimeout(connectDB, RETRY_MS);
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// Route middleware: answer quickly with 503 instead of hanging when the database is not connected
export function requireDb(req, res, next) {
  if (!isDbConnected()) return res.status(503).json({ error: 'Database is not connected' });
  next();
}
