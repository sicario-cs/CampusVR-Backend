import Poi from '../src/models/Poi.js';
import User from '../src/models/User.js';

// Fake repositories that keep everything in memory, so the tests never touch the real database.
// They use the real models only to check the fields.
export class FakeUserRepository {
  users = [];

  async findByEmail(email) {
    return this.users.find((u) => u.email === email.trim().toLowerCase()) ?? null;
  }

  async create(fields) {
    const user = new User(fields);
    await user.validate();
    if (await this.findByEmail(user.email)) throw Object.assign(new Error('Duplicate email'), { code: 11000 });
    this.users.push(user);
    return user;
  }
}

export class FakePoiRepository {
  pois = [];

  async findAll(floor) {
    return this.pois.filter((p) => !floor || p.floor === floor);
  }

  async findById(id) {
    return this.pois.find((p) => p.id === id) ?? null;
  }

  async create(fields) {
    const poi = new Poi(fields);
    await poi.validate();
    this.pois.push(poi);
    return poi;
  }

  async update(id, fields) {
    const poi = await this.findById(id);
    if (!poi) return null;
    poi.set(fields);
    await poi.validate();
    return poi;
  }

  async delete(id) {
    const poi = await this.findById(id);
    this.pois = this.pois.filter((p) => p !== poi);
    return poi;
  }
}
