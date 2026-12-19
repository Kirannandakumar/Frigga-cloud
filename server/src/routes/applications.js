import { Router } from 'express';
import mongoose from 'mongoose';
import { validateApplicationInput } from '../validation/application.js';

export function createApplicationRouter(Application) {
  const router = Router();

  router.get('/', async (request, response, next) => {
    try {
      const applications = await Application.find().sort({ appliedDate: -1, createdAt: -1 }).lean();
      response.json(applications);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (request, response, next) => {
    const { value, error } = validateApplicationInput(request.body);
    if (error) return response.status(400).json({ message: error });

    try {
      const application = await Application.create(value);
      response.status(201).json(application);
    } catch (createError) {
      next(createError);
    }
  });

  router.put('/:id', async (request, response, next) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ message: 'Application ID is invalid.' });
    }
    const { value, error } = validateApplicationInput(request.body);
    if (error) return response.status(400).json({ message: error });

    try {
      const application = await Application.findByIdAndUpdate(
        request.params.id,
        value,
        { returnDocument: 'after', runValidators: true },
      );
      if (!application) return response.status(404).json({ message: 'Application not found.' });
      response.json(application);
    } catch (updateError) {
      next(updateError);
    }
  });

  router.delete('/:id', async (request, response, next) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ message: 'Application ID is invalid.' });
    }
    try {
      const application = await Application.findByIdAndDelete(request.params.id);
      if (!application) return response.status(404).json({ message: 'Application not found.' });
      response.status(204).end();
    } catch (deleteError) {
      next(deleteError);
    }
  });

  return router;
}
