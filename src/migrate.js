// Runs the database migrations that have not run yet, in the order of their file names.
// The `migrations` collection remembers the ones that are done, so running this again is safe.
// Usage:  npm run migrate
//         docker compose up     (runs it by itself on the local database)
//
// To change the database later, add a file like migrations/002-what-it-does.js with an `up(db)` function.
import { readdir } from 'node:fs/promises';
import mongoose from 'mongoose';

async function migrate() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set. Add it to the .env file first.');
  await mongoose.connect(process.env.MONGODB_URI);
  const { db } = mongoose.connection;
  const done = db.collection('migrations');

  const files = (await readdir(new URL('./migrations/', import.meta.url))).filter((f) => f.endsWith('.js')).sort();
  for (const name of files) {
    if (await done.findOne({ name })) continue;
    const { up } = await import(`./migrations/${name}`);
    await up(db);
    await done.insertOne({ name, ranAt: new Date() });
    console.log(`Migrated ${name}`);
  }
  console.log('The database is up to date');
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
