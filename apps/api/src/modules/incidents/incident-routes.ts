import { incidentCategories, type IncidentRepository } from './incident.js';

const hasText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

export function registerIncidentRoutes(app: import('express').Express, incidents: IncidentRepository) {
  app.get('/incidents', async (_request, response, next) => {
    try {
      response.json(await incidents.list());
    } catch (error) {
      next(error);
    }
  });

  app.post('/incidents', async (request, response, next) => {
    const { title, description, category, spaceCode } = request.body ?? {};
    if (!hasText(title) || title.trim().length > 120 || !hasText(description) || description.trim().length > 2000 ||
        !hasText(spaceCode) || !incidentCategories.includes(category)) {
      response.status(400).json({ error: 'Revisa el título, la descripción, la categoría y el código del espacio.' });
      return;
    }

    try {
      const incident = await incidents.create({ title: title.trim(), description: description.trim(), category, spaceCode: spaceCode.trim() });
      if (!incident) {
        response.status(404).json({ error: 'No existe el espacio indicado.' });
        return;
      }
      response.status(201).json(incident);
    } catch (error) {
      next(error);
    }
  });

  app.patch('/incidents/:id/assign', async (request, response, next) => {
    const { assignee } = request.body ?? {};
    if (!hasText(assignee) || assignee.trim().length > 120) {
      response.status(400).json({ error: 'Indica un responsable válido.' });
      return;
    }
    try {
      const incident = await incidents.assign(request.params.id, assignee.trim());
      if (!incident) {
        response.status(409).json({ error: 'La incidencia no existe o no está abierta.' });
        return;
      }
      response.json(incident);
    } catch (error) {
      next(error);
    }
  });

  app.patch('/incidents/:id/resolve', async (request, response, next) => {
    const { resolution } = request.body ?? {};
    if (!hasText(resolution) || resolution.trim().length > 2000) {
      response.status(400).json({ error: 'Describe la acción realizada para resolver la incidencia.' });
      return;
    }
    try {
      const incident = await incidents.resolve(request.params.id, resolution.trim());
      if (!incident) {
        response.status(409).json({ error: 'La incidencia no existe o no está en atención.' });
        return;
      }
      response.json(incident);
    } catch (error) {
      next(error);
    }
  });
}
