import 'dotenv/config';
import { createApp } from './app.js';
import { createPrismaClient } from './infrastructure/database/prisma.js';
import { createPrismaSpaceRepository } from './modules/spaces/prisma-space-repository.js';
import { createPrismaIncidentRepository } from './modules/incidents/prisma-incident-repository.js';

const port = Number(process.env.PORT ?? 3000);
const connectionString = process.env.DATABASE_URL;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número entero entre 1 y 65535.');
}

if (!connectionString) {
  throw new Error('DATABASE_URL es obligatoria.');
}

const prisma = createPrismaClient(connectionString);

try {
  await prisma.$queryRaw`SELECT 1`;
} catch {
  await prisma.$disconnect();
  throw new Error('No se pudo conectar a PostgreSQL. Revisa DATABASE_URL y el servicio.');
}

const app = createApp(createPrismaSpaceRepository(prisma), createPrismaIncidentRepository(prisma));
const server = app.listen(port, () => {
  console.log(`SIGI API disponible en http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    void prisma.$disconnect();
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
