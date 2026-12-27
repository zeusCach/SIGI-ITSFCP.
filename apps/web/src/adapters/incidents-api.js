const categories = {
  QUALITY: 'Calidad',
  SAFETY: 'Seguridad y salud',
  ENVIRONMENT: 'Gestión ambiental',
  ENERGY: 'Gestión de la energía',
};
const statuses = {
  OPEN: 'Abierta',
  IN_PROGRESS: 'En atención',
  RESOLVED: 'Resuelta',
};

function toReport(record) {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    space: record.space.code,
    category: categories[record.category] ?? record.category,
    status: statuses[record.status] ?? record.status,
    owner: record.assignee ?? '',
    resolution: record.resolution ?? '',
    history: record.history,
    createdAt: record.createdAt,
  };
}

async function request(path, options = {}) {
  const response = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? 'No se pudo completar la operación.');
  return body;
}

export async function listIncidents(signal) {
  const records = await request('/incidents', { signal });
  if (!Array.isArray(records)) throw new Error('La respuesta de incidencias no es válida.');
  return records.map(toReport);
}

export async function createIncident(fields) {
  const category = Object.entries(categories).find(([, label]) => label === fields.category)?.[0];
  const record = await request('/incidents', {
    method: 'POST',
    body: JSON.stringify({
      title: fields.title,
      description: fields.description,
      category,
      spaceCode: fields.space,
    }),
  });
  return toReport(record);
}

export async function assignIncident(id, assignee) {
  return toReport(await request('/incidents/' + encodeURIComponent(id) + '/assign', {
    method: 'PATCH',
    body: JSON.stringify({ assignee }),
  }));
}

export async function resolveIncident(id, resolution) {
  return toReport(await request('/incidents/' + encodeURIComponent(id) + '/resolve', {
    method: 'PATCH',
    body: JSON.stringify({ resolution }),
  }));
}
