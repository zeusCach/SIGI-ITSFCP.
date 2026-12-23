export async function listSpaces(signal) {
  const response = await fetch('/api/spaces', { signal });

  if (!response.ok) {
    throw new Error('No se pudo consultar el inventario.');
  }

  const records = await response.json();
  if (!Array.isArray(records)) {
    throw new Error('La respuesta del inventario tiene un formato inesperado.');
  }

  return records.map(record => ({
    id: record.code,
    name: record.name,
    type: record.type,
    building: record.building.name,
  }));
}
