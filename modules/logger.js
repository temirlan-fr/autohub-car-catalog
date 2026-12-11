import { appendFile } from 'node:fs/promises';

export function logger(req, res) {
  const start = Date.now();

  res.on('finish', async () => {
    const time = new Date().toISOString();
    const duration = Date.now() - start;
    const line = `[${time}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`;

    console.log(line);

    try {
      await appendFile('logs/requests.log', line + '\n');
    } catch (error) {
      console.error('Could not write log:', error.message);
    }
  });
}
