import http from 'node:http';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || 500;

  if (err.details) {
    return res.status(status).json({
      error: err.message,
      details: err.details,
      requestId: req.id,
    });
  }

  let message = err.message;
  if (err.type === 'entity.parse.failed') {
    message = 'Invalid JSON in request body';
  }
  if (status === 500) {
    console.error(`Request ${req.id} failed:`, err);
    message = 'Something went wrong on the server';
  }

  res.status(status).json({
    error: http.STATUS_CODES[status],
    message,
    requestId: req.id,
  });
}
