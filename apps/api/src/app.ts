import express from 'express';
import type { SpaceRepository } from './modules/spaces/space.js';

export function createApp(spaces?: SpaceRepository) {
  const app = express();

  app.use(express.json());

  app.get('/health', (_request, response) => {
    response.status(200).json({
      status: 'ok',
      service: 'sigi-api',
    });
  });

  if (spaces) {
    app.get('/spaces', async (_request, response, next) => {
      try {
        response.json(await spaces.list());
      } catch (error) {
        next(error);
      }
    });
  }

  app.use((error: unknown, _request: express.Request, response: express.Response, next: express.NextFunction) => {
    if (response.headersSent) {
      next(error);
      return;
    }

    console.error('Error al procesar la solicitud:', error);
    response.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}
