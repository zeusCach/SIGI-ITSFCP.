import 'dotenv/config';
import { createPrismaClient } from '../src/infrastructure/database/prisma.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL es obligatoria.');
}

const prisma = createPrismaClient(connectionString);
const examples = [
  { code: 'A-104', name: 'Aula A-104', type: 'CLASSROOM', building: 'Edificio A' },
  { code: 'LAB-02', name: 'Laboratorio de cómputo', type: 'LABORATORY', building: 'Edificio B' },
  { code: 'ADM-01', name: 'Servicios escolares', type: 'OFFICE', building: 'Edificio administrativo' },
] as const;

try {
  await prisma.$transaction(async transaction => {
    for (const example of examples) {
      const building = await transaction.building.upsert({
        where: { name: example.building },
        update: {},
        create: { name: example.building },
      });
      await transaction.space.upsert({
        where: { code: example.code },
        update: {},
        create: {
          code: example.code,
          name: example.name,
          type: example.type,
          buildingId: building.id,
        },
      });
    }
  });
  console.log('Espacios de ejemplo preparados.');
} finally {
  await prisma.$disconnect();
}
