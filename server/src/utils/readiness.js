// Readiness is derived, never stored, preventing stale status values.
export function getReadiness(tasks = []) {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  const blockers = tasks.filter(task => task.blocking && !task.completed).length;
  const progress = total ? Math.round(done / total * 100) : 0;
  const status = total && done === total ? 'Ready' : blockers ? 'Blocked' : 'In progress';
  return { total, done, blockers, progress, status };
}
export const DEFAULT_TASKS = [
  { label: 'CI pipeline passes', blocking: true, completed: false },
  { label: 'Database migration reviewed', blocking: true, completed: false },
  { label: 'Smoke tests completed', blocking: true, completed: false },
  { label: 'Rollback plan documented', blocking: true, completed: false },
  { label: 'Monitoring and alerts verified', blocking: false, completed: false }
];
export function serializeRelease(release) {
  const plain = release.toObject ? release.toObject() : release;
  return { ...plain, ...getReadiness(plain.tasks) };
}
