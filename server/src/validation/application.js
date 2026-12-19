import { APPLICATION_STATUSES } from '../models/Application.js';

const MAX_LENGTHS = {
  company: 80,
  role: 100,
  location: 100,
  link: 500,
  notes: 1000,
};

export function validateApplicationInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Request body must be an object.' };
  }

  const values = {};
  for (const field of Object.keys(MAX_LENGTHS)) {
    const value = input[field] ?? '';
    if (typeof value !== 'string') {
      return { error: `${field} must be a string.` };
    }
    values[field] = value.trim();
    if (values[field].length > MAX_LENGTHS[field]) {
      return { error: `${field} must be ${MAX_LENGTHS[field]} characters or fewer.` };
    }
  }

  if (!values.company) return { error: 'Company is required.' };
  if (!values.role) return { error: 'Role is required.' };

  const status = input.status ?? 'Applied';
  if (typeof status !== 'string' || !APPLICATION_STATUSES.includes(status)) {
    return { error: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.` };
  }
  values.status = status;

  const date = input.appliedDate ?? new Date().toISOString().slice(0, 10);
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { error: 'Applied date must use YYYY-MM-DD format.' };
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    return { error: 'Applied date must be a valid calendar date.' };
  }
  values.appliedDate = parsedDate;

  if (values.link) {
    try {
      const url = new URL(values.link);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      return { error: 'Job link must be a valid HTTP or HTTPS URL.' };
    }
  }

  return { value: values };
}
