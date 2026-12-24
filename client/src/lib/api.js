const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(base + path, {
      ...options, headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the server is running.');
  }
  if (response.status === 204) return null;
  let data;
  try { data = await response.json(); }
  catch { throw new Error('Unexpected response from the API.'); }
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
const json = (method, body) => ({ method, body: JSON.stringify(body) });
export const api = {
  health: () => request('/health'),
  list: () => request('/releases'),
  create: body => request('/releases', json('POST', body)),
  update: (id, body) => request('/releases/' + id, json('PUT', body)),
  remove: id => request('/releases/' + id, { method: 'DELETE' }),
  addTask: (id, body) => request('/releases/' + id + '/tasks', json('POST', body)),
  completeTask: (id, taskId, completed) => request('/releases/' + id + '/tasks/' + taskId, json('PATCH', { completed })),
  removeTask: (id, taskId) => request('/releases/' + id + '/tasks/' + taskId, { method: 'DELETE' })
};
