// The whole API with the real repositories and a real MongoDB. The tests run in order and build on each other.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import PoiRepository from '../../src/repositories/PoiRepository.js';
import UserRepository from '../../src/repositories/UserRepository.js';
import { startApi } from '../helpers.js';
import { closeTestDatabase, openTestDatabase, runScript } from './database.js';

const sara = { name: 'Sara', email: 'sara@example.com', password: 'password123' };
const lab = {
  floor: 'korean-4',
  name: { en: 'Lab', ar: 'مختبر' },
  category: 'lab',
  position: { x: 1, y: -1.3, z: 2 },
};
let api, db;

const login = (email, password) => api.call('POST', '/api/auth/login', { body: { email, password } });

before(async () => {
  db = await openTestDatabase();
  api = await startApi({ users: new UserRepository(), pois: new PoiRepository() });
});
after(async () => {
  api?.stop();
  await closeTestDatabase();
});

test('the migrations prepare an empty database, and run only once', async () => {
  assert.match(await runScript('migrate'), /Migrated 001/);
  assert.doesNotMatch(await runScript('migrate'), /Migrated/);

  const emailIndex = (await db.collection('users').indexes()).find((i) => i.key.email);
  assert.equal(emailIndex.unique, true);
  assert.ok((await db.collection('pois').indexes()).some((i) => i.key.floor));
});

test('the seed fills the database once', async () => {
  await runScript('seed');
  await runScript('seed');
  assert.equal(await db.collection('pois').countDocuments(), 9);
  assert.equal(await db.collection('users').countDocuments(), 2);
});

test('sign-up saves the account with a hashed password', async () => {
  const res = await api.call('POST', '/api/auth/register', { body: sara });
  assert.equal(res.status, 201);

  const saved = await db.collection('users').findOne({ email: sara.email });
  assert.equal(saved.role, 'user');
  assert.match(saved.passwordHash, /^\$2/);
  assert.equal(saved.password, undefined);
});

test('the database refuses a second account with the same email', async () => {
  assert.equal((await api.call('POST', '/api/auth/register', { body: sara })).status, 409);
  assert.equal(await db.collection('users').countDocuments({ email: sara.email }), 1);
});

test('log-in answers 200 with a token, or 401 for a wrong password', async () => {
  const right = await login(sara.email, sara.password);
  assert.equal(right.status, 200);
  assert.match(right.body.token, /^[\w-]+\.[\w-]+\.[\w-]+$/); // a JWT
  assert.equal((await login(sara.email, 'wrong-password')).status, 401);
});

test('guests (401) and users (403) cannot save a place', async () => {
  const { token } = (await login(sara.email, sara.password)).body;
  assert.equal((await api.call('POST', '/api/pois', { body: lab })).status, 401);
  assert.equal((await api.call('POST', '/api/pois', { body: lab, token })).status, 403);
  assert.equal(await db.collection('pois').countDocuments(), 9);
});

test('an admin inserts, reads, updates and deletes a place in the database', async () => {
  const { token } = (await login('admin@example.com', 'admin12345')).body;
  const inDatabase = (id) => db.collection('pois').findOne({ _id: new mongoose.Types.ObjectId(id) });

  const created = await api.call('POST', '/api/pois', { body: lab, token });
  assert.equal(created.status, 201);
  const id = created.body._id;
  assert.equal((await inDatabase(id)).name.ar, 'مختبر');

  const floor = (await api.call('GET', '/api/pois?floor=korean-4')).body;
  assert.equal(floor.at(-1)._id, id); // new places go to the end of the list

  const edited = await api.call('PUT', `/api/pois/${id}`, { body: { name: { en: 'AI Lab', ar: 'مختبر' } }, token });
  assert.equal(edited.status, 200);
  assert.equal((await inDatabase(id)).name.en, 'AI Lab');

  assert.equal((await api.call('DELETE', `/api/pois/${id}`, { token })).status, 204);
  assert.equal(await inDatabase(id), null);
});
