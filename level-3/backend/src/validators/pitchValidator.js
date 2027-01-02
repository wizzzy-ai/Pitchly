export const PITCH_TYPES = ['5-a-side', '7-a-side', '11-a-side'];
export const SURFACE_TYPES = ['Natural Grass', 'Artificial Turf', 'Concrete'];

const WRITABLE_FIELDS = [
  'name',
  'description',
  'location',
  'city',
  'state',
  'pricePerHour',
  'capacity',
  'pitchType',
  'surfaceType',
  'facilities',
  'images',
  'isAvailable',
];

const REQUIRED_FIELDS = [
  'name',
  'location',
  'city',
  'state',
  'pricePerHour',
  'capacity',
  'pitchType',
  'surfaceType',
];

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isNonNegativeNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isPositiveInteger = (v) => Number.isInteger(v) && v > 0;
const isStringArray = (v) => Array.isArray(v) && v.every((item) => typeof item === 'string');

const fieldValidators = {
  name: (v) => isNonEmptyString(v) || 'name must be a non-empty string',
  description: (v) => v === undefined || typeof v === 'string' || 'description must be a string',
  location: (v) => isNonEmptyString(v) || 'location must be a non-empty string',
  city: (v) => isNonEmptyString(v) || 'city must be a non-empty string',
  state: (v) => isNonEmptyString(v) || 'state must be a non-empty string',
  pricePerHour: (v) => isNonNegativeNumber(v) || 'pricePerHour must be a non-negative number (NGN)',
  capacity: (v) => isPositiveInteger(v) || 'capacity must be a positive integer',
  pitchType: (v) => PITCH_TYPES.includes(v) || `pitchType must be one of: ${PITCH_TYPES.join(', ')}`,
  surfaceType: (v) => SURFACE_TYPES.includes(v) || `surfaceType must be one of: ${SURFACE_TYPES.join(', ')}`,
  facilities: (v) => v === undefined || isStringArray(v) || 'facilities must be an array of strings',
  images: (v) => v === undefined || isStringArray(v) || 'images must be an array of strings',
  isAvailable: (v) => v === undefined || typeof v === 'boolean' || 'isAvailable must be a boolean',
};

const validateFields = (data, fields, errors) => {
  for (const field of fields) {
    const check = fieldValidators[field];
    if (!check) continue;
    const result = check(data[field]);
    if (result !== true) errors.push(result);
  }
};

export const validateCreatePitch = (body = {}) => {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  for (const field of REQUIRED_FIELDS) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      errors.push(`${field} is required`);
    }
  }

  const unknown = Object.keys(body).filter((key) => !WRITABLE_FIELDS.includes(key));
  for (const key of unknown) {
    errors.push(`Unknown or read-only field: ${key}`);
  }

  validateFields(body, Object.keys(body).filter((k) => WRITABLE_FIELDS.includes(k)), errors);

  return errors;
};

export const validateUpdatePitch = (body = {}) => {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    errors.push('Request body must contain at least one field to update');
  }

  for (const key of keys) {
    if (!WRITABLE_FIELDS.includes(key)) {
      errors.push(`Unknown or read-only field: ${key}`);
    }
  }

  validateFields(body, keys.filter((k) => WRITABLE_FIELDS.includes(k)), errors);

  return errors;
};
