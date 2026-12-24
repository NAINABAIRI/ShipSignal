import { DEFAULT_TASKS, serializeRelease } from '../utils/readiness.js';
import { HttpError, validId, validateRelease, validateTask, validateCompleted } from '../utils/validation.js';

// Persistence is injected so HTTP tests and the optional demo use the same business logic.
export function createReleaseService(repository) {
  async function find(id) {
    validId(id);
    const release = await repository.findById(id);
    if (!release) throw new HttpError(404, 'Release not found.');
    return release;
  }
  function taskIndex(release, taskId) {
    validId(taskId);
    const index = release.tasks.findIndex(task => String(task._id) === taskId);
    if (index < 0) throw new HttpError(404, 'Checklist item not found.');
    return index;
  }
  async function commit(release) {
    return serializeRelease(await repository.save(release));
  }
  return {
    async list() { return (await repository.list()).map(serializeRelease); },
    async get(id) { return serializeRelease(await find(id)); },
    async create(body) {
      const release = await repository.create({
        ...validateRelease(body), tasks: DEFAULT_TASKS.map(task => ({ ...task }))
      });
      return serializeRelease(release);
    },
    async update(id, body) {
      const values = validateRelease(body);
      const release = await find(id);
      Object.assign(release, values);
      return commit(release);
    },
    async remove(id) {
      await find(id);
      if (!(await repository.remove(id))) throw new HttpError(404, 'Release not found.');
    },
    async addTask(id, body) {
      const task = validateTask(body);
      const release = await find(id);
      const normalizedLabel = task.label.trim().toLowerCase();
      if (release.tasks.some(existing => existing.label.trim().toLowerCase() === normalizedLabel))
        throw new HttpError(409, 'Checklist item names must be unique.');
      if (release.tasks.length >= 30) throw new HttpError(400, 'A release can contain at most 30 checklist items.');
      release.tasks.push({ ...task, completed: false });
      return commit(release);
    },
    async completeTask(id, taskId, body) {
      const completed = validateCompleted(body);
      const release = await find(id);
      release.tasks[taskIndex(release, taskId)].completed = completed;
      return commit(release);
    },
    async removeTask(id, taskId) {
      const release = await find(id);
      const index = taskIndex(release, taskId);
      // Keep at least one criterion so an empty release cannot be marked ready.
      if (release.tasks.length <= 1) throw new HttpError(400, 'Keep at least one checklist item.');
      release.tasks.splice(index, 1);
      return commit(release);
    }
  };
}
