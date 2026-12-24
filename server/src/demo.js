import { createApp } from './app.js';
import { createMemoryRepository } from './services/memoryRepository.js';
import { sampleReleases } from './fixtures.js';
const repository = createMemoryRepository();
for (const release of sampleReleases) await repository.create(release);
createApp({ repository, mode: 'demo-memory' }).listen(5000, () => console.log('Demo API running on port 5000; changes are temporary.'));
