export const spaces = [
  { id: 'A-104', name: 'Aula A-104', type: 'Aula', building: 'Edificio A' },
  { id: 'LAB-02', name: 'Laboratorio de cómputo', type: 'Laboratorio', building: 'Edificio B' },
  { id: 'ADM-01', name: 'Servicios escolares', type: 'Oficina', building: 'Edificio administrativo' },
];
export const categories = ['Calidad', 'Seguridad y salud', 'Gestión ambiental', 'Gestión de la energía'];
export const initialReports = [
  { id: 3, title: 'Aire acondicionado sin enfriamiento', space: 'A-104', category: categories[3], status: 'Abierta', owner: '', description: 'El equipo enciende, pero no enfría el aula.' },
  { id: 2, title: 'Canaleta desprendida en zona de trabajo', space: 'LAB-02', category: categories[1], status: 'En atención', owner: 'Mantenimiento', description: 'La canaleta junto al acceso requiere revisión.' },
  { id: 1, title: 'Fuga de agua en área de servicio', space: 'ADM-01', category: categories[2], status: 'Resuelta', owner: 'Mantenimiento', description: 'Se detectó una fuga junto al lavamanos.', resolution: 'Se cambió el empaque y se verificó el flujo.', evidence: 'registro-de-reparacion.jpg' },
];
