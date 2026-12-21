import * as carService from '../services/carService.js';

export async function getCars(req, res) {
  const result = await carService.getCars(req.query);
  res.json(result);
}

export async function getStats(req, res) {
  const stats = await carService.getStats();
  res.json(stats);
}

export async function getCar(req, res) {
  const car = await carService.getCarById(req.params.id);
  res.json(car);
}

export async function createCar(req, res) {
  const car = await carService.createCar(req.body);
  res.status(201).json(car);
}

export async function replaceCar(req, res) {
  const car = await carService.replaceCar(req.params.id, req.body);
  res.json(car);
}

export async function updateCar(req, res) {
  const car = await carService.updateCar(req.params.id, req.body);
  res.json(car);
}

export async function deleteCar(req, res) {
  await carService.deleteCar(req.params.id);
  res.status(204).end();
}

export async function sellCar(req, res) {
  const car = await carService.sellCar(req.params.id);
  res.json(car);
}
