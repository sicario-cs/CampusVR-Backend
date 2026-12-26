import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import mongoose from 'mongoose';

// The database of docker-compose.yml, or of the CI job. The address is fixed on purpose:
// these tests delete everything in it, so they must never read the live address from .env.
const MONGODB_URI = 'mongodb://127.0.0.1:27018/campus-explorer-test';

// Connects and starts from an empty database
export async function openTestDatabase() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000, autoCreate: false, autoIndex: false });
  await mongoose.connection.dropDatabase();
  return mongoose.connection.db;
}

export async function closeTestDatabase() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}

// Runs src/migrate.js or src/seed.js like the command line does, and returns what it printed
export async function runScript(name) {
  const env = { ...process.env, MONGODB_URI, SEED_DEMO_ACCOUNTS: 'true' };
  const { stdout } = await promisify(execFile)(process.execPath, [`src/${name}.js`], { env });
  return stdout;
}
