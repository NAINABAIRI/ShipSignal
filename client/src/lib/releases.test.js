import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, filterReleases } from './releases.js';
const data = [
 { title:'Payments', service:'pay-api', owner:'Naina', status:'Blocked', environment:'Production' },
 { title:'Portal', service:'customer-web', owner:'Riya', status:'Ready', environment:'Staging' }
];
test('dashboard summary counts derived release states', () => assert.deepEqual(summarize(data), { total:2, ready:1, blocked:1, progress:0 }));
test('search finds name, owner and service regardless of case', () => {
  assert.equal(filterReleases(data,' NAINA ','All','All environments').length,1);
  assert.equal(filterReleases(data,'pay-api','All','All environments')[0].title,'Payments');
});
test('filters work in combination', () => {
  assert.equal(filterReleases(data,'','Blocked','Production').length,1);
  assert.equal(filterReleases(data,'','Ready','Production').length,0);
});
