import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

const sara = { name: 'Sara', email: 'sara@example.com', password: 'password123' };
let api;
before(async () => (api = await startApi()));
after(() => api.stop());

test('sign-up creates a normal user, even if the request asks for admin', async () => {
  const res = await api.call('POST', '/api/auth/register', { body: { ...sara, role: 'admin' } });
  assert.equal(res.status, 201);
  assert.deepEqual(res.body.user, { name: 'Sara', email: 'sara@example.com', role: 'user' });
  assert.ok(res.body.token);
});

test('sign-up refuses an email that is already used', async () => {
  const res = await api.call('POST', '/api/auth/register', { body: sara });
  assert.equal(res.status, 409);
});

test('sign-up refuses a short password', async () => {
  const res = await api.call('POST', '/api/auth/register', {
    body: { ...sara, email: 'b@example.com', password: 'short' },
  });
  assert.equal(res.status, 400);
});

test('log-in works with the right password only', async () => {
  const right = await api.call('POST', '/api/auth/login', {
    body: { email: 'SARA@example.com', password: sara.password },
  });
  assert.equal(right.status, 200);
  const wrong = await api.call('POST', '/api/auth/login', { body: { email: sara.email, password: 'wrong-password' } });
  assert.equal(wrong.status, 401);
});
