import { createError } from '../utils/createError.js';
import { getCarErrors } from '../utils/carRules.js';

function checkBody(body, isPatch) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError(400, 'Request body must be a JSON object');
  }
  if (isPatch && Object.keys(body).length === 0) {
    throw createError(400, 'Send at least one field to update');
  }
  const errors = getCarErrors(body, isPatch);
  if (errors.length > 0) {
    throw createError(400, 'Validation failed', errors);
  }
  if (body.brand) body.brand = body.brand.trim();
  if (body.model) body.model = body.model.trim();
}

export function validateCar(req, res, next) {
  checkBody(req.body, false);
  next();
}

export function validateCarPatch(req, res, next) {
  checkBody(req.body, true);
  next();
}
