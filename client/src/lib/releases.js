export function summarize(releases) {
  return {
    total: releases.length,
    ready: releases.filter(r => r.status === 'Ready').length,
    blocked: releases.filter(r => r.status === 'Blocked').length,
    progress: releases.filter(r => r.status === 'In progress').length
  };
}
export function filterReleases(releases, query, status, environment) {
  const term = query.trim().toLowerCase();
  return releases.filter(r =>
    (status === 'All' || r.status === status) &&
    (environment === 'All environments' || r.environment === environment) &&
    (!term || [r.title, r.service, r.owner].some(value => value.toLowerCase().includes(term)))
  );
}
export function formatDate(date) {
  if (!date) return 'No date';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
export function classNameFor(value) {
  return value.toLowerCase().replaceAll(' ', '-');
}
