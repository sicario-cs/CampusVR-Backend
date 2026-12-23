import { test } from 'node:test';
import assert from 'node:assert/strict';
import Database from '../src/db.js';
import openapi from '../src/openapi.js';
import { startApi } from './helpers.js';

test('health shows the database state', async () => {
  const api = await startApi();
  const res = await api.call('GET', '/api/health');
  api.stop();
  assert.deepEqual(res.body, { status: 'ok', database: 'connected' });
});

test('the API answers 503 while the database is down', async () => {
  const api = await startApi({ connected: false });
  const res = await api.call('GET', '/api/pois');
  api.stop();
  assert.equal(res.status, 503);
});

test('unknown routes answer 404', async () => {
  const api = await startApi();
  const res = await api.call('GET', '/api/nothing');
  api.stop();
  assert.equal(res.status, 404);
});

test('every documented endpoint exists', async () => {
  const api = await startApi();
  for (const [path, methods] of Object.entries(openapi.paths)) {
    for (const method of ['get', 'post', 'put', 'delete'].filter((m) => methods[m])) {
      const res = await api.call(method.toUpperCase(), path.replace('{id}', 'not-an-id'));
      assert.notEqual(res.status, 404, `${method} ${path}`);
    }
  }
  api.stop();
});

test('Database is a singleton', () => {
  assert.equal(Database.getInstance(), Database.getInstance());
});
