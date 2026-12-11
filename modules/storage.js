import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILE = path.join('data', 'cars.json');

async function readCars() {
  try {
    const text = await readFile(DATA_FILE, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await mkdir('data', { recursive: true });
      await writeFile(DATA_FILE, '[]');
      return [];
    }
    throw error;
  }
}

export async function getAll() {
  return await readCars();
}

export async function getById(id) {
  const cars = await readCars();
  return cars.find((car) => car.id === id);
}

export async function create(data) {
  const cars = await readCars();

  const newCar = {
    id: crypto.randomUUID(),
    ...data,
    addedAt: new Date().toISOString().slice(0, 10),
  };

  cars.push(newCar);
  await writeFile(DATA_FILE, JSON.stringify(cars, null, 2));
  return newCar;
}
