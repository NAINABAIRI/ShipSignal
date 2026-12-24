import { randomBytes } from 'node:crypto';
const id = () => randomBytes(12).toString('hex');

// Demo and test only: no persistence, resets when the process restarts.
export function createMemoryRepository() {
  const map = new Map();
  const withTaskIds = tasks => tasks.map(task => ({ ...task, _id: task._id || id() }));
  return {
    async list() { return [...map.values()].reverse().map(value => structuredClone(value)); },
    async findById(key) { return map.has(key) ? structuredClone(map.get(key)) : null; },
    async create(input) {
      const now = new Date().toISOString();
      const release = { ...input, _id: id(), tasks: withTaskIds(input.tasks), createdAt: now, updatedAt: now };
      map.set(release._id, structuredClone(release));
      return release;
    },
    async save(release) {
      release.tasks = withTaskIds(release.tasks);
      release.updatedAt = new Date().toISOString();
      map.set(release._id, structuredClone(release));
      return release;
    },
    async remove(key) { return map.delete(key); }
  };
}
