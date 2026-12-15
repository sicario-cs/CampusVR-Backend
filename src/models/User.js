import mongoose from 'mongoose';

// Anyone who logs in. Two roles:
//  - user:  signs up on the website and explores the tour
//  - admin: also adds, edits and deletes POIs (created with `npm run create-admin`, never through sign-up)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
    passwordHash: { type: String, required: true }, // bcrypt hash, never the password itself
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
