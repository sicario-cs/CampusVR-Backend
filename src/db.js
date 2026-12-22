import mongoose from 'mongoose';

const RETRY_MS = 5000;

// Singleton: the whole API shares one database connection, taken with Database.getInstance()
export default class Database {
  static #instance;

  static getInstance() {
    Database.#instance ??= new Database();
    return Database.#instance;
  }

  // Connects to MongoDB Atlas. The API keeps running even if the database is down,
  // and retries every few seconds until it connects.
  async connect() {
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
      setTimeout(() => this.connect(), RETRY_MS);
    }
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }
}
