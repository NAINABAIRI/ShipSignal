import test from 'node:test';
import assert from 'node:assert/strict';
import Release from '../src/models/Release.js';
import { DEFAULT_TASKS } from '../src/utils/readiness.js';

test('Mongoose model generates checklist subdocument IDs and validates schema', async () => {
  const document = new Release({
    title: 'Example', service: 'api', owner: 'Naina',
    environment: 'Production', priority: 'High', tasks: DEFAULT_TASKS
  });
  assert.equal(document.tasks.length, 5);
  assert.ok(document.tasks[0]._id);
  await document.validate();
  document.environment = 'Invalid';
  await assert.rejects(document.validate(), /environment/);
});
