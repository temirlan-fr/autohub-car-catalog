import express from 'express';
import * as controller from '../controllers/carController.js';
import { validateCar, validateCarPatch } from '../middleware/validateCar.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = express.Router();

router.route('/')
  .get(validateQuery, controller.getCars)
  .post(validateCar, controller.createCar)
  .all(methodNotAllowed('GET, POST'));

router.route('/stats')
  .get(controller.getStats)
  .all(methodNotAllowed('GET'));

router.route('/:id')
  .get(controller.getCar)
  .put(validateCar, controller.replaceCar)
  .patch(validateCarPatch, controller.updateCar)
  .delete(controller.deleteCar)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

router.route('/:id/sell')
  .post(controller.sellCar)
  .all(methodNotAllowed('POST'));

export default router;
