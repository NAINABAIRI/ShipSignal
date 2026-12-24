import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from './api.js';

function stubFetch(t, implementation) {
  const original = globalThis.fetch;
  globalThis.fetch = implementation;
  t.after(() => { globalThis.fetch = original; });
}

test('release list rejects a JSON response with the wrong shape', async t => {
  stubFetch(t, async () => ({ ok: true, status: 200, json: async () => ({ releases: [] }) }));
  await assert.rejects(api.list(), { message: 'Unexpected response from the API.' });
});

test('network failures retain the existing API connection message', async t => {
  stubFetch(t, async () => { throw new TypeError('fetch failed'); });
  await assert.rejects(api.list(), { message: 'Cannot reach the API. Check that the server is running.' });
});

test('API error responses retain their server-provided message', async t => {
  stubFetch(t, async () => ({
    ok: false,
    status: 409,
    json: async () => ({ message: 'Checklist item names must be unique.' })
  }));
  await assert.rejects(api.create({}), { message: 'Checklist item names must be unique.' });
});
