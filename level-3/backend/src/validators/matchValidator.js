export const MATCH_STATUSES = ['upcoming', 'live', 'completed', 'cancelled'];
export const TICKET_CATEGORY_NAMES = ['Regular', 'Premium', 'VIP', 'VVIP'];

const WRITABLE_FIELDS = [
  'homeTeam',
  'awayTeam',
  'competition',
  'stadium',
  'location',
  'matchDate',
  'kickoffTime',
  'description',
  'bannerImage',
  'status',
  'ticketCategories',
];

const REQUIRED_FIELDS = [
  'homeTeam',
  'awayTeam',
  'competition',
  'stadium',
  'location',
  'matchDate',
  'kickoffTime',
  'status',
  'ticketCategories',
];

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isNonNegativeNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isPositiveInteger = (v) => Number.isInteger(v) && v > 0;
const isNonNegativeInteger = (v) => Number.isInteger(v) && v >= 0;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const isValidDate = (v) => {
  if (typeof v !== 'string' || !DATE_REGEX.test(v)) return false;
  const d = new Date(`${v}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

const isValidTime = (v) => typeof v === 'string' && TIME_REGEX.test(v);

const validateTicketCategory = (cat, index, errors) => {
  const prefix = `ticketCategories[${index}]`;

  if (!cat || typeof cat !== 'object' || Array.isArray(cat)) {
    errors.push(`${prefix} must be an object`);
    return;
  }

  if (!isNonEmptyString(cat.name) || !TICKET_CATEGORY_NAMES.includes(cat.name)) {
    errors.push(`${prefix}.name must be one of: ${TICKET_CATEGORY_NAMES.join(', ')}`);
  }
  if (!isNonNegativeNumber(cat.price)) {
    errors.push(`${prefix}.price must be a non-negative number (NGN)`);
  }
  if (!isPositiveInteger(cat.totalQuantity)) {
    errors.push(`${prefix}.totalQuantity must be a positive integer`);
  }
  if (!isNonNegativeInteger(cat.availableQuantity)) {
    errors.push(`${prefix}.availableQuantity must be a non-negative integer`);
  }
  if (
    isNonNegativeInteger(cat.availableQuantity) &&
    isPositiveInteger(cat.totalQuantity) &&
    cat.availableQuantity > cat.totalQuantity
  ) {
    errors.push(`${prefix}.availableQuantity cannot exceed totalQuantity`);
  }
};

const validateFields = (data, fields, errors) => {
  for (const field of fields) {
    const value = data[field];

    switch (field) {
      case 'homeTeam':
      case 'awayTeam':
      case 'competition':
      case 'stadium':
      case 'location':
        if (!isNonEmptyString(value)) errors.push(`${field} must be a non-empty string`);
        break;
      case 'matchDate':
        if (!isValidDate(value)) errors.push('matchDate must be a valid date in YYYY-MM-DD format');
        break;
      case 'kickoffTime':
        if (!isValidTime(value)) errors.push('kickoffTime must be a valid time in HH:MM format (24h, WAT)');
        break;
      case 'description':
      case 'bannerImage':
        if (value !== undefined && typeof value !== 'string') errors.push(`${field} must be a string`);
        break;
      case 'status':
        if (!MATCH_STATUSES.includes(value)) {
          errors.push(`status must be one of: ${MATCH_STATUSES.join(', ')}`);
        }
        break;
      case 'ticketCategories':
        if (!Array.isArray(value) || value.length === 0) {
          errors.push('ticketCategories must be a non-empty array');
        } else {
          value.forEach((cat, i) => validateTicketCategory(cat, i, errors));
        }
        break;
      default:
        break;
    }
  }

  if (
    isNonEmptyString(data.homeTeam) &&
    isNonEmptyString(data.awayTeam) &&
    data.homeTeam.trim().toLowerCase() === data.awayTeam.trim().toLowerCase()
  ) {
    errors.push('homeTeam and awayTeam cannot be identical');
  }
};

export const validateCreateMatch = (body = {}) => {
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

export const validateUpdateMatch = (body = {}) => {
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

  // For PATCH, teams may be updated independently; identical-team check
  // only applies when both are present in the same request.
  validateFields(body, keys.filter((k) => WRITABLE_FIELDS.includes(k)), errors);

  return errors;
};
