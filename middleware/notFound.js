import path from 'node:path';
import { createError } from '../utils/createError.js';

export function notFound(req, res) {
  if (req.path.startsWith('/api')) {
    throw createError(404, `Route ${req.path} does not exist`);
  }
  res.status(404).sendFile(path.resolve('public', '404.html'));
}
