import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { createMemoryRepository } from '../src/services/memoryRepository.js';

const input = { title: 'Payments upgrade', service: 'payments-api', owner: 'Naina', environment: 'Production', priority: 'High', description: 'Retry improvement', targetDate: '2026-12-28' };
async function fixture(t) {
  const server = createApp({ repository: createMemoryRepository(), mode: 'test' }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  return async (path, method = 'GET', body, raw = false) => {
    const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
    return { status: response.status, body: response.status === 204 ? null : await response.json() };
  };
}

test('REST workflow: create, read, edit, toggle all checks, add/remove check, delete', async t => {
  const request = await fixture(t);
  assert.equal((await request('/health')).status, 200);
  assert.deepEqual((await request('/releases')).body, []);
  let result = await request('/releases', 'POST', input);
  assert.equal(result.status, 201);
  assert.equal(result.body.status, 'Blocked');
  assert.equal(result.body.total, 5);
  const { _id, tasks } = result.body;
  const path = '/releases/' + _id;
  assert.equal((await request(path)).body.title, input.title);
  assert.equal((await request(path, 'PUT', { ...input, title: 'Revised title' })).body.title, 'Revised title');
  for (const task of tasks) {
    result = await request(path + '/tasks/' + task._id, 'PATCH', { completed: true });
    assert.equal(result.status, 200);
  }
  assert.equal(result.body.status, 'Ready');
  assert.equal(result.body.progress, 100);
  result = await request(path + '/tasks', 'POST', { label: 'Release note approval', blocking: true });
  assert.equal(result.status, 201);
  assert.equal(result.body.status, 'Blocked');
  const id = result.body.tasks.at(-1)._id;
  result = await request(path + '/tasks/' + id, 'DELETE');
  assert.equal(result.body.status, 'Ready');
  assert.equal((await request('/releases')).body.length, 1);
  assert.equal((await request(path, 'DELETE')).status, 204);
  assert.equal((await request(path)).status, 404);
});
test('invalid release, invalid IDs, missing records and invalid task input return 4xx', async t => {
  const request = await fixture(t);
  assert.equal((await request('/releases', 'POST', { ...input, title: '' })).status, 400);
  assert.equal((await request('/releases/not-an-id')).status, 400);
  assert.equal((await request('/releases/000000000000000000000001')).status, 404);
  const created = await request('/releases', 'POST', input);
  const path = '/releases/' + created.body._id;
  assert.equal((await request(path + '/tasks', 'POST', { label: '', blocking: true })).status, 400);
  assert.equal((await request(path + '/tasks/' + created.body.tasks[0]._id, 'PATCH', { completed: 'yes' })).status, 400);
  assert.equal((await request(path + '/tasks/000000000000000000000001', 'DELETE')).status, 404);
  assert.equal((await request('/does-not-exist')).status, 404);
});
test('duplicate checklist names are rejected ignoring case and surrounding whitespace', async t => {
  const request = await fixture(t);
  const created = await request('/releases', 'POST', input);
  const path = '/releases/' + created.body._id + '/tasks';

  const result = await request(path, 'POST', { label: '  cI pIpElInE pAsSeS  ', blocking: true });
  assert.equal(result.status, 409);
  assert.equal(result.body.message, 'Checklist item names must be unique.');
});
test('a release cannot contain more than 30 checklist items', async t => {
  const request = await fixture(t);
  const created = await request('/releases', 'POST', input);
  const path = '/releases/' + created.body._id + '/tasks';
  let result;

  for (let index = 0; index < 25; index++) {
    result = await request(path, 'POST', { label: 'Additional check ' + index, blocking: true });
    assert.equal(result.status, 201);
  }
  assert.equal(result.body.total, 30);

  result = await request(path, 'POST', { label: 'One too many', blocking: true });
  assert.equal(result.status, 400);
  assert.equal(result.body.message, 'A release can contain at most 30 checklist items.');
});
test('a release must retain at least one checklist item', async t => {
  const request = await fixture(t);
  const created = await request('/releases', 'POST', input);
  const path = '/releases/' + created.body._id;

  for (const task of created.body.tasks.slice(0, -1)) {
    const result = await request(path + '/tasks/' + task._id, 'DELETE');
    assert.equal(result.status, 200);
  }
  const remainingTask = created.body.tasks.at(-1);
  const result = await request(path + '/tasks/' + remainingTask._id, 'DELETE');
  assert.equal(result.status, 400);
  assert.equal(result.body.message, 'Keep at least one checklist item.');
  assert.equal((await request(path)).body.tasks.length, 1);
});
test('malformed JSON requests return 400', async t => {
  const request = await fixture(t);
  const result = await request('/releases', 'POST', '{"title":', true);
  assert.equal(result.status, 400);
  assert.equal(result.body.message, 'Invalid JSON.');
});
