import test from 'node:test';
import assert from 'node:assert/strict';
import { getReadiness, DEFAULT_TASKS } from '../src/utils/readiness.js';
import { validateRelease, validateTask } from '../src/utils/validation.js';

test('incomplete blocking checks prevent ready status', () => {
  assert.deepEqual(getReadiness(DEFAULT_TASKS), { total: 5, done: 0, blockers: 4, progress: 0, status: 'Blocked' });
});
test('non-blocking unfinished items mean in progress', () => {
  const tasks = DEFAULT_TASKS.map(task => ({ ...task, completed: task.blocking }));
  assert.equal(getReadiness(tasks).status, 'In progress');
  assert.equal(getReadiness(tasks).progress, 80);
});
test('all checks complete means ready', () => {
  assert.equal(getReadiness(DEFAULT_TASKS.map(task => ({ ...task, completed: true }))).status, 'Ready');
});
test('empty checklist cannot be ready', () => assert.equal(getReadiness([]).status, 'In progress'));
test('release validation trims fields and rejects invalid dates or environment', () => {
  const body = { title: ' Test ', service: 'api', owner: 'Naina', environment: 'Staging', priority: 'High', targetDate: '2026-12-28' };
  assert.equal(validateRelease(body).title, 'Test');
  assert.throws(() => validateRelease({ ...body, targetDate: '2026-02-30' }), { status: 400 });
  assert.throws(() => validateRelease({ ...body, environment: 'Unknown' }), { status: 400 });
  assert.throws(() => validateRelease({ ...body, title: ' ' }), { status: 400 });
});
test('task validation requires a boolean and meaningful label', () => {
  assert.throws(() => validateTask({ label: 'test', blocking: 'true' }), { status: 400 });
  assert.throws(() => validateTask({ label: ' ', blocking: true }), { status: 400 });
});
