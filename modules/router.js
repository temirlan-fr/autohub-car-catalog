import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getAll, getById, create } from './storage.js';

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function sendFile(res, fileName, contentType) {
  const content = await readFile(path.join('public', fileName));
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return body;
}

function validateCar(car) {
  if (!car || typeof car !== 'object') {
    return 'Body must be a JSON object';
  }
  if (typeof car.brand !== 'string' || car.brand.trim() === '') {
    return 'brand is required';
  }
  if (typeof car.model !== 'string' || car.model.trim() === '') {
    return 'model is required';
  }
  if (!Number.isInteger(car.year) || car.year < 1900 || car.year > 2027) {
    return 'year must be a whole number from 1900 to 2027';
  }
  if (typeof car.priceUsd !== 'number' || car.priceUsd <= 0) {
    return 'priceUsd must be a number greater than 0';
  }
  if (typeof car.bodyType !== 'string' || car.bodyType.trim() === '') {
    return 'bodyType is required';
  }
  if (typeof car.fuelType !== 'string' || car.fuelType.trim() === '') {
    return 'fuelType is required';
  }
  if (typeof car.horsepower !== 'number' || car.horsepower <= 0) {
    return 'horsepower must be a number greater than 0';
  }
  if (car.inStock !== undefined && typeof car.inStock !== 'boolean') {
    return 'inStock must be true or false';
  }
  if (car.colors !== undefined && !Array.isArray(car.colors)) {
    return 'colors must be an array';
  }
  return null;
}

export async function router(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  const method = req.method;

  if (method === 'GET' && pathname === '/') {
    return sendFile(res, 'index.html', 'text/html');
  }
  if (method === 'GET' && pathname === '/style.css') {
    return sendFile(res, 'style.css', 'text/css');
  }
  if (method === 'GET' && pathname === '/app.js') {
    return sendFile(res, 'app.js', 'text/javascript');
  }

  if (pathname === '/api/cars') {
    if (method === 'GET') {
      let cars = await getAll();
      const brand = url.searchParams.get('brand');
      if (brand) {
        cars = cars.filter((car) => car.brand.toLowerCase() === brand.toLowerCase());
      }
      return sendJson(res, 200, cars);
    }

    if (method === 'POST') {
      const body = await readBody(req);

      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON in request body' });
      }

      const error = validateCar(data);
      if (error) {
        return sendJson(res, 400, { error });
      }

      const newCar = await create({
        brand: data.brand.trim(),
        model: data.model.trim(),
        year: data.year,
        priceUsd: data.priceUsd,
        bodyType: data.bodyType,
        fuelType: data.fuelType,
        horsepower: data.horsepower,
        inStock: data.inStock ?? true,
        colors: data.colors ?? [],
      });
      return sendJson(res, 201, newCar);
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: `Method ${method} is not allowed` });
  }

  if (pathname.startsWith('/api/cars/')) {
    const id = pathname.split('/')[3];

    if (method === 'GET') {
      const car = await getById(id);
      if (!car) {
        return sendJson(res, 404, { error: `Car with id ${id} not found` });
      }
      return sendJson(res, 200, car);
    }

    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: `Method ${method} is not allowed` });
  }

  if (pathname.startsWith('/api')) {
    return sendJson(res, 404, { error: `Route ${pathname} not found` });
  }

  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 Not Found</h1><p>This page does not exist.</p><a href="/">Go to home page</a>');
}
