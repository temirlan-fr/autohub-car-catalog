import { appendFile } from 'node:fs/promises';
import crypto from 'node:crypto';

export function logger(req, res, next) {
  const start = Date.now();
  req.id = crypto.randomUUID();

  res.on('finish', async () => {
    const time = new Date().toISOString();
    const duration = Date.now() - start;
    const line = `[${time}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

    console.log(line);

    try {
      await appendFile('logs/requests.log', line + '\n');
    } catch (error) {
      console.error('Could not write log:', error.message);
    }
  });

  next();
}
