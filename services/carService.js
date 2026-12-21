import crypto from 'node:crypto';
import { readCars, saveCars } from '../repositories/carRepository.js';
import { createError } from '../utils/createError.js';
import { getCarErrors } from '../utils/carRules.js';

function findIndex(cars, id) {
  const index = cars.findIndex((car) => car.id === id);
  if (index === -1) {
    throw createError(404, `Car with ID ${id} does not exist`);
  }
  return index;
}

export async function getCars(query) {
  let cars = await readCars();

  if (query.brand) {
    const brand = query.brand.toLowerCase();
    cars = cars.filter((car) => car.brand.toLowerCase() === brand);
  }

  if (query.search) {
    const search = query.search.trim().toLowerCase();
    cars = cars.filter((car) => `${car.brand} ${car.model}`.toLowerCase().includes(search));
  }

  if (query.sort === 'brand') {
    cars.sort((a, b) => a.brand.localeCompare(b.brand));
  } else if (query.sort) {
    cars.sort((a, b) => a[query.sort] - b[query.sort]);
  }

  if (query.order === 'desc') {
    cars.reverse();
  }

  const page = Number(query.page || 1);
  const limit = Number(query.limit || 100);
  const start = (page - 1) * limit;

  return {
    data: cars.slice(start, start + limit),
    pagination: {
      page,
      limit,
      totalItems: cars.length,
      totalPages: Math.ceil(cars.length / limit),
    },
  };
}

export async function getCarById(id) {
  const cars = await readCars();
  return cars[findIndex(cars, id)];
}

export async function createCar(data) {
  const cars = await readCars();
  const newCar = {
    id: crypto.randomUUID(),
    ...data,
    inStock: data.inStock ?? true,
    colors: data.colors ?? [],
    addedAt: new Date().toISOString().slice(0, 10),
  };
  cars.push(newCar);
  await saveCars(cars);
  return newCar;
}

export async function replaceCar(id, data) {
  const cars = await readCars();
  const index = findIndex(cars, id);
  cars[index] = {
    id,
    ...data,
    inStock: data.inStock ?? true,
    colors: data.colors ?? [],
    addedAt: cars[index].addedAt,
  };
  await saveCars(cars);
  return cars[index];
}

export async function updateCar(id, changes) {
  const cars = await readCars();
  const index = findIndex(cars, id);
  const { id: carId, addedAt, ...fields } = cars[index];
  const updated = { ...fields, ...changes };

  const errors = getCarErrors(updated);
  if (errors.length > 0) {
    throw createError(400, 'Validation failed', errors);
  }

  cars[index] = { id: carId, ...updated, addedAt };
  await saveCars(cars);
  return cars[index];
}

export async function deleteCar(id) {
  const cars = await readCars();
  const index = findIndex(cars, id);
  cars.splice(index, 1);
  await saveCars(cars);
}

export async function sellCar(id) {
  const cars = await readCars();
  const index = findIndex(cars, id);
  if (!cars[index].inStock) {
    throw createError(409, 'This car is not in stock and cannot be sold');
  }
  cars[index].inStock = false;
  await saveCars(cars);
  return cars[index];
}

export async function getStats() {
  const cars = await readCars();
  const inStock = cars.filter((car) => car.inStock).length;

  let totalPrice = 0;
  const brands = {};
  for (const car of cars) {
    totalPrice += car.priceUsd;
    brands[car.brand] = (brands[car.brand] || 0) + 1;
  }

  return {
    totalCars: cars.length,
    inStock,
    notInStock: cars.length - inStock,
    averagePrice: cars.length === 0 ? 0 : Math.round(totalPrice / cars.length),
    brands,
  };
}
