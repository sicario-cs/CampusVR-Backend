import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi, tokenFor } from './helpers.js';

const lab = {
  floor: 'korean-4',
  name: { en: 'Lab', ar: 'مختبر' },
  category: 'lab',
  position: { x: 1, y: -1.3, z: 2 },
};
let api;
before(async () => (api = await startApi()));
after(() => api.stop());

test('guests and normal users cannot add places', async () => {
  assert.equal((await api.call('POST', '/api/pois', { body: lab })).status, 401);
  assert.equal((await api.call('POST', '/api/pois', { body: lab, token: tokenFor('user') })).status, 403);
});

test('an admin adds, edits and deletes a place, and a guest sees it', async () => {
  const token = tokenFor('admin');

  const created = await api.call('POST', '/api/pois', { body: lab, token });
  assert.equal(created.status, 201);
  const path = `/api/pois/${created.body._id}`;

  const list = await api.call('GET', '/api/pois?floor=korean-4');
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 1);
  assert.equal((await api.call('GET', '/api/pois?floor=building-c-3')).body.length, 0);

  const edited = await api.call('PUT', path, { body: { name: { en: 'AI Lab', ar: 'مختبر' } }, token });
  assert.equal(edited.body.name.en, 'AI Lab');

  assert.equal((await api.call('DELETE', path, { token })).status, 204);
  assert.equal((await api.call('GET', path)).status, 404);
});

test('a place without a name is refused', async () => {
  const res = await api.call('POST', '/api/pois', { body: { ...lab, name: {} }, token: tokenFor('admin') });
  assert.equal(res.status, 400);
});

test('a wrong id is refused', async () => {
  assert.equal((await api.call('GET', '/api/pois/not-an-id')).status, 400);
});
