// Creates an administrator account, or turns an existing account into an admin with this new password.
// Usage:  npm run create-admin -- admin@example.com "a-strong-password"
//         docker compose run --rm backend npm run create-admin -- admin@example.com "a-strong-password"
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const [email, password] = process.argv.slice(2);

if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- <email> <password (at least 8 characters)>');
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to the .env file first.');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
await User.findOneAndUpdate(
  { email: email.trim().toLowerCase() },
  { passwordHash: await bcrypt.hash(password, 10), role: 'admin', $setOnInsert: { name: 'Admin' } },
  { upsert: true, runValidators: true },
);
console.log(`Admin ${email} is ready`);
await mongoose.disconnect();
