import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const DATA_FILE = path.join('data', 'cars.json');

export async function readCars() {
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

export async function saveCars(cars) {
  await writeFile(DATA_FILE, JSON.stringify(cars, null, 2));
}
