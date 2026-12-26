import { createApp } from '../src/app.js';
import { createToken } from '../src/auth.js';
import { FakePoiRepository, FakeUserRepository } from './fakes.js';

process.env.JWT_SECRET = 'test-secret';

export const tokenFor = (role) => createToken({ id: '1', name: 'Test', email: 'test@example.com', role });

// Starts the API on a free port, with fake repositories unless the test passes real ones.
// call('POST', '/api/pois', { body, token }) -> { status, body }
export async function startApi({
  connected = true,
  users = new FakeUserRepository(),
  pois = new FakePoiRepository(),
} = {}) {
  const app = createApp({
    database: { isConnected: () => connected },
    users,
    pois,
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  const call = async (method, path, { body, token } = {}) => {
    const res = await fetch(`http://localhost:${server.address().port}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };

  return { call, stop: () => server.close() };
}
