import { PITCH_TYPES, SURFACE_TYPES } from '../validators/pitchValidator.js';
import { MATCH_STATUSES } from '../validators/matchValidator.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const parsePositiveInt = (value, field, errors, { max } = {}) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    errors.push(`${field} must be a positive integer`);
    return null;
  }
  if (max && num > max) {
    errors.push(`${field} must not exceed ${max}`);
    return null;
  }
  return num;
};

const parseOptionalNumber = (value, field, errors, { min = 0 } = {}) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min) {
    errors.push(`${field} must be a number >= ${min}`);
    return null;
  }
  return num;
};

// Validates GET /api/pitches query parameters.
// Returns { errors, filters } where filters contains sanitized values.
export const validatePitchQuery = (query = {}) => {
  const errors = [];
  const filters = {};

  if (query.search !== undefined) {
    if (typeof query.search !== 'string') errors.push('search must be a string');
    else filters.search = query.search.trim();
  }
  if (query.city !== undefined) filters.city = String(query.city).trim();
  if (query.pitchType !== undefined) {
    if (!PITCH_TYPES.includes(query.pitchType)) {
      errors.push(`pitchType must be one of: ${PITCH_TYPES.join(', ')}`);
    } else {
      filters.pitchType = query.pitchType;
    }
  }
  if (query.surfaceType !== undefined) {
    if (!SURFACE_TYPES.includes(query.surfaceType)) {
      errors.push(`surfaceType must be one of: ${SURFACE_TYPES.join(', ')}`);
    } else {
      filters.surfaceType = query.surfaceType;
    }
  }
  if (query.isAvailable !== undefined) {
    if (query.isAvailable === 'true') filters.isAvailable = true;
    else if (query.isAvailable === 'false') filters.isAvailable = false;
    else errors.push('isAvailable must be "true" or "false"');
  }
  if (query.minPrice !== undefined) {
    const n = parseOptionalNumber(query.minPrice, 'minPrice', errors);
    if (n !== null) filters.minPrice = n;
  }
  if (query.maxPrice !== undefined) {
    const n = parseOptionalNumber(query.maxPrice, 'maxPrice', errors);
    if (n !== null) filters.maxPrice = n;
  }
  if (query.sort !== undefined) {
    const allowedSorts = ['name-asc', 'name-desc', 'price-asc', 'price-desc'];
    if (!allowedSorts.includes(query.sort)) {
      errors.push(`sort must be one of: ${allowedSorts.join(', ')}`);
    } else {
      filters.sort = query.sort;
    }
  }
  if (filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice) {
    errors.push('minPrice cannot be greater than maxPrice');
  }

  const page = query.page === undefined ? 1 : parsePositiveInt(query.page, 'page', errors);
  const limit = query.limit === undefined ? 10 : parsePositiveInt(query.limit, 'limit', errors, { max: 100 });
  if (page !== null) filters.page = page;
  if (limit !== null) filters.limit = limit;

  return { errors, filters };
};

// Validates GET /api/matches query parameters.
export const validateMatchQuery = (query = {}) => {
  const errors = [];
  const filters = {};

  if (query.search !== undefined) {
    if (typeof query.search !== 'string') errors.push('search must be a string');
    else filters.search = query.search.trim();
  }
  if (query.competition !== undefined) filters.competition = String(query.competition).trim();
  if (query.location !== undefined) filters.location = String(query.location).trim();
  if (query.matchDate !== undefined) {
    if (!DATE_REGEX.test(query.matchDate)) {
      errors.push('matchDate must be in YYYY-MM-DD format');
    } else {
      filters.matchDate = query.matchDate;
    }
  }
  if (query.status !== undefined) {
    if (!MATCH_STATUSES.includes(query.status)) {
      errors.push(`status must be one of: ${MATCH_STATUSES.join(', ')}`);
    } else {
      filters.status = query.status;
    }
  }

  const page = query.page === undefined ? 1 : parsePositiveInt(query.page, 'page', errors);
  const limit = query.limit === undefined ? 10 : parsePositiveInt(query.limit, 'limit', errors, { max: 100 });
  if (page !== null) filters.page = page;
  if (limit !== null) filters.limit = limit;

  return { errors, filters };
};
