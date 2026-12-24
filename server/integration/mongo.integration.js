import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { createApp } from '../src/app.js';
import { mongoRepository } from '../src/services/mongoRepository.js';

test('real MongoDB persistence across reconnects and nested checklist updates', async t => {
  const uri = process.env.MONGODB_TEST_URI;
  if (!uri) { t.skip('Set MONGODB_TEST_URI to enable the isolated integration test.'); return; }
  const dbName = 'shipsignal_test_' + randomBytes(6).toString('hex');
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  t.after(async () => { if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
  const app = createApp({ repository: mongoRepository });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/releases';
  const request = (path = '', method = 'GET', body) => fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let response = await request('', 'POST', { title:'Mongo test',service:'test',owner:'Naina',environment:'Staging',priority:'Medium' });
  assert.equal(response.status, 201);
  const record = await response.json();
  await mongoose.disconnect();
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  response = await request('/' + record._id);
  assert.equal((await response.json()).title, 'Mongo test');
  for (const task of record.tasks) {
    response = await request('/' + record._id + '/tasks/' + task._id, 'PATCH', { completed: true });
    assert.equal(response.status, 200);
  }
  assert.equal((await response.json()).status, 'Ready');
  response = await request('/' + record._id + '/tasks', 'POST', { label:'Added blocker',blocking:true });
  assert.equal(response.status, 201);
  const changed = await response.json();
  assert.equal(changed.status, 'Blocked');
  response = await request('/' + record._id + '/tasks/' + changed.tasks.at(-1)._id, 'DELETE');
  assert.equal((await response.json()).status, 'Ready');
  assert.equal((await request('/' + record._id, 'DELETE')).status, 204);
  assert.equal((await request('/' + record._id)).status, 404);
});
