import User from '../models/User.js';

// Repository: the only place that reads and writes accounts in the database
export default class UserRepository {
  findByEmail(email) {
    return User.findOne({ email: email.trim().toLowerCase() });
  }

  create({ name, email, passwordHash }) {
    return User.create({ name, email, passwordHash });
  }
}
