const BODY_TYPES = ['sedan', 'suv', 'coupe', 'crossover', 'hatchback', 'wagon', 'pickup'];
const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric'];
const REQUIRED = ['brand', 'model', 'year', 'priceUsd', 'bodyType', 'fuelType', 'horsepower'];
const OPTIONAL = ['inStock', 'colors'];
const PROTECTED = ['id', 'addedAt'];

function checkText(value) {
  if (typeof value !== 'string') return 'must be text';
  if (value.trim() === '') return 'must not be empty';
  if (value.length > 50) return 'must be 50 characters or less';
}

function checkNumber(value, min, max) {
  if (!Number.isInteger(value)) return 'must be a whole number';
  if (value < min || value > max) return `must be from ${min} to ${max}`;
}

function checkField(field, value) {
  switch (field) {
    case 'brand':
    case 'model':
      return checkText(value);
    case 'year':
      return checkNumber(value, 1900, 2027);
    case 'priceUsd':
      if (typeof value !== 'number') return 'must be a number';
      if (value <= 0) return 'must be greater than zero';
      if (value > 10000000) return 'must be 10000000 or less';
      break;
    case 'horsepower':
      return checkNumber(value, 1, 3000);
    case 'bodyType':
      if (!BODY_TYPES.includes(value)) return `must be one of: ${BODY_TYPES.join(', ')}`;
      break;
    case 'fuelType':
      if (!FUEL_TYPES.includes(value)) return `must be one of: ${FUEL_TYPES.join(', ')}`;
      break;
    case 'inStock':
      if (typeof value !== 'boolean') return 'must be true or false';
      break;
    case 'colors':
      if (!Array.isArray(value) || value.some((color) => checkText(color))) {
        return 'must be a list of color names';
      }
  }
}

export function getCarErrors(car, isPatch = false) {
  const errors = [];

  if (!isPatch) {
    for (const field of REQUIRED) {
      if (car[field] === undefined) {
        errors.push({ field, message: `${field} is required` });
      }
    }
  }

  for (const field of Object.keys(car)) {
    if (PROTECTED.includes(field)) {
      errors.push({ field, message: `${field} cannot be set by the user` });
    } else if (!REQUIRED.includes(field) && !OPTIONAL.includes(field)) {
      errors.push({ field, message: `${field} is not a known field` });
    } else {
      const problem = checkField(field, car[field]);
      if (problem) {
        errors.push({ field, message: `${field} ${problem}` });
      }
    }
  }

  return errors;
}
