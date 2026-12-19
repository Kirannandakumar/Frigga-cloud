import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import Application from './models/Application.js';
import { createApplicationRouter } from './routes/applications.js';

export function createApp({ ApplicationModel = Application } = {}) {
  const app = express();
  app.use(helmet());
  app.use(cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.use('/api/applications', createApplicationRouter(ApplicationModel));

  app.use((_request, response) => {
    response.status(404).json({ message: 'Route not found.' });
  });

  app.use((error, _request, response, _next) => {
    if (error.type === 'entity.parse.failed') {
      return response.status(400).json({ message: 'Request body must contain valid JSON.' });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return response.status(400).json({ message: 'Application data is invalid.' });
    }
    console.error(error);
    return response.status(500).json({ message: 'An unexpected server error occurred.' });
  });

  return app;
}
