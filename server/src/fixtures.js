import { DEFAULT_TASKS } from './utils/readiness.js';

const items = (completed, extra = []) => [...DEFAULT_TASKS.map((task, index) => ({ ...task, completed: completed.includes(index) })), ...extra];
export const sampleReleases = [
  { title: 'Analytics dashboard v1.4', service: 'analytics-web', owner: 'Riya Patel', environment: 'Staging', priority: 'Medium', description: 'New reporting widgets and export improvements.', targetDate: '2026-12-29', tasks: items([0,1,2,3,4]) },
  { title: 'Notifications v2.0', service: 'notification-service', owner: 'Arjun Mehta', environment: 'Development', priority: 'Low', description: 'Introduce email template previews.', targetDate: '2026-12-31', tasks: items([0,1,2,3]) },
  { title: 'Payment gateway upgrade', service: 'payments-api', owner: 'Naina Bairi', environment: 'Production', priority: 'High', description: 'Upgrade transaction retries and webhook handling.', targetDate: '2026-12-28', tasks: items([0,1], [{ label: 'Payment sandbox verification', completed: true, blocking: true }]) },
  { title: 'Customer portal 2.3', service: 'customer-web', owner: 'Naina Bairi', environment: 'Production', priority: 'High', description: 'Release the revised customer portal with account changes.', targetDate: '2026-12-27', tasks: items([0,1,2,3,4]) }
];
