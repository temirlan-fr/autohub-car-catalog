import { createError } from '../utils/createError.js';

export function methodNotAllowed(allowed) {
  return (req, res) => {
    res.set('Allow', allowed);
    throw createError(405, `Method ${req.method} is not allowed. Use ${allowed}`);
  };
}
