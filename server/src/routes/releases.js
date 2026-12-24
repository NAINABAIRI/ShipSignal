import { Router } from 'express';
import { createReleaseService } from '../services/releaseService.js';

export function releaseRouter(repository) {
  const router = Router();
  const service = createReleaseService(repository);
  router.get('/', async (req, res) => res.json(await service.list()));
  router.post('/', async (req, res) => res.status(201).json(await service.create(req.body)));
  router.get('/:id', async (req, res) => res.json(await service.get(req.params.id)));
  router.put('/:id', async (req, res) => res.json(await service.update(req.params.id, req.body)));
  router.delete('/:id', async (req, res) => {
    await service.remove(req.params.id);
    res.status(204).end();
  });
  router.post('/:id/tasks', async (req, res) => res.status(201).json(await service.addTask(req.params.id, req.body)));
  router.patch('/:id/tasks/:taskId', async (req, res) => res.json(await service.completeTask(req.params.id, req.params.taskId, req.body)));
  router.delete('/:id/tasks/:taskId', async (req, res) => res.json(await service.removeTask(req.params.id, req.params.taskId)));
  return router;
}
