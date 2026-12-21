import { createError } from '../utils/createError.js';

const SORT_FIELDS = ['year', 'priceUsd', 'horsepower', 'brand'];

function isPositiveNumber(value) {
  return /^[0-9]+$/.test(value) && Number(value) > 0;
}

export function validateQuery(req, res, next) {
  const { brand, search, sort, order, page, limit } = req.query;
  const errors = [];

  if (brand !== undefined && typeof brand !== 'string') {
    errors.push({ field: 'brand', message: 'brand must be sent only once' });
  }
  if (search !== undefined && typeof search !== 'string') {
    errors.push({ field: 'search', message: 'search must be sent only once' });
  }
  if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
    errors.push({ field: 'sort', message: `sort must be one of: ${SORT_FIELDS.join(', ')}` });
  }
  if (order !== undefined && order !== 'asc' && order !== 'desc') {
    errors.push({ field: 'order', message: 'order must be asc or desc' });
  }
  if (page !== undefined && !isPositiveNumber(page)) {
    errors.push({ field: 'page', message: 'page must be a whole number greater than 0' });
  }
  if (limit !== undefined && (!isPositiveNumber(limit) || Number(limit) > 100)) {
    errors.push({ field: 'limit', message: 'limit must be a whole number from 1 to 100' });
  }

  if (errors.length > 0) {
    throw createError(400, 'Validation failed', errors);
  }
  next();
}
