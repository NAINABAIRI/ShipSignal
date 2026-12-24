export const ENVIRONMENTS = ['Development', 'Staging', 'Production'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
function requiredText(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new HttpError(400, label + ' is required and must be 1–' + max + ' characters.');
  return value.trim();
}
function optionalText(value, label, max) {
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.trim().length > max)
    throw new HttpError(400, label + ' must be at most ' + max + ' characters.');
  return value.trim();
}
function pick(value, values, label) {
  if (!values.includes(value)) throw new HttpError(400, 'Invalid ' + label + '.');
  return value;
}
export function validId(id) {
  if (!/^[0-9a-f]{24}$/i.test(id)) throw new HttpError(400, 'Invalid resource ID.');
  return id;
}
export function validateRelease(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Expected a JSON object.');
  const { title, service, environment, priority, owner, description, targetDate } = body;
  let normalizedDate = '';
  if (targetDate !== undefined && targetDate !== '') {
    if (typeof targetDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate))
      throw new HttpError(400, 'Target date must be YYYY-MM-DD.');
    const date = new Date(targetDate + 'T00:00:00.000Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== targetDate)
      throw new HttpError(400, 'Target date is invalid.');
    normalizedDate = targetDate;
  }
  return {
    title: requiredText(title, 'Release title', 100),
    service: requiredText(service, 'Service', 60),
    owner: requiredText(owner, 'Owner', 60),
    environment: pick(environment, ENVIRONMENTS, 'environment'),
    priority: pick(priority, PRIORITIES, 'priority'),
    description: optionalText(description, 'Description', 500),
    targetDate: normalizedDate
  };
}
export function validateTask(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Expected a JSON object.');
  if (typeof body.blocking !== 'boolean') throw new HttpError(400, 'Blocking must be a boolean.');
  return { label: requiredText(body.label, 'Checklist item', 120), blocking: body.blocking };
}
export function validateCompleted(body) {
  if (typeof body?.completed !== 'boolean') throw new HttpError(400, 'Completed must be a boolean.');
  return body.completed;
}
